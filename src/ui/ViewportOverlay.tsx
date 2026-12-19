import { Copy, Grid3x3, MousePointer2, RotateCw, Trash2 } from 'lucide-react'
import { lightingById } from '../data/lighting'
import { presetById } from '../data/presets'
import { useRoomStore } from '../store/useRoomStore'
import { useUIStore } from '../store/useUIStore'
import { iconForType } from './icons'
import { useSelectedObject } from './selection'

export function ViewportOverlay() {
  const object = useSelectedObject()
  const presetId = useRoomStore((state) => state.presetId)
  const lightingId = useRoomStore((state) => state.lighting.presetId)
  const rotateObject = useRoomStore((state) => state.rotateObject)
  const duplicateObject = useRoomStore((state) => state.duplicateObject)
  const deleteObject = useRoomStore((state) => state.deleteObject)
  const gridVisible = useUIStore((state) => state.gridVisible)
  const toggleGrid = useUIStore((state) => state.toggleGrid)

  const preset = presetById.get(presetId)
  const lighting = lightingById.get(lightingId)
  const Icon = object ? iconForType(object.type) : MousePointer2

  return (
    <div className="pointer-events-none absolute inset-0 z-10 flex flex-col justify-between p-3 sm:p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          <span className="rounded-full border border-white/[0.08] bg-black/35 px-2.5 py-1 text-[10px] text-cream-100/85 backdrop-blur-md">
            {preset?.name ?? 'Своя комната'}
          </span>
          <span className="hidden rounded-full border border-white/[0.08] bg-black/35 px-2.5 py-1 text-[10px] text-muted backdrop-blur-md sm:inline">
            {lighting?.name ?? 'Свет'}
          </span>
        </div>
        <span
          className="hidden rounded-full border border-white/[0.08] bg-black/35 px-2.5 py-1 text-[10px] text-muted backdrop-blur-md xl:inline"
          title="R — поворот +90° · Shift+R — −90° · Delete — удалить · Esc — снять выделение"
        >
          ЛКМ — орбита · колесо — зум · R — поворот · Delete — удалить · Esc — снять выбор
        </span>
      </div>

      <div className="flex items-end justify-between gap-3">
        {object ? (
          <div className="pointer-events-auto flex items-center gap-1.5 rounded-xl border border-white/[0.09] bg-shell-850/85 p-1.5 shadow-panel backdrop-blur-xl">
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-white/[0.06] text-ember-300">
              <Icon size={15} />
            </span>
            <span className="max-w-[110px] truncate pr-1 text-[11px] text-cream-100">{object.name}</span>
            <span className="mx-0.5 h-5 w-px bg-white/10" />
            {object.mount === 'floor' && (
              <button
                type="button"
                className="icon-btn border-transparent bg-transparent"
                title="Поворот +90° (R)"
                onClick={() => rotateObject(90)}
              >
                <RotateCw size={14} />
              </button>
            )}
            <button
              type="button"
              className="icon-btn border-transparent bg-transparent"
              title="Дублировать"
              onClick={() => duplicateObject()}
            >
              <Copy size={14} />
            </button>
            <button
              type="button"
              className="icon-btn border-transparent bg-transparent hover:text-red-300"
              title="Удалить"
              onClick={() => deleteObject()}
            >
              <Trash2 size={14} />
            </button>
          </div>
        ) : (
          <span className="rounded-xl border border-dashed border-white/[0.1] bg-black/25 px-3 py-2 text-[10px] text-muted backdrop-blur-md">
            Кликните по предмету, чтобы открыть инспектор
          </span>
        )}

        <div className="pointer-events-auto flex items-center gap-1.5">
          <button
            type="button"
            onClick={toggleGrid}
            className={`grid h-9 w-9 place-items-center rounded-xl border backdrop-blur-md transition ${
              gridVisible
                ? 'border-ember-400/45 bg-ember-400/15 text-ember-300'
                : 'border-white/[0.09] bg-black/30 text-cream-100/70 hover:text-cream-50'
            }`}
            title="Сетка пола (G)"
          >
            <Grid3x3 size={15} />
          </button>
        </div>
      </div>
    </div>
  )
}
