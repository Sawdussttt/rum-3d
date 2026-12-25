import { useEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { kelvinToColor, lightingById, lightingPresets } from '../data/lighting'
import { useRoomStore } from '../store/useRoomStore'
import type { SceneObject } from '../types'
import { INNER_HALF } from '../lib/roomBounds'

export function useLightingPreset() {
  const presetId = useRoomStore((state) => state.lighting.presetId)
  return lightingById.get(presetId) ?? lightingPresets[0]
}

function anchorOf(object: SceneObject): { x: number; y: number; z: number } {
  // Anchor on the inner wall face (just inside it) so the sun ray really
  // crosses the window instead of stopping inside the wall slab.
  if (object.wall === 'left') return { x: -INNER_HALF + 0.05, y: object.y, z: object.z }
  return { x: object.x, y: object.y, z: -INNER_HALF + 0.05 }
}

function FlickeringLight({
  position,
  color,
  intensity,
  distance,
  speed = 7,
  seed = 0,
}: {
  position: [number, number, number]
  color: string
  intensity: number
  distance: number
  speed?: number
  seed?: number
}) {
  const ref = useRef<THREE.PointLight>(null)
  useFrame((state) => {
    if (!ref.current) return
    const t = state.clock.elapsedTime * speed + seed
    ref.current.intensity = intensity * (0.84 + Math.sin(t) * 0.1 + Math.sin(t * 2.7 + 1.3) * 0.06)
  })
  return <pointLight ref={ref} position={position} color={color} intensity={intensity} distance={distance} decay={2} castShadow={false} />
}

/**
 * Fireplace glow.
 *
 * A point light sitting in the firebox radiates in every direction, so it
 * lit the wall (and the masonry around it) even when the fireplace was pushed
 * against it. A spotlight aimed along the fireplace's own front direction
 * keeps the light inside the room: it follows the object when it is moved or
 * rotated, but can never shine through the wall behind it.
 *
 * No shadow map — the single directional light stays the only shadow caster.
 */
function FireplaceLight({ fireplace, intensity }: { fireplace: SceneObject; intensity: number }) {
  const ref = useRef<THREE.SpotLight>(null)
  // Three.js only updates a SpotLight target's world matrix when that target
  // is part of the scene graph. Keeping it as a primitive (rather than using
  // `target-position` alone) makes the cone actually follow the fireplace.
  const target = useMemo(() => new THREE.Object3D(), [])
  const radians = (fireplace.rotation * Math.PI) / 180
  const scale = fireplace.scale
  // local +Z is the firebox opening (hearth and flames face +Z)
  const sin = Math.sin(radians)
  const cos = Math.cos(radians)
  const targetPosition: [number, number, number] = [
    fireplace.x + sin * 2.6,
    0.1,
    fireplace.z + cos * 2.6,
  ]

  useFrame((state) => {
    if (!ref.current) return
    const t = state.clock.elapsedTime * 7
    ref.current.intensity = intensity * (0.84 + Math.sin(t) * 0.1 + Math.sin(t * 2.7 + 1.3) * 0.06)
  })

  return (
    <>
      <primitive object={target} position={targetPosition} />
      <spotLight
        ref={ref}
        target={target}
        position={[fireplace.x + sin * 0.42 * scale, 0.55 * scale, fireplace.z + cos * 0.42 * scale]}
        color="#ff9548"
        intensity={intensity}
        distance={4.2}
        angle={0.95}
        penumbra={0.95}
        decay={2}
        castShadow={false}
      />
    </>
  )
}

/** Tone mapping, shadow settings and a soft procedural environment. */
export function RendererSetup() {
  const { gl, scene } = useThree()
  const preset = useLightingPreset()
  const lighting = useRoomStore((state) => state.lighting)

  useEffect(() => {
    gl.toneMapping = THREE.ACESFilmicToneMapping
    gl.shadowMap.enabled = true
    gl.shadowMap.type = THREE.PCFSoftShadowMap
    // Static shadow map: re-rendered only via `needsUpdate` (see ShadowUpdater).
    gl.shadowMap.autoUpdate = false
    gl.shadowMap.needsUpdate = true
  }, [gl])

  useEffect(() => {
    gl.toneMappingExposure = preset.exposure
  }, [gl, preset.exposure])

  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl)
    const environment = new RoomEnvironment()
    const renderTarget = pmrem.fromScene(environment, 0.04)
    scene.environment = renderTarget.texture
    pmrem.dispose()
    return () => {
      scene.environment = null
      renderTarget.dispose()
    }
  }, [gl, scene])

  useEffect(() => {
    scene.environmentIntensity = preset.envIntensity * (0.6 + lighting.intensity * 0.4)
  }, [scene, preset.envIntensity, lighting.intensity])

  return null
}

