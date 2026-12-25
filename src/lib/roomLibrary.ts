import { getHomiApi, responseError, type RoomMetadata } from './electron'
import { captureSceneThumbnail } from './sceneCapture'
import { serializeRoom, useRoomStore } from '../store/useRoomStore'

export function defaultRoomName(): string {
  const stamp = new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-')
  return `my_room_${stamp}`
}

/** Save the current scene and its renderer-generated thumbnail through IPC. */
export async function saveRoomToLibrary(name: string): Promise<RoomMetadata> {
  const api = getHomiApi()
  if (!api) throw new Error('Доступно только в приложении Homi')
  const thumbnail = captureSceneThumbnail()
  if (!thumbnail) throw new Error('Не удалось сделать миниатюру комнаты')
  const result = await api.rooms.save({
    name,
    scene: serializeRoom(useRoomStore.getState()),
    thumbnail,
  })
  if (!result.ok) throw new Error(responseError(result, 'Не удалось сохранить комнату'))
  return result.room
}

/** Read and atomically import a room from the local library. */
export async function openRoomFromLibrary(name: string): Promise<boolean> {
  const api = getHomiApi()
  if (!api) throw new Error('Доступно только в приложении Homi')
  const result = await api.rooms.read({ name })
  if (!result.ok) throw new Error(responseError(result, 'Не удалось прочитать комнату'))
  return useRoomStore.getState().importSnapshot(result.data)
}
