import { Keyboard, Layers, MousePointer2, Palette, Sparkles, X } from 'lucide-react'
import { useEffect } from 'react'
import { useUIStore } from '../store/useUIStore'

const SHORTCUTS: [string, string][] = [
  ['Клик по объекту', 'выбрать предмет и его часть'],
  ['Перетаскивание', 'двигать по сетке пола'],
  ['Гизмо X/Y/Z', 'поднять по высоте (Y)'],
  ['R / Shift + R', 'поворот +90° / −90°'],
  ['Ctrl + D', 'дублировать'],
  ['Delete', 'удалить'],
  ['Ctrl + Z / Ctrl + Shift + Z', 'отменить / повторить'],
  ['G', 'показать сетку'],
  ['Esc', 'снять выделение'],
]

export function HelpModal() {
  const open = useUIStore((state) => state.helpOpen)
  const setOpen = useUIStore((state) => state.setHelpOpen)

  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, setOpen])

  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-[70] grid place-items-center bg-black/60 p-4 backdrop-blur-sm"
      onPointerDown={(event) => {
        if (event.target === event.currentTarget) setOpen(false)
      }}
    >
      <div className="panel w-full max-w-2xl animate-fade-up overflow-hidden rounded-2xl shadow-panel">
        <div className="flex items-start justify-between gap-4 border-b border-white/[0.06] px-5 py-4">
          <div>
            <h2 className="font-display text-xl text-cream-50">Как собрать уютную комнату</h2>
            <p className="mt-0.5 text-[11px] text-muted">
              Изометрическая диорама, нейтральные текстуры и цвет, который никогда не теряется.
            </p>
          </div>
          <button type="button" className="icon-btn" onClick={() => setOpen(false)}>
            <X size={15} />
          </button>
        </div>

        <div className="grid gap-5 px-5 py-5 sm:grid-cols-2">
          <div className="space-y-3">
            <div className="flex gap-2.5">
              <MousePointer2 size={15} className="mt-0.5 shrink-0 text-ember-300" />
              <p className="text-[11.5px] leading-relaxed text-muted">
                <span className="text-cream-100">Выбор.</span> Кликните по дивану, стене или растению.
                Инспектор покажет под-меши: обивку, подушки, ножки, столешницу — у каждого свой цвет и
                фактура.
              </p>
            </div>
            <div className="flex gap-2.5">
              <Layers size={15} className="mt-0.5 shrink-0 text-ember-300" />
              <p className="text-[11.5px] leading-relaxed text-muted">
                <span className="text-cream-100">Нейтральные текстуры.</span> Все 22 фактуры бесшовные и
                серые: шейдер умножает/накладывает их на выбранный цвет, добавляя рельеф и
                микро-контраст, но сохраняя оттенок.
              </p>
            </div>
            <div className="flex gap-2.5">
              <Palette size={15} className="mt-0.5 shrink-0 text-ember-300" />
              <p className="text-[11.5px] leading-relaxed text-muted">
                <span className="text-cream-100">Палитры.</span> Свотч красит активную часть, а кнопка
                «Применить всю палитру» перекрашивает стены, пол и мебель по ролям.
              </p>
            </div>
            <div className="flex gap-2.5">
              <Sparkles size={15} className="mt-0.5 shrink-0 text-ember-300" />
              <p className="text-[11.5px] leading-relaxed text-muted">
                <span className="text-cream-100">Свет.</span> Пять атмосфер меняют источники, тени,
                экспозицию и Bloom. Дальше — температура, интенсивность и переключатели ламп.
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-white/[0.06] bg-black/20 p-3.5">
            <h3 className="mb-2 flex items-center gap-1.5 text-[10px] uppercase tracking-[0.16em] text-muted">
              <Keyboard size={12} /> Горячие клавиши
            </h3>
            <dl className="space-y-1.5">
              {SHORTCUTS.map(([key, action]) => (
                <div key={key} className="flex items-center justify-between gap-2">
                  <dt className="rounded border border-white/10 bg-white/[0.05] px-1.5 py-0.5 font-mono text-[9.5px] text-cream-100/85">
                    {key}
                  </dt>
                  <dd className="text-right text-[10px] text-muted">{action}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-3 border-t border-white/[0.06] pt-2.5 text-[10px] leading-relaxed text-muted/70">
              Экспорт PNG и JSON открывает нативный диалог сохранения, а «Открыть» — выбор JSON-файла.
              Сохранённые комнаты и их превью доступны в библиотеке из главного меню или значка библиотеки в шапке.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
