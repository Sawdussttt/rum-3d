import { create } from 'zustand'
import { getCatalogItem } from '../data/catalog'
import { lightingStateFromPreset } from '../data/lighting'
import { paletteById } from '../data/palettes'
import { presetById, roomPresets } from '../data/presets'
import { findFreeSpot, FOOTPRINTS, nextId, textureDefaultsFor, createSceneObject, createPartStyle } from '../lib/factory'
import {
  innerBounds,
  validateAndFitPreset,
  wallDepthOffset,
  WALL_FIT,
  DEFAULT_WALL_FIT,
  floorHalfExtents,
  minObjectY,
} from '../lib/roomBounds'
import type {
  LightingState,
  RoomSnapshot,
  SceneObject,
  SurfaceId,
  SurfaceStyle,
  TextureSettings,
} from '../types'

export const SURFACE_SELECTION_PREFIX = 'surface:'
const SURFACE_ID_MAP: Record<string, SurfaceId> = {
  [`${SURFACE_SELECTION_PREFIX}floor`]: 'floor',
  [`${SURFACE_SELECTION_PREFIX}wallBack`]: 'wallBack',
  [`${SURFACE_SELECTION_PREFIX}wallLeft`]: 'wallLeft',
}

export function surfaceKeyToId(selectionKey: string): SurfaceId | null {
  return SURFACE_ID_MAP[selectionKey] ?? null
}

export function selectionKeyForSurface(id: SurfaceId): string {
  return `${SURFACE_SELECTION_PREFIX}${id}`
}

interface HistoryEntry {
  label: string
  snapshot: RoomSnapshot
}

export interface RoomStore {
  objects: SceneObject[]
  surfaces: Record<SurfaceId, SurfaceStyle>
  selectedId: string | null
  selectedPart: string | null
  dragId: string | null
  /** Where the current drag started: object body (floor drag) or gizmo handle. */
  dragSource: 'body' | 'gizmo' | null
  presetId: string
  lighting: LightingState

  past: HistoryEntry[]
  future: HistoryEntry[]
  _lastTag: string | null
  _lastTime: number

  // selection
  selectObject: (id: string | null, part?: string | null) => void
  selectPart: (objectId: string, partId: string) => void
  selectSurface: (id: SurfaceId) => void
  clearSelection: () => void

  // styling
  updatePart: (objectId: string, partId: string, patch: Partial<SurfaceStyle>, tag?: string) => void
  updatePartTexture: (objectId: string, partId: string, patch: Partial<TextureSettings>, tag?: string) => void
  updateSurface: (id: SurfaceId, patch: Partial<SurfaceStyle>, tag?: string) => void
  updateSurfaceTexture: (id: SurfaceId, patch: Partial<TextureSettings>, tag?: string) => void
  applySurfacePreset: (targets: SurfaceId[], color: string, textureId: string) => void
  applyColorToSelection: (hex: string) => void
  /** swaps the picture on a painting part (built-in design or user photo) */
  setObjectPartArtwork: (
    objectId: string,
    partId: string,
    artwork: { artworkId?: string | null; photo?: string | null },
  ) => void
  /** recolours every part of the selected object (palette swatches) */
  applyColorToObject: (hex: string) => void
  applyTextureToSelection: (textureId: string | null) => void
  applyTextureToObject: (textureId: string | null) => void
  applyPalette: (paletteId: string) => void

  // objects
  addObject: (type: string) => void
  deleteObject: (id?: string) => void
  duplicateObject: (id?: string) => void
  rotateObject: (delta: number, id?: string) => void
  setObjectScale: (scale: number, id?: string) => void
  setObjectWall: (wall: 'back' | 'left', id?: string) => void
  setObjectPosition: (id: string, x: number, y: number, z: number) => void
  setObjectRotation: (rotation: number, id?: string) => void
  setObjectHeight: (y: number, id?: string) => void
  beginDrag: (id: string, source?: 'body' | 'gizmo') => void
  markDragMoved: () => void
  dragObjectTo: (x: number, y: number, z: number) => void
  endDrag: () => void

  // room / history
  loadPreset: (presetId: string) => void
  clearRoom: () => void
  undo: () => void
  redo: () => void
  canUndo: () => boolean
  canRedo: () => boolean
  importSnapshot: (data: unknown) => boolean

