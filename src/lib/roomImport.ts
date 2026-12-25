/**
 * Strict, side-effect-free validation for the JSON scene format.
 *
 * The importer must never turn untrusted values into scene state. This module
 * therefore validates the complete payload first, normalises safe defaults and
 * fits the resulting objects into the room. The store applies the returned
 * value only after this function has succeeded.
 */
import { catalogByType } from '../data/catalog'
import { lightingById, lightingPresets, lightingStateFromPreset } from '../data/lighting'
import { paletteById } from '../data/palettes'
import { roomPresets } from '../data/presets'
import { textureById } from '../data/textures'
import { ARTWORK_DESIGNS } from '../three/textures/artworks'
import type {
  BlendMode,
  LightingState,
  SceneObject,
  SurfaceId,
  SurfaceStyle,
  TextureSettings,
} from '../types'
import { createPartStyle } from './factory'
import {
  DEFAULT_OBJECT_HALF,
  DEFAULT_WALL_FIT,
  FLOOR_CLEARANCE,
  INNER_HALF,
  OBJECT_HALF,
  WALL_FIT,
  validateAndFitPreset,
} from './roomBounds'

export const ROOM_PROJECT_APP = 'cozy-room-builder'
export const ROOM_PROJECT_VERSION = 1
export const MAX_ROOM_OBJECTS = 200
export const CUSTOM_ROOM_PRESET_ID = 'custom'
export const MIN_OBJECT_SCALE = 0.4
export const MAX_OBJECT_SCALE = 2.5

const SURFACE_IDS: SurfaceId[] = ['floor', 'wallBack', 'wallLeft']
const BLEND_MODES = new Set<BlendMode>(['normal', 'multiply', 'overlay', 'softlight', 'luminosity'])
const TEXTURE_IDS = new Set(textureById.keys())
const PALETTE_IDS = new Set(paletteById.keys())
const ROOM_PRESET_IDS = new Set(roomPresets.map((preset) => preset.id))
const LIGHTING_PRESET_IDS = new Set(lightingPresets.map((preset) => preset.id))
const ARTWORK_IDS = new Set(ARTWORK_DESIGNS.map((design) => design.id))
const HEX_COLOR = /^#[0-9a-fA-F]{6}$/
const PHOTO_DATA_URL = /^data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/]+={0,2}$/
const MAX_PHOTO_DATA_URL_LENGTH = 2_000_000
const MAX_COORDINATE_ABS = 1000

export interface ValidatedRoomProject {
  version: typeof ROOM_PROJECT_VERSION
  app?: string
  presetId: string
  paletteId?: string
  lighting?: LightingState
  objects: SceneObject[]
  surfaces: Record<SurfaceId, SurfaceStyle>
}

export type RoomImportResult =
  | { ok: true; value: ValidatedRoomProject; fitted: string[] }
  | { ok: false; error: string }

function invalid(path: string, message: string): never {
  throw new Error(`${path}: ${message}`)
}

function asRecord(value: unknown, path: string): Record<string, unknown> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) invalid(path, 'must be an object')
  return value as Record<string, unknown>
}

function hasOwn(record: Record<string, unknown>, key: string): boolean {
  return Object.prototype.hasOwnProperty.call(record, key)
}

function finiteNumber(value: unknown, path: string, min: number, max: number): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) invalid(path, 'must be a finite number')
  if (value < min || value > max) invalid(path, `must be between ${min} and ${max}`)
  return value
}

function numberField(
  record: Record<string, unknown>,
  key: string,
  path: string,
  min: number,
  max: number,
  fallback?: number,
): number {
  if (record[key] === undefined && fallback !== undefined) {
    return finiteNumber(fallback, `${path}.${key} (default)`, min, max)
  }
  return finiteNumber(record[key], `${path}.${key}`, min, max)
}

function angleField(
  record: Record<string, unknown>,
  key: string,
  path: string,
  fallback?: number,
): number {
  // Presets and older projects contain negative angles. They are safe finite
  // values, so normalise them to the UI's [0, 360) representation.
  const value = numberField(record, key, path, -3600, 3600, fallback)
  return ((value % 360) + 360) % 360
}

function colorField(value: unknown, path: string): string {
  if (typeof value !== 'string' || !HEX_COLOR.test(value)) invalid(path, 'must be a #RRGGBB color')
  return value
}

function stringField(value: unknown, path: string, maxLength = 200): string {
  if (typeof value !== 'string' || value.length === 0 || value.length > maxLength) {
    invalid(path, `must be a non-empty string of at most ${maxLength} characters`)
  }
  return value
}

