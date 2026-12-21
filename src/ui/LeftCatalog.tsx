import { Flower2, Frame, Plus, Sofa, X } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { catalog, categoryLabels } from '../data/catalog'
import { useRoomStore } from '../store/useRoomStore'
import { useSettingsStore } from '../store/useSettingsStore'
import { useUIStore, type CatalogCategory } from '../store/useUIStore'
import type { SurfaceId } from '../types'
import { catalogDescription, catalogName, useT } from '../i18n'
import { iconForType } from './icons'

const CATEGORIES: { id: CatalogCategory; icon: LucideIcon }[] = [
  { id: 'architecture', icon: Frame },
  { id: 'furniture', icon: Sofa },
  { id: 'decor', icon: Flower2 },
]

const FLOOR_STYLES = [
  { id: 'parquet', label: 'Паркет', color: '#6B4A2F' },
  { id: 'planks', label: 'Доска', color: '#B08A5F' },
  { id: 'tile', label: 'Плитка', color: '#9A958C' },
  { id: 'concrete', label: 'Бетон', color: '#8E8880' },
]

const WALL_STYLES = [
  { id: 'stone', label: 'Камень', color: '#6E685D' },
  { id: 'damask', label: 'Обои', color: '#264F42' },
  { id: 'plaster', label: 'Штукатурка', color: '#E7E0D2' },
  { id: 'oak', label: 'Рейки', color: '#A67A4E' },
]

function StyleChips({
  title,
  items,
  targets,
}: {
  title: string
  items: { id: string; label: string; color: string }[]
  targets: SurfaceId[]
}) {
  const applySurfacePreset = useRoomStore((state) => state.applySurfacePreset)
  const notify = useUIStore((state) => state.notify)
  return (
    <div>
      <span className="label-xs">{title}</span>
      <div className="mt-1.5 flex flex-wrap gap-1.5">
        {items.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => {
              applySurfacePreset(targets, item.color, item.id)
              notify(`${title === 'Пол' ? 'Пол' : 'Стены'}: ${item.label}`, 'success')
            }}
            className="group flex items-center gap-1.5 rounded-lg border border-white/[0.07] bg-white/[0.02] px-1.5 py-1 text-[10px] text-cream-100/75 transition hover:border-ember-400/40 hover:text-cream-50"
          >
            <span
              className="h-3.5 w-3.5 rounded-[3px] ring-1 ring-inset ring-white/20"
              style={{ backgroundColor: item.color }}
            />
            {item.label}
          </button>
        ))}
      </div>
    </div>
  )
}

export function LeftCatalog() {
  const category = useUIStore((state) => state.catalogCategory)
  const setCategory = useUIStore((state) => state.setCatalogCategory)
  const leftOpen = useUIStore((state) => state.leftOpen)
  const setLeftOpen = useUIStore((state) => state.setLeftOpen)
  const addObject = useRoomStore((state) => state.addObject)
  const objects = useRoomStore((state) => state.objects)
  const notify = useUIStore((state) => state.notify)
  const language = useSettingsStore((state) => state.language)
  const t = useT()

  const items = catalog.filter((item) => item.category === category)

  return (
    <aside
      className={`panel absolute inset-y-0 left-0 z-30 flex w-[264px] flex-col border-r transition-transform duration-300 lg:relative lg:translate-x-0 ${
        leftOpen ? 'translate-x-0' : '-translate-x-full'
      }`}
    >
      <div className="flex items-center justify-between border-b border-white/[0.055] px-4 py-3.5">
        <div>
          <h2 className="font-display text-[15px] leading-tight text-cream-50">{t('catalog.title')}</h2>
          <p className="text-[10px] text-muted">
            {objects.length} {language === 'en' ? 'items' : 'предметов'}
          </p>
        </div>
        <button type="button" onClick={() => setLeftOpen(false)} className="icon-btn lg:hidden">
          <X size={14} />
        </button>
      </div>

      <div className="grid grid-cols-3 gap-1 border-b border-white/[0.055] p-2">
        {CATEGORIES.map((item) => {
          const Icon = item.icon
          const active = category === item.id
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setCategory(item.id)}
              className={`flex flex-col items-center gap-1 rounded-lg px-1 py-2 transition ${
                active
                  ? 'bg-ember-400/12 text-ember-300 ring-1 ring-ember-400/40'
                  : 'text-muted hover:bg-white/[0.04] hover:text-cream-100'
              }`}
            >
              <Icon size={15} />
              <span className="text-[9px] font-medium">
                {language === 'en'
                  ? item.id === 'architecture'
                    ? 'Architecture'
                    : item.id === 'furniture'
                      ? 'Furniture'
                      : 'Decor'
                  : categoryLabels[item.id]}
              </span>
            </button>
          )
        })}
      </div>

      <div className="scroll-thin flex-1 overflow-y-auto px-3 py-3">
        {category === 'architecture' && (
          <div className="mb-4 space-y-3 rounded-xl border border-white/[0.06] bg-white/[0.02] p-3">
            <StyleChips title="Пол" items={FLOOR_STYLES} targets={['floor']} />
            <StyleChips title="Стены" items={WALL_STYLES} targets={['wallBack', 'wallLeft']} />
            <p className="text-[9px] leading-snug text-muted/70">
              Быстрая замена фактуры поверхностей. Дальше настройте оттенок и тайлинг в инспекторе.
            </p>
          </div>
        )}

        <div className="grid grid-cols-2 gap-2">
          {items.map((item) => {
            const Icon = iconForType(item.type)
            const name = catalogName(language, item.type, item.name)
            return (
              <button
                key={item.type}
                type="button"
                title={catalogDescription(language, item.type, item.description)}
                onClick={() => {
                  addObject(item.type)
                  notify(`«${name}» ${language === 'en' ? 'added to the room' : 'добавлен в комнату'}`)
                }}
                className="group flex flex-col gap-1.5 rounded-xl border border-white/[0.06] bg-white/[0.02] p-1.5 text-left transition hover:border-ember-400/40 hover:bg-white/[0.05]"
              >
                <span className="relative grid h-14 w-full place-items-center rounded-lg bg-gradient-to-br from-white/[0.09] to-white/[0.012] text-cream-100/65 ring-1 ring-inset ring-white/5 transition group-hover:text-ember-300">
                  <Icon size={20} strokeWidth={1.6} />
                  <Plus
                    size={11}
                    className="absolute right-1.5 top-1.5 text-muted opacity-0 transition group-hover:opacity-100"
                  />
                </span>
                <span className="flex items-center justify-between gap-1">
                  <span className="truncate text-[10.5px] leading-tight text-cream-100/85">{name}</span>
                  {item.mount === 'wall' && (
                    <span className="shrink-0 rounded bg-white/[0.06] px-1 py-px text-[8px] text-muted">
                      {language === 'en' ? 'wall' : 'стена'}
                    </span>
                  )}
                </span>
              </button>
            )
          })}
        </div>

        <p className="mt-4 px-1 text-[9px] leading-relaxed text-muted/60">
          Клик — добавить предмет. В сцене его можно перетаскивать по сетке, вращать и настраивать каждую часть.
        </p>
      </div>
    </aside>
  )
}
