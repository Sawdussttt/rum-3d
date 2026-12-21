/**
 * Built-in picture designs for the «Картина» object.
 *
 * Every design is drawn on a 480×360 canvas with the same muted, cosy palette
 * family as the room, so a picture never clashes with the scene. The canvas is
 * then handed to the texture cache → GPU.
 */

export interface ArtworkDesign {
  id: string
  name: string
  /** Soft background gradient used behind the frame. */
  background: [string, string]
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void
}

const W = 480
const H = 360

function sky(ctx: CanvasRenderingContext2D, top: string, bottom: string) {
  const gradient = ctx.createLinearGradient(0, 0, 0, H)
  gradient.addColorStop(0, top)
  gradient.addColorStop(1, bottom)
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, W, H)
}

function hill(ctx: CanvasRenderingContext2D, color: string, y: number, amplitude: number, offset = 0) {
  ctx.fillStyle = color
  ctx.beginPath()
  ctx.moveTo(0, H)
  for (let x = 0; x <= W; x += 8) {
    ctx.lineTo(x, y + Math.sin((x / W) * Math.PI * 2 + offset) * amplitude)
  }
  ctx.lineTo(W, H)
  ctx.closePath()
  ctx.fill()
}

function sun(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, color: string) {
  const glow = ctx.createRadialGradient(x, y, 0, x, y, r * 3)
  glow.addColorStop(0, color)
  glow.addColorStop(1, 'rgba(255,214,150,0)')
  ctx.fillStyle = glow
  ctx.beginPath()
  ctx.arc(x, y, r * 3, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = color
  ctx.beginPath()
  ctx.arc(x, y, r, 0, Math.PI * 2)
  ctx.fill()
}

function pine(ctx: CanvasRenderingContext2D, x: number, base: number, height: number, color: string) {
  ctx.fillStyle = color
  const tiers = 4
  for (let i = 0; i < tiers; i++) {
    const y = base - (height / tiers) * i
    const width = (height / tiers) * 1.25 * (1 - i / (tiers * 1.2))
    ctx.beginPath()
    ctx.moveTo(x, y - height / tiers)
    ctx.lineTo(x - width / 2, y)
    ctx.lineTo(x + width / 2, y)
    ctx.closePath()
    ctx.fill()
  }
}

function blob(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, color: string, alpha = 1) {
  ctx.save()
  ctx.globalAlpha = alpha
  ctx.fillStyle = color
  ctx.beginPath()
  ctx.arc(x, y, r, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()
}

function star(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, color: string) {
  ctx.save()
  ctx.fillStyle = color
  ctx.beginPath()
  for (let i = 0; i < 8; i++) {
    const angle = (i / 8) * Math.PI * 2
    const radius = i % 2 === 0 ? r : r * 0.4
    ctx.lineTo(x + Math.cos(angle) * radius, y + Math.sin(angle) * radius)
  }
  ctx.closePath()
  ctx.fill()
  ctx.restore()
}

function flower(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, petals: string, center: string) {
  ctx.save()
  ctx.fillStyle = petals
  for (let i = 0; i < 6; i++) {
    const angle = (i / 6) * Math.PI * 2
    ctx.beginPath()
    ctx.ellipse(x + Math.cos(angle) * r, y + Math.sin(angle) * r, r * 0.55, r * 0.32, angle, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.fillStyle = center
  ctx.beginPath()
  ctx.arc(x, y, r * 0.42, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()
}

export const ARTWORK_DESIGNS: ArtworkDesign[] = [
  {
    id: 'forest',
    name: 'Сосны на закате',
    background: ['#f6d9a8', '#c98f6a'],
    draw: (ctx) => {
      sky(ctx, '#f7dcb0', '#d99a73')
      sun(ctx, 360, 120, 34, '#fff0cf')
      hill(ctx, '#7d6a58', 235, 16, 0.4)
      hill(ctx, '#5c5346', 285, 20, 2.1)
      pine(ctx, 90, 300, 150, '#3c4a3a')
      pine(ctx, 170, 315, 120, '#4a5b45')
      pine(ctx, 260, 305, 170, '#33402f')
      pine(ctx, 345, 320, 105, '#54644c')
      hill(ctx, '#2f3a2c', 340, 10, 1.2)
    },
  },
  {
    id: 'mountains',
    name: 'Горы в тумане',
    background: ['#e8d9c4', '#a9b0a3'],
    draw: (ctx) => {
      sky(ctx, '#efe2cf', '#b7bfae')
      sun(ctx, 120, 100, 26, '#fff6df')
      ctx.fillStyle = '#8b9184'
      ctx.beginPath()
      ctx.moveTo(0, 250)
      ctx.lineTo(110, 130)
      ctx.lineTo(210, 235)
      ctx.lineTo(300, 150)
      ctx.lineTo(420, 260)
      ctx.lineTo(480, 230)
      ctx.lineTo(480, 360)
      ctx.lineTo(0, 360)
      ctx.closePath()
      ctx.fill()
      ctx.fillStyle = '#6d7569'
      ctx.beginPath()
      ctx.moveTo(120, 360)
      ctx.lineTo(240, 190)
      ctx.lineTo(360, 340)
      ctx.lineTo(480, 280)
      ctx.lineTo(480, 360)
      ctx.closePath()
      ctx.fill()
      hill(ctx, '#4f5a4c', 320, 14, 1.6)
    },
  },
  {
    id: 'sea',
    name: 'Тёплое море',
    background: ['#cfe6e8', '#7fb2b4'],
    draw: (ctx) => {
      sky(ctx, '#eaf3ee', '#a9cdc9')
      sun(ctx, 240, 90, 30, '#fff3d4')
      const sea = ctx.createLinearGradient(0, 170, 0, H)
      sea.addColorStop(0, '#6fa9a6')
      sea.addColorStop(1, '#2f6d78')
      ctx.fillStyle = sea
      ctx.fillRect(0, 170, W, H - 170)
      ctx.strokeStyle = 'rgba(255,255,255,0.35)'
      ctx.lineWidth = 2
      for (let row = 0; row < 9; row++) {
        const y = 195 + row * 20
        ctx.beginPath()
        for (let x = 0; x <= W; x += 6) {
          ctx.lineTo(x, y + Math.sin(x / 34 + row) * 4)
        }
        ctx.stroke()
      }
    },
  },
  {
    id: 'cat',
    name: 'Кот у окна',
    background: ['#f2e4d2', '#d8b79a'],
    draw: (ctx) => {
      sky(ctx, '#f7ecdc', '#e2c4a8')
      // window frame
      ctx.fillStyle = '#8a6a4f'
      ctx.fillRect(70, 55, 340, 250)
      ctx.fillStyle = '#cfe3e6'
      ctx.fillRect(88, 73, 304, 214)
      ctx.fillStyle = 'rgba(255,255,255,0.35)'
      ctx.beginPath()
      ctx.moveTo(120, 73)
      ctx.lineTo(190, 73)
      ctx.lineTo(140, 287)
      ctx.lineTo(96, 287)
      ctx.closePath()
      ctx.fill()
      // cat silhouette
      ctx.fillStyle = '#4a3a2e'
      ctx.beginPath()
      ctx.ellipse(240, 255, 72, 46, 0, 0, Math.PI * 2)
      ctx.fill()
      ctx.beginPath()
      ctx.arc(200, 195, 42, 0, Math.PI * 2)
      ctx.fill()
      ctx.beginPath()
      ctx.moveTo(172, 175)
      ctx.lineTo(160, 138)
      ctx.lineTo(192, 160)
      ctx.closePath()
      ctx.fill()
      ctx.beginPath()
      ctx.moveTo(228, 175)
      ctx.lineTo(240, 138)
      ctx.lineTo(208, 160)
      ctx.closePath()
      ctx.fill()
      ctx.strokeStyle = '#4a3a2e'
      ctx.lineWidth = 12
      ctx.lineCap = 'round'
      ctx.beginPath()
      ctx.moveTo(305, 250)
      ctx.quadraticCurveTo(352, 232, 344, 188)
      ctx.stroke()
      // eyes
      ctx.fillStyle = '#f5d98a'
      ctx.beginPath()
      ctx.ellipse(186, 192, 7, 9, 0, 0, Math.PI * 2)
      ctx.fill()
      ctx.beginPath()
      ctx.ellipse(214, 192, 7, 9, 0, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = '#2a211a'
      ctx.beginPath()
      ctx.ellipse(186, 192, 2.6, 6, 0, 0, Math.PI * 2)
      ctx.fill()
      ctx.beginPath()
      ctx.ellipse(214, 192, 2.6, 6, 0, 0, Math.PI * 2)
      ctx.fill()
    },
  },
  {
    id: 'mushrooms',
    name: 'Грибы и мох',
    background: ['#efe6d4', '#c9c0a8'],
    draw: (ctx) => {
      sky(ctx, '#f4ecda', '#d3c9b1')
      hill(ctx, '#8fa07a', 290, 10, 0.8)
      const mushroom = (x: number, y: number, scale: number, cap: string) => {
        ctx.save()
        ctx.translate(x, y)
        ctx.scale(scale, scale)
        ctx.fillStyle = '#f0e3cd'
        ctx.beginPath()
        ctx.roundRect(-14, -6, 28, 46, 10)
        ctx.fill()
        ctx.fillStyle = cap
        ctx.beginPath()
        ctx.ellipse(0, -8, 52, 34, 0, Math.PI, Math.PI * 2)
        ctx.fill()
        ctx.fillStyle = 'rgba(255,255,255,0.75)'
        for (let i = 0; i < 5; i++) {
          const angle = Math.PI + (i / 4) * Math.PI
          ctx.beginPath()
          ctx.arc(Math.cos(angle) * 30, -8 + Math.sin(angle) * 20, 5, 0, Math.PI * 2)
          ctx.fill()
        }
        ctx.restore()
      }
      mushroom(130, 300, 1.1, '#a8543f')
      mushroom(250, 320, 1.5, '#8d4a38')
      mushroom(350, 295, 0.9, '#b06a45')
      blob(ctx, 70, 330, 26, '#7c8f66', 0.9)
      blob(ctx, 430, 340, 30, '#6d8159', 0.9)
    },
  },
  {
    id: 'night',
    name: 'Звёздная ночь',
    background: ['#2b2a4a', '#14152b'],
    draw: (ctx) => {
      sky(ctx, '#3a3560', '#15162e')
      for (let i = 0; i < 90; i++) {
        const x = Math.random() * W
        const y = Math.random() * 250
        blob(ctx, x, y, Math.random() * 1.6 + 0.4, '#fdf6df', 0.5 + Math.random() * 0.5)
      }
      star(ctx, 90, 80, 14, '#ffe9b0')
      star(ctx, 360, 130, 10, '#ffe9b0')
      blob(ctx, 395, 70, 26, '#f6e7c8')
      blob(ctx, 385, 62, 22, '#e3d3b4', 0.9)
      hill(ctx, '#1d2033', 300, 18, 1.1)
      hill(ctx, '#121424', 340, 12, 0.4)
    },
  },
  {
    id: 'flowers',
    name: 'Полевые цветы',
    background: ['#f7ead6', '#e0c6a2'],
    draw: (ctx) => {
      sky(ctx, '#f9efdd', '#e5cda6')
      hill(ctx, '#9aa97c', 300, 12, 1.4)
      hill(ctx, '#7f9166', 345, 8, 0.2)
      flower(ctx, 110, 250, 34, '#e08a8a', '#f2d479')
      flower(ctx, 220, 290, 40, '#d9a05b', '#8a5a34')
      flower(ctx, 330, 240, 30, '#b584b0', '#f2e0a8')
      flower(ctx, 420, 300, 36, '#e5b46b', '#9a6a3a')
      ctx.strokeStyle = '#5f7350'
      ctx.lineWidth = 3
      for (const x of [110, 220, 330, 420]) {
        ctx.beginPath()
        ctx.moveTo(x, 360)
        ctx.quadraticCurveTo(x + 6, 320, x, 285)
        ctx.stroke()
      }
      blob(ctx, 150, 90, 18, '#fff2cf', 0.8)
    },
  },
  {
    id: 'space',
    name: 'Маленькая планета',
    background: ['#2c2f4a', '#101223'],
    draw: (ctx) => {
      sky(ctx, '#343757', '#111324')
      for (let i = 0; i < 60; i++) {
        blob(ctx, Math.random() * W, Math.random() * H, Math.random() * 1.4 + 0.3, '#fdf6df', 0.4 + Math.random() * 0.5)
      }
      // planet
      const planet = ctx.createRadialGradient(215, 150, 10, 240, 180, 90)
      planet.addColorStop(0, '#e8a37a')
      planet.addColorStop(0.6, '#a86a55')
      planet.addColorStop(1, '#5c3a3c')
      ctx.fillStyle = planet
      ctx.beginPath()
      ctx.arc(240, 180, 74, 0, Math.PI * 2)
      ctx.fill()
      // ring
      ctx.save()
      ctx.translate(240, 180)
      ctx.rotate(-0.35)
      ctx.strokeStyle = 'rgba(240,220,190,0.6)'
      ctx.lineWidth = 10
      ctx.beginPath()
      ctx.ellipse(0, 0, 118, 34, 0, 0, Math.PI * 2)
      ctx.stroke()
      ctx.restore()
      blob(ctx, 390, 90, 16, '#cfe3e6')
      blob(ctx, 90, 290, 10, '#f2d479', 0.8)
    },
  },
  {
    id: 'autumn',
    name: 'Осенние листья',
    background: ['#f2dcbb', '#d9a878'],
    draw: (ctx) => {
      sky(ctx, '#f6e2c2', '#e0b184')
      const leaf = (x: number, y: number, r: number, angle: number, color: string) => {
        ctx.save()
        ctx.translate(x, y)
        ctx.rotate(angle)
        ctx.fillStyle = color
        ctx.beginPath()
        ctx.ellipse(0, 0, r, r * 0.5, 0, 0, Math.PI * 2)
        ctx.fill()
        ctx.strokeStyle = 'rgba(90,50,30,0.5)'
        ctx.lineWidth = 1.5
        ctx.beginPath()
        ctx.moveTo(-r, 0)
        ctx.lineTo(r, 0)
        ctx.stroke()
        ctx.restore()
      }
      leaf(110, 120, 28, 0.6, '#c96f3f')
      leaf(250, 90, 34, -0.4, '#d9913f')
      leaf(390, 140, 26, 1.1, '#b8573a')
      leaf(170, 240, 30, -0.9, '#e0a04a')
      leaf(330, 260, 36, 0.3, '#c07a3c')
      leaf(60, 300, 22, 1.4, '#a84f34')
      hill(ctx, '#8a7a5c', 330, 10, 0.6)
    },
  },
  {
    id: 'abstract',
    name: 'Мягкие пятна',
    background: ['#efe4d6', '#cbb9a8'],
    draw: (ctx) => {
      sky(ctx, '#f3e9dd', '#d8c5b6')
      blob(ctx, 140, 150, 90, '#d9a08a', 0.75)
      blob(ctx, 320, 130, 70, '#a8b79a', 0.7)
      blob(ctx, 250, 260, 110, '#e0c08a', 0.65)
      blob(ctx, 410, 250, 60, '#9a8fb0', 0.6)
      blob(ctx, 90, 300, 46, '#c98f7a', 0.7)
      ctx.strokeStyle = 'rgba(90,60,45,0.45)'
      ctx.lineWidth = 3
      ctx.beginPath()
      ctx.moveTo(60, 70)
      ctx.bezierCurveTo(160, 20, 300, 130, 430, 60)
      ctx.stroke()
      ctx.beginPath()
      ctx.moveTo(40, 200)
      ctx.bezierCurveTo(140, 160, 260, 260, 440, 180)
      ctx.stroke()
    },
  },
]

const cache = new Map<string, HTMLCanvasElement>()

export function getArtworkCanvas(id: string): HTMLCanvasElement | null {
  const design = ARTWORK_DESIGNS.find((item) => item.id === id)
  if (!design) return null
  const cached = cache.get(id)
  if (cached) return cached
  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d')
  if (!ctx) return null
  design.draw(ctx, W, H)
  cache.set(id, canvas)
  return canvas
}

/** Default picture shown on a freshly added painting. */
export const DEFAULT_ARTWORK_ID = ARTWORK_DESIGNS[0].id