export function SceneLights() {
  const { gl } = useThree()
  const shadowMapSize = useMemo(() => {
    const deviceMemory = typeof navigator === 'undefined'
      ? undefined
      : (navigator as Navigator & { deviceMemory?: number }).deviceMemory
    const lowMemoryGPU = gl.capabilities.maxTextureSize < 4096
    const lowDeviceMemory = deviceMemory !== undefined && deviceMemory <= 4
    return lowMemoryGPU || lowDeviceMemory ? 512 : 1024
  }, [gl])
  const objects = useRoomStore((state) => state.objects)
  const lighting = useRoomStore((state) => state.lighting)
  const preset = useLightingPreset()

  const kelvinColor = useMemo(() => kelvinToColor(lighting.kelvin), [lighting.kelvin])

  const windowObject = useMemo(() => objects.find((o) => o.type.startsWith('window-')), [objects])
  const fireplaces = useMemo(() => objects.filter((o) => o.type === 'fireplace'), [objects])
  const lamps = useMemo(
    () => objects.filter((o) => o.type === 'floor-lamp' || o.type === 'desk-lamp' || o.type === 'lantern'),
    [objects],
  )
  const cauldrons = useMemo(() => objects.filter((o) => o.type === 'cauldron' || o.type === 'crystals'), [objects])
  const candles = useMemo(() => objects.filter((o) => o.type === 'candles'), [objects])

  const anchor = windowObject ? anchorOf(windowObject) : { x: -0.4, y: 2.1, z: -2.34 }
  const sunColor = preset.sunColor ?? kelvinColor
  const sunIntensity = preset.sun * lighting.intensity * (lighting.windowLight ? 1 : 0.3)
  const sunPosition: [number, number, number] =
    windowObject?.wall === 'left' ? [-6.5, 6.4, anchor.z] : [anchor.x, 6.4, -6.5]

  const ambient = preset.ambient * lighting.intensity
  const fill = preset.fill * lighting.intensity

  return (
    <group>
      <ambientLight intensity={ambient} color={kelvinColor} />
      <hemisphereLight args={[kelvinColor, '#3a2a1f', fill]} />

      {/* key light through the window — the ONLY shadow-casting light */}
      <directionalLight
        position={sunPosition}
        intensity={sunIntensity}
        color={sunColor}
        castShadow={lighting.windowLight}
        shadow-mapSize-width={shadowMapSize}
        shadow-mapSize-height={shadowMapSize}
        shadow-camera-left={-5.5}
        shadow-camera-right={5.5}
        shadow-camera-top={5.5}
        shadow-camera-bottom={-5.5}
        shadow-camera-near={0.5}
        shadow-camera-far={30}
        shadow-bias={-0.0006}
        shadow-normalBias={0.025}
        shadow-radius={0.6 + lighting.shadows * 7}
      />

      {/* cool/warm fill from the camera side so silhouettes stay readable */}
      <directionalLight position={[6, 4.5, 7]} intensity={fill * 0.8} color={preset.fillColor} castShadow={false} />

      {/* bounce right inside the window */}
      {lighting.windowLight && (
        <pointLight
          position={[windowObject?.wall === 'left' ? -1.9 : anchor.x, anchor.y, windowObject?.wall === 'left' ? anchor.z : -1.95]}
          intensity={preset.sun * 0.5 * lighting.intensity}
          color={sunColor}
          distance={5}
          decay={2}
          castShadow={false}
        />
      )}

      {lighting.fireplaceLight &&
        fireplaces.map((fireplace) => (
          <FireplaceLight key={fireplace.id} fireplace={fireplace} intensity={3.2 * lighting.intensity} />
        ))}

      {lighting.lampLight &&
        lamps.map((lamp) => {
          // Desk lamps sit on a table (low, tight pool of light); floor lamps
          // and paper lanterns hang high and wash a wider area.
          const kind = lamp.type === 'desk-lamp' ? 'desk' : lamp.type === 'lantern' ? 'lantern' : 'floor'
          // The lantern's paper body hangs 0.12 m *under* its wall hook, so
          // the light belongs at the paper — not at the bracket above it.
          const height = kind === 'desk' ? 0.42 : kind === 'lantern' ? -0.12 : 1.5
          const intensity = (kind === 'desk' ? 1.2 : kind === 'lantern' ? 1.4 : 2.0) * lighting.intensity
          const distance = kind === 'desk' ? 2.6 : kind === 'lantern' ? 2.8 : 4
          const color = lamp.type === 'lantern' ? '#ff9d6b' : '#ffcb8c'
          return (
            <pointLight
              key={lamp.id}
              position={[lamp.x, lamp.y + height * lamp.scale, lamp.z]}
              color={color}
              intensity={intensity}
              distance={distance}
              decay={2}
              castShadow={false}
            />
          )
        })}

      {lighting.lampLight &&
        candles.map((candle) => (
          <FlickeringLight
            key={candle.id}
            position={[candle.x, candle.y + 0.34 * candle.scale, candle.z]}
            color="#ffb877"
            intensity={0.5 * lighting.intensity}
            distance={1.8}
            speed={9}
            seed={candle.x}
          />
        ))}

      {lighting.cauldronLight &&
        cauldrons.map((cauldron) => (
          <pointLight
            key={cauldron.id}
            position={[cauldron.x, 0.95, cauldron.z]}
            color="#4ce0a8"
            intensity={1.6 * lighting.intensity}
            distance={2.8}
            decay={2}
            castShadow={false}
          />
        ))}
    </group>
  )
}