function booleanField(
  record: Record<string, unknown>,
  key: string,
  path: string,
  fallback: boolean,
): boolean {
  const value = record[key]
  if (value === undefined) return fallback
  if (typeof value !== 'boolean') invalid(`${path}.${key}`, 'must be a boolean')
  return value
}

function textureIdField(value: unknown, path: string, fallback?: string | null): string | null {
  const selected = value === undefined ? fallback : value
  if (selected === undefined) invalid(path, 'is required')
  if (selected === null) return null
  if (typeof selected !== 'string' || !TEXTURE_IDS.has(selected)) invalid(path, 'is not a known texture ID')
  return selected
}

function artworkIdField(value: unknown, path: string, fallback?: string | null): string | null {
  const selected = value === undefined ? fallback : value
  if (selected === undefined || selected === null) return null
  if (typeof selected !== 'string' || !ARTWORK_IDS.has(selected)) invalid(path, 'is not a known artwork ID')
  return selected
}

function photoField(value: unknown, path: string, fallback?: string | null): string | null {
  const selected = value === undefined ? fallback : value
  if (selected === undefined || selected === null) return null
  if (
    typeof selected !== 'string' ||
    selected.length > MAX_PHOTO_DATA_URL_LENGTH ||
    !PHOTO_DATA_URL.test(selected)
  ) {
    invalid(path, 'must be a bounded PNG, JPEG or WebP data URL')
  }
  return selected
}

function validateTexture(
  value: unknown,
  path: string,
  fallback?: TextureSettings,
): TextureSettings {
  const record = asRecord(value, path)
  const base = fallback
  const id = textureIdField(record.id, `${path}.id`, base?.id)
  const blendValue = record.blend === undefined ? base?.blend : record.blend
  if (typeof blendValue !== 'string' || !BLEND_MODES.has(blendValue as BlendMode)) {
    invalid(`${path}.blend`, 'is not a known blend mode')
  }
  const blend = blendValue as BlendMode

  return {
    id,
    blend,
    strength: numberField(record, 'strength', path, 0, 1, base?.strength),
    scaleX: numberField(record, 'scaleX', path, 0.3, 8, base?.scaleX),
    scaleY: numberField(record, 'scaleY', path, 0.3, 8, base?.scaleY),
    rotation: angleField(record, 'rotation', path, base?.rotation),
    offsetX: numberField(record, 'offsetX', path, -1, 1, base?.offsetX),
    offsetY: numberField(record, 'offsetY', path, -1, 1, base?.offsetY),
    bump: numberField(record, 'bump', path, 0, 1, base?.bump),
    roughness: numberField(record, 'roughness', path, 0, 1, base?.roughness),
  }
}

/**
 * Validate a surface style. Object parts can inherit a catalog default for
 * omitted fields; room surfaces must be complete because there is no safe
 * per-surface fallback in the file format.
 */
function validateStyle(value: unknown, path: string, fallback?: SurfaceStyle): SurfaceStyle {
  const record = asRecord(value, path)
  const base = fallback
  const colorValue = record.color === undefined ? base?.color : record.color
  const color = colorField(colorValue, `${path}.color`)
  const roughness = numberField(record, 'roughness', path, 0, 1, base?.roughness)
  const metalness = numberField(record, 'metalness', path, 0, 1, base?.metalness)
  const textureValue = record.texture === undefined && base ? {} : record.texture
  const texture = validateTexture(textureValue, `${path}.texture`, base?.texture)
  const artworkId = artworkIdField(record.artworkId, `${path}.artworkId`, base?.artworkId ?? null)
  const photo = photoField(record.photo, `${path}.photo`, base?.photo ?? null)

  return {
    color,
    roughness,
    metalness,
    texture,
    ...(artworkId !== null || base?.artworkId !== undefined ? { artworkId } : {}),
    ...(photo !== null || base?.photo !== undefined ? { photo } : {}),
  }
}

function validatePresetId(value: unknown, path: string): string {
  if (value === undefined) return CUSTOM_ROOM_PRESET_ID
  if (typeof value !== 'string' || (value !== CUSTOM_ROOM_PRESET_ID && !ROOM_PRESET_IDS.has(value))) {
    invalid(path, 'is not a known room preset ID')
  }
  return value
}

function validatePaletteId(value: unknown, path: string): string | undefined {
  if (value === undefined || value === null) return undefined
  if (typeof value !== 'string' || !PALETTE_IDS.has(value)) invalid(path, 'is not a known palette ID')
  return value
}

