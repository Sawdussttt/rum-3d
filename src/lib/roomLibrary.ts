import { getHomiApi, responseError, type RoomMetadata } from './electron'
import { captureSceneThumbnail } from './sceneCapture'
import { serializeRoom, useRoomStore } from '../store/useRoomStore'

type RoomLibraryListener = () => void | Promise<void>

const roomLibraryListeners = new Set<RoomLibraryListener>()

/** Subscribe a library view to saves, renames, deletes and folder changes. */
export function subscribeToRoomLibraryChanges(listener: RoomLibraryListener): () => void {
  roomLibraryListeners.add(listener)
  return () => roomLibraryListeners.delete(listener)
}

/** Refresh open library views without requiring an application restart. */
export async function notifyRoomLibraryChanged(): Promise<void> {
  await Promise.all(
    [...roomLibraryListeners].map(async (listener) => {
      try {
        await listener()
      } catch {
        // A view refresh is best-effort; a successful file save must not fail
        // because an optional UI listener could not be updated.
      }
    }),
  )
}

/** Stable, filesystem-friendly default: my_room_YYYY-MM-DD_HH-MM-SS. */
export function defaultRoomName(date = new Date()): string {
  const iso = date.toISOString()
  const day = iso.slice(0, 10)
  const time = iso.slice(11, 19).replace(/:/g, '-')
  return `my_room_${day}_${time}`
}

/**
 * Save the current scene and its renderer-generated thumbnail through the
 * shared rooms directory. With no explicit name, an already opened/saved room
 * keeps its basename; a new room receives the timestamped default.
 */
export async function saveRoomToLibrary(name?: string): Promise<RoomMetadata> {
  const api = getHomiApi()
  if (!api) throw new Error('Доступно только в приложении Homi')
  const state = useRoomStore.getState()
  const requestedName = name?.trim()
  const resolvedName = requestedName || state.currentRoomName || defaultRoomName()
  const thumbnail = captureSceneThumbnail()
  if (!thumbnail) throw new Error('Не удалось сделать миниатюру комнаты')
  const result = await api.rooms.saveProject({
    name: resolvedName,
    scene: serializeRoom(state),
    thumbnail,
  })
  if (!result.ok) throw new Error(responseError(result, 'Не удалось сохранить комнату'))

  // Both the top bar and the modal use this identity on the next save, so a
  // repeated save overwrites the same json + png pair instead of making a copy.
  useRoomStore.getState().setCurrentRoomName(result.room.name)
  await notifyRoomLibraryChanged()
  return result.room
}

/** Read and atomically import a room from the local library. */
export async function openRoomFromLibrary(name: string): Promise<boolean> {
  const api = getHomiApi()
  if (!api) throw new Error('Доступно только в приложении Homi')
  const result = await api.rooms.read({ name })
  if (!result.ok) throw new Error(responseError(result, 'Не удалось прочитать комнату'))
  const imported = useRoomStore.getState().importSnapshot(result.data)
  if (imported) {
    // importSnapshot intentionally clears identity for external imports; a
    // library open is the exception and must retain its saved basename.
    useRoomStore.getState().setCurrentRoomName(result.name || name)
  }
  return imported
}
