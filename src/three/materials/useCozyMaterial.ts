import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import type { SurfaceStyle } from '../../types'
import { applySurfaceStyle, createCozyMaterial, setArtwork, type CozyMaterial } from './cozyMaterial'
import { getArtworkTexture, getPhotoTexture } from '../textures/artworkTextureCache'

/**
 * Resolves the picture shown on a painting part. Built-in designs resolve
 * synchronously; a user photo resolves once its `Image` has decoded (the
 * cache dispatches `homi-photo-ready`).
 */
function useArtworkTexture(style: SurfaceStyle | undefined): THREE.Texture | null {
  const artworkId = style?.artworkId ?? null
  const photo = style?.photo ?? null
  const key = photo ?? artworkId
  const [texture, setTexture] = useState<THREE.Texture | null>(null)

  useEffect(() => {
    setTexture(null)
    if (!key) return
    const direct = photo ? getPhotoTexture(photo) : getArtworkTexture(artworkId as string)
    if (direct) {
      setTexture(direct)
      return
    }
    const handleReady = (event: Event) => {
      const detail = (event as CustomEvent<string>).detail
      if (detail !== key) return
      const resolved = photo ? getPhotoTexture(photo) : getArtworkTexture(artworkId as string)
      if (resolved) setTexture(resolved)
    }
    window.addEventListener('homi-photo-ready', handleReady)
    return () => window.removeEventListener('homi-photo-ready', handleReady)
  }, [key, photo, artworkId])

  return texture
}

/**
 * Creates (and owns) a CozyMaterial for a single sub-mesh.
 * Style updates are pushed straight into uniforms/color — the shader is never
 * recompiled, which keeps colour picking and texture scrubbing at 60 fps.
 */
export function useCozyMaterial(
  style: SurfaceStyle | undefined,
  tint?: string,
  opacity = 1,
  side: THREE.Side = THREE.FrontSide,
  /** Emissive strength — used by lit fabrics (lampshades, lantern paper). */
  glowIntensity = 0,
  glowColor?: string,
): CozyMaterial {
  const material = useMemo(() => createCozyMaterial(), [])
  const transparentRef = useRef<boolean | null>(null)
  const sideRef = useRef<THREE.Side | null>(null)
  const artwork = useArtworkTexture(style)

  useLayoutEffect(() => {
    if (style) applySurfaceStyle(material, style)
    if (tint) material.color.multiply(new THREE.Color(tint))
    const transparent = opacity < 1
    material.opacity = opacity
    material.transparent = transparent
    material.depthWrite = !transparent
    material.side = side
    // Emissive follows the part colour, so recolouring a lit shade updates the
    // glow too. Kept well under 1 so the bloom threshold is never crossed.
    material.emissive.set(glowColor ?? style?.color ?? '#000000')
    material.emissiveIntensity = glowIntensity
    const needsUpdate = transparentRef.current !== transparent || sideRef.current !== side
    transparentRef.current = transparent
    sideRef.current = side
    if (needsUpdate) material.needsUpdate = true
  }, [material, style, tint, opacity, side, glowIntensity, glowColor])

  // Pictures are applied after the base style so the tint never darkens them.
  useEffect(() => {
    setArtwork(material, artwork, 0.9)
  }, [material, artwork])

  useEffect(() => () => material.dispose(), [material])

  return material
}
