import { useEffect, useMemo, useRef, type RefObject } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { useRoomStore } from '../store/useRoomStore'
import { useSettingsStore } from '../store/useSettingsStore'
import { useUIStore } from '../store/useUIStore'
import { pickObjects } from './picking'

function plural(n: number): string {
  const mod10 = n % 10
  const mod100 = n % 100
  if (mod10 === 1 && mod100 !== 11) return 'объект'
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return 'объекта'
  return 'объектов'
}

/**
 * Small cursor badge shown when the pointer sits on more than one object.
 * Updates the DOM node directly from `useFrame` (throttled) — no React
 * re-render at pointer rate.
 */
export function PickBadge({ target }: { target: RefObject<HTMLDivElement | null> }) {
  const { gl } = useThree()
  const ray = useMemo(() => new THREE.Ray(), [])
  const last = useRef(-1)

  useEffect(() => {
    const element = gl.domElement
    const hide = () => {
      const node = target.current
      if (node) node.style.display = 'none'
    }
    element.addEventListener('pointerleave', hide)
    return () => element.removeEventListener('pointerleave', hide)
  }, [gl, target])

  useFrame((state) => {
    const node = target.current
    if (!node) return
    if (state.clock.elapsedTime - last.current < 0.12) return
    last.current = state.clock.elapsedTime

    const ui = useUIStore.getState()
    const settings = useSettingsStore.getState()
    if (useRoomStore.getState().dragId || ui.helpOpen || settings.menuOpen) {
      node.style.display = 'none'
      return
    }

    // `state.*` (not a useThree() snapshot) so the pointer is always current.
    state.raycaster.setFromCamera(state.pointer, state.camera)
    ray.copy(state.raycaster.ray)
    const candidates = pickObjects(state.scene, ray)
    if (candidates.length < 2) {
      node.style.display = 'none'
      return
    }

    const rect = gl.domElement.getBoundingClientRect()
    node.style.display = 'block'
    node.style.left = `${(state.pointer.x * 0.5 + 0.5) * rect.width}px`
    node.style.top = `${(-state.pointer.y * 0.5 + 0.5) * rect.height}px`
    node.textContent = `${candidates.length} ${plural(candidates.length)} под курсором · клик — переключить`
  })

  return null
}
