import { Copy, Layers, RotateCcw, RotateCw, Trash2, X } from 'lucide-react'
import { getCatalogItem } from '../../data/catalog'
import { textures } from '../../data/textures'
import { useRoomStore } from '../../store/useRoomStore'
import { useUIStore } from '../../store/useUIStore'
import type { SurfaceId } from '../../types'
import { ColorPicker } from '../components/ColorPicker'
import { MaterialSwatch, TextureThumb } from '../components/MaterialSwatch'
import { Section } from '../components/Section'
import { Slider } from '../components/Slider'
import { TextureControls } from '../components/TextureControls'
import { iconForType } from '../icons'
import {
  surfaceLabels,
  useSelectedObject,
  useSelectedPart,
  useSelectedStyle,
  useSelectedSurfaceId,
  useSelectionStyles,
} from '../selection'

const SURFACES: SurfaceId[] = ['floor', 'wallBack', 'wallLeft']

function SurfaceShortcuts() {
  const selectedSurface = useSelectedSurfaceId()
  const floor = useRoomStore((state) => state.surfaces.floor)
  const wallBack = useRoomStore((state) => state.surfaces.wallBack)
  const wallLeft = useRoomStore((state) => state.surfaces.wallLeft)
  const selectSurface = useRoomStore((state) => state.selectSurface)
  const styles = { floor, wallBack, wallLeft }

  return (
    <div className="space-y-1.5">
      {SURFACES.map((id) => (
        <button
          key={id}
          type="button"
          onClick={() => selectSurface(id)}
          className={`flex w-full items-center gap-3 rounded-xl border px-2.5 py-2 text-left transition ${
            selectedSurface === id
              ? 'border-ember-400/50 bg-ember-400/10'
              : 'border-white/[0.06] bg-white/[0.02] hover:border-white/15'
          }`}
        >
          <MaterialSwatch style={styles[id]} size={30} className="rounded-md" />
          <span className="flex-1 text-[11px] text-cream-100/85">{surfaceLabels[id]}</span>
          <Layers size={12} className="text-muted" />
        </button>
      ))}
    </div>
  )
}

function EmptyInspector() {
  const objectCount = useRoomStore((state) => state.objects.length)
  const partCount = useRoomStore((state) =>
    state.objects.reduce((total, object) => total + Object.keys(object.parts).length, 0),
  )

  return (
    <div>
      <div className="border-b border-white/[0.055] px-4 py-4">
        <h2 className="font-display text-lg leading-tight text-cream-50">Комната</h2>
        <p className="mt-0.5 text-[11px] text-muted">
          {objectCount} предметов · {partCount} настраиваемых частей
        </p>
      </div>

      <Section title="Поверхности">
        <SurfaceShortcuts />
        <p className="mt-2.5 text-[10px] leading-relaxed text-muted/80">
          Каждая поверхность красится и покрывается фактурой отдельно — как и любой предмет мебели.
        </p>
      </Section>

      <Section title="Как это работает">
        <ol className="space-y-2 text-[11px] leading-relaxed text-muted">
          <li>
            <span className="text-cream-100">1.</span> Кликните по предмету в сцене — инспектор покажет его
            под-меши (обивка, подушки, ножки…).
          </li>
          <li>
            <span className="text-cream-100">2.</span> Выберите цвет и нейтральную текстуру: фактура ложится
            поверх оттенка и не стирает его.
          </li>
          <li>
            <span className="text-cream-100">3.</span> Перетаскивайте предметы по сетке пола, вращайте на
            45°/90°, дублируйте и удаляйте.
          </li>
        </ol>
      </Section>

      <Section title="Горячие клавиши">
        <div className="grid grid-cols-2 gap-1.5 text-[10px] text-muted">
          {[
            ['R', 'поворот 45°'],
            ['Shift + R', 'поворот 90°'],
            ['Ctrl + D', 'дублировать'],
            ['Delete', 'удалить'],
            ['Ctrl + Z', 'отменить'],
            ['Esc', 'снять выбор'],
          ].map(([key, action]) => (
            <div key={key} className="flex items-center gap-1.5">
              <kbd className="rounded border border-white/10 bg-white/[0.05] px-1 py-0.5 font-mono text-[9px] text-cream-100/80">
                {key}
              </kbd>
              <span>{action}</span>
            </div>
          ))}
        </div>
      </Section>
    </div>
  )
}

