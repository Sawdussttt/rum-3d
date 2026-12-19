import { useEffect } from 'react'
import { useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { useRoomStore } from '../store/useRoomStore'

export const GRID_SNAP = 0.25
const WALL_OFFSET = 2.42

const snap = (value: number, step = GRID_SNAP) => Math.round(value / step) * step
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))

/**
 * Drags the selected object on the floor plane (or along its wall).
 * Pointer coordinates are converted to world space through the orthographic
 * camera's raycaster; positions are snapped to a 25 cm grid.
 */
export function DragController() {
  const { gl, camera, raycaster } = useThree()
  const dragId = useRoomStore((state) => state.dragId)

  useEffect(() => {
    if (!dragId) return
    const element = gl.domElement
    const floorPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0)
    const backWallPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), WALL_OFFSET)
    const leftWallPlane = new THREE.Plane(new THREE.Vector3(1, 0, 0), WALL_OFFSET)
    const hit = new THREE.Vector3()
    const ndc = new THREE.Vector2()
    let moved = false

    const handleMove = (event: PointerEvent) => {
      const state = useRoomStore.getState()
      const object = state.objects.find((item) => item.id === dragId)
      if (!object) return

      const rect = element.getBoundingClientRect()
      ndc.set(((event.clientX - rect.left) / rect.width) * 2 - 1, -((event.clientY - rect.top) / rect.height) * 2 + 1)
      raycaster.setFromCamera(ndc, camera)

      if (object.mount === 'wall') {
        const plane = object.wall === 'left' ? leftWallPlane : backWallPlane
        if (!raycaster.ray.intersectPlane(plane, hit)) return
        if (!moved) {
          state.markDragMoved()
          moved = true
        }
        const y = snap(clamp(hit.y, 0.6, 2.55), 0.1)
        if (object.wall === 'left') {
          state.dragObjectTo(-WALL_OFFSET, y, snap(clamp(hit.z, -2.05, 2.05)))
        } else {
          state.dragObjectTo(snap(clamp(hit.x, -2.05, 2.05)), y, -WALL_OFFSET)
        }
      } else {
        if (!raycaster.ray.intersectPlane(floorPlane, hit)) return
        if (!moved) {
          state.markDragMoved()
          moved = true
        }
        state.dragObjectTo(snap(clamp(hit.x, -2.3, 2.3)), 0, snap(clamp(hit.z, -2.3, 2.3)))
      }
    }

    const handleUp = () => {
      useRoomStore.getState().endDrag()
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
  }, [dragId, gl, camera, raycaster])

  return null
}
