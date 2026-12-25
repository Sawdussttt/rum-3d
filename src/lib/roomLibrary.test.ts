import { beforeEach, describe, expect, it, vi } from 'vitest'
import { getHomiApi, type HomiApi, type RoomMetadata, type SaveRoomInput } from './electron'
import { captureSceneThumbnail } from './sceneCapture'
import { defaultRoomName, openRoomFromLibrary, saveRoomToLibrary } from './roomLibrary'
import { serializeRoom, useRoomStore } from '../store/useRoomStore'

vi.mock('./electron', () => ({
  getHomiApi: vi.fn(),
  responseError: (response: { error?: string }, fallback: string) => response.error || fallback,
}))

vi.mock('./sceneCapture', () => ({
  captureSceneThumbnail: vi.fn(),
}))

const PNG = 'data:image/png;base64,AA=='

function metadata(name: string): RoomMetadata {
  return {
    name,
    title: name.replace(/_/g, ' '),
    fileName: `${name}.json`,
    path: `/rooms/${name}.json`,
    thumbnailPath: `/rooms/${name}.png`,
    modifiedAt: 1,
    size: 1,
  }
}

let saveProject: ReturnType<typeof vi.fn>
let readRoom: ReturnType<typeof vi.fn>

beforeEach(() => {
  vi.clearAllMocks()
  useRoomStore.getState().loadPreset('vintage')
  useRoomStore.setState({
    currentRoomName: null,
    past: [],
    future: [],
    selectedId: null,
    selectedPart: null,
    dragId: null,
    dragSource: null,
  })
  vi.mocked(captureSceneThumbnail).mockReturnValue(PNG)
  saveProject = vi.fn(async (input: SaveRoomInput) => ({
    ok: true as const,
    room: metadata(String(input.name)),
  }))
  readRoom = vi.fn(async () => ({
    ok: true as const,
    data: serializeRoom(useRoomStore.getState()),
    path: '/rooms/saved_room.json',
    name: 'saved_room',
  }))
  vi.mocked(getHomiApi).mockReturnValue({
    rooms: { saveProject, read: readRoom },
  } as unknown as HomiApi)
})

describe('room library saving', () => {
  it('uses the requested timestamped filename format', () => {
    expect(defaultRoomName(new Date('2026-12-19T13:04:05.000Z'))).toBe(
      'my_room_2026-12-19_13-04-05',
    )
  })

  it('reuses the current basename for repeated saves from either entry point', async () => {
    const first = await saveRoomToLibrary()
    const second = await saveRoomToLibrary()
    const modalSave = await saveRoomToLibrary(first.name)

    expect(saveProject).toHaveBeenCalledTimes(3)
    expect(saveProject.mock.calls.map((call) => call[0].name)).toEqual([
      first.name,
      first.name,
      first.name,
    ])
    expect(second.name).toBe(first.name)
    expect(useRoomStore.getState().currentRoomName).toBe(first.name)
    expect(modalSave.name).toBe(first.name)
  })

  it('remembers the basename after opening a saved room', async () => {
    await expect(openRoomFromLibrary('saved_room')).resolves.toBe(true)
    expect(useRoomStore.getState().currentRoomName).toBe('saved_room')

    await saveRoomToLibrary()
    expect(saveProject.mock.calls[0][0].name).toBe('saved_room')
  })

  it('serializes the current scene and captures a cover for every save', async () => {
    await saveRoomToLibrary('scene_name')
    const input = saveProject.mock.calls[0][0] as SaveRoomInput
    expect(input.scene).toEqual(serializeRoom(useRoomStore.getState()))
    expect(input.thumbnail).toBe(PNG)
  })
})
