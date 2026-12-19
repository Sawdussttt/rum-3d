import * as THREE from 'three'
import { getTextureDef } from '../../data/textures'
import { textureGenerators } from './generators'

/**
 * Canvas + GPU texture cache. Textures are generated lazily (they are pure
 * functions of kind/seed), shared between all materials and also reused by the
 * HTML preview swatches in the UI.
 */

const canvasCache = new Map<string, HTMLCanvasElement>()
const gpuCache = new Map<string, THREE.Texture>()

/** Colour used when a part has no texture — a valid 1×1 sampler fallback. */
let whitePixel: THREE.DataTexture | null = null
export function getWhitePixel(): THREE.DataTexture {
  if (!whitePixel) {
    whitePixel = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1)
    whitePixel.needsUpdate = true
  }
  return whitePixel
}

export function getTextureCanvas(id: string, size = 512): HTMLCanvasElement | null {
  const def = getTextureDef(id)
  if (!def) return null
  const key = `${id}:${size}`
  const cached = canvasCache.get(key)
  if (cached) return cached
  const generator = textureGenerators[def.kind]
  const canvas = generator(size, def.seed)
  canvasCache.set(key, canvas)
  return canvas
}

/** Small preview bitmap (cheap to generate, used by swatches). */
export function getTexturePreview(id: string): HTMLCanvasElement | null {
  return getTextureCanvas(id, 128)
}

export function getThreeTexture(id: string | null): THREE.Texture | null {
  if (!id) return null
  const cached = gpuCache.get(id)
  if (cached) return cached
  const canvas = getTextureCanvas(id, 512)
  if (!canvas) return null
  const texture = new THREE.CanvasTexture(canvas)
  texture.wrapS = THREE.RepeatWrapping
  texture.wrapT = THREE.RepeatWrapping
  // No tone-mapping / colour-space conversion: the shader reads raw luminance.
  texture.colorSpace = THREE.NoColorSpace
  texture.anisotropy = 4
  texture.minFilter = THREE.LinearMipmapLinearFilter
  texture.magFilter = THREE.LinearFilter
  texture.generateMipmaps = true
  texture.needsUpdate = true
  gpuCache.set(id, texture)
  return texture
}

export function getTextureAverage(id: string): number {
  const canvas = getTextureCanvas(id, 64)
  if (!canvas) return 0.5
  const ctx = canvas.getContext('2d')!
  const data = ctx.getImageData(0, 0, 64, 64).data
  let sum = 0
  for (let i = 0; i < data.length; i += 4) sum += data[i]
  return sum / (data.length / 4) / 255
}
