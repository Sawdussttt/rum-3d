import { Suspense, useEffect, useMemo } from 'react'
import { Canvas, useThree } from '@react-three/fiber'
import { Bloom, EffectComposer, Vignette } from '@react-three/postprocessing'
import { useRoomStore } from '../store/useRoomStore'
import { useUIStore } from '../store/useUIStore'
import { CameraRig } from './CameraRig'
import { DragController } from './DragController'
import { RendererSetup, SceneLights, useLightingPreset } from './Lights'
import { Room } from './Room'
import { SceneObjects } from './SceneObjectView'

function SceneBackground() {
  const preset = useLightingPreset()
  return <color attach="background" args={[preset.background]} />
}

function Effects() {
  const bloom = useRoomStore((state) => state.lighting.bloom)
  const preset = useLightingPreset()

  return (
    <EffectComposer multisampling={4} enableNormalPass={false}>
      <Bloom
        intensity={Math.max(0, bloom)}
        luminanceThreshold={0.72}
        luminanceSmoothing={0.28}
        mipmapBlur
        radius={0.72}
      />
      <Vignette offset={0.22} darkness={preset.vignette} eskil={false} />
    </EffectComposer>
  )
}

/** Renders one extra frame and downloads the canvas as PNG. */
function ScreenshotBridge() {
  const { gl } = useThree()
  const tick = useUIStore((state) => state.screenshotTick)

  useEffect(() => {
    if (!tick) return
    const timer = window.setTimeout(() => {
      // preserveDrawingBuffer keeps the last composed frame readable, including
      // bloom + vignette, so no extra render pass is needed here.
      const dataUrl = gl.domElement.toDataURL('image/png')
      const link = document.createElement('a')
      const stamp = new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-')
      link.download = `cozy-room-${stamp}.png`
      link.href = dataUrl
      link.click()
      useUIStore.getState().notify('PNG со сценой сохранён', 'success')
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

  return (
    <Canvas
      shadows
      orthographic
      dpr={[1, 1.85]}
      gl={{ preserveDrawingBuffer: true, antialias: true, alpha: false, powerPreference: 'high-performance' }}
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
      <Effects />
      <ScreenshotBridge />
    </Canvas>
  )
}
