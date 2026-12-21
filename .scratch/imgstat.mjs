import { PNG } from 'pngjs'
import fs from 'node:fs'

for (const file of process.argv.slice(2)) {
  const png = PNG.sync.read(fs.readFileSync(file))
  const { width, height, data } = png
  const n = width * height
  let rs = 0, gs = 0, bs = 0
  const buckets = new Map()
  let nonBg = 0
  // background guess: corner pixel
  const bgIdx = 0
  const br = data[bgIdx * 4], bg = data[bgIdx * 4 + 1], bb = data[bgIdx * 4 + 2]
  for (let i = 0; i < n; i++) {
    const r = data[i * 4], g = data[i * 4 + 1], b = data[i * 4 + 2], a = data[i * 4 + 3]
    rs += r; gs += g; bs += b
    const key = `${r >> 5},${g >> 5},${b >> 5}`
    buckets.set(key, (buckets.get(key) ?? 0) + 1)
    if (Math.abs(r - br) + Math.abs(g - bg) + Math.abs(b - bb) > 30) nonBg++
  }
  const top = [...buckets.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8)
  console.log(`\n=== ${file}  ${width}x${height} ===`)
  console.log('avg rgb:', (rs / n).toFixed(1), (gs / n).toFixed(1), (bs / n).toFixed(1))
  console.log('corner(bg) rgb:', br, bg, bb)
  console.log('non-bg pixels:', (100 * nonBg / n).toFixed(1) + '%')
  console.log('top color buckets (r,g,b >>5 => *8):')
  for (const [k, c] of top) {
    const [r, g, b] = k.split(',').map(Number)
    console.log(`   ~${r * 8},${g * 8},${b * 8}  ${(100 * c / n).toFixed(1)}%`)
  }
}
