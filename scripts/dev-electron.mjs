import { spawn } from 'node:child_process'
import { createRequire } from 'node:module'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const require = createRequire(import.meta.url)
const electronBinary = require('electron')
if (typeof electronBinary !== 'string') throw new Error('Electron binary is not installed')

// Vite stays in this Node process so Electron can load the dev server only
// after it is ready. The renderer still uses the normal Vite/React pipeline.
const server = await createServer({
  root,
  configFile: path.join(root, 'vite.config.ts'),
  server: {
    host: '127.0.0.1',
    port: 5173,
    strictPort: true,
  },
})
await server.listen()

const devServerUrl = 'http://127.0.0.1:5173/'
const child = spawn(electronBinary, ['.'], {
  cwd: root,
  env: { ...process.env, HOMI_DEV_SERVER_URL: devServerUrl },
  stdio: 'inherit',
})

let stopping = false
async function stop(code = 0) {
  if (stopping) return
  stopping = true
  if (child.exitCode === null && child.signalCode === null) child.kill('SIGTERM')
  await server.close()
  process.exitCode = code
}

child.on('error', async (error) => {
  console.error('Could not launch Electron:', error)
  await stop(1)
})
child.on('exit', (code) => void stop(code ?? 0))
process.on('SIGINT', () => void stop(0))
process.on('SIGTERM', () => void stop(0))