export function InspectorTab() {
  const object = useSelectedObject()
  const surfaceId = useSelectedSurfaceId()
  const style = useSelectedStyle()
  const part = useSelectedPart()
  const { setStyle, hasTarget } = useSelectionStyles()
  const updatePart = useRoomStore((state) => state.updatePart)
  const applyTextureToSelection = useRoomStore((state) => state.applyTextureToSelection)
  const clearSelection = useRoomStore((state) => state.clearSelection)
  const rotateObject = useRoomStore((state) => state.rotateObject)
  const duplicateObject = useRoomStore((state) => state.duplicateObject)
  const deleteObject = useRoomStore((state) => state.deleteObject)
  const setObjectScale = useRoomStore((state) => state.setObjectScale)
  const setObjectWall = useRoomStore((state) => state.setObjectWall)
  const setRightTab = useUIStore((state) => state.setRightTab)

  if (!object && !surfaceId) return <EmptyInspector />
  if (!style) return <EmptyInspector />

  const catalogItem = object ? getCatalogItem(object.type) : null
  const Icon = object ? iconForType(object.type) : Layers
  const title = object ? object.name : surfaceLabels[surfaceId as SurfaceId]
  const subtitle = object ? catalogItem?.description : 'Архитектура · поверхность комнаты'
  const activePartLabel = catalogItem?.parts.find((item) => item.id === part)?.label

  return (
    <div>
      <div className="border-b border-white/[0.055] px-4 pb-3 pt-4">
        <div className="flex items-start gap-3">
          <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-ember-300/25 to-white/[0.02] text-ember-300 ring-1 ring-white/10">
            <Icon size={18} />
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="truncate font-display text-lg leading-tight text-cream-50">{title}</h2>
            <p className="mt-0.5 truncate text-[11px] text-muted">
              {object && activePartLabel ? activePartLabel : subtitle}
            </p>
          </div>
          <button type="button" onClick={clearSelection} className="icon-btn" title="Снять выделение">
            <X size={14} />
          </button>
        </div>

        {object && (
          <div className="mt-3 flex flex-wrap items-center gap-1.5">
            {object.mount === 'floor' ? (
              <>
                <button type="button" className="icon-btn" title="Поворот −45°" onClick={() => rotateObject(-45)}>
                  <RotateCcw size={14} />
                </button>
                <button type="button" className="icon-btn" title="Поворот +45°" onClick={() => rotateObject(45)}>
                  <RotateCw size={14} />
                </button>
                <button type="button" className="chip" onClick={() => rotateObject(90)} title="Поворот на 90°">
                  90°
                </button>
              </>
            ) : (
              <div className="flex items-center gap-1 rounded-lg border border-white/[0.07] bg-white/[0.03] p-0.5">
                {(['back', 'left'] as const).map((wall) => (
                  <button
                    key={wall}
                    type="button"
                    onClick={() => setObjectWall(wall)}
                    className={`rounded-md px-2 py-1 text-[10px] transition ${
                      object.wall === wall ? 'bg-white/[0.1] text-cream-50' : 'text-muted hover:text-cream-100'
                    }`}
                  >
                    {wall === 'back' ? 'Задняя стена' : 'Левая стена'}
                  </button>
                ))}
              </div>
            )}
            <button type="button" className="icon-btn" title="Дублировать" onClick={() => duplicateObject()}>
              <Copy size={14} />
            </button>
            <button
              type="button"
              className="icon-btn hover:border-red-400/40 hover:text-red-300"
              title="Удалить"
              onClick={() => deleteObject()}
            >
              <Trash2 size={14} />
            </button>
          </div>
        )}

        {object && (
          <div className="mt-3">
            <Slider
              label="Размер"
              value={object.scale}
              min={0.4}
              max={2.2}
              step={0.01}
              format={(value) => `${Math.round(value * 100)}%`}
              onChange={(value) => setObjectScale(value)}
            />
          </div>
        )}
      </div>

      {object && catalogItem && (
        <Section title="Части объекта">
          <div className="grid grid-cols-2 gap-1.5">
            {catalogItem.parts.map((item) => {
              const partStyle = object.parts[item.id]
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => useRoomStore.getState().selectPart(object.id, item.id)}
                  className={`flex items-center gap-2 rounded-lg border px-2 py-1.5 text-left text-[11px] transition ${
                    part === item.id
                      ? 'border-ember-400/60 bg-ember-400/10 text-cream-50'
                      : 'border-white/[0.06] bg-white/[0.02] text-cream-100/75 hover:border-white/15'
                  }`}
                >
                  {partStyle && <MaterialSwatch style={partStyle} size={20} className="rounded-md" />}
                  <span className="truncate">{item.label}</span>
                </button>
              )
            })}
          </div>
        </Section>
      )}

      {!object && (
        <Section title="Поверхности">
          <SurfaceShortcuts />
        </Section>
      )}

      {hasTarget && (
        <>
          <Section title="Базовый цвет">
            <ColorPicker style={style} onChange={(hex) => setStyle({ color: hex }, 'color')} />
            <div className="mt-3 grid grid-cols-2 gap-3">
              <Slider
                label="Шероховатость"
                value={style.roughness}
                min={0}
                max={1}
                step={0.01}
                format={(value) => `${Math.round(value * 100)}%`}
                onChange={(value) => setStyle({ roughness: value }, 'roughness')}
              />
              <Slider
                label="Металличность"
                value={style.metalness}
                min={0}
                max={1}
                step={0.01}
                format={(value) => `${Math.round(value * 100)}%`}
                onChange={(value) => setStyle({ metalness: value }, 'metalness')}
              />
            </div>
            <div className="mt-2 flex flex-wrap gap-1.5">
              <button
                type="button"
                className="chip"
                disabled={!object}
                onClick={() => {
                  if (!object) return
                  for (const key of Object.keys(object.parts)) {
                    updatePart(object.id, key, { color: style.color }, `color-all-${object.id}`)
                  }
                }}
              >
                Цвет на все части
              </button>
              <button type="button" className="chip" onClick={() => setRightTab('palettes')}>
                Палитры
              </button>
            </div>
          </Section>

          <Section
            title="Текстура"
            aside={
              <button
                type="button"
                onClick={() => setRightTab('textures')}
                className="text-[10px] text-ember-300/90 transition hover:text-ember-300"
              >
                Библиотека →
              </button>
            }
          >
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => applyTextureToSelection(null)}
                className={`relative h-12 w-12 overflow-hidden rounded-lg border text-[9px] transition ${
                  style.texture.id === null
                    ? 'border-ember-400/70 ring-1 ring-ember-400/40'
                    : 'border-white/10 hover:border-white/25'
                }`}
              >
                <span className="absolute inset-0 grid place-items-center bg-white/[0.03] text-muted">нет</span>
              </button>
              {textures.slice(0, 6).map((texture) => (
                <button
                  key={texture.id}
                  type="button"
                  title={texture.name}
                  onClick={() => applyTextureToSelection(texture.id)}
                  className={`relative h-12 w-12 overflow-hidden rounded-lg border transition ${
                    style.texture.id === texture.id
                      ? 'border-ember-400/80 ring-1 ring-ember-400/40'
                      : 'border-white/10 hover:border-white/30'
                  }`}
                >
                  <TextureThumb textureId={texture.id} color={style.color} size={48} className="rounded-none" />
                </button>
              ))}
            </div>
            <div className="mt-3 rounded-xl border border-white/[0.05] bg-black/20 p-3">
              <TextureControls compact />
            </div>
          </Section>
        </>
      )}

      {surfaceId && (
        <div className="px-4 py-3 text-[10px] leading-relaxed text-muted/70">
          Поверхности комнаты — такие же материалы, как и мебель: цвет + бесшовная нейтральная фактура.
        </div>
      )}
    </div>
  )
}
