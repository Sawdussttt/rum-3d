import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import type { SurfaceStyle } from '../../types'
import { applySurfaceStyle, createCozyMaterial, type CozyMaterial } from './cozyMaterial'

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
): CozyMaterial {
  const material = useMemo(() => createCozyMaterial(), [])
  const transparentRef = useRef<boolean | null>(null)
  const sideRef = useRef<THREE.Side | null>(null)

  useLayoutEffect(() => {
    if (style) applySurfaceStyle(material, style)
    if (tint) material.color.multiply(new THREE.Color(tint))
    const transparent = opacity < 1
    material.opacity = opacity
    material.transparent = transparent
    material.depthWrite = !transparent
    material.side = side
    const needsUpdate = transparentRef.current !== transparent || sideRef.current !== side
    transparentRef.current = transparent
    sideRef.current = side
    if (needsUpdate) material.needsUpdate = true
  }, [material, style, tint, opacity, side])

  useEffect(() => () => material.dispose(), [material])

  return material
}
