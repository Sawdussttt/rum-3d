import { BLEND_LABELS } from '../../three/materials/cozyMaterial'
import { useUIStore } from '../../store/useUIStore'
import { useSelectedStyle, useSelectionStyles } from '../selection'
import { Slider } from './Slider'
import type { BlendMode } from '../../types'

const MODES: BlendMode[] = ['softlight', 'overlay', 'multiply', 'luminosity', 'normal']

export function TextureControls({ compact = false }: { compact?: boolean }) {
  const style = useSelectedStyle()
  const { setTexture, applyTextureToObject, hasTarget } = useSelectionStyles()
  const notify = useUIStore((state) => state.notify)

  if (!style || !hasTarget) {
    return <p className="text-[11px] leading-relaxed text-muted">Выберите объект в сцене, чтобы настроить фактуру.</p>
  }

  const texture = style.texture

  return (
    <div className="space-y-4">
      {!texture.id && (
        <p className="rounded-lg border border-dashed border-white/10 bg-white/[0.02] px-3 py-2 text-[11px] leading-snug text-muted">
          Текстура не выбрана — объект показывается чистым цветом. Выберите образец в библиотеке.
        </p>
      )}

      <div>
        <span className="label-xs">Режим наложения</span>
        <div className={`mt-1.5 grid gap-1 ${compact ? 'grid-cols-2' : 'grid-cols-3'}`}>
          {MODES.map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => setTexture({ blend: mode }, `blend-${mode}`)}
              className={`rounded-lg border px-1.5 py-1.5 text-[10px] font-medium transition ${
                texture.blend === mode
                  ? 'border-ember-400/60 bg-ember-400/15 text-ember-300'
                  : 'border-white/[0.07] bg-white/[0.03] text-cream-100/70 hover:border-white/20 hover:text-cream-50'
              }`}
            >
              {BLEND_LABELS[mode].label}
            </button>
          ))}
        </div>
        <p className="mt-1.5 text-[10px] leading-snug text-muted">{BLEND_LABELS[texture.blend].hint}</p>
      </div>

      <Slider
        label="Сила фактуры"
        value={texture.strength}
        min={0}
        max={1}
        step={0.01}
        format={(value) => `${Math.round(value * 100)}%`}
        onChange={(value) => setTexture({ strength: value }, 'texture-strength')}
        hint="0% — чистый цвет, 100% — полная сила рисунка"
      />

      <div className="grid grid-cols-2 gap-3">
        <Slider
          label="Масштаб X"
          value={texture.scaleX}
          min={0.3}
          max={8}
          step={0.1}
          format={(value) => `${value.toFixed(1)}×`}
          onChange={(value) => setTexture({ scaleX: value }, 'texture-scale-x')}
        />
        <Slider
          label="Масштаб Y"
          value={texture.scaleY}
          min={0.3}
          max={8}
          step={0.1}
          format={(value) => `${value.toFixed(1)}×`}
          onChange={(value) => setTexture({ scaleY: value }, 'texture-scale-y')}
        />
      </div>

      <Slider
        label="Поворот"
        value={texture.rotation}
        min={0}
        max={360}
        step={1}
        format={(value) => `${Math.round(value)}°`}
        onChange={(value) => setTexture({ rotation: value }, 'texture-rotation')}
      />

      <div className="grid grid-cols-2 gap-3">
        <Slider
          label="Сдвиг X"
          value={texture.offsetX}
          min={-1}
          max={1}
          step={0.01}
          format={(value) => value.toFixed(2)}
          onChange={(value) => setTexture({ offsetX: value }, 'texture-offset-x')}
        />
        <Slider
          label="Сдвиг Y"
          value={texture.offsetY}
          min={-1}
          max={1}
          step={0.01}
          format={(value) => value.toFixed(2)}
          onChange={(value) => setTexture({ offsetY: value }, 'texture-offset-y')}
        />
      </div>

      <Slider
        label="Сила рельефа"
        value={texture.bump}
        min={0}
        max={1}
        step={0.01}
        format={(value) => `${Math.round(value * 100)}%`}
        onChange={(value) => setTexture({ bump: value }, 'texture-bump')}
        hint="Микрорельеф считается в шейдере по градиенту текстуры"
      />

      <Slider
        label="Шероховатость от текстуры"
        value={texture.roughness}
        min={0}
        max={1}
        step={0.01}
        format={(value) => `${Math.round(value * 100)}%`}
        onChange={(value) => setTexture({ roughness: value }, 'texture-roughness')}
      />

      <div className="flex flex-wrap gap-1.5">
        <button type="button" className="chip" onClick={() => applyTextureToObject(texture.id)}>
          Фактура на весь объект
        </button>
        <button
          type="button"
          className="chip"
          onClick={() => {
            applyTextureToObject(null)
            notify('Текстура снята со всех частей объекта')
          }}
        >
          Убрать фактуру
        </button>
      </div>
    </div>
  )
}
