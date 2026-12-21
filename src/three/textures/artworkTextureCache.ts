import * as THREE from 'three'
import { getArtworkCanvas } from './artworks'

/**
 * Cache for painting pictures: 10 built-in designs plus user photos.
 * Photos are always downscaled to `MAX_PHOTO_EDGE` so the scene (and the JSON
 * export) stays light.
 */
export const MAX_PHOTO_EDGE = 480

const MAX_PHOTO_BYTES = 600 * 1024

const textureCache = new Map<string, THREE.Texture>()

function makeTexture(canvas: HTMLCanvasElement): THREE.Texture {
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 4
  texture.minFilter = THREE.LinearMipmapLinearFilter
  texture.magFilter = THREE.LinearFilter
  texture.generateMipmaps = true
  texture.needsUpdate = true
  return texture
}

/** Built-in design by id (e.g. "forest"). */
export function getArtworkTexture(designId: string): THREE.Texture | null {
  const cached = textureCache.get(designId)
  if (cached) return cached
  const canvas = getArtworkCanvas(designId)
  if (!canvas) return null
  const texture = makeTexture(canvas)
  textureCache.set(designId, texture)
  return texture
}

/** User photo from a data URL (already downscaled by `loadPhotoFile`). */
export function getPhotoTexture(dataUrl: string): THREE.Texture | null {
  const cached = textureCache.get(dataUrl)
  if (cached) return cached
  const image = new Image()
  image.onload = () => {
    const texture = makeTexture(imageToCanvas(image))
    textureCache.set(dataUrl, texture)
    // Notify React that the texture is ready (the material re-reads it).
    window.dispatchEvent(new CustomEvent('homi-photo-ready', { detail: dataUrl }))
  }
  image.src = dataUrl
  return null
}

function imageToCanvas(image: HTMLImageElement): HTMLCanvasElement {
  const scale = Math.min(1, MAX_PHOTO_EDGE / Math.max(image.width, image.height))
  const width = Math.max(1, Math.round(image.width * scale))
  const height = Math.max(1, Math.round(image.height * scale))
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')!
  ctx.drawImage(image, 0, 0, width, height)
  return canvas
}

/**
 * Read a user image file, downscale it to ≤ 480 px and return a data URL.
 * Returns null when the file is not an image.
 */
export async function loadPhotoFile(file: File): Promise<string | null> {
  if (!file.type.startsWith('image/')) return null
  const objectUrl = URL.createObjectURL(file)
  try {
    const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' })
    const scale = Math.min(1, MAX_PHOTO_EDGE / Math.max(bitmap.width, bitmap.height))
    const width = Math.max(1, Math.round(bitmap.width * scale))
    const height = Math.max(1, Math.round(bitmap.height * scale))
    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    const ctx = canvas.getContext('2d')!
    ctx.drawImage(bitmap, 0, 0, width, height)
    bitmap.close()

    // Drop quality until the payload is comfortably small.
    let quality = 0.86
    let dataUrl = canvas.toDataURL('image/jpeg', quality)
    while (dataUrl.length > MAX_PHOTO_BYTES && quality > 0.45) {
      quality -= 0.12
      dataUrl = canvas.toDataURL('image/jpeg', quality)
    }
    return dataUrl
  } catch {
    return null
  } finally {
    URL.revokeObjectURL(objectUrl)
  }
}
