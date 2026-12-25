export interface RoomMetadata {
  /** Safe file basename, without .json. */
  name: string
  /** Human-readable name derived from the file name. */
  title: string
  fileName: string
  path: string
  thumbnailPath: string | null
  modifiedAt: number
  size: number
}

export type IpcResponse<T> = ({ ok: true } & T) | { ok: false; error: string }

export interface SaveRoomInput {
  name: string
  scene: unknown
  thumbnail?: string | null
}

export type RoomListResponse = IpcResponse<{ rooms: RoomMetadata[]; folder: string }>
export type RoomMutationResponse = IpcResponse<{ room: RoomMetadata }>
export type RoomReadResponse = IpcResponse<{ data: unknown; path: string; name?: string }>
export type RoomThumbnailResponse = IpcResponse<{ dataUrl: string | null }>
export type RoomFolderResponse = IpcResponse<{ folder: string; canceled?: boolean }>
export type RoomDeleteResponse = IpcResponse<{ name: string }>
export type SetRoomsDirectoryInput = { directory?: string; path?: string } | string

export type ImportRoomResponse = IpcResponse<{ canceled: boolean; data?: unknown; path?: string }>
export type ExportRoomResponse = IpcResponse<{ canceled: boolean; path?: string }>
export type ExportPngResponse = IpcResponse<{ canceled: boolean; path?: string }>
export type ChooseImageResponse = IpcResponse<{
  canceled: boolean
  name?: string
  dataUrl?: string
}>

export interface HomiApi {
  version: string
  settings: {
    load: () => Promise<IpcResponse<{ settings: Record<string, unknown> }>>
    save: (settings: Record<string, unknown>) => Promise<IpcResponse<Record<string, never>>>
  }
  rooms: {
    list: () => Promise<RoomListResponse>
    getDir: () => Promise<RoomFolderResponse>
    setDir: (input?: SetRoomsDirectoryInput) => Promise<RoomFolderResponse>
    saveProject: (input: SaveRoomInput) => Promise<RoomMutationResponse>
    openFolder: () => Promise<RoomFolderResponse>
    read: (input: { name: string }) => Promise<RoomReadResponse>
    delete: (input: { name: string }) => Promise<RoomDeleteResponse>
    rename: (input: { name: string; newName: string }) => Promise<RoomMutationResponse>
    readThumbnail: (input: { name: string }) => Promise<RoomThumbnailResponse>
    /** @deprecated Use getDir; kept for older preload integrations. */
    getFolder?: () => Promise<RoomFolderResponse>
    /** @deprecated Use setDir; kept for older preload integrations. */
    chooseFolder?: (input?: SetRoomsDirectoryInput) => Promise<RoomFolderResponse>
    /** @deprecated Use saveProject; kept for older preload integrations. */
    save?: (input: SaveRoomInput) => Promise<RoomMutationResponse>
  }
  files: {
    importRoom: () => Promise<ImportRoomResponse>
    exportRoom: (input: { content: string; defaultName?: string }) => Promise<ExportRoomResponse>
    exportPng: (input: { dataUrl: string; defaultName?: string }) => Promise<ExportPngResponse>
    chooseImage: () => Promise<ChooseImageResponse>
  }
}

declare global {
  interface Window {
    homi?: HomiApi
    electronAPI?: HomiApi
  }
}

/** Null in ordinary Vite UI debugging; always present in the Electron shell. */
export function getHomiApi(): HomiApi | null {
  if (typeof window === 'undefined') return null
  return window.homi ?? window.electronAPI ?? null
}

export function responseError(response: { error?: string }, fallback: string): string {
  return response.error || fallback
}
