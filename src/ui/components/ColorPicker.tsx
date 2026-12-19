import { Pipette } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import {
  clamp,
  hexToHsl,
  hexToHsv,
  hexToRgb,
  hslToHex,
  hsvToHex,
  normalizeHex,
  rgbToHex,
} from '../../lib/colors'
import { useUIStore } from '../../store/useUIStore'
import type { SurfaceStyle } from '../../types'
import { MaterialSwatch } from './MaterialSwatch'

type Format = 'HEX' | 'RGB' | 'HSL'

const QUICK_COLORS = [
  '#F2E8D8',
  '#D9BE9A',
  '#C1775C',
  '#8C1D2C',
  '#1F5A4A',
  '#14352A',
  '#A8B5A2',
  '#7A7A52',
  '#C08552',
  '#6E1F2B',
  '#45D6A3',
  '#241A33',
]

export function ColorPicker({
  style,
  onChange,
}: {
  style: SurfaceStyle
  onChange: (hex: string) => void
}) {
  const color = style.color
  const [format, setFormat] = useState<Format>('HEX')
  const [hue, setHue] = useState(() => hexToHsv(color).h)
  const [hexDraft, setHexDraft] = useState(color)
  const svRef = useRef<HTMLDivElement>(null)
  const draggingRef = useRef(false)
  const notify = useUIStore((state) => state.notify)

  const hsv = hexToHsv(color)
  const activeHue = hsv.s < 0.04 ? hue : hsv.h

  useEffect(() => {
    setHexDraft(color)
    const next = hexToHsv(color)
    if (next.s >= 0.04) setHue(next.h)
  }, [color])

  const emitHsv = (h: number, s: number, v: number) => {
    onChange(hsvToHex({ h, s, v }))
  }

  const updateFromPointer = (clientX: number, clientY: number) => {
    const element = svRef.current
    if (!element) return
    const rect = element.getBoundingClientRect()
    const s = clamp((clientX - rect.left) / rect.width)
    const v = 1 - clamp((clientY - rect.top) / rect.height)
    emitHsv(activeHue, s, v)
  }

  const pickFromScreen = async () => {
    const EyeDropperCtor = (window as unknown as { EyeDropper?: new () => { open: () => Promise<{ sRGBHex: string }> } })
      .EyeDropper
    if (!EyeDropperCtor) {
      notify('Пипетка доступна в Chrome и Edge', 'warn')
      return
    }
    try {
      const result = await new EyeDropperCtor().open()
      const normalized = normalizeHex(result.sRGBHex)
      if (normalized) onChange(normalized)
    } catch {
      /* user cancelled */
    }
  }

  const rgb = hexToRgb(color)
  const hsl = hexToHsl(color)

  const commitHex = (value: string) => {
    setHexDraft(value)
    const normalized = normalizeHex(value)
    if (normalized) onChange(normalized)
  }

  const commitRgb = (channel: 'r' | 'g' | 'b', value: number) => {
    const next = { ...rgb, [channel]: clamp(value, 0, 255) }
    onChange(rgbToHex(next))
  }

  const commitHsl = (channel: 'h' | 's' | 'l', value: number) => {
    const next = {
      h: channel === 'h' ? clamp(value, 0, 360) : hsl.h,
      s: channel === 's' ? clamp(value, 0, 100) : hsl.s,
      l: channel === 'l' ? clamp(value, 0, 100) : hsl.l,
    }
    onChange(hslToHex(next))
  }

  return (
    <div className="space-y-3">
      <div className="flex gap-3">
        <MaterialSwatch style={style} size={70} className="shrink-0 rounded-xl" />
        <div className="min-w-0 flex-1">
          <div className="flex rounded-lg border border-white/[0.07] bg-black/30 p-0.5">
            {(['HEX', 'RGB', 'HSL'] as Format[]).map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setFormat(item)}
                className={`flex-1 rounded-md px-1.5 py-1 text-[10px] font-medium tracking-wide transition ${
                  format === item ? 'bg-white/[0.09] text-cream-50' : 'text-muted hover:text-cream-100'
                }`}
              >
                {item}
              </button>
            ))}
          </div>

          <div className="mt-2 flex items-center gap-1.5">
            {format === 'HEX' && (
              <input
                value={hexDraft.toUpperCase()}
                onChange={(event) => commitHex(event.target.value)}
                onBlur={() => setHexDraft(color)}
                spellCheck={false}
                className="field font-mono uppercase tracking-wide"
                aria-label="HEX"
              />
            )}
            {format === 'RGB' &&
              (['r', 'g', 'b'] as const).map((channel) => (
                <label key={channel} className="min-w-0 flex-1">
                  <span className="mb-0.5 block text-center text-[9px] uppercase text-muted">
                    {channel}
                  </span>
                  <input
                    type="number"
                    min={0}
                    max={255}
                    value={Math.round(rgb[channel])}
                    onChange={(event) => commitRgb(channel, Number(event.target.value))}
                    className="field px-1 text-center tabular-nums"
                  />
                </label>
              ))}
            {format === 'HSL' &&
              (
                [
                  ['h', hsl.h, 360],
                  ['s', hsl.s, 100],
                  ['l', hsl.l, 100],
                ] as const
              ).map(([channel, value, max]) => (
                <label key={channel} className="min-w-0 flex-1">
                  <span className="mb-0.5 block text-center text-[9px] uppercase text-muted">
                    {channel}
                  </span>
                  <input
                    type="number"
                    min={0}
                    max={max}
                    value={value}
                    onChange={(event) => commitHsl(channel, Number(event.target.value))}
                    className="field px-1 text-center tabular-nums"
                  />
                </label>
              ))}
            <button type="button" onClick={pickFromScreen} className="icon-btn mt-3.5 shrink-0" title="Пипетка">
              <Pipette size={14} />
            </button>
          </div>
        </div>
      </div>

      <div
        ref={svRef}
        className="relative h-28 w-full cursor-crosshair touch-none overflow-hidden rounded-xl ring-1 ring-white/10"
        style={{
          background: `linear-gradient(to top, #000 0%, rgba(0,0,0,0) 100%), linear-gradient(to right, #fff 0%, hsl(${activeHue} 100% 50%) 100%)`,
        }}
        onPointerDown={(event) => {
          draggingRef.current = true
          event.currentTarget.setPointerCapture(event.pointerId)
          updateFromPointer(event.clientX, event.clientY)
        }}
        onPointerMove={(event) => {
          if (draggingRef.current) updateFromPointer(event.clientX, event.clientY)
        }}
        onPointerUp={() => {
          draggingRef.current = false
        }}
        onPointerCancel={() => {
          draggingRef.current = false
        }}
      >
        <span
          className="pointer-events-none absolute h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow-[0_2px_8px_rgba(0,0,0,0.6)]"
          style={{ left: `${hsv.s * 100}%`, top: `${(1 - hsv.v) * 100}%` }}
        />
      </div>

      <input
        type="range"
        className="hue-range"
        min={0}
        max={360}
        value={activeHue}
        onChange={(event) => {
          const nextHue = Number(event.target.value)
          setHue(nextHue)
          emitHsv(nextHue, Math.max(0.18, hsv.s), Math.max(0.22, hsv.v))
        }}
        aria-label="Оттенок"
      />

      <div className="flex flex-wrap gap-1.5">
        {QUICK_COLORS.map((hex) => (
          <button
            key={hex}
            type="button"
            title={hex}
            onClick={() => onChange(hex)}
            className={`h-6 w-6 rounded-md ring-1 ring-inset ring-white/15 transition hover:scale-110 ${
              hex.toLowerCase() === color.toLowerCase() ? 'ring-2 ring-ember-300' : ''
            }`}
            style={{ backgroundColor: hex }}
          />
        ))}
      </div>
    </div>
  )
}
