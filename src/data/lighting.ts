export interface LightingPreset {
  id: string
  name: string
  subtitle: string
  ambient: number
  kelvin: number
  bloom: number
  shadows: number
  exposure: number
  windowLight: boolean
  fireplaceLight: boolean
  lampLight: boolean
  cauldronLight: boolean
  /** intensity of the key light coming through the window */
  sun: number
  /** colour of the key light — usually derived from kelvin, overridable for mood */
  sunColor?: string
  fill: number
  fillColor: string
  envIntensity: number
  background: string
  vignette: number
}

export const lightingPresets: LightingPreset[] = [
  {
    id: 'daylight',
    name: 'Дневной свет',
    subtitle: 'Мягкое утро, тени от растений',
    ambient: 0.42,
    kelvin: 5600,
    bloom: 0.22,
    shadows: 0.6,
    exposure: 0.96,
    windowLight: true,
    fireplaceLight: false,
    lampLight: false,
    cauldronLight: false,
    sun: 1.7,
    fill: 0.26,
    fillColor: '#dbe7f2',
    envIntensity: 0.4,
    background: '#2a251f',
    vignette: 0.34,
  },
  {
    id: 'cozy-fireplace',
    name: 'Уютный вечер',
    subtitle: 'Камин, свечи, глубокие тени',
    ambient: 0.16,
    kelvin: 2400,
    bloom: 0.65,
    shadows: 0.65,
    exposure: 1.05,
    windowLight: true,
    fireplaceLight: true,
    lampLight: true,
    cauldronLight: false,
    sun: 0.5,
    fill: 0.12,
    fillColor: '#ffb877',
    envIntensity: 0.16,
    background: '#1b1410',
    vignette: 0.55,
  },
  {
    id: 'magical-dusk',
    name: 'Магические сумерки',
    subtitle: 'Синий сумрак и изумрудное свечение',
    ambient: 0.2,
    kelvin: 8200,
    // Kept low: a strong bloom here turned every lit lampshade and candle
    // into a giant white ball.
    bloom: 0.6,
    shadows: 0.5,
    exposure: 1.0,
    windowLight: true,
    // The alchemist room is lit by its fireplace as well as the cauldron.
    fireplaceLight: true,
    lampLight: true,
    cauldronLight: true,
    sun: 0.9,
    sunColor: '#93a9ff',
    fill: 0.34,
    fillColor: '#6d6ce0',
    envIntensity: 0.22,
    background: '#131120',
    vignette: 0.6,
  },
  {
    id: 'vintage-tungsten',
    name: 'Винтажный тёплый',
    subtitle: 'Лампы накаливания, полумрак',
    ambient: 0.56,
    kelvin: 2750,
    bloom: 0.55,
    shadows: 0.58,
    exposure: 1.08,
    windowLight: true,
    fireplaceLight: true,
    lampLight: true,
    cauldronLight: false,
    sun: 0.9,
    sunColor: '#ffca8a',
    fill: 0.4,
    fillColor: '#ffb066',
    envIntensity: 0.4,
    background: '#1a1410',
    vignette: 0.46,
  },
  {
    id: 'studio',
    name: 'Студийный',
    subtitle: 'Ровный белый свет для настройки цвета',
    ambient: 0.55,
    kelvin: 6200,
    bloom: 0.06,
    shadows: 0.42,
    exposure: 0.9,
    windowLight: true,
    fireplaceLight: false,
    lampLight: false,
    cauldronLight: false,
    sun: 1.25,
    sunColor: '#fff6ea',
    fill: 0.3,
    fillColor: '#eef2f7',
    envIntensity: 0.45,
    background: '#2e2a26',
    vignette: 0.2,
  },
]

export const lightingById = new Map(lightingPresets.map((p) => [p.id, p]))

export const DEFAULT_LIGHTING_ID = 'daylight'

export function lightingStateFromPreset(id: string) {
  const preset = lightingById.get(id) ?? lightingPresets[0]
  return {
    presetId: preset.id,
    intensity: 1,
    kelvin: preset.kelvin,
    bloom: preset.bloom,
    shadows: preset.shadows,
    exposure: preset.exposure,
    windowLight: preset.windowLight,
    fireplaceLight: preset.fireplaceLight,
    lampLight: preset.lampLight,
    cauldronLight: preset.cauldronLight,
  }
}

/** Kelvin → RGB tint used for the ambient / key light. */
export function kelvinToColor(kelvin: number): string {
  const t = Math.min(40000, Math.max(1000, kelvin)) / 100
  let r: number
  let g: number
  let b: number
  if (t <= 66) {
    r = 255
    g = 99.4708025861 * Math.log(t) - 161.1195681661
  } else {
    r = 329.698727446 * Math.pow(t - 60, -0.1332047592)
    g = 288.1221695283 * Math.pow(t - 60, -0.0755148492)
  }
  if (t >= 66) {
    b = 255
  } else if (t <= 19) {
    b = 0
  } else {
    b = 138.5177312231 * Math.log(t - 10) - 305.0447927307
  }
  const clamp = (v: number) => Math.round(Math.min(255, Math.max(0, v)))
  return `#${clamp(r).toString(16).padStart(2, '0')}${clamp(g).toString(16).padStart(2, '0')}${clamp(b)
    .toString(16)
    .padStart(2, '0')}`
}
