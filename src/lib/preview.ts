import { getTexturePreview } from '../three/textures/textureCache'
import type { BlendMode, SurfaceStyle } from '../types'

/**
 * 2D previews used across the UI (object thumbnails, colour chips, texture
 * cards). The canvas compositing mirrors the shader blend so the swatch is an
 * honest preview of the 3D result.
 */
const BLEND_TO_CANVAS: Record<BlendMode, GlobalCompositeOperation> = {
  normal: 'source-over',
  multiply: 'multiply',
  overlay: 'overlay',
  softlight: 'soft-light',
  luminosity: 'luminosity',
}

function setupCanvas(canvas: HTMLCanvasElement, size: number) {
  const dpr = Math.min(2, typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1)
  canvas.width = Math.round(size * dpr)
  canvas.height = Math.round(size * dpr)
  canvas.style.width = `${size}px`
  canvas.style.height = `${size}px`
  const ctx = canvas.getContext('2d')
  if (!ctx) return null
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  ctx.clearRect(0, 0, size, size)
  return ctx
}

export function paintMaterialSwatch(canvas: HTMLCanvasElement, style: SurfaceStyle, size = 96) {
  const ctx = setupCanvas(canvas, size)
  if (!ctx) return

  ctx.fillStyle = style.color
  ctx.fillRect(0, 0, size, size)

  const texture = style.texture.id ? getTexturePreview(style.texture.id) : null
  if (texture) {
    const pattern = ctx.createPattern(texture, 'repeat')
    if (pattern) {
      const tile = size / Math.max(1, Math.min(6, style.texture.scaleX))
      const factor = tile / texture.width
      const matrix = new DOMMatrix()
      matrix.scaleSelf(factor, factor)
      matrix.rotateSelf(style.texture.rotation)
      matrix.translateSelf(style.texture.offsetX * tile, style.texture.offsetY * tile)
      try {
        pattern.setTransform(matrix)
      } catch {
        /* Safari < 15 has no pattern.transform — ignore */
      }
      ctx.save()
      ctx.globalAlpha = Math.min(1, Math.max(0, style.texture.strength))
      ctx.globalCompositeOperation = BLEND_TO_CANVAS[style.texture.blend] ?? 'source-over'
      if (style.texture.blend === 'multiply') ctx.filter = 'brightness(1.85)'
      ctx.fillStyle = pattern
      ctx.fillRect(0, 0, size, size)
      ctx.restore()
    }
  }

  // gentle studio light so the chip reads as a material, not a flat colour
  const gradient = ctx.createLinearGradient(0, 0, size, size)
  gradient.addColorStop(0, 'rgba(255,255,255,0.12)')
  gradient.addColorStop(0.55, 'rgba(255,255,255,0)')
  gradient.addColorStop(1, 'rgba(0,0,0,0.18)')
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, size, size)
}

export function paintTextureThumb(canvas: HTMLCanvasElement, textureId: string, color?: string, size = 120) {
  const ctx = setupCanvas(canvas, size)
  if (!ctx) return
  const texture = getTexturePreview(textureId)
  if (!texture) return
  // draw two tiles so seams are not the only thing you see
  const half = size / 2
  ctx.drawImage(texture, 0, 0, half, half)
  ctx.drawImage(texture, half, 0, half, half)
  ctx.drawImage(texture, 0, half, half, half)
  ctx.drawImage(texture, half, half, half, half)

  if (color) {
    ctx.save()
    ctx.globalCompositeOperation = 'soft-light'
    ctx.globalAlpha = 0.85
    ctx.fillStyle = color
    ctx.fillRect(0, 0, size, size)
    ctx.restore()
    ctx.save()
    ctx.globalCompositeOperation = 'multiply'
    ctx.globalAlpha = 0.25
    ctx.fillStyle = color
    ctx.fillRect(0, 0, size, size)
    ctx.restore()
  }

  const gradient = ctx.createLinearGradient(0, 0, 0, size)
  gradient.addColorStop(0, 'rgba(255,255,255,0.08)')
  gradient.addColorStop(1, 'rgba(0,0,0,0.22)')
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, size, size)
}

export function paintIsometricPlaceholder(canvas: HTMLCanvasElement, color: string, size = 48) {
  const ctx = setupCanvas(canvas, size)
  if (!ctx) return
  ctx.fillStyle = color
  ctx.fillRect(0, 0, size, size)
}
