import { useRef, useState } from 'react'
import { ImagePlus, RotateCcw } from 'lucide-react'
import { ARTWORK_DESIGNS, getArtworkCanvas } from '../../three/textures/artworks'
import {
  disposePhotoTexture,
  readImageFile,
} from '../../three/textures/artworkTextureCache'
import { shouldShowPhotoNotice, setPhotoNoticeHidden } from '../../lib/photoNotice'
import { getCatalogItem } from '../../data/catalog'
import { useRoomStore } from '../../store/useRoomStore'
import { useUIStore } from '../../store/useUIStore'
import { useT } from '../../i18n'
import { PhotoCropper } from '../PhotoCropper'

/**
 * Picture picker for the «Картина» object: 10 built-in designs plus a user
 * photo. Uploading a photo first shows the compression warning (unless it was
 * dismissed) and then opens the cropper locked to the frame's aspect ratio.
 */
export function ArtworkPicker({ objectId }: { objectId: string }) {
  const t = useT()
  const object = useRoomStore((state) => state.objects.find((item) => item.id === objectId))
  const setObjectPartArtwork = useRoomStore((state) => state.setObjectPartArtwork)
  const notify = useUIStore((state) => state.notify)
  const fileRef = useRef<HTMLInputElement>(null)
  const [pendingFile, setPendingFile] = useState<File | null>(null)
  const [warningOpen, setWarningOpen] = useState(false)
  const [warningHide, setWarningHide] = useState(false)
  const [cropper, setCropper] = useState<{ url: string; width: number; height: number } | null>(null)

  if (!object) return null
  const style = object.parts.canvas
  if (!style) return null

  const catalogItem = getCatalogItem(object.type)
  const aspect =
    catalogItem?.parts.find((part) => part.id === 'canvas')?.artworkAspect ?? 4 / 3

  const activeId = style.photo ? '__photo' : style.artworkId ?? null

  const pick = (artworkId: string) => {
    setObjectPartArtwork(objectId, 'canvas', { artworkId, photo: null })
  }

  const reset = () => {
    disposePhotoTexture(style.photo)
    setObjectPartArtwork(objectId, 'canvas', { artworkId: null, photo: null })
  }

  /** The file is chosen → warn once, then crop. */
  const handleFile = (file: File | undefined) => {
    if (!file) return
    if (shouldShowPhotoNotice()) {
      setPendingFile(file)
      setWarningHide(false)
      setWarningOpen(true)
      return
    }
    void openCropper(file)
  }

  const openCropper = async (file: File) => {
    const loaded = await readImageFile(file)
    if (!loaded) {
      notify(t('artwork.readError'), 'warn')
      return
    }
    setCropper({ url: loaded.url, width: loaded.bitmap.width, height: loaded.bitmap.height })
  }

  const confirmWarning = () => {
    if (warningHide) setPhotoNoticeHidden(true)
    setWarningOpen(false)
    const file = pendingFile
    setPendingFile(null)
    if (file) void openCropper(file)
  }

  const cancelWarning = () => {
    setWarningOpen(false)
    setPendingFile(null)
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
            handleFile(event.target.files?.[0])
            event.target.value = ''
          }}
        />
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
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

      {warningOpen && (
        <div
          className="fixed inset-0 z-[85] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label={t('photo.warning.title')}
          onClick={cancelWarning}
        >
          <div
            className="homi-panel relative w-full max-w-[380px] rounded-3xl border border-white/10 bg-shell-900/95 p-5 shadow-[0_30px_80px_rgba(0,0,0,0.6)]"
            onClick={(event) => event.stopPropagation()}
          >
            <h3 className="font-display text-[16px] text-cream-50">{t('photo.warning.title')}</h3>
            <p className="mt-2 text-[12px] leading-relaxed text-cream-100/80">{t('photo.warning.text')}</p>

            <label className="mt-3 flex cursor-pointer items-center gap-2 text-[11.5px] text-muted transition hover:text-cream-100">
              <input
                type="checkbox"
                checked={warningHide}
                onChange={(event) => setWarningHide(event.target.checked)}
                className="h-3.5 w-3.5 accent-[#e5ab6e]"
              />
              {t('photo.warning.hide')}
            </label>

            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={cancelWarning}
                className="rounded-xl border border-white/10 bg-white/[0.03] px-4 py-2 text-[12.5px] text-cream-100/85 transition hover:border-white/20"
              >
                {t('photo.warning.cancel')}
              </button>
              <button
                type="button"
                onClick={confirmWarning}
                className="rounded-xl border border-ember-300/35 bg-ember-300/15 px-4 py-2 text-[12.5px] text-cream-50 transition hover:bg-ember-300/25"
              >
                {t('photo.warning.continue')}
              </button>
            </div>
          </div>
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
