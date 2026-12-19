import { Flame, Lamp, Lightbulb, Moon, Sparkles, Sun, type LucideIcon } from 'lucide-react'
import { lightingById, lightingPresets } from '../../data/lighting'
import { useRoomStore } from '../../store/useRoomStore'
import { Section } from '../components/Section'
import { Slider } from '../components/Slider'

const PRESET_ICONS: Record<string, LucideIcon> = {
  daylight: Sun,
  'cozy-fireplace': Flame,
  'magical-dusk': Moon,
  'vintage-tungsten': Lamp,
  studio: Lightbulb,
}

function LightToggle({
  label,
  hint,
  checked,
  onChange,
}: {
  label: string
  hint: string
  checked: boolean
  onChange: (value: boolean) => void
}) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className={`rounded-xl border px-2.5 py-2 text-left transition ${
        checked
          ? 'border-ember-400/45 bg-ember-400/10'
          : 'border-white/[0.07] bg-white/[0.02] hover:border-white/20'
      }`}
    >
      <span className="flex items-center justify-between gap-2">
        <span className={`text-[11px] font-medium ${checked ? 'text-cream-50' : 'text-cream-100/70'}`}>
          {label}
        </span>
        <span
          className={`relative h-3.5 w-6 shrink-0 rounded-full transition ${
            checked ? 'bg-ember-400/80' : 'bg-white/15'
          }`}
        >
          <span
            className={`absolute top-0.5 h-2.5 w-2.5 rounded-full bg-cream-50 transition-all ${
              checked ? 'left-3' : 'left-0.5'
            }`}
          />
        </span>
      </span>
      <span className="mt-0.5 block text-[9px] leading-snug text-muted/80">{hint}</span>
    </button>
  )
}

export function LightingTab() {
  const lighting = useRoomStore((state) => state.lighting)
  const setLighting = useRoomStore((state) => state.setLighting)
  const applyLightingPreset = useRoomStore((state) => state.applyLightingPreset)
  const preset = lightingById.get(lighting.presetId) ?? lightingPresets[0]

  return (
    <div>
      <div className="border-b border-white/[0.055] px-4 py-4">
        <h2 className="font-display text-lg leading-tight text-cream-50">Свет и атмосфера</h2>
        <p className="mt-0.5 text-[11px] leading-relaxed text-muted">
          Пресеты мгновенно меняют источники, тени, экспозицию и постобработку. Дальше — ручная тонкая
          настройка.
        </p>
      </div>

      <Section title="Пресеты">
        <div className="space-y-1.5">
          {lightingPresets.map((item) => {
            const Icon = PRESET_ICONS[item.id] ?? Sun
            const active = item.id === lighting.presetId
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => applyLightingPreset(item.id)}
                className={`flex w-full items-center gap-3 rounded-xl border px-2.5 py-2 text-left transition ${
                  active
                    ? 'border-ember-400/60 bg-ember-400/10'
                    : 'border-white/[0.06] bg-white/[0.02] hover:border-white/20'
                }`}
              >
                <span
                  className="grid h-9 w-9 shrink-0 place-items-center rounded-lg ring-1 ring-white/10"
                  style={{
                    background: `radial-gradient(circle at 35% 30%, ${item.fillColor}33, ${item.background} 70%)`,
                    color: item.fillColor,
                  }}
                >
                  <Icon size={16} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[12px] text-cream-100">{item.name}</span>
                  <span className="block truncate text-[10px] text-muted">{item.subtitle}</span>
                </span>
                {active && <span className="h-1.5 w-1.5 rounded-full bg-ember-400" />}
              </button>
            )
          })}
        </div>
      </Section>

      <Section title="Ручная настройка">
        <div className="space-y-3.5">
          <Slider
            label="Общая интенсивность"
            value={lighting.intensity}
            min={0.1}
            max={2}
            step={0.01}
            format={(value) => `${Math.round(value * 100)}%`}
            onChange={(value) => setLighting({ intensity: value })}
          />
          <Slider
            label="Температура света"
            value={lighting.kelvin}
            min={1800}
            max={9000}
            step={50}
            format={(value) => `${Math.round(value)} K`}
            onChange={(value) => setLighting({ kelvin: value })}
            hint={lighting.kelvin < 3000 ? 'Тёплый · лампы накаливания' : lighting.kelvin > 5500 ? 'Холодный · дневной' : 'Нейтральный'}
          />
          <Slider
            label="Свечение (Bloom)"
            value={lighting.bloom}
            min={0}
            max={2.5}
            step={0.01}
            format={(value) => value.toFixed(2)}
            onChange={(value) => setLighting({ bloom: value })}
          />
          <Slider
            label="Мягкость теней"
            value={lighting.shadows}
            min={0}
            max={1}
            step={0.01}
            format={(value) => `${Math.round(value * 100)}%`}
            onChange={(value) => setLighting({ shadows: value })}
          />
        </div>
      </Section>

      <Section title="Источники">
        <div className="grid grid-cols-2 gap-1.5">
          <LightToggle
            label="Окно"
            hint="Солнце и небесный свет"
            checked={lighting.windowLight}
            onChange={(value) => setLighting({ windowLight: value })}
          />
          <LightToggle
            label="Камин"
            hint="Живой тёплый огонь"
            checked={lighting.fireplaceLight}
            onChange={(value) => setLighting({ fireplaceLight: value })}
          />
          <LightToggle
            label="Торшеры"
            hint="Абажуры и свечи"
            checked={lighting.lampLight}
            onChange={(value) => setLighting({ lampLight: value })}
          />
          <LightToggle
            label="Котёл"
            hint="Магическое свечение"
            checked={lighting.cauldronLight}
            onChange={(value) => setLighting({ cauldronLight: value })}
          />
        </div>
        <p className="mt-2.5 flex items-start gap-1.5 text-[10px] leading-snug text-muted/70">
          <Sparkles size={11} className="mt-0.5 shrink-0" />
          «Камин», «Торшеры» и «Котёл» включаются только если в комнате есть соответствующий предмет.
        </p>
      </Section>

      <div className="px-4 py-3 text-[10px] leading-relaxed text-muted/70">
        Активный пресет: <span className="text-cream-100/80">{preset.name}</span>. Экспозиция{' '}
        {preset.exposure.toFixed(2)} · окружение {Math.round(preset.envIntensity * 100)}%.
      </div>
    </div>
  )
}
