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

/** User photo from a data URL (already cropped + downscaled by the cropper). */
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

/** Drop a cached photo texture and free its GPU memory. */
export function disposePhotoTexture(dataUrl: string | null | undefined) {
  if (!dataUrl) return
  const texture = textureCache.get(dataUrl)
  if (!texture) return
  textureCache.delete(dataUrl)
  texture.dispose()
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

/** Read a user image file, honouring EXIF orientation. */
export async function readImageFile(
  file: File,
): Promise<{ bitmap: ImageBitmap; url: string } | null> {
  if (!file.type.startsWith('image/')) return null
  try {
    const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' })
    return { bitmap, url: URL.createObjectURL(file) }
  } catch {
    return null
  }
}

export interface CropRect {
  x: number
  y: number
  width: number
  height: number
}

/** Crop `source` to `rect` (image pixels) and downscale to ≤ `maxEdge`. */
export function cropImage(
  source: ImageBitmap | HTMLImageElement | HTMLCanvasElement,
  rect: CropRect,
  maxEdge = MAX_PHOTO_EDGE,
): string {
  // HTMLImageElement.width is the *rendered* size — use the intrinsic size.
  const srcW = (source as HTMLImageElement).naturalWidth || source.width
  const srcH = (source as HTMLImageElement).naturalHeight || source.height

  // Clamp defensively — the cropper already keeps the rect inside the image.
  const x = Math.max(0, Math.min(rect.x, srcW - 1))
  const y = Math.max(0, Math.min(rect.y, srcH - 1))
  const width = Math.max(1, Math.min(rect.width, srcW - x))
  const height = Math.max(1, Math.min(rect.height, srcH - y))

  const scale = Math.min(1, maxEdge / Math.max(width, height))
  const outWidth = Math.max(1, Math.round(width * scale))
  const outHeight = Math.max(1, Math.round(height * scale))

  const canvas = document.createElement('canvas')
  canvas.width = outWidth
  canvas.height = outHeight
  const ctx = canvas.getContext('2d')!
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(source, x, y, width, height, 0, 0, outWidth, outHeight)

  let quality = 0.88
  let dataUrl = canvas.toDataURL('image/jpeg', quality)
  while (dataUrl.length > MAX_PHOTO_BYTES && quality > 0.45) {
    quality -= 0.12
    dataUrl = canvas.toDataURL('image/jpeg', quality)
  }
  return dataUrl
}
