// Render probe: opens the built app in headless Chromium (SwiftShader WebGL)
// and prints console output + scene statistics + a coarse pixel summary.
// Used only by .github/workflows/debug-render.yml.
import { chromium } from 'playwright'
import { PNG } from 'pngjs'
import fs from 'node:fs'

const URL = process.env.PROBE_URL ?? 'http://127.0.0.1:4173/'

const browser = await chromium.launch({
  args: ['--enable-unsafe-swiftshader', '--use-gl=angle', '--use-angle=swiftshader', '--no-sandbox'],
})
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } })

const logs = []
page.on('console', (m) => logs.push(`[${m.type()}] ${m.text()}`))
page.on('pageerror', (e) => logs.push(`[pageerror] ${e.message}`))

await page.goto(URL, { waitUntil: 'networkidle', timeout: 120000 })
await page.waitForTimeout(10000)

const stats = await page.evaluate(() => (window).__rum?.stats?.() ?? null)
const canvasInfo = await page.evaluate(() => {
  const c = document.querySelector('canvas')
  return c ? { w: c.width, h: c.height, cssW: c.clientWidth, cssH: c.clientHeight } : null
})

const shot = `/tmp/probe-${Date.now()}.png`
await page.screenshot({ path: shot })

let pixelSummary = null
if (fs.existsSync(shot)) {
  const png = PNG.sync.read(fs.readFileSync(shot))
  const { width, height, data } = png
  // central 3D viewport area (skip left catalog ~300px and right panel ~360px)
  const x0 = Math.floor(width * 0.25), x1 = Math.floor(width * 0.72)
  const y0 = Math.floor(height * 0.08), y1 = Math.floor(height * 0.95)
  let sum = 0, n = 0, bright = 0, colored = 0
  for (let y = y0; y < y1; y++) {
    for (let x = x0; x < x1; x++) {
      const i = (y * width + x) * 4
      const r = data[i], g = data[i + 1], b = data[i + 2]
      const luma = 0.2126 * r + 0.7152 * g + 0.0722 * b
      sum += luma
      n++
      if (luma > 60) bright++
      if (Math.max(r, g, b) - Math.min(r, g, b) > 24) colored++
    }
  }
  pixelSummary = {
    region: [x0, y0, x1, y1],
    avgLuma: +(sum / Math.max(1, n)).toFixed(2),
    brightPct: +((100 * bright) / Math.max(1, n)).toFixed(2),
    coloredPct: +((100 * colored) / Math.max(1, n)).toFixed(2),
  }
}

const report = [
  '=== CANVAS ===',
  '```json',
  JSON.stringify(canvasInfo),
  '```',
  '=== STATS ===',
  '```json',
  JSON.stringify(stats, null, 2),
  '```',
  '=== PIXELS ===',
  '```json',
  JSON.stringify(pixelSummary),
  '```',
  '=== CONSOLE (first 80) ===',
  '```',
  logs.slice(0, 80).join('\n'),
  '```',
].join('\n')

console.log(report)

// Also persist for the workflow's report step (run logs are not downloadable
// from this sandbox).
const outFile = process.env.PROBE_OUT ?? 'probe-result.md'
fs.writeFileSync(outFile, report)

await browser.close()
