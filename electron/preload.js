// Sandboxed preload: only the narrow, explicit IPC surface crosses the bridge.
// Keep this file CommonJS — sandboxed preloads do not use ESM imports.
const { contextBridge, ipcRenderer } = require('electron')

const invoke = (channel, payload) => ipcRenderer.invoke(channel, payload)

const api = {
  version: '1.3.0',
  settings: {
    load: () => invoke('settings:load'),
    save: (settings) => invoke('settings:save', settings),
  },
  rooms: {
    list: () => invoke('rooms:list'),
    getFolder: () => invoke('rooms:getFolder'),
    chooseFolder: () => invoke('rooms:chooseFolder'),
    openFolder: () => invoke('rooms:openFolder'),
    save: (input) => invoke('rooms:save', input),
    read: (input) => invoke('rooms:read', input),
    delete: (input) => invoke('rooms:delete', input),
    rename: (input) => invoke('rooms:rename', input),
    readThumbnail: (input) => invoke('rooms:readThumbnail', input),
  },
  files: {
    importRoom: () => invoke('files:importRoom'),
    exportRoom: (input) => invoke('files:exportRoom', input),
    exportPng: (input) => invoke('files:exportPng', input),
    chooseImage: () => invoke('files:chooseImage'),
  },
}

contextBridge.exposeInMainWorld('homi', api)
// Keep a conventional alias for integrations that look for electronAPI.
contextBridge.exposeInMainWorld('electronAPI', api)
