import { beforeEach, describe, expect, it } from 'vitest'
import { catalog } from '../data/catalog'
import { lightingStateFromPreset } from '../data/lighting'
import { presetById, roomPresets } from '../data/presets'
import { createSceneObject } from './factory'
import { innerBounds, minObjectY, objectBounds } from './roomBounds'
import { MAX_ROOM_OBJECTS, validateRoomImport } from './roomImport'
import { serializeRoom, useRoomStore } from '../store/useRoomStore'
import type { RoomSnapshot } from '../types'

function clone<T>(value: T): T {
  return structuredClone(value)
}

function jsonRoundTrip<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T
}

function presetPayload(id: string): Record<string, unknown> {
  const preset = presetById.get(id) ?? roomPresets[0]
  return jsonRoundTrip({
    app: 'cozy-room-builder',
    version: 1,
    presetId: preset.id,
    lighting: lightingStateFromPreset(preset.lighting),
    objects: preset.snapshot.objects,
    surfaces: preset.snapshot.surfaces,
  })
}

function resetRoom(): void {
  useRoomStore.getState().loadPreset('vintage')
  useRoomStore.setState({
    past: [],
    future: [],
    selectedId: null,
    selectedPart: null,
    dragId: null,
    dragSource: null,
    _lastTag: null,
    _lastTime: 0,
  })
}

function roomSnapshot(): RoomSnapshot {
  const state = useRoomStore.getState()
  return { objects: clone(state.objects), surfaces: clone(state.surfaces) }
}

beforeEach(resetRoom)

