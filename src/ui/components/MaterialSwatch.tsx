import { useEffect, useRef } from 'react'
import { paintMaterialSwatch, paintTextureThumb } from '../../lib/preview'
import type { SurfaceStyle } from '../../types'

export function MaterialSwatch({
  style,
  size = 64,
  className = '',
}: {
  style: SurfaceStyle
  size?: number
  className?: string
}) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    if (ref.current) paintMaterialSwatch(ref.current, style, size)
  }, [style, size])
  return (
    <canvas
      ref={ref}
      className={`block rounded-xl ring-1 ring-white/10 ${className}`}
      style={{ width: size, height: size }}
    />
  )
}

export function TextureThumb({
  textureId,
  color,
  size = 96,
  className = '',
  fill = false,
}: {
  textureId: string
  color?: string
  size?: number
  className?: string
  fill?: boolean
}) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    if (ref.current) paintTextureThumb(ref.current, textureId, color, size)
  }, [textureId, color, size])
  return (
    <canvas
      ref={ref}
      className={`block rounded-lg ${className}`}
      style={fill ? undefined : { width: size, height: size }}
    />
  )
}
