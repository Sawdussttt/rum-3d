import { Suspense, useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Bloom, EffectComposer, Vignette } from '@react-three/postprocessing'
import * as THREE from 'three'
import { useRoomStore } from '../store/useRoomStore'
import { audioEngine } from '../audio/audioEngine'
import { catalog } from '../data/catalog'
import { palettes } from '../data/palettes'
import { roomPresets } from '../data/presets'
import { CATEGORIES, ZONES } from '../data/taxonomy'
import { modelRegistry } from '../three/models'
import { useSettingsStore } from '../store/useSettingsStore'
import { useUIStore } from '../store/useUIStore'
import { CameraRig } from './CameraRig'
import { DragController } from './DragController'
import { RendererSetup, SceneLights, useLightingPreset } from './Lights'
import { Room } from './Room'
import { PickCycleController, SceneObjects, SelectedTransformControls } from './SceneObjectView'
import { PickBadge } from './PickBadge'
import { checkRoomBounds, objectBounds, validateAndFitPreset } from '../lib/roomBounds'
import { pickObjects } from './picking'
import type { SceneObject } from '../types'
import { getHomiApi, responseError } from '../lib/electron'
import { registerSceneCapture } from '../lib/sceneCapture'

function SceneBackground() {
  const preset = useLightingPreset()
  return <color attach="background" args={[preset.background]} />
}

/**
 * Post-processing is only enabled for «Магия» (magical-dusk) and
 * «Уютный вечер» (cozy-fireplace). In all other presets there is no
 * EffectComposer at all — zero extra passes, which is the single biggest
 * FPS win on integrated graphics.
 */
function Effects() {
  const presetId = useRoomStore((state) => state.lighting.presetId)
  const bloom = useRoomStore((state) => state.lighting.bloom)
  const preset = useLightingPreset()

  const bloomEnabled = presetId === 'magical-dusk' || presetId === 'cozy-fireplace'
  if (!bloomEnabled) return null

  return (
    <EffectComposer multisampling={0} enableNormalPass={false}>
      <Bloom
        intensity={Math.max(0, bloom)}
        // High threshold: only genuinely bright emitters (flames, filaments)
        // bloom. Lower values turned every lit lampshade and white wall into a
        // giant white ball.
        luminanceThreshold={0.9}
        luminanceSmoothing={0.14}
        mipmapBlur
        radius={0.55}
      />
      <Vignette offset={0.22} darkness={preset.vignette} eskil={false} />
    </EffectComposer>
  )
}

/**
 * Shadows are static except while the user drags / rotates an object or
 * changes lighting. With `shadowMap.autoUpdate = false` we only flag
 * `needsUpdate` in those cases instead of re-rendering the shadow map
 * every frame.
 */
function ShadowUpdater() {
  const { gl } = useThree()
  const objects = useRoomStore((state) => state.objects)
  const lighting = useRoomStore((state) => state.lighting)
  const dragId = useRoomStore((state) => state.dragId)

  useEffect(() => {
    gl.shadowMap.needsUpdate = true
  }, [gl, objects, lighting])

  useFrame(() => {
    if (dragId) gl.shadowMap.needsUpdate = true
  })

  return null
}

/**
 * Exposes a tiny read-only handle on `window.__rum` so automated render
 * checks (CI) can inspect the scene without a human looking at the screen.
 * Never mutates anything.
 */
function DebugBridge() {
  const { gl, scene, camera } = useThree()
  useEffect(() => {
    const w = window as unknown as { __rum?: unknown }
    w.__rum = {
      gl,
      scene,
      camera,
      store: useRoomStore,
      ui: useUIStore,
      settings: useSettingsStore,
      audio: audioEngine,
      meta: () => ({
        catalog: catalog.length,
        presets: roomPresets.length,
        palettes: palettes.length,
        models: Object.keys(modelRegistry).length,
        zones: ZONES.length,
        categories: CATEGORIES.length,
      }),
      stats: () => {
        let meshes = 0
        let visibleMeshes = 0
        let hiddenMeshes = 0
        let zeroOpacity = 0
        let noMaterial = 0
        let artworkMeshes = 0
        const materials = new Set<string>()
        scene.traverse((obj) => {
          const mesh = obj as THREE.Mesh
          if (!mesh.isMesh) return
          meshes++
          if (!mesh.visible) {
            hiddenMeshes++
            return
          }
          visibleMeshes++
          const material = mesh.material as THREE.Material | undefined
          if (!material) {
            noMaterial++
            return
          }
          materials.add(material.type)
          if (material.opacity === 0) zeroOpacity++
          const cozy = (material as THREE.MeshStandardMaterial).userData?.cozy as
            | { uArtworkHasTex?: { value: number } }
            | undefined
          if ((cozy?.uArtworkHasTex?.value ?? 0) > 0.5) artworkMeshes++
        })
        return {
          meshes,
          visibleMeshes,
          hiddenMeshes,
          zeroOpacity,
          noMaterial,
          artworkMeshes,
          materialTypes: [...materials].sort(),
          programs: gl.info.programs?.length ?? 0,
          calls: gl.info.render.calls,
          triangles: gl.info.render.triangles,
          geometries: gl.info.memory.geometries,
          textures: gl.info.memory.textures,
          contextLost: gl.getContext().isContextLost(),
        }
      },
      THREE,
      fit: (objects: SceneObject[]) => {
        const result = validateAndFitPreset(objects)
        return {
          objects: result.objects,
          changed: result.changed,
          violations: result.report.violations,
        }
      },
      bounds: () => {
        const objects = useRoomStore.getState().objects
        return checkRoomBounds(objects)
      },
      objectBounds,
      /** Objects under a normalised device coordinate — used by the CI probe. */
      pickAt: (nx: number, ny: number) => {
        const raycaster = new THREE.Raycaster()
        raycaster.setFromCamera(new THREE.Vector2(nx, ny), camera)
        return pickObjects(scene, raycaster.ray).map((candidate) => candidate.id)
      },
    }
    return () => {
      delete (window as unknown as { __rum?: unknown }).__rum
    }
  }, [gl, scene, camera])
  return null
}