function validateLighting(value: unknown, path: string): LightingState {
  const record = asRecord(value, path)
  let presetId = CUSTOM_ROOM_PRESET_ID
  if (record.presetId !== undefined) {
    if (
      typeof record.presetId !== 'string' ||
      (record.presetId !== CUSTOM_ROOM_PRESET_ID && !LIGHTING_PRESET_IDS.has(record.presetId))
    ) {
      invalid(`${path}.presetId`, 'is not a known lighting preset ID')
    }
    presetId = record.presetId
  }
  const base = lightingStateFromPreset(
    presetId !== CUSTOM_ROOM_PRESET_ID && lightingById.has(presetId) ? presetId : lightingPresets[0].id,
  )

  return {
    presetId,
    intensity: numberField(record, 'intensity', path, 0.1, 2, base.intensity),
    kelvin: numberField(record, 'kelvin', path, 1800, 9000, base.kelvin),
    bloom: numberField(record, 'bloom', path, 0, 2.5, base.bloom),
    shadows: numberField(record, 'shadows', path, 0, 1, base.shadows),
    exposure: numberField(record, 'exposure', path, 0, 3, base.exposure),
    windowLight: booleanField(record, 'windowLight', path, base.windowLight),
    fireplaceLight: booleanField(record, 'fireplaceLight', path, base.fireplaceLight),
    lampLight: booleanField(record, 'lampLight', path, base.lampLight),
    cauldronLight: booleanField(record, 'cauldronLight', path, base.cauldronLight),
  }
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value))
}

/** Reduce an oversized imported model just enough to fit the room. */
function fitScaleToRoom(object: SceneObject): SceneObject {
  let maxScale = MAX_OBJECT_SCALE
  if (object.mount === 'floor') {
    const half = OBJECT_HALF[object.type] ?? DEFAULT_OBJECT_HALF
    const radians = (object.rotation * Math.PI) / 180
    const cosine = Math.abs(Math.cos(radians))
    const sine = Math.abs(Math.sin(radians))
    const unitX = cosine * half.x + sine * half.z
    const unitZ = sine * half.x + cosine * half.z
    const available = INNER_HALF - FLOOR_CLEARANCE - 0.001
    if (unitX > 0) maxScale = Math.min(maxScale, available / unitX)
    if (unitZ > 0) maxScale = Math.min(maxScale, available / unitZ)
  } else {
    const fit = WALL_FIT[object.type] ?? DEFAULT_WALL_FIT
    if (fit.half > 0) maxScale = Math.min(maxScale, (INNER_HALF - 0.016) / fit.half)
  }
  if (!Number.isFinite(maxScale) || maxScale < MIN_OBJECT_SCALE) {
    invalid(`objects.${object.id}.scale`, 'is too large to fit inside the room')
  }
  return { ...object, scale: Math.min(object.scale, maxScale) }
}

function parseObject(
  value: unknown,
  index: number,
  ids: Set<string>,
): SceneObject {
  const path = `objects[${index}]`
  const record = asRecord(value, path)
  if (typeof record.type !== 'string' || !catalogByType.has(record.type)) {
    invalid(`${path}.type`, 'is not a known catalog object ID')
  }
  const type = record.type
  const definition = catalogByType.get(type)!
  const id =
    record.id === undefined
      ? `imported-${index}`
      : stringField(record.id, `${path}.id`, 128)
  if (ids.has(id)) invalid(`${path}.id`, 'must be unique')
  ids.add(id)

  const name = record.name === undefined ? definition.name : stringField(record.name, `${path}.name`)
  const x = numberField(record, 'x', path, -MAX_COORDINATE_ABS, MAX_COORDINATE_ABS, 0)
  const y = numberField(record, 'y', path, -MAX_COORDINATE_ABS, MAX_COORDINATE_ABS, 0)
  const z = numberField(record, 'z', path, -MAX_COORDINATE_ABS, MAX_COORDINATE_ABS, 0)
  const rotation = angleField(record, 'rotation', path, 0)
  const scale = numberField(record, 'scale', path, MIN_OBJECT_SCALE, MAX_OBJECT_SCALE, 1)

  if (record.mount !== undefined && record.mount !== definition.mount) {
    invalid(`${path}.mount`, `must match the catalog mount "${definition.mount}"`)
  }
  let wall: 'back' | 'left' | undefined
  if (definition.mount === 'wall') {
    if (record.wall === undefined) wall = 'back'
    else if (record.wall === 'back' || record.wall === 'left') wall = record.wall
    else invalid(`${path}.wall`, 'must be "back" or "left"')
  } else if (record.wall !== undefined && record.wall !== null) {
    invalid(`${path}.wall`, 'is only valid for wall-mounted objects')
  }

  const rawParts = record.parts === undefined ? {} : asRecord(record.parts, `${path}.parts`)
  const partIds = new Set(definition.parts.map((part) => part.id))
  for (const partId of Object.keys(rawParts)) {
    if (!partIds.has(partId)) invalid(`${path}.parts.${partId}`, 'is not a known part ID')
  }
  const parts: Record<string, SurfaceStyle> = {}
  for (const part of definition.parts) {
    const fallback = createPartStyle(part)
    const rawPart = hasOwn(rawParts, part.id) ? rawParts[part.id] : undefined
    parts[part.id] = validateStyle(
      rawPart === undefined ? {} : rawPart,
      `${path}.parts.${part.id}`,
      fallback,
    )
  }

  const object: SceneObject = {
    id,
    type,
    name,
    x,
    y,
    z,
    mount: definition.mount,
    rotation,
    scale,
    parts,
    ...(wall ? { wall } : {}),
  }
  return object.mount === 'floor' ? { ...object, y: clamp(object.y, 0, 3) } : object
}

