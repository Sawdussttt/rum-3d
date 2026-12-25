const { app, BrowserWindow, Menu, dialog, ipcMain, shell } = require('electron')
const { promises: fs } = require('node:fs')
const path = require('node:path')

const APP_VERSION = '1.3.0'
const MAX_ROOM_JSON_BYTES = 12 * 1024 * 1024
const MAX_THUMBNAIL_BYTES = 8 * 1024 * 1024
const MAX_IMPORT_BYTES = 25 * 1024 * 1024
const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])

// GPU: don't blocklist integrated graphics, enable rasterization for smooth 3D.
app.commandLine.appendSwitch('ignore-gpu-blocklist')
app.commandLine.appendSwitch('enable-gpu-rasterization')

let mainWindow = null
/** The only rooms directory used by every rooms:* IPC channel. */
let roomsDir = ''
let roomsDirLoading = null
let ipcRegistered = false

function dialogParent() {
  return BrowserWindow.getFocusedWindow() ?? mainWindow ?? undefined
}

function errorMessage(error) {
  return error instanceof Error ? error.message : String(error)
}

function roomName(value) {
  if (typeof value !== 'string') throw new Error('Room name must be a string')
  // Names are file names, never paths. Keep Unicode letters (including Russian)
  // but remove separators and control characters before joining with the folder.
  const name = value
    .normalize('NFC')
    .trim()
    .replace(/[\\/:*?"<>|\u0000-\u001f]/g, '_')
    .replace(/\s+/g, ' ')
    .replace(/^\.+/, '')
    .slice(0, 100)
    .trim()
  if (!name || name === '.' || name === '..') throw new Error('Room name is empty')
  if (/^(con|prn|aux|nul|com[1-9]|lpt[1-9])$/i.test(name)) return `_${name}`
  return name
}

function defaultFileName(value, extension) {
  let raw = String(value || `homi-room-${Date.now()}`)
  if (raw.toLowerCase().endsWith(extension)) raw = raw.slice(0, -extension.length)
  const name = roomName(raw || `homi-room-${Date.now()}`)
  return `${name}${extension}`
}

function settingsPath() {
  return path.join(app.getPath('userData'), 'settings.json')
}

/**
 * The selected directory is configuration, not renderer state. Keeping it in a
 * small profile file avoids overwriting it when the ordinary settings are
 * saved, and makes the choice survive an application restart.
 */
function roomsDirectoryConfigPath() {
  return path.join(app.getPath('userData'), 'rooms-dir.json')
}

async function readConfiguredRoomsDirectory() {
  try {
    const filePath = roomsDirectoryConfigPath()
    const stat = await regularFileStat(filePath)
    if (stat.size > MAX_ROOM_JSON_BYTES) throw new Error('Rooms directory config is too large')
    const config = JSON.parse(await fs.readFile(filePath, 'utf8'))
    if (!config || typeof config !== 'object' || Array.isArray(config)) return ''
    if (typeof config.roomsDir !== 'string' || !path.isAbsolute(config.roomsDir)) return ''
    return path.resolve(config.roomsDir)
  } catch {
    // A missing or damaged optional config must not prevent the app starting.
    return ''
  }
}

async function getRoomsDirectory() {
  if (!roomsDirLoading) {
    roomsDirLoading = readConfiguredRoomsDirectory().then((configured) => {
      roomsDir = configured || path.join(app.getPath('userData'), 'saved-rooms')
    })
  }
  await roomsDirLoading
  const directory = roomsDir || path.join(app.getPath('userData'), 'saved-rooms')
  await fs.mkdir(directory, { recursive: true })
  return directory
}

async function setRoomsDirectory(directory) {
  if (typeof directory !== 'string' || !directory.trim()) {
    throw new Error('Rooms directory must be a path')
  }
  const resolved = path.resolve(directory)
  await fs.mkdir(resolved, { recursive: true })
  const stat = await fs.stat(resolved)
  if (!stat.isDirectory()) throw new Error('Rooms directory is not a directory')
  await fs.mkdir(app.getPath('userData'), { recursive: true })
  // Write first: a failed config write leaves the previous directory active.
  await writeAtomic(roomsDirectoryConfigPath(), JSON.stringify({ roomsDir: resolved }, null, 2))
  roomsDir = resolved
  return resolved
}

function documentsDirectory() {
  return app.getPath('documents') || app.getPath('home')
}

function roomPaths(name, directory) {
  if (typeof name !== 'string') throw new Error('Room name must be a string')
  // Accept names copied from either file extension, but always store one
  // canonical pair with lowercase .json/.png suffixes.
  const extension = path.extname(name).toLowerCase()
  const baseName = extension === '.json' || extension === '.png'
    ? name.slice(0, -extension.length)
    : name
  const safeName = roomName(baseName)
  const jsonPath = path.join(directory, `${safeName}.json`)
  const thumbnailPath = path.join(directory, `${safeName}.png`)
  // The name is sanitized above; keep this assertion close to all filesystem
  // operations so a future change cannot accidentally allow traversal.
  if (path.dirname(jsonPath) !== directory || path.dirname(thumbnailPath) !== directory) {
    throw new Error('Room path is outside saved-rooms')
  }
  return { name: safeName, jsonPath, thumbnailPath }
}

function titleFromFileName(fileName) {
  const base = path.basename(fileName, path.extname(fileName))
  const title = base.replace(/[_-]+/g, ' ').replace(/\s+/g, ' ').trim()
  return title || base
}

async function pathIfExists(filePath) {
  try {
    await fs.lstat(filePath)
    return filePath
  } catch {
    return null
  }
}

async function regularFileStat(filePath) {
  const stat = await fs.lstat(filePath)
  if (!stat.isFile() || stat.isSymbolicLink()) throw new Error('Expected a regular file, not a link')
  return stat
}

async function roomMetadata(jsonPath, directory) {
  const stat = await regularFileStat(jsonPath)
  const fileName = path.basename(jsonPath)
  const extension = path.extname(fileName)
  const baseName = fileName.slice(0, -extension.length)
  const thumbnailPath = await pathIfExists(path.join(directory, `${baseName}.png`))
  return {
    name: baseName,
    title: titleFromFileName(fileName),
    fileName,
    path: jsonPath,
    thumbnailPath,
    modifiedAt: stat.mtimeMs,
    size: stat.size,
  }
}

async function readJson(filePath, allowLink = false) {
  const stat = allowLink ? await fs.stat(filePath) : await regularFileStat(filePath)
  if (stat.size > MAX_ROOM_JSON_BYTES) throw new Error('Room JSON is too large')
  const text = await fs.readFile(filePath, 'utf8')
  return JSON.parse(text)
}

async function writeAtomic(filePath, data) {
  const temporary = `${filePath}.${process.pid}.${Date.now()}.${Math.random().toString(16).slice(2)}.tmp`
  try {
    await fs.writeFile(temporary, data)
    await fs.rename(temporary, filePath)
  } catch (error) {
    await fs.rm(temporary, { force: true }).catch(() => {})
    throw error
  }
}

function decodePngDataUrl(value, maxBytes = MAX_THUMBNAIL_BYTES) {
  if (typeof value !== 'string') throw new Error('PNG must be a data URL')
  const match = /^data:image\/png;base64,([A-Za-z0-9+/]+={0,2})$/.exec(value)
  if (!match) throw new Error('PNG must be a data URL')
  if (value.length > maxBytes * 2) throw new Error('PNG is too large')
  const data = Buffer.from(match[1], 'base64')
  if (data.length === 0 || data.length > maxBytes) throw new Error('PNG is too large')
  if (!data.subarray(0, PNG_SIGNATURE.length).equals(PNG_SIGNATURE)) {
    throw new Error('Thumbnail is not a valid PNG')
  }
  return data
}

function decodeImageDataUrl(value, allowedTypes = ['png', 'jpeg', 'webp']) {
  if (typeof value !== 'string') throw new Error('Image must be a data URL')
  const match = /^data:image\/(png|jpeg|webp);base64,([A-Za-z0-9+/]+={0,2})$/.exec(value)
  if (!match || !allowedTypes.includes(match[1])) throw new Error('Unsupported image format')
  if (value.length > MAX_IMPORT_BYTES * 2) throw new Error('Image is too large')
  const data = Buffer.from(match[2], 'base64')
  if (data.length === 0 || data.length > MAX_IMPORT_BYTES) throw new Error('Image is too large')
  if (match[1] === 'png' && !data.subarray(0, PNG_SIGNATURE.length).equals(PNG_SIGNATURE)) {
    throw new Error('Image is not a valid PNG')
  }
  return { data, mime: `image/${match[1]}` }
}

/**
 * Write the project and its cover as one logical save operation. Both payloads
 * are validated before either destination is touched, and an existing pair is
 * overwritten under the same sanitized basename.
 */
async function saveRoomProject(payload, requireThumbnail = true) {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    throw new Error('Invalid room payload')
  }
  const directory = await getRoomsDirectory()
  const { name, jsonPath, thumbnailPath } = roomPaths(payload.name, directory)
  if (!payload.scene || typeof payload.scene !== 'object' || Array.isArray(payload.scene)) {
    throw new Error('Room scene must be an object')
  }
  const json = JSON.stringify(payload.scene, null, 2)
  if (Buffer.byteLength(json, 'utf8') > MAX_ROOM_JSON_BYTES) throw new Error('Room JSON is too large')
  if (requireThumbnail && typeof payload.thumbnail !== 'string') {
    throw new Error('Room thumbnail is required')
  }
  const thumbnail = payload.thumbnail === undefined || payload.thumbnail === null
    ? null
    : decodePngDataUrl(payload.thumbnail)

  await writeAtomic(jsonPath, json)
  if (thumbnail) await writeAtomic(thumbnailPath, thumbnail)
  else await fs.rm(thumbnailPath, { force: true })
  return { name, room: await roomMetadata(jsonPath, directory) }
}

async function registerIpc() {
  if (ipcRegistered) return
  ipcRegistered = true

  const handle = (channel, handler) => {
    ipcMain.handle(channel, async (_event, payload) => {
      try {
        const result = (await handler(payload)) ?? {}
        return { ok: true, ...result }
      } catch (error) {
        return { ok: false, error: errorMessage(error) }
      }
    })
  }

  handle('settings:load', async () => {
    const filePath = settingsPath()
    if (!(await pathIfExists(filePath))) return { settings: {} }
    const stat = await fs.stat(filePath)
    if (stat.size > MAX_ROOM_JSON_BYTES) throw new Error('Settings file is too large')
    const settings = JSON.parse(await fs.readFile(filePath, 'utf8'))
    if (!settings || typeof settings !== 'object' || Array.isArray(settings)) {
      throw new Error('Settings must be an object')
    }
    return { settings }
  })

  handle('settings:save', async (payload) => {
    if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
      throw new Error('Settings must be an object')
    }
    const json = JSON.stringify(payload)
    if (Buffer.byteLength(json, 'utf8') > MAX_ROOM_JSON_BYTES) throw new Error('Settings file is too large')
    await writeAtomic(settingsPath(), json)
    return {}
  })

  handle('rooms:list', async () => {
    const directory = await getRoomsDirectory()
    const entries = await fs.readdir(directory, { withFileTypes: true })
    const rooms = await Promise.all(
      entries
        .filter((entry) => entry.isFile() && entry.name.toLowerCase().endsWith('.json'))
        .map(async (entry) => {
          try {
            return await roomMetadata(path.join(directory, entry.name), directory)
          } catch {
            return null
          }
        }),
    )
    return {
      folder: directory,
      rooms: rooms
        .filter(Boolean)
        .sort((a, b) => (b?.modifiedAt ?? 0) - (a?.modifiedAt ?? 0) || a.title.localeCompare(b.title, 'ru')),
    }
  })

  handle('rooms:getDir', async () => ({ folder: await getRoomsDirectory() }))

  const setDirectory = async (payload) => {
    // The normal UI opens the native picker. An explicit path is also accepted
    // for integrations and tests, but goes through the very same manager.
    const requested = typeof payload === 'string' ? payload : payload?.directory ?? payload?.path
    let directory = requested
    if (!directory) {
      const result = await dialog.showOpenDialog(dialogParent(), {
        title: 'Папка сохранённых комнат',
        defaultPath: await getRoomsDirectory(),
        properties: ['openDirectory', 'createDirectory'],
      })
      if (result.canceled || !result.filePaths[0]) {
        return { canceled: true, folder: await getRoomsDirectory() }
      }
      directory = result.filePaths[0]
    }
    const folder = await setRoomsDirectory(directory)
    return { canceled: false, folder }
  }

  handle('rooms:setDir', setDirectory)
  // Backwards-compatible aliases; they do not have separate storage logic.
  handle('rooms:getFolder', async () => ({ folder: await getRoomsDirectory() }))
  handle('rooms:chooseFolder', setDirectory)

  handle('rooms:openFolder', async () => {
    const folder = await getRoomsDirectory()
    const error = await shell.openPath(folder)
    if (error) throw new Error(error)
    return { folder }
  })

  handle('rooms:saveProject', (payload) => saveRoomProject(payload, true))
  // Kept for older renderer integrations; both channels use saveRoomProject.
  handle('rooms:save', (payload) => saveRoomProject(payload, false))

  handle('rooms:read', async (payload) => {
    const directory = await getRoomsDirectory()
    const name = typeof payload === 'string' ? payload : payload?.name
    const { name: safeName, jsonPath } = roomPaths(name, directory)
    return { data: await readJson(jsonPath), path: jsonPath, name: safeName }
  })

  handle('rooms:delete', async (payload) => {
    const directory = await getRoomsDirectory()
    const name = typeof payload === 'string' ? payload : payload?.name
    const { name: safeName, jsonPath, thumbnailPath } = roomPaths(name, directory)
    await fs.rm(jsonPath, { force: true })
    await fs.rm(thumbnailPath, { force: true })
    return { name: safeName }
  })

  handle('rooms:rename', async (payload) => {
    if (!payload || typeof payload !== 'object') throw new Error('Invalid rename payload')
    const directory = await getRoomsDirectory()
    const source = roomPaths(payload.name, directory)
    const destination = roomPaths(payload.newName, directory)
    if (source.name === destination.name) return { room: await roomMetadata(source.jsonPath, directory) }
    await regularFileStat(source.jsonPath)
    if ((await pathIfExists(destination.jsonPath)) || (await pathIfExists(destination.thumbnailPath))) {
      throw new Error('A room with this name already exists')
    }
    await fs.rename(source.jsonPath, destination.jsonPath)
    try {
      if (await pathIfExists(source.thumbnailPath)) {
        await fs.rename(source.thumbnailPath, destination.thumbnailPath)
      }
    } catch (error) {
      await fs.rename(destination.jsonPath, source.jsonPath).catch(() => {})
      throw error
    }
    return { room: await roomMetadata(destination.jsonPath, directory) }
  })

  handle('rooms:readThumbnail', async (payload) => {
    const directory = await getRoomsDirectory()
    const name = typeof payload === 'string' ? payload : payload?.name
    const { thumbnailPath } = roomPaths(name, directory)
    if (!(await pathIfExists(thumbnailPath))) return { dataUrl: null }
    const stat = await regularFileStat(thumbnailPath)
    if (stat.size > MAX_THUMBNAIL_BYTES) throw new Error('Thumbnail is too large')
    const data = await fs.readFile(thumbnailPath)
    if (!data.subarray(0, PNG_SIGNATURE.length).equals(PNG_SIGNATURE)) {
      throw new Error('Thumbnail is not a valid PNG')
    }
    return { dataUrl: `data:image/png;base64,${data.toString('base64')}` }
  })

  handle('files:importRoom', async () => {
    const result = await dialog.showOpenDialog(dialogParent(), {
      title: 'Открыть комнату Homi',
      properties: ['openFile'],
      filters: [{ name: 'Homi room', extensions: ['json'] }],
    })
    if (result.canceled || !result.filePaths[0]) return { canceled: true }
    const filePath = result.filePaths[0]
    const stat = await fs.stat(filePath)
    if (stat.size > MAX_IMPORT_BYTES) throw new Error('Room JSON is too large')
    const data = await readJson(filePath, true)
    return { canceled: false, data, path: filePath }
  })

  handle('files:exportRoom', async (payload) => {
    if (!payload || typeof payload.content !== 'string') throw new Error('Invalid JSON content')
    if (Buffer.byteLength(payload.content, 'utf8') > MAX_ROOM_JSON_BYTES) throw new Error('Room JSON is too large')
    const result = await dialog.showSaveDialog(dialogParent(), {
      title: 'Сохранить комнату в JSON',
      defaultPath: path.join(documentsDirectory(), defaultFileName(payload.defaultName, '.json')),
      filters: [{ name: 'Homi room', extensions: ['json'] }],
    })
    if (result.canceled || !result.filePath) return { canceled: true }
    await writeAtomic(result.filePath, payload.content)
    return { canceled: false, path: result.filePath }
  })

  handle('files:exportPng', async (payload) => {
    const data = decodePngDataUrl(payload?.dataUrl, MAX_IMPORT_BYTES)
    const result = await dialog.showSaveDialog(dialogParent(), {
      title: 'Сохранить PNG со сценой',
      defaultPath: path.join(documentsDirectory(), defaultFileName(payload?.defaultName, '.png')),
      filters: [{ name: 'PNG image', extensions: ['png'] }],
    })
    if (result.canceled || !result.filePath) return { canceled: true }
    await writeAtomic(result.filePath, data)
    return { canceled: false, path: result.filePath }
  })

  handle('files:chooseImage', async () => {
    const result = await dialog.showOpenDialog(dialogParent(), {
      title: 'Выбрать фотографию',
      properties: ['openFile'],
      filters: [{ name: 'Images', extensions: ['png', 'jpg', 'jpeg', 'webp'] }],
    })
    if (result.canceled || !result.filePaths[0]) return { canceled: true }
    const filePath = result.filePaths[0]
    const stat = await fs.stat(filePath)
    if (stat.size > MAX_IMPORT_BYTES) throw new Error('Image is too large')
    const extension = path.extname(filePath).slice(1).toLowerCase()
    const mime = extension === 'jpg' ? 'jpeg' : extension
    if (!['png', 'jpeg', 'webp'].includes(mime)) throw new Error('Unsupported image format')
    const data = await fs.readFile(filePath)
    const decoded = decodeImageDataUrl(`data:image/${mime};base64,${data.toString('base64')}`)
    return {
      canceled: false,
      name: path.basename(filePath),
      dataUrl: `data:${decoded.mime};base64,${decoded.data.toString('base64')}`,
    }
  })
}

function createWindow() {
  const win = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 1024,
    minHeight: 640,
    title: `Homi 3D Room Builder — ${APP_VERSION}`,
    icon: path.join(__dirname, '..', 'build', 'icon-128.png'),
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      webSecurity: true,
      allowRunningInsecureContent: false,
    },
  })
  mainWindow = win

  const devServerUrl = process.env.HOMI_DEV_SERVER_URL
  if (devServerUrl) void win.loadURL(devServerUrl)
  else void win.loadFile(path.join(__dirname, '..', 'dist', 'index.html'))

  // DevTools toggle for performance checks (Ctrl/Cmd+Shift+I).
  win.webContents.on('before-input-event', (event, input) => {
    if ((input.control || input.meta) && input.shift && input.key.toLowerCase() === 'i') {
      win.webContents.toggleDevTools()
    }
  })
  win.webContents.setWindowOpenHandler(() => ({ action: 'deny' }))
  win.on('closed', () => {
    if (mainWindow === win) mainWindow = null
  })
}

app.whenReady().then(async () => {
  Menu.setApplicationMenu(null)
  await registerIpc()
  createWindow()

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
}).catch((error) => {
  console.error('Homi could not start:', error)
  app.quit()
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})
