import { Plus, Search, X } from 'lucide-react'
import { useMemo } from 'react'
import { catalog } from '../data/catalog'
import {
  ZONE_CATEGORIES,
  ZONES,
  aliasesOf,
  categoriesOf,
  categoryLabels,
  zoneLabels,
  zonesOf,
} from '../data/taxonomy'
import { useRoomStore } from '../store/useRoomStore'
import { useSettingsStore } from '../store/useSettingsStore'
import { useUIStore } from '../store/useUIStore'
import type { SurfaceId } from '../types'
import { catalogDescription, catalogName, useT } from '../i18n'
import { categoryIcons, iconForType, zoneIcons } from './icons'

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
  const zone = useUIStore((state) => state.zone)
  const setZone = useUIStore((state) => state.setZone)
  const subcategory = useUIStore((state) => state.subcategory)
  const setSubcategory = useUIStore((state) => state.setSubcategory)
  const search = useUIStore((state) => state.search)
  const setSearch = useUIStore((state) => state.setSearch)
  const leftOpen = useUIStore((state) => state.leftOpen)
  const setLeftOpen = useUIStore((state) => state.setLeftOpen)
  const addObject = useRoomStore((state) => state.addObject)
  const objects = useRoomStore((state) => state.objects)
  const notify = useUIStore((state) => state.notify)
  const language = useSettingsStore((state) => state.language)
  const t = useT()

  const zoneCategories = ZONE_CATEGORIES[zone]

  const items = useMemo(() => {
    const query = search.trim().toLowerCase()
    return catalog.filter((item) => {
      if (zone !== 'all' && !zonesOf(item).includes(zone)) return false
      if (subcategory !== 'all' && !categoriesOf(item).includes(subcategory)) return false
      if (!query) return true
      return (
        item.name.toLowerCase().includes(query) ||
        aliasesOf(item).some((alias) => alias.includes(query))
      )
    })
  }, [zone, subcategory, search])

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

      <div className="border-b border-white/[0.055] p-2">
        <div className="relative mb-2">
          <Search size={12} className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-muted" />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder={language === 'en' ? 'Search objects' : 'Поиск предметов'}
            className="w-full rounded-lg border border-white/[0.07] bg-white/[0.03] py-1.5 pl-7 pr-2 text-[11px] text-cream-50 outline-none transition placeholder:text-muted/60 focus:border-ember-400/50"
          />
        </div>
        <div className="grid grid-cols-4 gap-1">
          {ZONES.map((id) => {
            const Icon = zoneIcons[id] ?? zoneIcons.all
            const active = zone === id
            return (
              <button
                key={id}
                type="button"
                onClick={() => setZone(id)}
                className={`flex flex-col items-center gap-1 rounded-lg px-1 py-1.5 transition ${
                  active
                    ? 'bg-ember-400/12 text-ember-300 ring-1 ring-ember-400/40'
                    : 'text-muted hover:bg-white/[0.04] hover:text-cream-100'
                }`}
              >
                <Icon size={14} />
                <span className="text-[8.5px] font-medium leading-tight text-center">
                  {language === 'en' ? zoneLabels[id].en : zoneLabels[id].ru}
                </span>
              </button>
            )
          })}
        </div>
      </div>

      <div className="flex flex-wrap gap-1 border-b border-white/[0.055] px-2 py-2">
        <button
          type="button"
          onClick={() => setSubcategory('all')}
          className={`rounded-full px-2 py-1 text-[9.5px] transition ${
            subcategory === 'all'
              ? 'bg-ember-400/15 text-ember-300 ring-1 ring-ember-400/40'
              : 'bg-white/[0.03] text-muted hover:text-cream-100'
          }`}
        >
          {language === 'en' ? 'All' : 'Все'}
        </button>
        {zoneCategories.map((id) => {
          const Icon = categoryIcons[id]
          const active = subcategory === id
          return (
            <button
              key={id}
              type="button"
              onClick={() => setSubcategory(id)}
              className={`flex items-center gap-1 rounded-full px-2 py-1 text-[9.5px] transition ${
                active
                  ? 'bg-ember-400/15 text-ember-300 ring-1 ring-ember-400/40'
                  : 'bg-white/[0.03] text-muted hover:text-cream-100'
              }`}
            >
              <Icon size={10} />
              {language === 'en' ? categoryLabels[id].en : categoryLabels[id].ru}
            </button>
          )
        })}
      </div>

      <div className="scroll-thin flex-1 overflow-y-auto px-3 py-3">
        {zone === 'all' && (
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
                <span className="relative grid h-14 w-full place-items-center overflow-hidden rounded-lg bg-gradient-to-br from-cream-100 to-cream-200/80 text-shell-700 ring-1 ring-inset ring-white/60 transition group-hover:text-ember-600">
                  <span
                    className="pointer-events-none absolute inset-0 opacity-[0.18]"
                    style={{
                      backgroundImage:
                        'linear-gradient(to right, rgba(120,84,52,0.55) 1px, transparent 1px), linear-gradient(to bottom, rgba(120,84,52,0.55) 1px, transparent 1px)',
                      backgroundSize: '9px 9px',
                    }}
                  />
                  <Icon size={20} strokeWidth={1.6} className="relative" />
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
