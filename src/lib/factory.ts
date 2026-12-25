import { getCatalogItem } from '../data/catalog'
import { getTextureDef } from '../data/textures'
import type { BlendMode, ObjectPartDef, SceneObject, SurfaceStyle, TextureSettings } from '../types'

export interface PartOverride {
  color?: string
  textureId?: string | null
  blend?: BlendMode
  strength?: number
  scaleX?: number
  scaleY?: number
  rotation?: number
  offsetX?: number
  offsetY?: number
  bump?: number
  roughness?: number
  metalness?: number
  artworkId?: string | null
  photo?: string | null
}

export function baseTexture(partial: Partial<TextureSettings> = {}): TextureSettings {
  return {
    id: null,
    // Overlay keeps the neutral point at L = 0.5, so textures read clearly on
    // top of the chosen colour without washing it out.
    blend: 'overlay',
    strength: 0.85,
    scaleX: 1.6,
    scaleY: 1.6,
    rotation: 0,
    offsetX: 0,
    offsetY: 0,
    bump: 0.3,
    roughness: 0.35,
    ...partial,
  }
}

/** Tiling/relief values that suit a given texture out of the box. */
export function textureDefaultsFor(id: string | null): Partial<TextureSettings> {
  const def = getTextureDef(id)
  if (!def) return {}
  return {
    scaleX: def.scale[0],
    scaleY: def.scale[1],
    bump: def.bump,
    roughness: def.roughness,
  }
}

export function createPartStyle(part: ObjectPartDef, override?: PartOverride): SurfaceStyle {
  const textureId = override?.textureId !== undefined ? override.textureId : part.defaultTextureId ?? null
  const texture = baseTexture({
    id: textureId,
    ...textureDefaultsFor(textureId),
    ...(override?.blend ? { blend: override.blend } : {}),
    ...(override?.strength !== undefined ? { strength: override.strength } : {}),
    ...(override?.scaleX !== undefined ? { scaleX: override.scaleX } : {}),
    ...(override?.scaleY !== undefined ? { scaleY: override.scaleY } : {}),
    ...(override?.rotation !== undefined ? { rotation: override.rotation } : {}),
    ...(override?.offsetX !== undefined ? { offsetX: override.offsetX } : {}),
    ...(override?.offsetY !== undefined ? { offsetY: override.offsetY } : {}),
    ...(override?.bump !== undefined ? { bump: override.bump } : {}),
    ...(override?.roughness !== undefined ? { roughness: override.roughness } : {}),
  })
  return {
    color: override?.color ?? part.color,
    roughness: override?.roughness ?? part.roughness,
    metalness: override?.metalness ?? part.metalness,
    texture,
    ...(override?.artworkId !== undefined ? { artworkId: override.artworkId } : { artworkId: part.defaultArtworkId ?? null }),
    ...(override?.photo !== undefined ? { photo: override.photo } : {}),
  }
}

export type SurfaceExtras = Partial<Omit<SurfaceStyle, 'texture'>> & { texture?: Partial<TextureSettings> }

export function createSurfaceStyle(color: string, textureId: string | null, extra: SurfaceExtras = {}): SurfaceStyle {
  const { texture: textureOverride, ...rest } = extra
  return {
    color,
    roughness: 0.75,
    metalness: 0,
    texture: baseTexture({
      id: textureId,
      ...textureDefaultsFor(textureId),
      strength: 0.95,
      ...textureOverride,
    }),
    ...rest,
  }
}

const WALL_DEFAULTS: Record<string, { y: number; wall: 'back' | 'left' }> = {
  'window-arched': { y: 1.6, wall: 'back' },
  'window-classic': { y: 1.65, wall: 'back' },
  // 1.16 puts the door's lowest jamb exactly on the floor (jambs reach −1.15).
  door: { y: 1.16, wall: 'back' },
  painting: { y: 1.8, wall: 'back' },
  'wall-shelf': { y: 1.95, wall: 'back' },
  'kitchen-wall-cabinet': { y: 1.55, wall: 'back' },
  'shoji-screen': { y: 1.02, wall: 'back' },
  lantern: { y: 1.98, wall: 'back' },
}

export interface CreateObjectOptions {
  x?: number
  z?: number
  y?: number
  rotation?: number
  scale?: number
  wall?: 'back' | 'left'
  parts?: Record<string, PartOverride>
  name?: string
  id?: string
}

let idCounter = 0
export function nextId(prefix = 'obj'): string {
  idCounter += 1
  return `${prefix}-${Date.now().toString(36)}-${idCounter.toString(36)}`
}