  // lighting
  setLighting: (patch: Partial<LightingState>) => void
  applyLightingPreset: (presetId: string) => void
}

function clone<T>(value: T): T {
  if (typeof structuredClone === 'function') return structuredClone(value)
  return JSON.parse(JSON.stringify(value)) as T
}

function takeSnapshot(state: Pick<RoomStore, 'objects' | 'surfaces'>): RoomSnapshot {
  return { objects: clone(state.objects), surfaces: clone(state.surfaces) }
}

const initialPreset = presetById.get('vintage') ?? roomPresets[0]

const initialObjects: SceneObject[] = clone(initialPreset.snapshot.objects)
const initialSurfaces: Record<SurfaceId, SurfaceStyle> = clone(initialPreset.snapshot.surfaces)

export const useRoomStore = create<RoomStore>()((set, get) => {
  /**
   * Records an undo step. Consecutive edits with the same `tag` (dragging a
   * colour slider, scrubbing a texture) collapse into one history entry.
   */
  const record = (tag?: string, mergeMs = 900) => {
    const state = get()
    const now = Date.now()
    if (tag && tag === state._lastTag && now - state._lastTime < mergeMs) {
      set({ _lastTime: now })
      return
    }
    const entry: HistoryEntry = { label: tag ?? 'edit', snapshot: takeSnapshot(state) }
    set({
      past: [...state.past, entry].slice(-80),
      future: [],
      _lastTag: tag ?? null,
      _lastTime: now,
    })
  }

  const patchObject = (id: string, updater: (obj: SceneObject) => SceneObject) =>
    set((state) => ({ objects: state.objects.map((o) => (o.id === id ? updater(o) : o)) }))

  const patchPart = (objectId: string, partId: string, updater: (style: SurfaceStyle) => SurfaceStyle) => {
    patchObject(objectId, (obj) => {
      const existing = obj.parts[partId] ?? obj.parts[Object.keys(obj.parts)[0]]
      return { ...obj, parts: { ...obj.parts, [partId]: updater(existing) } }
    })
  }

  const applyTextureSettings = (texId: string | null, base: TextureSettings): TextureSettings => {
    if (!texId) return { ...base, id: null }
    return { ...base, id: texId, ...textureDefaultsFor(texId) }
  }

  return {
    objects: initialObjects,
    surfaces: initialSurfaces,
    selectedId: null,
    selectedPart: null,
    dragId: null,
    dragSource: null,
    presetId: initialPreset.id,
    lighting: lightingStateFromPreset(initialPreset.lighting),
    past: [],
    future: [],
    _lastTag: null,
    _lastTime: 0,

    selectObject: (id, part) =>
      set((state) => {
        if (!id) return { selectedId: null, selectedPart: null }
        if (state.selectedId === id && part === undefined) return { selectedId: id }
        const obj = state.objects.find((o) => o.id === id)
        const fallback = obj ? Object.keys(obj.parts)[0] ?? null : null
        return { selectedId: id, selectedPart: part ?? (state.selectedId === id ? state.selectedPart : fallback) }
      }),

    selectPart: (objectId, partId) => set({ selectedId: objectId, selectedPart: partId }),

    selectSurface: (id) => set({ selectedId: selectionKeyForSurface(id), selectedPart: null }),

    clearSelection: () => set({ selectedId: null, selectedPart: null }),

    updatePart: (objectId, partId, patch, tag) => {
      record(tag)
      patchPart(objectId, partId, (style) => ({ ...style, ...patch }))
    },

    updatePartTexture: (objectId, partId, patch, tag) => {
      record(tag)
      patchPart(objectId, partId, (style) => ({ ...style, texture: { ...style.texture, ...patch } }))
    },

    updateSurface: (id, patch, tag) => {
      record(tag)
      set((state) => ({ surfaces: { ...state.surfaces, [id]: { ...state.surfaces[id], ...patch } } }))
    },

    updateSurfaceTexture: (id, patch, tag) => {
      record(tag)
      set((state) => ({
        surfaces: {
          ...state.surfaces,
          [id]: { ...state.surfaces[id], texture: { ...state.surfaces[id].texture, ...patch } },
        },
      }))
    },

    applySurfacePreset: (targets, color, textureId) => {
      record(`surface-preset:${textureId}`, 0)
      const defaults = textureDefaultsFor(textureId)
      set((state) => {
        const surfaces = { ...state.surfaces }
        for (const target of targets) {
          surfaces[target] = {
            ...surfaces[target],
            color,
            texture: { ...surfaces[target].texture, id: textureId, ...defaults },
          }
        }
        return { surfaces }
      })
    },

    applyColorToSelection: (hex) => {
      const { selectedId, selectedPart } = get()
      if (!selectedId) return
      const surfaceId = surfaceKeyToId(selectedId)
      record(`color:${selectedId}:${selectedPart ?? ''}`, 700)
      if (surfaceId) {
        set((state) => ({ surfaces: { ...state.surfaces, [surfaceId]: { ...state.surfaces[surfaceId], color: hex } } }))
        return
      }
      if (!selectedPart) return
      patchPart(selectedId, selectedPart, (style) => ({ ...style, color: hex }))
    },

    setObjectPartArtwork: (objectId, partId, artwork) => {
      const target = get().objects.find((obj) => obj.id === objectId)
      if (!target) return
      if (!target.parts[partId]) return
      record(`artwork:${objectId}:${partId}`, 500)
      patchPart(objectId, partId, (style) => ({
        ...style,
        artworkId: artwork.artworkId ?? null,
        photo: artwork.photo ?? null,
      }))
    },

    applyColorToObject: (hex) => {
      const { selectedId } = get()
      if (!selectedId) return
      const surfaceId = surfaceKeyToId(selectedId)
      record(`color-all:${selectedId}`, 500)
      if (surfaceId) {
        set((state) => ({ surfaces: { ...state.surfaces, [surfaceId]: { ...state.surfaces[surfaceId], color: hex } } }))
        return
      }
      patchObject(selectedId, (obj) => {
        const parts = { ...obj.parts }
        for (const key of Object.keys(parts)) parts[key] = { ...parts[key], color: hex }
        return { ...obj, parts }
      })
    },

    applyTextureToSelection: (textureId) => {
      const { selectedId, selectedPart } = get()
      if (!selectedId) return
      const surfaceId = surfaceKeyToId(selectedId)
      record(`texture:${selectedId}:${selectedPart ?? ''}`, 400)
      if (surfaceId) {
        set((state) => ({
          surfaces: {
            ...state.surfaces,
            [surfaceId]: {
              ...state.surfaces[surfaceId],
              texture: applyTextureSettings(textureId, state.surfaces[surfaceId].texture),
            },
          },
        }))
        return
      }
      if (!selectedPart) return
      patchPart(selectedId, selectedPart, (style) => ({
        ...style,
        texture: applyTextureSettings(textureId, style.texture),
      }))
    },

    applyTextureToObject: (textureId) => {
      const { selectedId } = get()
      if (!selectedId) return
      const surfaceId = surfaceKeyToId(selectedId)
      record(`texture-all:${selectedId}`, 400)
      if (surfaceId) {
        set((state) => ({
          surfaces: {
            ...state.surfaces,
            [surfaceId]: {
              ...state.surfaces[surfaceId],
              texture: applyTextureSettings(textureId, state.surfaces[surfaceId].texture),
            },
          },
        }))
        return
      }
      patchObject(selectedId, (obj) => {
        const parts: Record<string, SurfaceStyle> = {}
        for (const key of Object.keys(obj.parts)) {
          parts[key] = { ...obj.parts[key], texture: applyTextureSettings(textureId, obj.parts[key].texture) }
        }
        return { ...obj, parts }
      })
    },

    applyPalette: (paletteId) => {
      const palette = paletteById.get(paletteId)
      if (!palette) return
      record(`palette:${paletteId}`, 0)
      const roles = palette.roles
      const state = get()
      const objects = state.objects.map((obj) => {
        const def = getCatalogItem(obj.type)
        const parts = { ...obj.parts }
        for (const partDef of def.parts) {
          const color = roles[partDef.role]
          if (color && parts[partDef.id]) parts[partDef.id] = { ...parts[partDef.id], color }
        }
        return { ...obj, parts }
      })
      const wall = roles.wall ?? state.surfaces.wallBack.color
      const wallAccent = roles.wallAccent ?? wall
      const surfaces: Record<SurfaceId, SurfaceStyle> = {
        floor: { ...state.surfaces.floor, color: roles.floor ?? state.surfaces.floor.color },
        wallBack: { ...state.surfaces.wallBack, color: wall },
        wallLeft: { ...state.surfaces.wallLeft, color: wallAccent },
      }
      set({ objects, surfaces })
    },

    addObject: (type) => {
      const def = getCatalogItem(type)
      const state = get()
      record(`add:${type}`, 0)
      const footprint = FOOTPRINTS[type] ?? 0.4
      let obj: SceneObject
      const bounds = innerBounds()
      if (def.mount === 'wall') {
        const fit = WALL_FIT[type] ?? DEFAULT_WALL_FIT
        const slot: 'back' | 'left' = state.objects.filter((o) => o.mount === 'wall' && o.wall === 'back').length <=
          state.objects.filter((o) => o.mount === 'wall' && o.wall === 'left').length
          ? 'back'
          : 'left'
        const limit = bounds.maxX - fit.half
        const base = Number((-limit + ((state.objects.length * 0.65) % Math.max(0.6, limit * 2))).toFixed(2))
        obj = createSceneObject(type, { wall: slot })
        obj = slot === 'back' ? { ...obj, x: Math.max(-limit, Math.min(limit, base)), z: wallDepthOffset(type) } : { ...obj, z: Math.max(-limit, Math.min(limit, base)), x: wallDepthOffset(type) }
      } else {
        const half = floorHalfExtents(createSceneObject(type))
        const occupied = state.objects
          .filter((o) => o.mount === 'floor')
          .map((o) => ({ x: o.x, z: o.z, r: (FOOTPRINTS[o.type] ?? 0.4) * o.scale }))
        const spot = findFreeSpot(occupied, footprint)
        const x = Math.max(bounds.minX + 0.02 + half.x, Math.min(bounds.maxX - 0.02 - half.x, spot.x))
        const z = Math.max(bounds.minZ + 0.02 + half.z, Math.min(bounds.maxZ - 0.02 - half.z, spot.z))
        obj = createSceneObject(type, { x, z })
      }
      obj.name = state.objects.some((o) => o.type === type)
        ? `${def.name} ${state.objects.filter((o) => o.type === type).length + 1}`
        : def.name
      set({
        objects: [...state.objects, obj],
        selectedId: obj.id,
        selectedPart: Object.keys(obj.parts)[0] ?? null,
      })
    },

    deleteObject: (id) => {
      const target = id ?? get().selectedId
      if (!target) return
      if (surfaceKeyToId(target)) return
      record(`delete:${target}`, 0)
      set((state) => ({
        objects: state.objects.filter((o) => o.id !== target),
        selectedId: state.selectedId === target ? null : state.selectedId,
        selectedPart: state.selectedId === target ? null : state.selectedPart,
        dragId: state.dragId === target ? null : state.dragId,
      }))
    },

    duplicateObject: (id) => {
      const targetId = id ?? get().selectedId
      if (!targetId) return
      const state = get()
      const source = state.objects.find((o) => o.id === targetId)
      if (!source) return
      record(`duplicate:${targetId}`, 0)
      const copy: SceneObject = {
        ...clone(source),
        id: nextId(source.type),
        name: `${source.name} копия`,
        x: source.mount === 'wall' ? source.x : Math.min(2.2, source.x + 0.45),
        z: source.mount === 'wall' ? source.z : Math.min(2.2, source.z + 0.45),
      }
      set({ objects: [...state.objects, copy], selectedId: copy.id, selectedPart: state.selectedPart })
    },

    rotateObject: (delta, id) => {
      const target = id ?? get().selectedId
      if (!target) return
      if (surfaceKeyToId(target)) return
      record(`rotate:${target}`, 300)
      patchObject(target, (obj) => {
        if (obj.mount === 'wall') return obj
        return { ...obj, rotation: ((obj.rotation + delta) % 360 + 360) % 360 }
      })
    },

    setObjectScale: (scale, id) => {
      const target = id ?? get().selectedId
      if (!target || surfaceKeyToId(target)) return
      record(`scale:${target}`, 400)
      patchObject(target, (obj) => ({ ...obj, scale: Math.min(2.5, Math.max(0.4, scale)) }))
    },

    setObjectWall: (wall, id) => {
      const target = id ?? get().selectedId
      if (!target) return
      const obj = get().objects.find((o) => o.id === target)
      if (!obj || obj.mount !== 'wall') return
      record(`wall:${target}`, 0)
      patchObject(target, (o) => {
        // Only the coordinate *along* the wall matters; the other one is the
        // fixed wall offset. Keep the item at the same spot when switching.
        const along = o.wall === 'left' ? o.z : o.x
        const depth = wallDepthOffset(o.type, o.scale)
        return wall === 'back'
          ? { ...o, wall: 'back', rotation: 0, x: along, z: depth }
          : { ...o, wall: 'left', rotation: 90, x: depth, z: along }
      })
    },

    setObjectPosition: (id, x, y, z) => {
      const state = get()
      const obj = state.objects.find((o) => o.id === id)
      if (!obj) return
      // A drag already recorded the pre-move snapshot via markDragMoved();
      // don't push a second history entry for the same gesture.
      const dragActive = state.dragId === id && state._lastTag === `drag:${id}`
      if (!dragActive) record(`position:${id}`, 500)
      const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v))
      patchObject(id, (o) => {
        if (o.mount === 'wall') {
          const depth = wallDepthOffset(o.type, o.scale)
          const fit = WALL_FIT[o.type] ?? DEFAULT_WALL_FIT
          const limit = 2.5 - fit.half * o.scale
          // `minObjectY` keeps the model's lowest vertex on the floor — a
          // door can never be dragged or typed below it.
          const minY = minObjectY(o)
          if (o.wall === 'left') {
            return { ...o, x: depth, y: clamp(y, minY, 2.7), z: clamp(z, -limit, limit) }
          }
          return { ...o, x: clamp(x, -limit, limit), y: clamp(y, minY, 2.7), z: depth }
        }
        return { ...o, x: clamp(x, -2.3, 2.3), y: clamp(y, 0, 3), z: clamp(z, -2.3, 2.3) }
      })
    },

    setObjectRotation: (rotation, id) => {
      const target = id ?? get().selectedId
      if (!target || surfaceKeyToId(target)) return
      record(`rotation:${target}`, 300)
      patchObject(target, (obj) => {
        if (obj.mount === 'wall') return obj
        return { ...obj, rotation: ((rotation % 360) + 360) % 360 }
      })
    },

    setObjectHeight: (y, id) => {
      const target = id ?? get().selectedId
      if (!target) return
      const obj = get().objects.find((o) => o.id === target)
      if (!obj) return
      record(`height:${target}`, 300)
      const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v))
      patchObject(target, (o) => {
        if (o.mount === 'wall') return { ...o, y: clamp(y, minObjectY(o), 2.7) }
        return { ...o, y: clamp(y, 0, 3) }
      })
    },

    beginDrag: (id, source = 'body') => {
      const obj = get().objects.find((o) => o.id === id)
      if (!obj) return
      // History is recorded on the first real move, so a simple click doesn't
      // pollute the undo stack.
      set({
        dragId: id,
        dragSource: source,
        selectedId: id,
        selectedPart: get().selectedPart ?? Object.keys(obj.parts)[0] ?? null,
      })
    },

    markDragMoved: () => {
      const state = get()
      if (!state.dragId) return
      if (state._lastTag === `drag:${state.dragId}`) return
      record(`drag:${state.dragId}`, 0)
    },

    dragObjectTo: (x, y, z) => {
      const id = get().dragId
      if (!id) return
      patchObject(id, (obj) => ({ ...obj, x, y, z }))
    },

    endDrag: () => set({ dragId: null, dragSource: null, _lastTag: null }),

    loadPreset: (presetId) => {
      const preset = presetById.get(presetId)
      if (!preset) return
      record(`preset:${presetId}`, 0)
      // Keep every item inside the room: nothing may sink into a wall or hang
      // over the platform edge, and wall items are pressed to their wall.
      const fitted = validateAndFitPreset(clone(preset.snapshot.objects))
      set({
        objects: fitted.objects,
        surfaces: clone(preset.snapshot.surfaces),
        presetId: preset.id,
        selectedId: null,
        selectedPart: null,
        lighting: lightingStateFromPreset(preset.lighting),
      })
    },

    clearRoom: () => {
      record('clear', 0)
      set({ objects: [], selectedId: null, selectedPart: null })
    },

    undo: () => {
      const { past, future } = get()
      if (past.length === 0) return
      const previous = past[past.length - 1]
      const current: HistoryEntry = { label: previous.label, snapshot: takeSnapshot(get()) }
      set({
        past: past.slice(0, -1),
        future: [current, ...future].slice(0, 80),
        objects: clone(previous.snapshot.objects),
        surfaces: clone(previous.snapshot.surfaces),
        selectedId: null,
        selectedPart: null,
        dragId: null,
        _lastTag: null,
        _lastTime: 0,
      })
    },

    redo: () => {
      const { past, future } = get()
      if (future.length === 0) return
      const next = future[0]
      const current: HistoryEntry = { label: next.label, snapshot: takeSnapshot(get()) }
      set({
        future: future.slice(1),
        past: [...past, current].slice(-80),
        objects: clone(next.snapshot.objects),
        surfaces: clone(next.snapshot.surfaces),
        selectedId: null,
        selectedPart: null,
        dragId: null,
        _lastTag: null,
        _lastTime: 0,
      })
    },

    canUndo: () => get().past.length > 0,
    canRedo: () => get().future.length > 0,

    importSnapshot: (data) => {
      if (!data || typeof data !== 'object') return false
      const payload = data as { objects?: unknown; surfaces?: unknown; lighting?: unknown; presetId?: unknown }
      if (!Array.isArray(payload.objects) || !payload.surfaces || typeof payload.surfaces !== 'object') return false
      const surfaces = payload.surfaces as Record<string, SurfaceStyle>
      if (!surfaces.floor || !surfaces.wallBack || !surfaces.wallLeft) return false

      const objects: SceneObject[] = payload.objects
        .filter((raw): raw is Record<string, unknown> => !!raw && typeof raw === 'object')
        .map((raw, index) => {
          const type = typeof raw.type === 'string' ? raw.type : 'sofa'
          const def = getCatalogItem(type)
          const parts: Record<string, SurfaceStyle> = {}
          const rawParts = (raw.parts ?? {}) as Record<string, SurfaceStyle>
          for (const partDef of def.parts) {
            parts[partDef.id] = rawParts[partDef.id]
              ? { ...createPartStyle(partDef), ...rawParts[partDef.id] }
              : createPartStyle(partDef)
          }
          return {
            id: typeof raw.id === 'string' ? raw.id : `imported-${index}`,
            type,
            name: typeof raw.name === 'string' ? raw.name : def.name,
            x: Number(raw.x ?? 0),
            y: Number(raw.y ?? 0),
            z: Number(raw.z ?? 0),
            mount: def.mount,
            wall: raw.wall === 'left' ? 'left' : def.mount === 'wall' ? 'back' : undefined,
            rotation: Number(raw.rotation ?? 0),
            scale: Number(raw.scale ?? 1),
            parts,
          }
        })

      record('import', 0)
      // Imported scenes get the same treatment as presets: nothing may end up
      // inside a wall or hanging over the platform edge.
      const fitted = validateAndFitPreset(objects)
      set({
        objects: fitted.objects,
        surfaces,
        presetId: typeof payload.presetId === 'string' ? payload.presetId : 'custom',
        selectedId: null,
        selectedPart: null,
      })
      if (payload.lighting && typeof payload.lighting === 'object') {
        set({ lighting: { ...get().lighting, ...(payload.lighting as LightingState) } })
      }
      return true
    },

    setLighting: (patch) => set((state) => ({ lighting: { ...state.lighting, ...patch } })),

    applyLightingPreset: (presetId) => {
      set({ lighting: lightingStateFromPreset(presetId) })
    },
  }
})

/** Flattened export payload used by "Save project". */
export function serializeRoom(state: RoomStore) {
  return {
    app: 'cozy-room-builder',
    version: 1,
    presetId: state.presetId,
    lighting: state.lighting,
    objects: clone(state.objects),
    surfaces: clone(state.surfaces),
  }
}

export function currentSnapshot(state: RoomStore): RoomSnapshot {
  return takeSnapshot(state)
}