function assertFiniteNumbers(value: unknown, path = 'project'): void {
  if (typeof value === 'number') {
    if (!Number.isFinite(value)) invalid(path, 'must be finite after fitting')
    return
  }
  if (Array.isArray(value)) {
    value.forEach((entry, index) => assertFiniteNumbers(entry, `${path}[${index}]`))
    return
  }
  if (value && typeof value === 'object') {
    for (const [key, entry] of Object.entries(value)) assertFiniteNumbers(entry, `${path}.${key}`)
  }
}

/**
 * Validate and normalise a room project without touching the store or scene.
 * Any error rejects the whole file; this is intentional atomic rollback.
 */
export function validateRoomImport(data: unknown): RoomImportResult {
  try {
    const payload = asRecord(data, 'project')
    if (payload.version !== ROOM_PROJECT_VERSION) {
      invalid('project.version', `must be ${ROOM_PROJECT_VERSION}`)
    }
    if (payload.app !== undefined && payload.app !== ROOM_PROJECT_APP) {
      invalid('project.app', `must be "${ROOM_PROJECT_APP}"`)
    }
    if (!Array.isArray(payload.objects)) invalid('project.objects', 'must be an array')
    if (payload.objects.length > MAX_ROOM_OBJECTS) {
      invalid('project.objects', `must contain at most ${MAX_ROOM_OBJECTS} objects`)
    }
    const rawSurfaces = asRecord(payload.surfaces, 'project.surfaces')
    for (const key of Object.keys(rawSurfaces)) {
      if (!SURFACE_IDS.includes(key as SurfaceId)) invalid(`project.surfaces.${key}`, 'is not a room surface')
    }
    const surfaces = {} as Record<SurfaceId, SurfaceStyle>
    for (const id of SURFACE_IDS) {
      if (!hasOwn(rawSurfaces, id)) invalid(`project.surfaces.${id}`, 'is required')
      surfaces[id] = validateStyle(rawSurfaces[id], `project.surfaces.${id}`)
    }

    const ids = new Set<string>()
    // Array.from visits holes as undefined, so sparse in-memory arrays cannot
    // slip through even though JSON.parse itself cannot produce them.
    const objects = Array.from(payload.objects, (object, index) => parseObject(object, index, ids))
    const fittedObjects = objects.map(fitScaleToRoom)
    const fitted = validateAndFitPreset(fittedObjects)
    const boundaryViolations = fitted.report.violations.filter(
      (violation) => violation.kind === 'floor-out' || violation.kind === 'wall-corner',
    )
    if (boundaryViolations.length > 0) {
      invalid('project.objects', `could not fit ${boundaryViolations[0].id} inside the room`)
    }

    const paletteId = validatePaletteId(payload.paletteId, 'project.paletteId')
    const result: ValidatedRoomProject = {
      version: ROOM_PROJECT_VERSION,
      ...(payload.app === undefined ? {} : { app: ROOM_PROJECT_APP }),
      presetId: validatePresetId(payload.presetId, 'project.presetId'),
      ...(paletteId === undefined ? {} : { paletteId }),
      objects: fitted.objects,
      surfaces,
      ...(payload.lighting === undefined ? {} : { lighting: validateLighting(payload.lighting, 'project.lighting') }),
    }
    assertFiniteNumbers(result)
    return { ok: true, value: result, fitted: fitted.changed }
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : 'Invalid room project' }
  }
}
