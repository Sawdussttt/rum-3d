import type { CSSProperties } from 'react'

export function Slider({
  label,
  value,
  min,
  max,
  step = 1,
  onChange,
  format,
  hint,
  disabled,
}: {
  label: string
  value: number
  min: number
  max: number
  step?: number
  onChange: (value: number) => void
  format?: (value: number) => string
  hint?: string
  disabled?: boolean
}) {
  const percent = Math.min(100, Math.max(0, ((value - min) / (max - min)) * 100))
  return (
    <label className={`block ${disabled ? 'opacity-45' : ''}`}>
      <div className="mb-1 flex items-baseline justify-between gap-2">
        <span className="label-xs">{label}</span>
        <span className="text-[11px] font-medium tabular-nums text-cream-100/80">
          {format ? format(value) : value}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        disabled={disabled}
        onChange={(event) => onChange(Number(event.target.value))}
        style={{ '--fill': `${percent}%` } as CSSProperties}
      />
      {hint && <p className="mt-0.5 text-[10px] leading-snug text-muted/70">{hint}</p>}
    </label>
  )
}

export function DualSlider({
  labels,
  values,
  min,
  max,
  step = 0.1,
  onChange,
}: {
  labels: [string, string]
  values: [number, number]
  min: number
  max: number
  step?: number
  onChange: (index: 0 | 1, value: number) => void
}) {
  return (
    <div className="grid grid-cols-2 gap-3">
      {[0, 1].map((index) => (
        <Slider
          key={index}
          label={labels[index as 0 | 1]}
          value={values[index as 0 | 1]}
          min={min}
          max={max}
          step={step}
          onChange={(value) => onChange(index as 0 | 1, value)}
        />
      ))}
    </div>
  )
}