/** Expose only a small thumbnail, never the WebGL canvas itself. */
function CaptureBridge() {
  const { gl } = useThree()

  useEffect(
    () =>
      registerSceneCapture(() => {
        const source = gl.domElement
        if (!source.width || !source.height) return null
        const scale = Math.min(1, 640 / source.width, 360 / source.height)
        const canvas = document.createElement('canvas')
        canvas.width = Math.max(1, Math.round(source.width * scale))
        canvas.height = Math.max(1, Math.round(source.height * scale))
        const context = canvas.getContext('2d')
        if (!context) return null
        context.drawImage(source, 0, 0, canvas.width, canvas.height)
        return canvas.toDataURL('image/png')
      }),
    [gl],
  )

  return null
}

/** Renders one extra frame and exports the canvas as PNG. */
function ScreenshotBridge() {
  const { gl } = useThree()
  const tick = useUIStore((state) => state.screenshotTick)

  useEffect(() => {
    if (!tick) return
    const timer = window.setTimeout(() => {
      // preserveDrawingBuffer keeps the last composed frame readable, including
      // bloom + vignette, so no extra render pass is needed here.
      const dataUrl = gl.domElement.toDataURL('image/png')
      const stamp = new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-')
      const defaultName = `cozy-room-${stamp}`
      const api = getHomiApi()
      const notify = useUIStore.getState().notify

      if (!api) {
        // UI-only Vite debugging fallback; Electron always uses the native dialog.
        const link = document.createElement('a')
        link.download = `${defaultName}.png`
        link.href = dataUrl
        link.click()
        notify('PNG со сценой сохранён', 'success')
        return
      }

      void api.files
        .exportPng({ dataUrl, defaultName })
        .then((result) => {
          if (!result.ok) notify(`Не удалось сохранить PNG: ${responseError(result, 'unknown error')}`, 'warn')
          else if (!result.canceled) notify(`PNG сохранён: ${result.path ?? defaultName}`, 'success')
        })
        .catch((error: unknown) => notify(`Не удалось сохранить PNG: ${String(error)}`, 'warn'))
    }, 120)
    return () => window.clearTimeout(timer)
  }, [tick, gl])

  return null
}

export function Viewport() {
  const cameraSettings = useMemo(
    () => ({
      position: [9.6, 9.1, 9.6] as [number, number, number],
      zoom: 100,
      near: -80,
      far: 240,
    }),
    [],
  )
  const badgeRef = useRef<HTMLDivElement>(null)

  return (
    <div className="relative h-full w-full">
    <Canvas
      shadows
      orthographic
      frameloop="always"
      dpr={[1, 2]}
      gl={{ preserveDrawingBuffer: true, antialias: true, alpha: false, powerPreference: 'high-performance', stencil: false, depth: true }}
      performance={{ min: 0.5 }}
      camera={cameraSettings}
      onPointerMissed={() => useRoomStore.getState().clearSelection()}
      className="touch-none"
    >
      <SceneBackground />
      <RendererSetup />
      <SceneLights />
      <Suspense fallback={null}>
        <Room />
        <SceneObjects />
      </Suspense>
      <CameraRig />
      <DragController />
      <PickCycleController />
      <SelectedTransformControls />
      <Effects />
      <ShadowUpdater />
        <CaptureBridge />
        <ScreenshotBridge />
        <DebugBridge />
        <PickBadge target={badgeRef} />
      </Canvas>
      <div
        ref={badgeRef}
        className="pointer-events-none absolute z-20 hidden -translate-x-1/2 -translate-y-[130%] whitespace-nowrap rounded-full border border-ember-300/40 bg-shell-900/90 px-2.5 py-1 text-[10px] text-cream-100/90 shadow-panel backdrop-blur-md"
        style={{ display: 'none' }}
      />
    </div>
  )
}