describe('room JSON validation', () => {
  it('accepts JSON-round-tripped exports of every built-in preset', () => {
    for (const preset of roomPresets) {
      const result = validateRoomImport(presetPayload(preset.id))
      expect(result.ok, `${preset.id}: ${result.ok ? '' : result.error}`).toBe(true)
    }
  })

  it('accepts safe catalog defaults for every object type', () => {
    const surfaces = presetPayload('vintage').surfaces
    for (const item of catalog) {
      const object = createSceneObject(item.type, { id: `catalog-${item.type}` })
      const result = validateRoomImport({ version: 1, surfaces, objects: [object] })
      expect(result.ok, `${item.type}: ${result.ok ? '' : result.error}`).toBe(true)
    }
  })

  it('accepts a valid export and preserves its version on export', () => {
    const payload = jsonRoundTrip(serializeRoom(useRoomStore.getState()))
    const validation = validateRoomImport(payload)
    expect(validation.ok).toBe(true)
    expect(useRoomStore.getState().importSnapshot(payload)).toBe(true)
    expect(serializeRoom(useRoomStore.getState()).version).toBe(1)
  })

  it('rejects unsupported versions and unknown catalog/whitelist IDs', () => {
    const cases: Record<string, unknown>[] = []
    const version = presetPayload('vintage')
    version.version = 2
    cases.push(version)

    const type = presetPayload('vintage')
    ;(type.objects as Record<string, unknown>[])[0].type = 'not-in-catalog'
    cases.push(type)

    const texture = presetPayload('vintage')
    const texturedObject = (texture.objects as Record<string, unknown>[]).find((object) =>
      Object.values(object.parts as Record<string, Record<string, unknown>>).some(
        (part) => part.texture && (part.texture as Record<string, unknown>).id,
      ),
    )
    const texturedPart = Object.values(texturedObject!.parts as Record<string, Record<string, unknown>>).find(
      (part) => part.texture && (part.texture as Record<string, unknown>).id,
    )!
    ;(texturedPart.texture as Record<string, unknown>).id = 'not-a-texture'
    cases.push(texture)

    const palette = presetPayload('vintage')
    palette.paletteId = 'not-a-palette'
    cases.push(palette)

    const preset = presetPayload('vintage')
    preset.presetId = 'not-a-preset'
    cases.push(preset)

    const lighting = presetPayload('vintage')
    ;(lighting.lighting as Record<string, unknown>).presetId = 'not-a-light'
    cases.push(lighting)

    for (const payload of cases) {
      const result = validateRoomImport(payload)
      expect(result.ok).toBe(false)
      if (!result.ok) expect(result.error.length).toBeGreaterThan(0)
    }
  })

  it('rejects non-finite and out-of-range numbers instead of coercing them', () => {
    for (const value of [Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY, '1']) {
      const payload = presetPayload('vintage')
      ;(payload.objects as Record<string, unknown>[])[0].x = value
      const result = validateRoomImport(payload)
      expect(result.ok).toBe(false)
      if (!result.ok) expect(result.error).toContain('finite number')
    }

    const payload = presetPayload('vintage')
    ;(payload.objects as Record<string, unknown>[])[0].scale = -1
    expect(validateRoomImport(payload).ok).toBe(false)
  })

  it('requires strict six-digit colors and safe photo data URLs', () => {
    const payload = presetPayload('vintage')
    const surfaces = payload.surfaces as Record<string, Record<string, unknown>>
    surfaces.floor.color = '#fff'
    expect(validateRoomImport(payload).ok).toBe(false)

    const photoPayload = presetPayload('vintage')
    const photoObject = (photoPayload.objects as Record<string, unknown>[])[0]
    const firstPart = Object.values(photoObject.parts as Record<string, Record<string, unknown>>)[0]
    firstPart.photo = 'https://example.com/photo.jpg'
    expect(validateRoomImport(photoPayload).ok).toBe(false)
  })

  it('enforces the object limit before applying anything', () => {
    const payload = presetPayload('vintage')
    const objects = payload.objects as Record<string, unknown>[]
    payload.objects = Array.from({ length: MAX_ROOM_OBJECTS + 1 }, (_, index) => ({
      ...objects[0],
      id: `object-${index}`,
    }))
    const before = roomSnapshot()
    const historyLength = useRoomStore.getState().past.length
    expect(useRoomStore.getState().importSnapshot(payload)).toBe(false)
    expect(roomSnapshot()).toEqual(before)
    expect(useRoomStore.getState().past).toHaveLength(historyLength)
  })

  it('keeps the current scene and history unchanged when one imported element is broken', () => {
    const payload = presetPayload('vintage')
    const objects = payload.objects as Record<string, unknown>[]
    const surfaces = Object.values(objects[1].parts as Record<string, Record<string, unknown>>)[0]
    surfaces.color = 'red'
    const before = roomSnapshot()
    const lighting = clone(useRoomStore.getState().lighting)
    const historyLength = useRoomStore.getState().past.length

    expect(useRoomStore.getState().importSnapshot(payload)).toBe(false)
    expect(roomSnapshot()).toEqual(before)
    expect(useRoomStore.getState().lighting).toEqual(lighting)
    expect(useRoomStore.getState().past).toHaveLength(historyLength)
  })

  it('clamps floor and wall positions into the room boundaries', () => {
    const preset = presetById.get('vintage')!
    const floor = createSceneObject('mug', { id: 'floor-test', x: 100, z: -100 })
    const wall = createSceneObject('painting', { id: 'wall-test', wall: 'back', x: 100, y: -50 })
    const payload = jsonRoundTrip({
      app: 'cozy-room-builder',
      version: 1,
      presetId: 'custom',
      objects: [floor, wall],
      surfaces: preset.snapshot.surfaces,
    })
    const result = validateRoomImport(payload)
    expect(result.ok, result.ok ? '' : result.error).toBe(true)
    if (!result.ok) return

    const bounds = innerBounds()
    for (const object of result.value.objects) {
      const box = objectBounds(object)
      expect(box.minX).toBeGreaterThanOrEqual(bounds.minX - 1e-6)
      expect(box.maxX).toBeLessThanOrEqual(bounds.maxX + 1e-6)
      expect(box.minZ).toBeGreaterThanOrEqual(bounds.minZ - 1e-6)
      expect(box.maxZ).toBeLessThanOrEqual(bounds.maxZ + 1e-6)
      expect(object.y).toBeGreaterThanOrEqual(minObjectY(object))
      expect(object.y).toBeLessThanOrEqual(object.mount === 'wall' ? 2.7 : 3)
    }
  })
})

