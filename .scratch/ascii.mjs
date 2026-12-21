import { PNG } from 'pngjs'
import fs from 'node:fs'

const CH = ' .:-=+*#%@'
for (const file of process.argv.slice(2)) {
  const png = PNG.sync.read(fs.readFileSync(file))
  const { width, height, data } = png
  const cols = 96, rows = Math.round((cols * height) / width / 2.1)
  console.log(`\n=== ${file} ${width}x${height} -> ${cols}x${rows} (luma) ===`)
  for (let y = 0; y < rows; y++) {
    let line = ''
    for (let x = 0; x < cols; x++) {
      const x0 = Math.floor((x * width) / cols), x1 = Math.floor(((x + 1) * width) / cols)
      const y0 = Math.floor((y * height) / rows), y1 = Math.floor(((y + 1) * height) / rows)
      let sum = 0, cnt = 0
      for (let yy = y0; yy < y1; yy++) for (let xx = x0; xx < x1; xx++) {
        const i = (yy * width + xx) * 4
        sum += 0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2]
        cnt++
      }
      const luma = sum / Math.max(1, cnt)
      line += CH[Math.min(CH.length - 1, Math.floor((luma / 256) * CH.length))]
    }
    console.log(line)
  }
}
