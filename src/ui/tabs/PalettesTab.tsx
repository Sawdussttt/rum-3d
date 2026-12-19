import { Palette as PaletteIcon, Wand2 } from 'lucide-react'
import { palettes } from '../../data/palettes'
import { useRoomStore } from '../../store/useRoomStore'
import { useUIStore } from '../../store/useUIStore'
import { isDark } from '../../lib/colors'
import { useSelectionTitle } from '../selection'

export function PalettesTab() {
  const applyPalette = useRoomStore((state) => state.applyPalette)
  const applyColorToObject = useRoomStore((state) => state.applyColorToObject)
  const selectedTitle = useSelectionTitle()
  const notify = useUIStore((state) => state.notify)

  return (
    <div>
      <div className="border-b border-white/[0.055] px-4 py-4">
        <h2 className="flex items-center gap-2 font-display text-lg leading-tight text-cream-50">
          <PaletteIcon size={16} className="text-ember-300" />
          Палитры
        </h2>
        <p className="mt-0.5 text-[11px] leading-relaxed text-muted">
          Свотч красит активную часть. Кнопка «Применить всю палитру» перекрашивает стены, пол и мебель в
          гармоничные тона.
        </p>
        <div className="mt-2 flex items-center gap-2 rounded-lg border border-white/[0.06] bg-white/[0.02] px-2.5 py-1.5">
          <span className="h-1.5 w-1.5 rounded-full bg-ember-400" />
          <span className="truncate text-[11px] text-cream-100/80">
            {selectedTitle ? `Выбрано: ${selectedTitle}` : 'Ничего не выбрано — свотчи применятся после клика по объекту'}
          </span>
        </div>
      </div>

      <div className="space-y-3 px-4 py-4">
        {palettes.map((palette) => (
          <article
            key={palette.id}
            className="overflow-hidden rounded-2xl border border-white/[0.07] bg-white/[0.02]"
          >
            <div
              className="h-16 w-full"
              style={{
                background: `linear-gradient(120deg, ${palette.gradient[0]} 0%, ${palette.gradient[1]} 52%, ${palette.gradient[2]} 100%)`,
              }}
            />
            <div className="p-3">
              <div className="flex items-baseline justify-between gap-2">
                <h3 className="font-display text-[15px] leading-tight text-cream-50">{palette.name}</h3>
              </div>
              <p className="text-[10px] text-muted">{palette.subtitle}</p>

              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {palette.swatches.map((swatch) => (
                  <button
                    key={swatch.hex}
                    type="button"
                    title={`${swatch.name} · ${swatch.hex}`}
                    onClick={() => {
                      if (!selectedTitle) {
                        notify('Сначала выберите объект или поверхность', 'warn')
                        return
                      }
                      applyColorToObject(swatch.hex)
                    }}
                    className="group relative h-9 flex-1 overflow-hidden rounded-lg ring-1 ring-inset ring-white/10 transition hover:scale-[1.04] hover:ring-white/30"
                    style={{ backgroundColor: swatch.hex, minWidth: 36 }}
                  >
                    <span
                      className="absolute inset-x-0 bottom-0 px-1 pb-0.5 text-[7px] leading-tight opacity-0 transition group-hover:opacity-100"
                      style={{ color: isDark(swatch.hex) ? '#f7ecdc' : '#241c14' }}
                    >
                      {swatch.hex}
                    </span>
                  </button>
                ))}
              </div>

              <div className="mt-2 flex flex-wrap gap-1">
                {palette.swatches.map((swatch) => (
                  <span key={`${swatch.hex}-name`} className="text-[9px] text-muted/70">
                    {swatch.name}
                  </span>
                ))}
              </div>

              <button
                type="button"
                onClick={() => {
                  applyPalette(palette.id)
                  notify(`Палитра «${palette.name}» применена к комнате`, 'success')
                }}
                className="primary-btn mt-3 w-full"
              >
                <Wand2 size={13} />
                Применить всю палитру к комнате
              </button>
            </div>
          </article>
        ))}
      </div>
    </div>
  )
}
