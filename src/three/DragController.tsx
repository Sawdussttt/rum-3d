import { useEffect } from 'react'
import { useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { useRoomStore } from '../store/useRoomStore'
import { objectRefs } from './SceneObjectView'
import { DEFAULT_WALL_FIT, WALL_FIT, minObjectY, wallDepthOffset } from '../lib/roomBounds'

export const GRID_SNAP = 0.25

const snap = (value: number, step = GRID_SNAP) => Math.round(value / step) * step
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))

/**
 * Drags the selected object on the floor plane (or along its wall).
 * Pointer coordinates are converted to world space through the orthographic
 * camera's raycaster; positions are snapped to a 25 cm grid.
 *
 * Performance: during the drag the group is moved directly via ref
 * (`objectRefs`) — Zustand is NOT updated on every pointermove. The final
 * position is committed once on pointerup (single history entry).
 * Floor objects keep their current Y (height) while sliding on the floor
 * plane, so a lantern lifted to 1.5 m stays at 1.5 m while being dragged.
 */
export function DragController() {
  const { gl, camera, raycaster } = useThree()
  const dragId = useRoomStore((state) => state.dragId)
  const dragSource = useRoomStore((state) => state.dragSource)

  useEffect(() => {
    // Only drags that start on the object body are handled here. Gizmo drags
    // are owned by TransformControls, which moves the same group — letting both
    // run would fight over the position on every pointermove.
    if (!dragId || dragSource !== 'body') return
    const element = gl.domElement
    const floorPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0)
    const hit = new THREE.Vector3()
    const ndc = new THREE.Vector2()
    let moved = false
    let pending: { x: number; y: number; z: number } | null = null

    const handleMove = (event: PointerEvent) => {
      const state = useRoomStore.getState()
      const object = state.objects.find((item) => item.id === dragId)
      if (!object) return
      const group = objectRefs.get(dragId)
      if (!group) return

      const rect = element.getBoundingClientRect()
      ndc.set(((event.clientX - rect.left) / rect.width) * 2 - 1, -((event.clientY - rect.top) / rect.height) * 2 + 1)
      raycaster.setFromCamera(ndc, camera)

      if (object.mount === 'wall') {
        // Drag on a plane that sits one centimetre in front of the wall face,
        // so the pointer tracks the item instead of the wall slab. The plane
        // normal must point *into the room*: a Plane is single-sided, so
        // `ray.intersectPlane` would miss from the camera side otherwise.
        const depth = wallDepthOffset(object.type, object.scale)
        const normal =
          object.wall === 'left' ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 0, 1)
        const plane = new THREE.Plane().setFromNormalAndCoplanarPoint(
          normal,
          new THREE.Vector3(object.wall === 'left' ? depth : 0, 0, object.wall === 'left' ? 0 : depth),
        )
        if (!raycaster.ray.intersectPlane(plane, hit)) return
        if (!moved) {
          state.markDragMoved()
          moved = true
        }
        // Never below the model's own lowest vertex (a door's jambs reach
        // 1.15 m under its origin, so its floor limit is y = 1.15).
        const y = snap(clamp(hit.y, minObjectY(object), 2.55), 0.1)
        const fit = WALL_FIT[object.type] ?? DEFAULT_WALL_FIT
        const limit = 2.5 - fit.half * object.scale
        if (object.wall === 'left') {
          pending = { x: depth, y, z: snap(clamp(hit.z, -limit, limit)) }
        } else {
          pending = { x: snap(clamp(hit.x, -limit, limit)), y, z: depth }
        }
      } else {
        if (!raycaster.ray.intersectPlane(floorPlane, hit)) return
        if (!moved) {
          state.markDragMoved()
          moved = true
        }
        // Keep the object's height while sliding on the floor.
        pending = {
          x: snap(clamp(hit.x, -2.3, 2.3)),
          y: clamp(object.y, 0, 3),
          z: snap(clamp(hit.z, -2.3, 2.3)),
        }
      }
      if (pending) {
        group.position.set(pending.x, pending.y, pending.z)
        gl.shadowMap.needsUpdate = true
      }
    }

    const handleUp = () => {
      const state = useRoomStore.getState()
      if (pending && moved) {
        state.setObjectPosition(dragId, pending.x, pending.y, pending.z)
      }
      state.endDrag()
    }

    window.addEventListener('pointermove', handleMove)
    window.addEventListener('pointerup', handleUp)
    window.addEventListener('pointercancel', handleUp)
    document.body.style.cursor = 'grabbing'

    return () => {
      window.removeEventListener('pointermove', handleMove)
      window.removeEventListener('pointerup', handleUp)
      window.removeEventListener('pointercancel', handleUp)
      document.body.style.cursor = ''
    }
  }, [dragId, dragSource, gl, camera, raycaster])

  return null
}
