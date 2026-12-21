import { useRef, useState } from 'react'
import { ImagePlus, RotateCcw } from 'lucide-react'
import { ARTWORK_DESIGNS } from '../../three/textures/artworks'
import { getArtworkCanvas } from '../../three/textures/artworks'
import { loadPhotoFile, MAX_PHOTO_EDGE } from '../../three/textures/artworkTextureCache'
import { useRoomStore } from '../../store/useRoomStore'
import { useUIStore } from '../../store/useUIStore'
import { useT } from '../../i18n'

/**
 * Picture picker for the «Картина» object: 10 built-in designs plus a user
 * photo (downscaled to ≤ 480 px).
 */
export function ArtworkPicker({ objectId }: { objectId: string }) {
  const t = useT()
  const object = useRoomStore((state) => state.objects.find((item) => item.id === objectId))
  const setObjectPartArtwork = useRoomStore((state) => state.setObjectPartArtwork)
  const notify = useUIStore((state) => state.notify)
  const fileRef = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState(false)

  if (!object) return null
  const style = object.parts.canvas
  if (!style) return null
  const activeId = style.photo ? '__photo' : style.artworkId ?? null

  const pick = (artworkId: string) => {
    setObjectPartArtwork(objectId, 'canvas', { artworkId, photo: null })
  }

  const reset = () => {
    setObjectPartArtwork(objectId, 'canvas', { artworkId: null, photo: null })
  }

  const handleFile = async (file: File | undefined) => {
    if (!file) return
    setBusy(true)
    const dataUrl = await loadPhotoFile(file)
    setBusy(false)
    if (!dataUrl) {
      notify('Не получилось прочитать изображение', 'warn')
      return
    }
    setObjectPartArtwork(objectId, 'canvas', { artworkId: null, photo: dataUrl })
    notify('Фотография добавлена в раму', 'success')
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
            void handleFile(event.target.files?.[0])
            event.target.value = ''
          }}
        />
        <button
          type="button"
          disabled={busy}
          onClick={() => fileRef.current?.click()}
          className={`flex flex-1 items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-[12px] transition ${
            activeId === '__photo'
              ? 'border-ember-400/60 bg-ember-400/10 text-cream-50'
              : 'border-white/10 bg-white/[0.03] text-cream-100/85 hover:border-white/25'
          }`}
        >
          <ImagePlus size={14} className="text-ember-300" />
          {busy ? 'Обработка…' : t('artwork.upload')}
        </button>
        <button
          type="button"
          onClick={reset}
          className="icon-btn"
          title={t('artwork.reset')}
        >
          <RotateCcw size={14} />
        </button>
      </div>

      {style.photo && (
        <div className="mt-2 overflow-hidden rounded-lg border border-ember-400/40">
          <img src={style.photo} alt="" className="aspect-[4/3] w-full object-cover" />
        </div>
      )}

      <p className="mt-2 text-[10px] leading-relaxed text-muted/80">{t('artwork.hint')}</p>
      <p className="mt-1 text-[10px] text-muted/60">≤ {MAX_PHOTO_EDGE} px · JPEG</p>
    </div>
  )
}
