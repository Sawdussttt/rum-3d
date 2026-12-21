/**
 * Procedural, *seamless*, *neutral grayscale* texture generators.
 *
 * Everything is generated on the CPU with an offscreen canvas and returned as a
 * grayscale image whose mid tone is ~0.52. That is important: the material
 * shader treats the texture as a *neutral modulator* of the object's base color
 * (see `three/materials/cozyMaterial.ts`). A mid-gray texel leaves the color
 * untouched, darker texels darken it, lighter texels lighten it — so the chosen
 * paint color always survives and only the micro-contrast/figure of the surface
 * is added.
 *
 * Seamlessness: every mathematical pattern uses value noise whose lattice wraps
 * modulo its cell count, and every drawn pattern is replicated across the 8
 * wrapped offsets. Noise coordinates are always in normalized UV, so scaling a
 * coordinate and the lattice together keeps the periodicity.
 */

export type TextureKind =
  | 'woodVertical'
  | 'woodHorizontal'
  | 'planks'
  | 'parquet'
  | 'tiles'
  | 'brick'
  | 'stone'
  | 'concrete'
  | 'plaster'
  | 'linen'
  | 'velvet'
  | 'boucle'
  | 'corduroy'
  | 'knit'
  | 'cotton'
  | 'leather'
  | 'kraft'
  | 'damask'
  | 'wicker'
  | 'terrazzo'
  | 'tatami'
  | 'rugOriental'
  | 'shoji'

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v)

