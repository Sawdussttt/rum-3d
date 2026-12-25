import * as THREE from 'three'
import { objectRefs } from './SceneObjectView'

/** A placed object under the pointer, with its distance along the ray. */
export interface PickCandidate {
  id: string
  distance: number
}

/**
 * Raycast the *whole* scene and return every placed object the ray passes
 * through, nearest first.
 *
 * R3F only reports the closest hit, which makes an object nested inside
 * another one unreachable. Raycasting manually sees through the outer shell:
 * the inner object's triangles are still intersected even when they are not
 * visible, so a cauldron dropped inside a nightstand can be picked.
 *
 * TransformControls lives in the same scene as the room, but its invisible
 * picker meshes are not placed objects. They must be skipped: otherwise a
 * selected object's gizmo hides every object underneath it and repeated
 * clicks can never reach the cyclic picker. A real occluder (floor, wall,
 * plinth) still ends the pick, so objects behind the room are not selected.
 */
const _raycaster = new THREE.Raycaster()

export function pickObjects(scene: THREE.Scene, ray: THREE.Ray): PickCandidate[] {
  _raycaster.ray.copy(ray)
  const hits = _raycaster.intersectObjects(scene.children, true)

  const candidates: PickCandidate[] = []
  const seen = new Set<string>()
  for (const hit of hits) {
    const id = objectIdOf(hit.object)
    if (id) {
      if (!seen.has(id)) {
        seen.add(id)
        candidates.push({ id, distance: hit.distance })
      }
      continue
    }
    if (isTransformControlsHit(hit.object)) continue
    // The first genuine non-object surface occludes everything behind it.
    break
  }
  return candidates
}

function isTransformControlsHit(object: THREE.Object3D): boolean {
  let current: THREE.Object3D | null = object
  while (current) {
    if ((current as THREE.Object3D & { isTransformControls?: boolean }).isTransformControls) return true
    current = current.parent
  }
  return false
}

function objectIdOf(object: THREE.Object3D): string | null {
  let current: THREE.Object3D | null = object
  while (current) {
    if (current.name && objectRefs.has(current.name)) return current.name
    current = current.parent
  }
  return null
}

interface LastPick {
  x: number
  y: number
  ids: string[]
  time: number
}

let lastPick: LastPick | null = null

const SAME_SPOT_PX = 10
// Software-rendered Electron/CI frames can make three deliberate clicks take
// several seconds. Keep the same-spot memory long enough for that workflow.
const SAME_SPOT_MS = 10000

function isRepeatedPick(ids: string[], x: number, y: number, now: number): boolean {
  return (
    lastPick !== null &&
    lastPick.ids.length === ids.length &&
    // Selection rings/outlines can change hit order without changing the
    // actual candidates. Compare the set, not the incidental ray order.
    lastPick.ids.every((id) => ids.includes(id)) &&
    Math.abs(lastPick.x - x) <= SAME_SPOT_PX &&
    Math.abs(lastPick.y - y) <= SAME_SPOT_PX &&
    now - lastPick.time < SAME_SPOT_MS
  )
}

/** Whether the next click at this position should advance the candidate cycle. */
export function shouldCyclePick(candidates: PickCandidate[], x: number, y: number, now = Date.now()): boolean {
  return candidates.length > 1 && isRepeatedPick(candidates.map((candidate) => candidate.id), x, y, now)
}

/**
 * Chooses which candidate a click should select.
 *
 * A click on empty space picks the nearest object. Clicking the *same spot*
 * again cycles to the next object under the cursor, so overlapping items can
 * be reached one by one. `Alt+click` always cycles, regardless of where the
 * pointer is.
 */
export function choosePickId(
  candidates: PickCandidate[],
  selectedId: string | null,
  x: number,
  y: number,
  altKey: boolean,
  now = Date.now(),
): string | null {
  if (candidates.length === 0) {
    lastPick = null
    return null
  }
  const ids = candidates.map((candidate) => candidate.id)
  const repeat = shouldCyclePick(candidates, x, y, now)

  let next: string
  if ((altKey || repeat) && ids.length > 1) {
    const index = ids.indexOf(selectedId ?? '')
    next = ids[(index + 1 + ids.length) % ids.length]
  } else {
    next = selectedId && ids.includes(selectedId) ? selectedId : ids[0]
  }

  lastPick = { x, y, ids, time: now }
  return next
}

/** Forgets the "same spot" memory (used when the selection changes elsewhere). */
export function resetPickMemory() {
  lastPick = null
}
