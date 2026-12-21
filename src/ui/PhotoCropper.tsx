import { useLayoutEffect, useRef, useState, type PointerEvent } from 'react'
import { X } from 'lucide-react'
import { cropImage, MAX_PHOTO_EDGE, type CropRect } from '../three/textures/artworkTextureCache'
import { useT } from '../i18n'

/**
 * Modal cropper. The crop rectangle always keeps the frame's aspect ratio,
 * can be dragged with mouse/touch, can never leave the photo, and starts
 * centred and as large as the photo allows (maximum quality).
 */

/** Largest rect with `aspect` (w/h) that fits into w×h, centred. */
export function fitCropRect(width: number, height: number, aspect: number): CropRect {
  let w = width
  let h = w / aspect
  if (h > height) {
    h = height
    w = h * aspect
  }
  return { x: (width - w) / 2, y: (height - h) / 2, width: w, height: h }
}

export function PhotoCropper({
  imageUrl,
  imageWidth,
  imageHeight,
  aspect,
  onCancel,
  onApply,
}: {
  /** Object URL used only for on-screen preview. */
  imageUrl: string
  imageWidth: number
  imageHeight: number
  /** frame width / frame height */
  aspect: number
  onCancel: () => void
  onApply: (dataUrl: string) => void
}) {
  const t = useT()
  const frameRef = useRef<HTMLDivElement>(null)
  const imgRef = useRef<HTMLImageElement>(null)
  const [scale, setScale] = useState(1) // screen px per image px
  const [rect, setRect] = useState<CropRect>(() => fitCropRect(imageWidth, imageHeight, aspect))
  const rectRef = useRef(rect)
  rectRef.current = rect
  const dragRef = useRef<{ pointerId: number; offsetX: number; offsetY: number } | null>(null)

  // Measure the rendered photo so the overlay and the crop rect line up.
  useLayoutEffect(() => {
    const node = imgRef.current
    if (!node) return
    const update = () => {
      const w = node.clientWidth
      const h = node.clientHeight
      if (w > 0 && h > 0) setScale(w / imageWidth)
    }
    update()
    const observer = new ResizeObserver(update)
    observer.observe(node)
    return () => observer.disconnect()
  }, [imageWidth, imageHeight, imageUrl])

  const clampRect = (next: CropRect): CropRect => ({
    ...next,
    x: Math.max(0, Math.min(next.x, imageWidth - next.width)),
    y: Math.max(0, Math.min(next.y, imageHeight - next.height)),
  })

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    const bounds = frameRef.current?.getBoundingClientRect()
    if (!bounds) return
    const px = ((event.clientX - bounds.left) / scale)
    const py = ((event.clientY - bounds.top) / scale)
    const current = rectRef.current
    const inside = px >= current.x && px <= current.x + current.width && py >= current.y && py <= current.y + current.height
    // dragging works from anywhere: if the press is outside, jump the box there
    const offsetX = inside ? px - current.x : -current.width / 2
    const offsetY = inside ? py - current.y : -current.height / 2
    dragRef.current = { pointerId: event.pointerId, offsetX, offsetY }
    event.currentTarget.setPointerCapture(event.pointerId)
    moveRectTo(px, py, offsetX, offsetY)
  }

  const moveRectTo = (px: number, py: number, offsetX: number, offsetY: number) => {
    const current = rectRef.current
    setRect(
      clampRect({
        ...current,
        x: px - offsetX,
        y: py - offsetY,
      }),
    )
  }

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current
    if (!drag || drag.pointerId !== event.pointerId) return
    const bounds = frameRef.current?.getBoundingClientRect()
    if (!bounds) return
    moveRectTo(
      (event.clientX - bounds.left) / scale,
      (event.clientY - bounds.top) / scale,
      drag.offsetX,
      drag.offsetY,
    )
  }

  const handlePointerUp = (event: PointerEvent<HTMLDivElement>) => {
    if (dragRef.current?.pointerId !== event.pointerId) return
    dragRef.current = null
    event.currentTarget.releasePointerCapture(event.pointerId)
  }

  const apply = () => {
    const node = imgRef.current
    if (!node) return
    onApply(cropImage(node, rect))
  }

  return (
    <div
      className="fixed inset-0 z-[90] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={t('cropper.title')}
      onClick={onCancel}
    >
      <div
        className="homi-panel w-full max-w-[720px] rounded-3xl border border-white/10 bg-shell-900/95 p-4 shadow-[0_30px_80px_rgba(0,0,0,0.6)]"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="mb-3 flex items-center justify-between gap-3">
          <h2 className="font-display text-[16px] text-cream-50">{t('cropper.title')}</h2>
          <button type="button" onClick={onCancel} className="icon-btn" aria-label={t('cropper.cancel')}>
            <X size={15} />
          </button>
        </div>

        <div
          ref={frameRef}
          className="relative touch-none select-none overflow-hidden rounded-2xl bg-shell-950"
          style={{ cursor: 'grab' }}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
        >
          <img
            ref={imgRef}
            src={imageUrl}
            alt=""
            draggable={false}
            className="block max-h-[56vh] w-full"
            style={{ objectFit: 'contain' }}
          />

          {/* the crop box; its huge shadow dims everything outside */}
          <div
            className="pointer-events-none absolute rounded-[4px] border-2 border-cream-50/90"
            style={{
              left: rect.x * scale,
              top: rect.y * scale,
              width: rect.width * scale,
              height: rect.height * scale,
              boxShadow: '0 0 0 9999px rgba(8,6,5,0.55)',
            }}
          >
            <span className="absolute left-1/2 top-1/2 h-px w-4 -translate-x-1/2 -translate-y-1/2 bg-cream-50/50" />
            <span className="absolute left-1/2 top-1/2 h-4 w-px -translate-x-1/2 -translate-y-1/2 bg-cream-50/50" />
          </div>
        </div>

        <p className="mt-2.5 text-[10.5px] leading-relaxed text-muted">
          {t('cropper.hint')} · {t('cropper.size', { edge: MAX_PHOTO_EDGE })}
        </p>

        <div className="mt-3 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-xl border border-white/10 bg-white/[0.03] px-4 py-2.5 text-[13px] text-cream-100/85 transition hover:border-white/20"
          >
            {t('cropper.cancel')}
          </button>
          <button
            type="button"
            onClick={apply}
            className="rounded-xl border border-ember-300/35 bg-ember-300/15 px-5 py-2.5 text-[13px] text-cream-50 transition hover:bg-ember-300/25"
          >
            {t('cropper.apply')}
          </button>
        </div>
      </div>
    </div>
  )
}