function mulberry32(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Deterministic integer hash -> 0..1 */
function hash2(ix: number, iy: number, seed: number): number {
  let h = Math.imul(ix | 0, 374761393) ^ Math.imul(iy | 0, 668265263) ^ Math.imul(seed | 0, 362437)
  h = Math.imul(h ^ (h >>> 13), 1274126177)
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296
}

/** Periodic value noise in normalized UV space. */
function vnoise(u: number, v: number, cells: number, seed: number): number {
  const x = u * cells
  const y = v * cells
  const x0 = Math.floor(x)
  const y0 = Math.floor(y)
  const fx = x - x0
  const fy = y - y0
  const sx = fx * fx * (3 - 2 * fx)
  const sy = fy * fy * (3 - 2 * fy)
  const wrap = (n: number) => ((n % cells) + cells) % cells
  const xa = wrap(x0)
  const xb = wrap(x0 + 1)
  const ya = wrap(y0)
  const yb = wrap(y0 + 1)
  const a = hash2(xa, ya, seed)
  const b = hash2(xb, ya, seed)
  const c = hash2(xa, yb, seed)
  const d = hash2(xb, yb, seed)
  const top = a + (b - a) * sx
  const bottom = c + (d - c) * sx
  return top + (bottom - top) * sy
}

/** Fractal (multi-octave) periodic noise. */
function fbm(u: number, v: number, cells: number, seed: number, octaves = 3): number {
  let sum = 0
  let amp = 0.5
  let norm = 0
  let c = cells
  for (let i = 0; i < octaves; i++) {
    sum += amp * vnoise(u, v, c, seed + i * 131)
    norm += amp
    amp *= 0.5
    c *= 2
  }
  return sum / norm
}

type Painter = (u: number, v: number) => number

function painterCanvas(size: number, paint: Painter): HTMLCanvasElement {
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')!
  const image = ctx.createImageData(size, size)
  const data = image.data
  for (let y = 0; y < size; y++) {
    const v = (y + 0.5) / size
    for (let x = 0; x < size; x++) {
      const u = (x + 0.5) / size
      const value = Math.round(clamp01(paint(u, v)) * 255)
      const i = (y * size + x) * 4
      data[i] = value
      data[i + 1] = value
      data[i + 2] = value
      data[i + 3] = 255
    }
  }
  ctx.putImageData(image, 0, 0)
  return canvas
}

function blank(size: number, fill = 0): HTMLCanvasElement {
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')!
  const g = Math.round(fill * 255)
  ctx.fillStyle = `rgb(${g},${g},${g})`
  ctx.fillRect(0, 0, size, size)
  return canvas
}


const gray = (v: number) => {
  const g = Math.round(clamp01(v) * 255)
  return `rgb(${g},${g},${g})`
}

/* ------------------------------------------------------------------ *
 * Wood
 * ------------------------------------------------------------------ */

function woodGrain(vertical: boolean, seed: number, dark = 0): Painter {
  const knotA = { x: hash2(2, 7, seed), y: hash2(9, 3, seed) }
  return (u, v) => {
    // `along` runs with the grain, `across` is perpendicular to it.
    const along = vertical ? v : u
    const across = vertical ? u : v
    // slow wander of the whole grain bundle
    const warp = (fbm(u * 2, v * 2, 2, seed + 11, 3) - 0.5) * 2.2
    // broad growth rings
    const rings = Math.sin((across * 7 + warp * 0.22) * Math.PI * 2)
    // thin, mostly straight grain lines
    const lines = Math.pow(Math.abs(Math.sin((across * 44 + warp * 0.5) * Math.PI)), 16)
    // pores: features stretched along the grain direction
    const pore = vertical
      ? vnoise(u * 12, v * 3, 3, seed + 41)
      : vnoise(u * 3, v * 12, 3, seed + 41)
    // a couple of knots, wrapped around the tile
    let knot = 0
    for (const off of [-1, 0, 1]) {
      const du = along - (knotA.x + off)
      const dv = across - knotA.y
      const d = Math.sqrt(du * du + dv * dv)
      knot += Math.exp(-(d * d) / 0.0012) * 0.14
    }
    return (
      0.575 +
      rings * 0.028 +
      (pore - 0.5) * 0.07 +
      (fbm(u, v, 6, seed + 77, 3) - 0.5) * 0.045 -
      lines * 0.15 -
      knot -
      dark
    )
  }
}

function planksTexture(size: number, seed: number, horizontal: boolean) {
  const boards = 5
  return painterCanvas(size, (u, v) => {
    const across = horizontal ? v : u
    const along = horizontal ? u : v
    const pos = across * boards
    const bi = Math.floor(pos)
    const local = pos - bi
    const seamDist = Math.min(local, 1 - local) / boards
    const tone = hash2(bi, 3, seed) * 0.07 - 0.035
    const warp = (fbm(u * 2, v * 2, 2, seed + bi * 13, 3) - 0.5) * 2.0
    const lines = Math.pow(Math.abs(Math.sin((across * 44 + warp * 0.6) * Math.PI)), 16)
    const pore = vnoise(u * 12 + bi, v * 3, 3, seed + 5)
    let val =
      0.575 +
      tone +
      (pore - 0.5) * 0.07 +
      (fbm(u, v, 12, seed + 5, 3) - 0.5) * 0.05 -
      lines * 0.14
    // butt joint inside each board
    const buttSeed = hash2(bi, 9, seed)
    const buttPos = (along * 2 + buttSeed) % 1
    if (buttPos < 0.004) val = 0.32
    if (seamDist < 0.0035) val = 0.29
    else if (seamDist < 0.006) val *= 0.84
    return val
  })
}

/** Basket-weave parquet: alternating groups of narrow strips. */
function parquetTexture(size: number, seed: number) {
  const cells = 4
  return painterCanvas(size, (u, v) => {
    const cx = Math.floor(u * cells)
    const cy = Math.floor(v * cells)
    const lx = u * cells - cx
    const ly = v * cells - cy
    const vertical = (cx + cy) % 2 === 0
    const across = vertical ? lx : ly
    const along = vertical ? ly : lx
    const border = Math.min(Math.min(lx, 1 - lx), Math.min(ly, 1 - ly))
    if (border < 0.022) return 0.33 + (vnoise(u, v, 64, seed + 2) - 0.5) * 0.06
    const strips = 5
    const stripPos = across * strips
    const si = Math.floor(stripPos)
    const sLocal = stripPos - si
    const tone = hash2(cx * 7 + si, cy * 11, seed) * 0.11 - 0.055
    const stripEdge = Math.min(sLocal, 1 - sLocal) < 0.055 ? -0.055 : 0
    const wave = (vnoise(u * 4, v * 4, 4, seed + 3) - 0.5) * 2.4
    const grain = Math.sin((along * 30 + wave) * Math.PI * 2) * 0.022
    const fiber = (vnoise(u, v, 96, seed + 11) - 0.5) * 0.055
    const sheen = (1 - Math.min(1, border / 0.22)) * 0.035
    return 0.55 + tone + stripEdge + grain + fiber + sheen
  })
}

/* ------------------------------------------------------------------ *
 * Stone / plaster
 * ------------------------------------------------------------------ */

function masonryTexture(size: number, opts: {
  rows: number
  cols: number
  mortar: number
  unit: number
  rough: number
  seed: number
}) {
  const { rows, cols, mortar, unit, rough, seed } = opts
  return painterCanvas(size, (u, v) => {
    // wobbly joints: the row/column grid is displaced by low-frequency noise
    // the wobble fades to zero at the tile borders so the texture stays seamless
    const wobbleV = (fbm(u, v, 5, seed + 61, 2) - 0.5) * 0.09 * Math.sin(Math.PI * v)
    const wobbleU = (fbm(u, v, 5, seed + 83, 2) - 0.5) * 0.09 * Math.sin(Math.PI * u)
    const rowPos = v * rows + wobbleV
    const row = ((Math.floor(rowPos) % rows) + rows) % rows
    const rowLocal = rowPos - Math.floor(rowPos)
    const shift = (row % 2) * 0.5
    const colPos = (u + shift) * cols + wobbleU
    const col = ((Math.floor(colPos) % cols) + cols) % cols
    const colLocal = colPos - Math.floor(colPos)
    const edge = Math.min(Math.min(rowLocal, 1 - rowLocal) / rows, Math.min(colLocal, 1 - colLocal) / cols)
    if (edge < mortar) {
      return 0.34 + (fbm(u, v, 26, seed + 3, 2) - 0.5) * 0.1
    }
    const blockTone = hash2(col, row, seed) * 0.075 - 0.0375
    const detail =
      (fbm(u, v, 8, seed + row * 17 + col * 5, 4) - 0.5) * unit +
      (vnoise(u, v, 72, seed + 9) - 0.5) * rough
    const pitting = vnoise(u, v, 150, seed + 27) > 0.88 ? -0.06 : 0
    const bevel = edge < mortar * 2.4 ? (1 - edge / (mortar * 2.4)) * 0.09 : 0
    return 0.545 + blockTone + detail + pitting - bevel
  })
}

function concreteTexture(size: number, seed: number) {
  return painterCanvas(size, (u, v) => {
    const base = 0.55
    const big = (fbm(u, v, 4, seed, 4) - 0.5) * 0.16
    const mid = (fbm(u, v, 12, seed + 21, 3) - 0.5) * 0.09
    const fine = (vnoise(u, v, 160, seed + 33) - 0.5) * 0.06
    const speck = vnoise(u, v, 220, seed + 51) > 0.93 ? -0.07 : 0
    const stain = Math.max(0, fbm(u, v, 2, seed + 71, 2) - 0.62) * 0.35
    return base + big + mid + fine + speck - stain
  })
}

function plasterTexture(size: number, seed: number) {
  return painterCanvas(size, (u, v) => {
    // soft venetian trowel: broad low-contrast swirls + fine tooth
    const a = fbm(u, v, 3, seed, 4)
    const b = fbm(v * 0.9 + 0.05, u * 0.9, 6, seed + 17, 4)
    const swirl = Math.sin((a * 4 + b * 4) * Math.PI) * 0.018
    const tooth = (vnoise(u, v, 190, seed + 41) - 0.5) * 0.035
    const patch = (fbm(u, v, 9, seed + 53, 3) - 0.5) * 0.04
    return 0.556 + (a - 0.5) * 0.045 + (b - 0.5) * 0.032 + swirl + tooth + patch * 0.8
  })
}

/** Running-bond brick wall. */
function brickTexture(size: number, seed: number) {
  return painterCanvas(size, (u, v) => {
    const rows = 8
    const cols = 4
    const rowPos = v * rows
    const row = Math.floor(rowPos)
    const rowLocal = rowPos - row
    const colPos = (u + (row % 2) * 0.5) * cols
    const col = Math.floor(colPos)
    const colLocal = colPos - Math.floor(colPos)
    const edge = Math.min(Math.min(rowLocal, 1 - rowLocal) / rows, Math.min(colLocal, 1 - colLocal) / cols)
    if (edge < 0.006) return 0.42 + (fbm(u, v, 48, seed, 2) - 0.5) * 0.06
    const brickTone = hash2(col, row, seed) * 0.2 - 0.1
    const pores = (fbm(u, v, 24, seed + row * 7, 3) - 0.5) * 0.12
    const chip = vnoise(u, v, 90, seed + 13) > 0.9 ? -0.09 : 0
    const bevel = edge < 0.012 ? (1 - edge / 0.012) * 0.08 : 0
    return 0.55 + brickTone + pores + chip - bevel
  })
}

function tilesTexture(size: number, seed: number, count = 4) {
  return painterCanvas(size, (u, v) => {
    const fx = u * count
    const fy = v * count
    const ex = Math.min(fx % 1, 1 - (fx % 1))
    const ey = Math.min(fy % 1, 1 - (fy % 1))
    const edge = Math.min(ex, ey)
    if (edge < 0.03) return 0.4 + (fbm(u, v, 40, seed, 2) - 0.5) * 0.05
    const tone = hash2(Math.floor(fx), Math.floor(fy), seed) * 0.08 - 0.04
    const cloud = (fbm(u, v, 10, seed + 5, 3) - 0.5) * 0.07
    const vein = Math.abs(fbm(u, v, 6, seed + 31, 3) - 0.5) < 0.02 ? 0.05 : 0
    return 0.57 + tone + cloud + vein
  })
}

function terrazzoTexture(size: number, seed: number) {
  const canvas = painterCanvas(size, (u, v) => 0.6 + (fbm(u, v, 6, seed, 2) - 0.5) * 0.05)
  const ctx = canvas.getContext('2d')!
  const rand = mulberry32(seed + 7)
  for (let i = 0; i < 420; i++) {
    const x = rand() * size
    const y = rand() * size
    const r = 1 + rand() * size * 0.011
    const tone = 0.38 + rand() * 0.3
    ctx.fillStyle = gray(tone)
    for (const ox of [-size, 0, size]) {
      for (const oy of [-size, 0, size]) {
        if (x + ox < -r * 2 || x + ox > size + r * 2) continue
        if (y + oy < -r * 2 || y + oy > size + r * 2) continue
        ctx.beginPath()
        ctx.moveTo(x + ox + r, y + oy)
        const sides = 5 + Math.floor(rand() * 3)
        for (let s = 1; s < sides; s++) {
          const a = (s / sides) * Math.PI * 2
          const rr = r * (0.7 + rand() * 0.6)
          ctx.lineTo(x + ox + Math.cos(a) * rr, y + oy + Math.sin(a) * rr)
        }
        ctx.closePath()
        ctx.fill()
      }
    }
  }
  return canvas
}

/* ------------------------------------------------------------------ *
 * Fabrics
 * ------------------------------------------------------------------ */

function linenTexture(size: number, seed: number): HTMLCanvasElement {
  return painterCanvas(size, (u, v) => {
    const threads = 54
    const wobbleU = (vnoise(u, v, 9, seed + 2) - 0.5) * 0.9
    const wobbleV = (vnoise(u, v, 9, seed + 4) - 0.5) * 0.9
    const warp = Math.sin(u * Math.PI * 2 * threads + wobbleU)
    const weft = Math.sin(v * Math.PI * 2 * threads + wobbleV)
    const weave = warp * weft * 0.4 + (warp + weft) * 0.3
    // slubs: long thin irregularities in the yarn
    const slub = (vnoise(u * 3, v, 3, seed + 3) - 0.5) * 0.05
    const draft = (fbm(u, v, 5, seed + 9, 3) - 0.5) * 0.06
    const fuzz = (vnoise(u, v, 180, seed + 21) - 0.5) * 0.04
    return 0.545 + weave * 0.06 + slub + draft + fuzz
  })
}

function cottonTexture(size: number, seed: number): HTMLCanvasElement {
  return painterCanvas(size, (u, v) => {
    const threads = 64
    const warp = Math.sin(u * Math.PI * 2 * threads)
    const weft = Math.sin(v * Math.PI * 2 * threads)
    const weave = Math.sign(warp) * Math.sign(weft) * 0.5
    return 0.54 + weave * 0.035 + (fbm(u, v, 7, seed, 3) - 0.5) * 0.08 + (vnoise(u, v, 140, seed + 4) - 0.5) * 0.04
  })
}

function velvetTexture(size: number, seed: number): HTMLCanvasElement {
  return painterCanvas(size, (u, v) => {
    const pile = (fbm(u * 2, v * 10, 20, seed, 3) - 0.5) * 0.08
    const sheen = Math.sin(v * Math.PI * 2 * 3) * 0.012
    const fine = (vnoise(u, v, 240, seed + 13) - 0.5) * 0.035
    const folds =
      Math.sin((u + (fbm(u, v, 3, seed + 5, 2) - 0.5) * 0.25) * Math.PI * 2 * 2) * 0.022 +
      Math.sin((v + (fbm(u, v, 4, seed + 9, 2) - 0.5) * 0.3) * Math.PI * 2 * 5) * 0.012
    return 0.52 + pile + sheen + fine + folds
  })
}

function boucleTexture(size: number, seed: number): HTMLCanvasElement {
  const canvas = painterCanvas(size, (u, v) => 0.52 + (fbm(u, v, 8, seed, 3) - 0.5) * 0.06)
  const ctx = canvas.getContext('2d')!
  const rand = mulberry32(seed + 21)
  const loops = Math.round((size / 512) * 2600) + 600
  for (let i = 0; i < loops; i++) {
    const x = rand() * size
    const y = rand() * size
    const r = size * (0.0025 + rand() * 0.0075)
    const tone = 0.47 + rand() * 0.13
    ctx.strokeStyle = gray(tone)
    ctx.lineWidth = Math.max(1, size * 0.0022)
    ctx.beginPath()
    ctx.arc(x, y, r, rand() * Math.PI, rand() * Math.PI + Math.PI * 0.9)
    ctx.stroke()
    // wrapped copies for loops that cross the tile edge
    for (const ox of [-size, size]) {
      for (const oy of [-size, size]) {
        ctx.beginPath()
        ctx.arc(x + ox, y + oy, r, 0, Math.PI * 1.2)
        ctx.stroke()
      }
    }
  }
  return canvas
}

function corduroyTexture(size: number, seed: number): HTMLCanvasElement {
  return painterCanvas(size, (u, v) => {
    const ribs = 40
    const p = (u * ribs) % 1
    const ribProfile = Math.sin(p * Math.PI) ** 0.6
    const groove = p < 0.06 || p > 0.94 ? -0.1 : 0
    const fuzz = (vnoise(u, v, 200, seed) - 0.5) * 0.04
    return 0.5 + ribProfile * 0.1 + groove + fuzz + (fbm(u, v, 6, seed + 7, 3) - 0.5) * 0.05
  })
}

function knitTexture(size: number, seed: number): HTMLCanvasElement {
  const canvas = blank(size, 0.52)
  const ctx = canvas.getContext('2d')!
  const cols = 10
  const rows = 10
  const cw = size / cols
  const ch = size / rows
  const rand = mulberry32(seed)
  for (let oy = -1; oy <= 1; oy++) {
    for (let ox = -1; ox <= 1; ox++) {
      for (let gy = 0; gy < rows; gy++) {
        for (let gx = 0; gx < cols; gx++) {
          const x = gx * cw + ox * size + cw / 2
          const y = gy * ch + oy * size + ch / 2
          const tone = 0.45 + rand() * 0.09
          // soft shadow under the stitch
          ctx.strokeStyle = gray(tone - 0.11)
          ctx.lineWidth = size * 0.032
          ctx.lineCap = 'round'
          ctx.beginPath()
          ctx.moveTo(x - cw * 0.32, y - ch * 0.2)
          ctx.quadraticCurveTo(x - cw * 0.04, y + ch * 0.36, x, y + ch * 0.38)
          ctx.quadraticCurveTo(x + cw * 0.04, y + ch * 0.36, x + cw * 0.32, y - ch * 0.2)
          ctx.stroke()
          // yarn highlight
          ctx.strokeStyle = gray(tone + 0.05)
          ctx.lineWidth = size * 0.018
          ctx.beginPath()
          ctx.moveTo(x - cw * 0.3, y - ch * 0.16)
          ctx.quadraticCurveTo(x - cw * 0.03, y + ch * 0.3, x, y + ch * 0.32)
          ctx.quadraticCurveTo(x + cw * 0.03, y + ch * 0.3, x + cw * 0.3, y - ch * 0.16)
          ctx.stroke()
          // side loop
          ctx.strokeStyle = gray(tone - 0.05)
          ctx.lineWidth = size * 0.012
          ctx.beginPath()
          ctx.arc(x, y - ch * 0.08, cw * 0.2, 0.25, Math.PI - 0.25)
          ctx.stroke()
        }
      }
    }
  }
  return canvas
}

function leatherTexture(size: number, seed: number): HTMLCanvasElement {
  return painterCanvas(size, (u, v) => {
    // ridged noise -> rounded pebble grain
    const grain = 1 - Math.abs(vnoise(u, v, 48, seed) * 2 - 1)
    const grain2 = 1 - Math.abs(vnoise(u, v, 96, seed + 13) * 2 - 1)
    const pores = (vnoise(u, v, 220, seed + 31) - 0.5) * 0.05
    const patina = (fbm(u, v, 4, seed + 3, 3) - 0.5) * 0.09
    return 0.52 + (grain - 0.5) * 0.1 + (grain2 - 0.5) * 0.06 + pores + patina
  })
}

function kraftTexture(size: number, seed: number): HTMLCanvasElement {
  return painterCanvas(size, (u, v) => {
    const fiber = (fbm(u * 4, v, 16, seed, 4) - 0.5) * 0.1
    const fine = (vnoise(u, v, 200, seed + 5) - 0.5) * 0.07
    const fleck = hash2(Math.floor(u * 220), Math.floor(v * 220), seed + 9) > 0.985 ? -0.16 : 0
    const cloud = (fbm(u, v, 3, seed + 11, 2) - 0.5) * 0.08
    return 0.56 + fiber + fine + fleck + cloud
  })
}

/** Symmetrical damask / brocade wallpaper motif on a half-drop grid. */
function damaskTexture(size: number, seed: number): HTMLCanvasElement {
  const canvas = blank(size, 0.55)
  const ctx = canvas.getContext('2d')!
  const cell = size / 2
  void seed

  const motif = (cx: number, cy: number, s: number) => {
    ctx.save()
    ctx.translate(cx, cy)
    ctx.scale(s, s)

    // four-petal flower
    for (let i = 0; i < 4; i++) {
      ctx.save()
      ctx.rotate((i * Math.PI) / 2)
      const gradient = ctx.createRadialGradient(0, -0.16, 0.01, 0, -0.16, 0.24)
      gradient.addColorStop(0, gray(0.68))
      gradient.addColorStop(1, gray(0.59))
      ctx.fillStyle = gradient
      ctx.beginPath()
      ctx.ellipse(0, -0.15, 0.07, 0.16, 0, 0, Math.PI * 2)
      ctx.fill()
      ctx.strokeStyle = gray(0.47)
      ctx.lineWidth = 0.009
      ctx.stroke()
      ctx.restore()
    }

    // centre
    ctx.fillStyle = gray(0.47)
    ctx.beginPath()
    ctx.arc(0, 0, 0.032, 0, Math.PI * 2)
    ctx.fill()

    // scrolling vines
    ctx.strokeStyle = gray(0.47)
    ctx.lineWidth = 0.011
    ctx.lineCap = 'round'
    ctx.beginPath()
    ctx.moveTo(-0.33, -0.1)
    ctx.bezierCurveTo(-0.44, 0.12, -0.16, 0.31, 0, 0.21)
    ctx.bezierCurveTo(0.16, 0.31, 0.44, 0.12, 0.33, -0.1)
    ctx.stroke()

    // leaves on the vines
    ctx.fillStyle = gray(0.61)
    for (const dir of [-1, 1]) {
      ctx.save()
      ctx.translate(dir * 0.26, 0.1)
      ctx.rotate(dir * 0.5)
      ctx.beginPath()
      ctx.ellipse(0, 0, 0.045, 0.11, 0, 0, Math.PI * 2)
      ctx.fill()
      ctx.restore()
    }

    // hanging teardrop
    ctx.fillStyle = gray(0.64)
    ctx.beginPath()
    ctx.moveTo(0, 0.3)
    ctx.bezierCurveTo(0.1, 0.4, 0.08, 0.5, 0, 0.55)
    ctx.bezierCurveTo(-0.08, 0.5, -0.1, 0.4, 0, 0.3)
    ctx.fill()
    ctx.restore()
  }

  const diamond = (cx: number, cy: number, s: number) => {
    ctx.save()
    ctx.translate(cx, cy)
    ctx.rotate(Math.PI / 4)
    ctx.fillStyle = gray(0.6)
    ctx.fillRect(-s / 2, -s / 2, s, s)
    ctx.strokeStyle = gray(0.48)
    ctx.lineWidth = 0.008
    ctx.strokeRect(-s / 2, -s / 2, s, s)
    ctx.restore()
  }

  for (let oy = -1; oy <= 1; oy++) {
    for (let ox = -1; ox <= 1; ox++) {
      const bx = ox * size
      const by = oy * size
      motif(bx + cell * 0.5, by + cell * 0.62, cell * 0.95)
      motif(bx + cell * 1.5, by + cell * 1.62, cell * 0.95)
      motif(bx + cell * 0.5, by + cell * 1.5, cell * 0.46)
      motif(bx + cell * 1.5, by + cell * 0.5, cell * 0.46)
      diamond(bx + cell, by + cell, cell * 0.11)
      diamond(bx, by, cell * 0.11)
      diamond(bx + size, by + size, cell * 0.11)
      diamond(bx + size, by, cell * 0.11)
      diamond(bx, by + size, cell * 0.11)
    }
  }
  return canvas
}

/** Interlocking basket weave: continuous horizontal reeds over/under vertical ones. */
function wickerTexture(size: number, seed: number): HTMLCanvasElement {
  const cells = 10
  const band = 0.64
  const half = band / 2
  return painterCanvas(size, (u, v) => {
    const fx = u * cells
    const fy = v * cells
    const ix = Math.floor(fx)
    const iy = Math.floor(fy)
    const lx = fx - ix
    const ly = fy - iy
    const dx = Math.abs(lx - 0.5)
    const dy = Math.abs(ly - 0.5)
    const inH = dy < half
    const inV = dx < half
    const fiber = (fbm(u * 4, v * 4, 4, seed + 5, 3) - 0.5) * 0.05
    if (!inH && !inV) {
      // dark gap between the reeds
      return 0.36 + (vnoise(u, v, 70, seed + 9) - 0.5) * 0.07
    }
    // over/under stacking at each crossing
    const horizontalOnTop = (ix + iy) % 2 === 0
    const useHorizontal = inH && (!inV || horizontalOnTop)
    const dist = Math.min(1, (useHorizontal ? dy : dx) / half)
    const profile = Math.sqrt(Math.max(0, 1 - dist * dist))
    const tone = useHorizontal ? hash2(0, iy, seed) * 0.05 : hash2(ix, 1, seed) * 0.05
    const edgeShadow = dist > 0.8 ? -0.07 : 0
    return 0.43 + profile * 0.17 + tone + fiber + edgeShadow
  })
}

/**
 * Tatami (igusa) — a dense, even rush weave. The pattern is a fine horizontal
 * rib with a very slight per-row tone shift; the overall tone stays near 0.5 so
 * the paint colour survives. Two subtle mat seams run along the edges of the
 * tile, which reads as the cloth border between tatami mats.
 */
function tatamiTexture(size: number, seed: number): HTMLCanvasElement {
  return painterCanvas(size, (u, v) => {
    const rows = 46
    const fy = v * rows
    const ly = fy - Math.floor(fy)
    const rowTone = hash2(Math.floor(fy), 3, seed) * 0.035 - 0.017
    // rounded rush fibre profile
    const profile = Math.sqrt(Math.max(0, 1 - Math.pow((ly - 0.5) * 2, 2)))
    const fibre = (fbm(u * 6, v * 6, 3, seed + 11, 2) - 0.5) * 0.035
    // thin dark border near the mat edges (u ≈ 0 / 0.5 / 1)
    const edge = Math.min(u, 1 - u, Math.abs(u - 0.5))
    const seam = edge < 0.012 ? -0.16 : edge < 0.03 ? -0.05 : 0
    return 0.5 + profile * 0.075 + rowTone + fibre + seam
  })
}

/**
 * Vintage oriental rug: a border frame, an inner guard stripe and a soft
 * medallion lattice. Everything is low-contrast so the base colour (burgundy)
 * stays dominant and only the ornament reads.
 */
function rugOrientalTexture(size: number, seed: number): HTMLCanvasElement {
  const canvas = painterCanvas(size, (u, v) => {
    const edge = Math.min(u, 1 - u, v, 1 - v)
    const field = 0.5 + (fbm(u * 5, v * 5, 4, seed, 3) - 0.5) * 0.05
    // medallion / lattice motif in the field
    const gu = Math.abs(u - 0.5) * 2
    const gv = Math.abs(v - 0.5) * 2
    const diamond = Math.abs(gu + gv - 0.62) < 0.05 || Math.abs(gu - gv) < 0.045
    const motif = diamond && gu < 0.72 && gv < 0.72 ? 0.1 : 0
    // outer border band
    const border = edge < 0.055 ? 0.14 : 0
    // guard stripe just inside the border
    const guard = edge > 0.062 && edge < 0.085 ? -0.12 : 0
    return field + motif + border + guard
  })
  return canvas
}

/**
 * Shoji paper — a faint fibrous wash with a barely visible horizontal laid
 * pattern. Kept almost neutral (very low contrast) so the panel glows softly
 * instead of reading as dirty gray.
 */
function shojiTexture(size: number, seed: number): HTMLCanvasElement {
  return painterCanvas(size, (u, v) => {
    const fibre = (fbm(u * 3, v * 9, 3, seed + 3, 2) - 0.5) * 0.045
    const cloud = (fbm(u * 2, v * 2, 2, seed + 17, 2) - 0.5) * 0.03
    return 0.53 + fibre + cloud
  })
}

export type TextureGenerator = (size: number, seed: number) => HTMLCanvasElement

export const textureGenerators: Record<TextureKind, TextureGenerator> = {
  woodVertical: (size, seed) => painterCanvas(size, woodGrain(true, seed)),
  woodHorizontal: (size, seed) => painterCanvas(size, woodGrain(false, seed + 4, 0.055)),
  planks: (size, seed) => planksTexture(size, seed, false),
  parquet: (size, seed) => parquetTexture(size, seed),
  tiles: (size, seed) => tilesTexture(size, seed, 4),
  brick: (size, seed) => brickTexture(size, seed),
  stone: (size, seed) => masonryTexture(size, { rows: 7, cols: 3, mortar: 0.014, unit: 0.12, rough: 0.07, seed }),
  concrete: (size, seed) => concreteTexture(size, seed),
  plaster: (size, seed) => plasterTexture(size, seed),
  linen: (size, seed) => linenTexture(size, seed),
  velvet: (size, seed) => velvetTexture(size, seed),
  boucle: (size, seed) => boucleTexture(size, seed),
  corduroy: (size, seed) => corduroyTexture(size, seed),
  knit: (size, seed) => knitTexture(size, seed),
  cotton: (size, seed) => cottonTexture(size, seed),
  leather: (size, seed) => leatherTexture(size, seed),
  kraft: (size, seed) => kraftTexture(size, seed),
  damask: (size, seed) => damaskTexture(size, seed),
  wicker: (size, seed) => wickerTexture(size, seed),
  terrazzo: (size, seed) => terrazzoTexture(size, seed),
  tatami: (size, seed) => tatamiTexture(size, seed),
  rugOriental: (size, seed) => rugOrientalTexture(size, seed),
  shoji: (size, seed) => shojiTexture(size, seed),
}
