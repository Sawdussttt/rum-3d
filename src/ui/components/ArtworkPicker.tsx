import { useRef, useState } from 'react'
import { ImagePlus, RotateCcw } from 'lucide-react'
import { ARTWORK_DESIGNS, getArtworkCanvas } from '../../three/textures/artworks'
import { disposePhotoTexture, readImageFile } from '../../three/textures/artworkTextureCache'
import { getCatalogItem } from '../../data/catalog'
import { getHomiApi, responseError } from '../../lib/electron'
import { useRoomStore } from '../../store/useRoomStore'
import { useUIStore } from '../../store/useUIStore'
import { useT } from '../../i18n'
import { PhotoCropper } from '../PhotoCropper'

/**
 * Picture picker for the «Картина» object: built-in designs plus a user photo.
 * Electron uses a native file dialog; the input is only the Vite UI fallback.
 * The crop rectangle always keeps the frame's aspect ratio.
 */
export function ArtworkPicker({ objectId }: { objectId: string }) {
  const t = useT()
  const object = useRoomStore((state) => state.objects.find((item) => item.id === objectId))
  const setObjectPartArtwork = useRoomStore((state) => state.setObjectPartArtwork)
  const notify = useUIStore((state) => state.notify)
  const fileRef = useRef<HTMLInputElement>(null)
  const [cropper, setCropper] = useState<{ url: string; width: number; height: number } | null>(null)

  if (!object) return null
  const style = object.parts.canvas
  if (!style) return null

  const catalogItem = getCatalogItem(object.type)
  const aspect = catalogItem?.parts.find((part) => part.id === 'canvas')?.artworkAspect ?? 4 / 3
  const activeId = style.photo ? '__photo' : style.artworkId ?? null

  const pick = (artworkId: string) => {
    setObjectPartArtwork(objectId, 'canvas', { artworkId, photo: null })
  }

  const reset = () => {
    disposePhotoTexture(style.photo)
    setObjectPartArtwork(objectId, 'canvas', { artworkId: null, photo: null })
  }

  const openCropper = async (file: File) => {
    const loaded = await readImageFile(file)
    if (!loaded) {
      notify(t('artwork.readError'), 'warn')
      return
    }
    setCropper({ url: loaded.url, width: loaded.bitmap.width, height: loaded.bitmap.height })
  }

  const choosePhoto = async () => {
    const api = getHomiApi()
    if (!api) {
      fileRef.current?.click()
      return
    }
    try {
      const result = await api.files.chooseImage()
      if (!result.ok) {
        notify(responseError(result, t('artwork.readError')), 'warn')
        return
      }
      if (result.canceled || !result.dataUrl) return
      // Data URLs stay inside the renderer; no filesystem path or Node API is
      // exposed to the cropper.
      const response = await fetch(result.dataUrl)
      const blob = await response.blob()
      const file = new File([blob], result.name || 'photo', { type: blob.type || 'image/jpeg' })
      await openCropper(file)
    } catch {
      notify(t('artwork.readError'), 'warn')
    }
  }

  const closeCropper = () => {
    if (cropper) URL.revokeObjectURL(cropper.url)
    setCropper(null)
  }

  const applyCrop = (dataUrl: string) => {
    disposePhotoTexture(style.photo)
    setObjectPartArtwork(objectId, 'canvas', { artworkId: null, photo: dataUrl })
    notify(t('artwork.added'), 'success')
    closeCropper()
  }

  return (
    <div>
      <div className="grid grid-cols-3 gap-2">
        {ARTWORK_DESIGNS.map((design) => {
          const active = activeId === design.id
          return (
            <button
              key={design.id}
              type="button"
              onClick={() => pick(design.id)}
              title={design.name}
              className={`group overflow-hidden rounded-lg border text-left transition ${
                active
                  ? 'border-ember-400/70 ring-1 ring-ember-400/30'
                  : 'border-white/[0.08] hover:border-white/25'
              }`}
            >
              <span className="block aspect-[4/3] w-full bg-shell-800">
                <canvas
                  ref={(node) => {
                    if (!node) return
                    const source = getArtworkCanvas(design.id)
                    if (!source) return
                    const ctx = node.getContext('2d')
                    if (!ctx) return
                    node.width = source.width
                    node.height = source.height
                    ctx.drawImage(source, 0, 0)
                  }}
                  className="h-full w-full object-cover"
                />
              </span>
              <span className="block truncate px-1.5 py-1 text-[9.5px] leading-tight text-cream-100/75">
                {design.name}
              </span>
            </button>
          )
        })}
      </div>

      <div className="mt-3 flex items-center gap-2">
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(event) => {
            const file = event.target.files?.[0]
            if (file) void openCropper(file)
            event.target.value = ''
          }}
        />
        <button
          type="button"
          onClick={() => void choosePhoto()}
          className={`flex flex-1 items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-[12px] transition ${
            activeId === '__photo'
              ? 'border-ember-400/60 bg-ember-400/10 text-cream-50'
              : 'border-white/10 bg-white/[0.03] text-cream-100/85 hover:border-white/25'
          }`}
        >
          <ImagePlus size={14} className="text-ember-300" />
          {t('artwork.upload')}
        </button>
        <button type="button" onClick={reset} className="icon-btn" title={t('artwork.reset')}>
          <RotateCcw size={14} />
        </button>
      </div>

      {style.photo && (
        <div className="mt-2 overflow-hidden rounded-lg border border-ember-400/40">
          <img src={style.photo} alt="" className="aspect-[4/3] w-full object-cover" />
        </div>
      )}

      {cropper && (
        <PhotoCropper
          imageUrl={cropper.url}
          imageWidth={cropper.width}
          imageHeight={cropper.height}
          aspect={aspect}
          onCancel={closeCropper}
          onApply={applyCrop}
        />
      )}
    </div>
  )
}