describe('room store editing and history', () => {
  it('adds, deletes, undoes and redoes objects', () => {
    const initialCount = useRoomStore.getState().objects.length
    useRoomStore.getState().addObject('mug')
    const added = useRoomStore.getState().objects.at(-1)!
    expect(useRoomStore.getState().objects).toHaveLength(initialCount + 1)

    useRoomStore.getState().deleteObject(added.id)
    expect(useRoomStore.getState().objects.some((object) => object.id === added.id)).toBe(false)
    useRoomStore.getState().undo()
    expect(useRoomStore.getState().objects.some((object) => object.id === added.id)).toBe(true)
    useRoomStore.getState().undo()
    expect(useRoomStore.getState().objects).toHaveLength(initialCount)
    useRoomStore.getState().redo()
    expect(useRoomStore.getState().objects.some((object) => object.id === added.id)).toBe(true)
  })

  it('changes part color and supports undo/redo', () => {
    useRoomStore.getState().addObject('mug')
    const object = useRoomStore.getState().objects.at(-1)!
    const partId = Object.keys(object.parts)[0]
    const oldColor = object.parts[partId].color
    useRoomStore.getState().selectObject(object.id, partId)
    useRoomStore.getState().applyColorToObject('#112233')
    expect(useRoomStore.getState().objects.at(-1)!.parts[partId].color).toBe('#112233')
    useRoomStore.getState().undo()
    expect(useRoomStore.getState().objects.at(-1)!.parts[partId].color).toBe(oldColor)
    useRoomStore.getState().redo()
    expect(useRoomStore.getState().objects.at(-1)!.parts[partId].color).toBe('#112233')
  })

  it('keeps floor and wall transforms within their limits', () => {
    useRoomStore.getState().addObject('mug')
    const mug = useRoomStore.getState().objects.at(-1)!
    useRoomStore.getState().setObjectPosition(mug.id, 99, -99, 99)
    const movedMug = useRoomStore.getState().objects.find((object) => object.id === mug.id)!
    expect(movedMug).toMatchObject({ x: 2.3, y: 0, z: 2.3 })

    useRoomStore.getState().loadPreset('alchemist')
    const door = useRoomStore.getState().objects.find((object) => object.type === 'door')!
    useRoomStore.getState().setObjectPosition(door.id, 99, -99, 99)
    const movedDoor = useRoomStore.getState().objects.find((object) => object.id === door.id)!
    expect(movedDoor.y).toBeGreaterThanOrEqual(minObjectY(movedDoor))
    const box = objectBounds(movedDoor)
    const bounds = innerBounds()
    expect(box.minX).toBeGreaterThanOrEqual(bounds.minX - 1e-6)
    expect(box.maxX).toBeLessThanOrEqual(bounds.maxX + 1e-6)
    expect(box.minZ).toBeGreaterThanOrEqual(bounds.minZ - 1e-6)
    expect(box.maxZ).toBeLessThanOrEqual(bounds.maxZ + 1e-6)
  })

  it('changes a texture and supports undo/redo', () => {
    useRoomStore.getState().addObject('mug')
    const object = useRoomStore.getState().objects.at(-1)!
    const partId = Object.keys(object.parts)[0]
    const oldTexture = object.parts[partId].texture.id
    useRoomStore.getState().selectObject(object.id, partId)
    useRoomStore.getState().applyTextureToSelection('oak')
    expect(useRoomStore.getState().objects.at(-1)!.parts[partId].texture.id).toBe('oak')
    useRoomStore.getState().undo()
    expect(useRoomStore.getState().objects.at(-1)!.parts[partId].texture.id).toBe(oldTexture)
    useRoomStore.getState().redo()
    expect(useRoomStore.getState().objects.at(-1)!.parts[partId].texture.id).toBe('oak')
  })
})
