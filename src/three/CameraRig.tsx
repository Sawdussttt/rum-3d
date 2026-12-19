import { OrbitControls } from '@react-three/drei'
import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib'
import { useRoomStore } from '../store/useRoomStore'

const ISO_TARGET = new THREE.Vector3(0, 1, 0)
const ISO_AZIMUTH = Math.PI / 4
const ISO_POLAR = 1.02
const ISO_RADIUS = 18

let resetHandler: (() => void) | null = null
/** Imperative camera reset used by the top bar button. */
export function resetCamera() {
  resetHandler?.()
}

export function CameraRig() {
  const controlsRef = useRef<OrbitControlsImpl>(null)
  const { camera, size } = useThree()
  const dragging = useRoomStore((state) => state.dragId !== null)

  const animation = useRef({
    active: false,
    t: 0,
    fromPos: new THREE.Vector3(),
    toPos: new THREE.Vector3(),
    fromTarget: new THREE.Vector3(),
    toTarget: new THREE.Vector3(),
    fromZoom: 1,
    toZoom: 1,
  })

  const fitZoom = () => Math.min(size.width / 9.4, size.height / 6.6)

  // keep the diorama framed when the canvas resizes
  useEffect(() => {
    const cam = camera as THREE.OrthographicCamera
    if (!cam.isOrthographicCamera) return
    cam.zoom = Math.max(30, fitZoom())
    cam.updateProjectionMatrix()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [size.width, size.height, camera])

  useEffect(() => {
    resetHandler = () => {
      const cam = camera as THREE.OrthographicCamera
      const anim = animation.current
      anim.fromPos.copy(cam.position)
      anim.fromZoom = cam.isOrthographicCamera ? cam.zoom : 1
      anim.fromTarget.copy(controlsRef.current?.target ?? ISO_TARGET)
      anim.toPos.set(
        ISO_TARGET.x + ISO_RADIUS * Math.sin(ISO_POLAR) * Math.sin(ISO_AZIMUTH),
        ISO_TARGET.y + ISO_RADIUS * Math.cos(ISO_POLAR),
        ISO_TARGET.z + ISO_RADIUS * Math.sin(ISO_POLAR) * Math.cos(ISO_AZIMUTH),
      )
      anim.toTarget.copy(ISO_TARGET)
      anim.toZoom = Math.max(30, fitZoom())
      anim.t = 0
      anim.active = true
    }
    return () => {
      resetHandler = null
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [camera, size.width, size.height])

  useFrame((_, delta) => {
    const anim = animation.current
    if (!anim.active) return
    anim.t = Math.min(1, anim.t + delta / 0.6)
    const eased = 1 - Math.pow(1 - anim.t, 3)
    const cam = camera as THREE.OrthographicCamera
    cam.position.lerpVectors(anim.fromPos, anim.toPos, eased)
    if (cam.isOrthographicCamera) {
      cam.zoom = anim.fromZoom + (anim.toZoom - anim.fromZoom) * eased
      cam.updateProjectionMatrix()
    }
    const controls = controlsRef.current
    if (controls) {
      controls.target.lerpVectors(anim.fromTarget, anim.toTarget, eased)
      controls.update()
    }
    if (anim.t >= 1) anim.active = false
  })

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enabled={!dragging}
      target={[ISO_TARGET.x, ISO_TARGET.y, ISO_TARGET.z]}
      enableRotate
      enableZoom
      enablePan={false}
      minPolarAngle={Math.PI / 6}
      maxPolarAngle={Math.PI / 2.2}
      minAzimuthAngle={0.06}
      maxAzimuthAngle={Math.PI / 2 - 0.06}
      minDistance={6}
      maxDistance={30}
      minZoom={40}
      maxZoom={280}
      enableDamping
      dampingFactor={0.08}
      rotateSpeed={0.6}
      zoomSpeed={0.8}
    />
  )
}