export function createSceneObject(type: string, options: CreateObjectOptions = {}): SceneObject {
  const def = getCatalogItem(type)
  const isWall = def.mount === 'wall'
  const wallDefaults = WALL_DEFAULTS[type] ?? { y: 1.7, wall: 'back' as const }
  const parts: Record<string, SurfaceStyle> = {}
  for (const part of def.parts) {
    parts[part.id] = createPartStyle(part, options.parts?.[part.id])
  }
  return {
    id: options.id ?? nextId(type),
    type,
    name: options.name ?? def.name,
    x: options.x ?? 0,
    y: options.y ?? (isWall ? wallDefaults.y : 0),
    z: options.z ?? (isWall ? -2.42 : 0),
    mount: def.mount,
    wall: isWall ? options.wall ?? wallDefaults.wall : undefined,
    rotation: options.rotation ?? (isWall ? (options.wall ?? wallDefaults.wall) === 'left' ? 90 : 0 : 0),
    scale: options.scale ?? 1,
    parts,
  } as SceneObject
}

/** Approximate radius used by the auto-placement helper. */
export const FOOTPRINTS: Record<string, number> = {
  sofa: 1.2,
  'sofa-corner': 1.3,
  'sofa-curved': 1.3,
  armchair: 0.55,
  'coffee-table': 0.7,
  'side-table': 0.35,
  bookshelf: 0.8,
  fireplace: 0.95,
  dresser: 0.65,
  'tv-console': 1.0,
  stairs: 0.8,
  rug: 1.2,
  'rug-round': 0.9,
  pillow: 0.25,
  candles: 0.25,
  'books-stack': 0.3,
  'plant-monstera': 0.45,
  'olive-tree': 0.45,
  'floor-lamp': 0.3,
  gramophone: 0.35,
  cauldron: 0.5,
  skull: 0.2,
  crystals: 0.3,

  // second catalog wave
  'rocking-chair': 0.55,
  pouf: 0.4,
  'bar-stool': 0.28,
  desk: 0.6,
  'low-table': 0.55,
  'kitchen-island': 0.8,
  'tall-cabinet': 0.4,
  nightstand: 0.35,
  bed: 0.9,
  'card-catalog': 0.5,
  fridge: 0.45,
  stove: 0.45,
  'range-hood': 0.4,
  microwave: 0.3,
  washer: 0.45,
  kettle: 0.2,
  blender: 0.22,
  toaster: 0.22,
  'coffee-machine': 0.28,
  bathtub: 0.8,
  toilet: 0.4,
  'sink-vanity': 0.55,
  mirror: 0.3,
  'towels-stack': 0.3,
  'laundry-basket': 0.35,
  'bath-mat': 0.5,
  'soap-dispenser': 0.12,
  'toothbrush-holder': 0.12,
  globe: 0.25,
  'wall-clock': 0.25,
  typewriter: 0.25,
  'vintage-phone': 0.25,
  blinds: 0.3,
  'coat-rack': 0.3,
  radiator: 0.3,
  'file-boxes': 0.3,
  speaker: 0.2,
  'tv-screen': 0.5,
  mug: 0.1,
  bowl: 0.12,
  'cutting-board': 0.2,
  'spice-jars': 0.2,
  'photo-frame-small': 0.15,
  'plant-pot': 0.25,
  'vase-branches': 0.25,
  'sakura-branch': 0.3,
  cactus: 0.2,
  'watering-can': 0.15,
  'pet-bowl': 0.25,
  'pet-house': 0.5,
  'robot-vacuum': 0.22,
  fan: 0.22,
  dumbbells: 0.3,
  slippers: 0.2,
  'book-single': 0.15,
  'kitchen-counter': 1.2,
  'kitchen-wall-cabinet': 0.9,
  'desk-lamp': 0.14,
  'wood-armchair': 0.5,
  'shoji-screen': 0.9,
  lantern: 0.2,
  plate: 0.12,
  'tea-set': 0.2,
  'fruit-bowl': 0.16,
  'towel-shelf': 0.4,
  'kitchen-sink': 0.35,
}

export function findFreeSpot(occupied: { x: number; z: number; r: number }[], radius: number): { x: number; z: number } {
  const step = 0.25
  const candidates: { x: number; z: number; d: number }[] = []
  for (let x = -2; x <= 2.01; x += step) {
    for (let z = -2; z <= 2.01; z += step) {
      candidates.push({ x, z, d: Math.hypot(x - 0.35, z - 0.35) + Math.random() * 0.6 })
    }
  }
  candidates.sort((a, b) => a.d - b.d)
  for (const c of candidates) {
    let free = true
    for (const o of occupied) {
      if (Math.hypot(o.x - c.x, o.z - c.z) < o.r + radius * 0.85) {
        free = false
        break
      }
    }
    if (free) return { x: Math.round(c.x * 4) / 4, z: Math.round(c.z * 4) / 4 }
  }
  return { x: 0, z: 0.5 }
}
