import { Check, Search } from 'lucide-react'
import { useState } from 'react'
import { textureCategories, textures } from '../../data/textures'
import { useRoomStore } from '../../store/useRoomStore'
import { useUIStore } from '../../store/useUIStore'
import { TextureThumb } from '../components/MaterialSwatch'
import { Section } from '../components/Section'
import { TextureControls } from '../components/TextureControls'
import { useSelectedStyle, useSelectionTitle } from '../selection'

export function TexturesTab() {
  const style = useSelectedStyle()
  const title = useSelectionTitle()
  const applyTextureToObject = useRoomStore((state) => state.applyTextureToObject)
  const notify = useUIStore((state) => state.notify)
  const [category, setCategory] = useState<string>('all')
  const [query, setQuery] = useState('')

  const filtered = textures.filter(
    (texture) =>
      (category === 'all' || texture.category === category) &&
      (query.trim() === '' || texture.name.toLowerCase().includes(query.trim().toLowerCase())),
  )

  const apply = (id: string) => {
    if (!style) {
      notify('Сначала выберите объект или поверхность', 'warn')
      return
    }
    // Library clicks paint the whole object (surface, if a wall/floor is
    // selected); the per-part strip with the same thumbnails lives in the
    // inspector for fine tuning.
    applyTextureToObject(id)
  }

  return (
    <div>
      <div className="border-b border-white/[0.055] px-4 py-4">
        <h2 className="font-display text-lg leading-tight text-cream-50">Библиотека фактур</h2>
        <p className="mt-0.5 text-[11px] leading-relaxed text-muted">
          Бесшовные нейтральные карты: серый тон — это «ничего не меняется», поэтому цвет объекта остаётся.
          Фактура ложится на весь объект, точная настройка ниже — для активной детали.
        </p>
        <div className="mt-2 flex items-center gap-2 rounded-lg border border-white/[0.06] bg-white/[0.02] px-2.5 py-1.5">
          <span className="h-1.5 w-1.5 rounded-full bg-ember-400" />
          <span className="truncate text-[11px] text-cream-100/80">
            {title ? `Применяется к: ${title}` : 'Ничего не выбрано'}
          </span>
        </div>
      </div>

      <div className="border-b border-white/[0.055] px-4 py-3">
        <div className="relative">
          <Search size={13} className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-muted" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Поиск: лён, дуб, бетон…"
            className="field pl-8"
          />
        </div>
        <div className="mt-2 flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setCategory('all')}
            className={`chip ${category === 'all' ? 'chip-active' : ''}`}
          >
            Все
          </button>
          {textureCategories.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setCategory(item.id)}
              className={`chip ${category === item.id ? 'chip-active' : ''}`}
            >
              {item.name}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2 px-4 py-4">
        <button
          type="button"
          onClick={() => style && applyTextureToObject(null)}
          className={`group relative aspect-square overflow-hidden rounded-xl border border-dashed transition ${
            style?.texture.id == null
              ? 'border-ember-400/60 bg-ember-400/10'
              : 'border-white/15 bg-white/[0.02] hover:border-white/30'
          }`}
        >
          <span className="absolute inset-0 grid place-items-center text-[10px] text-muted">Без фактуры</span>
        </button>

        {filtered.map((texture) => {
          const active = style?.texture.id === texture.id
          return (
            <button
              key={texture.id}
              type="button"
              onClick={() => apply(texture.id)}
              title={texture.hint}
              className={`group relative aspect-square overflow-hidden rounded-xl border transition ${
                active
                  ? 'border-ember-400/80 ring-1 ring-ember-400/40'
                  : 'border-white/10 hover:border-white/30'
              }`}
            >
              <TextureThumb
                textureId={texture.id}
                color={style?.color}
                size={160}
                fill
                className="absolute inset-0 h-full w-full rounded-none object-cover"
              />
              <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent px-1.5 pb-1 pt-3 text-left text-[9px] leading-tight text-cream-100">
                {texture.name}
              </span>
              {active && (
                <span className="absolute right-1 top-1 grid h-4 w-4 place-items-center rounded-full bg-ember-400 text-shell-950">
                  <Check size={10} strokeWidth={3} />
                </span>
              )}
            </button>
          )
        })}
      </div>

      <Section title="Параметры наложения">
        <TextureControls />
      </Section>
    </div>
  )
}
