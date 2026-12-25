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
 * If the nearest hit is not a placed object (the transform gizmo, the floor,
 * a wall…) the pick is rejected — clicking a gizmo handle must never cycle
 * the selection.
 */
const _raycaster = new THREE.Raycaster()

export function pickObjects(scene: THREE.Scene, ray: THREE.Ray): PickCandidate[] {
  _raycaster.ray.copy(ray)
  const hits = _raycaster.intersectObjects(scene.children, true)
  if (hits.length === 0) return []

  const first = hits[0]
  const firstId = objectIdOf(first.object)
  if (!firstId) return []

  const candidates: PickCandidate[] = []
  const seen = new Set<string>()
  for (const hit of hits) {
    const id = objectIdOf(hit.object)
    if (!id || seen.has(id)) continue
    seen.add(id)
    candidates.push({ id, distance: hit.distance })
  }
  return candidates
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
const SAME_SPOT_MS = 1200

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

  const repeat =
    lastPick !== null &&
    lastPick.ids.length === ids.length &&
    lastPick.ids.every((id, index) => id === ids[index]) &&
    Math.abs(lastPick.x - x) <= SAME_SPOT_PX &&
    Math.abs(lastPick.y - y) <= SAME_SPOT_PX &&
    now - lastPick.time < SAME_SPOT_MS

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
