/**
 * Exact inner geometry of the room plus the auto-fit used when a preset is
 * loaded.
 *
 * The room is a 5 × 5 m diorama: the floor sits at y = 0 and two walls close
 * the back (−Z) and left (−X) sides. Everything a user can place must stay
 * inside the *inner* faces of those walls — never inside the wall slab and
 * never outside the platform.
 *
 * Wall items are described by `WALL_FIT`: `back` is the local z of the
 * rearmost point of the model (negative, behind its origin) and `half` is half
 * of its extent *along* the wall. Floor items are described by `OBJECT_HALF`:
 * half extents in local space (x = width/2, z = depth/2).
 */

import type { SceneObject } from '../types'

export const ROOM_SIZE = 5
export const WALL_HEIGHT = 3
export const WALL_THICKNESS = 0.14

/**
 * Distance from the room centre to the inner face of the back/left walls.
 * The wall slab is centred half a thickness *outside* the platform edge, so
 * its inner face is flush with `ROOM_SIZE / 2` — `WALL_THICKNESS` only affects
 * the outer face (which nothing may reach).
 */
export const INNER_HALF = ROOM_SIZE / 2

/** Gap kept between a wall item's back plane and the wall face. */
export const WALL_GAP = 0.01

/** Clearance kept between a floor item and every edge of the platform. */
export const FLOOR_CLEARANCE = 0.02

export interface Bounds {
  minX: number
  maxX: number
  minZ: number
  maxZ: number
}

/** Inner faces of the two walled sides; the other two sides are the platform edge. */
export function innerBounds(): Bounds {
  return { minX: -INNER_HALF, maxX: INNER_HALF, minZ: -INNER_HALF, maxZ: INNER_HALF }
}

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))

/* ————————————————————————— floor items ————————————————————————— */

export interface HalfExtents {
  x: number
  z: number
}

/**
 * Half extents of the floor models in *local* space. Only the types that are
 * placed by the presets need an exact entry; anything else falls back to a
 * conservative 0.35 m box.
 */
export const OBJECT_HALF: Record<string, HalfExtents> = {
  rug: { x: 1.4, z: 0.96 },
  'rug-round': { x: 1.06, z: 1.06 },
  desk: { x: 0.6, z: 0.3 },
  'wood-armchair': { x: 0.4, z: 0.36 },
  'desk-lamp': { x: 0.1, z: 0.1 },
  'vintage-phone': { x: 0.13, z: 0.13 },
  typewriter: { x: 0.17, z: 0.2 },
  'book-single': { x: 0.09, z: 0.12 },
  candles: { x: 0.235, z: 0.235 },
  'file-boxes': { x: 0.17, z: 0.13 },
  'card-catalog': { x: 0.25, z: 0.3 },
  'books-stack': { x: 0.17, z: 0.15 },
  globe: { x: 0.15, z: 0.15 },
  'coat-rack': { x: 0.28, z: 0.28 },
  'kitchen-counter': { x: 1.23, z: 0.32 },
  sofa: { x: 1.05, z: 0.48 },
  'sofa-corner': { x: 1.19, z: 1.1 },
  'sofa-curved': { x: 1.14, z: 1.14 },
  armchair: { x: 0.46, z: 0.42 },
  'coffee-table': { x: 0.6, z: 0.35 },
  'side-table': { x: 0.3, z: 0.3 },
  fireplace: { x: 1.01, z: 0.39 },
  bookshelf: { x: 0.75, z: 0.19 },
  'tv-console': { x: 1.2, z: 0.25 },
  'floor-lamp': { x: 0.2, z: 0.2 },
  cauldron: { x: 0.4, z: 0.4 },
  stairs: { x: 1.1, z: 1.1 },
  'plant-monstera': { x: 0.34, z: 0.34 },
  'olive-tree': { x: 0.34, z: 0.34 },
  skull: { x: 0.14, z: 0.14 },
  crystals: { x: 0.2, z: 0.2 },
  gramophone: { x: 0.25, z: 0.22 },
  'kitchen-sink': { x: 0.35, z: 0.24 },
  stove: { x: 0.33, z: 0.3 },
  fridge: { x: 0.36, z: 0.34 },
  'kitchen-island': { x: 0.7, z: 0.35 },
  'bar-stool': { x: 0.22, z: 0.22 },
  'fruit-bowl': { x: 0.14, z: 0.14 },
  plate: { x: 0.12, z: 0.12 },
  mug: { x: 0.05, z: 0.05 },
  'cutting-board': { x: 0.13, z: 0.1 },
  kettle: { x: 0.09, z: 0.09 },
  'coffee-machine': { x: 0.15, z: 0.18 },
  'spice-jars': { x: 0.18, z: 0.07 },
  'plant-pot': { x: 0.11, z: 0.11 },
  // Includes the floor-standing filler outside the tub's +X end.
  bathtub: { x: 1.12, z: 0.48 },
  'bath-mat': { x: 0.48, z: 0.38 },
  'sink-vanity': { x: 0.5, z: 0.28 },
  'towel-shelf': { x: 0.35, z: 0.18 },
  toilet: { x: 0.22, z: 0.32 },
  'soap-dispenser': { x: 0.06, z: 0.06 },
  'toothbrush-holder': { x: 0.06, z: 0.06 },
  cactus: { x: 0.11, z: 0.11 },
  'towels-stack': { x: 0.18, z: 0.14 },
  'laundry-basket': { x: 0.24, z: 0.24 },
  pouf: { x: 0.28, z: 0.28 },
  'low-table': { x: 0.53, z: 0.33 },
  'tea-set': { x: 0.21, z: 0.15 },
  bowl: { x: 0.13, z: 0.13 },
  pillow: { x: 0.24, z: 0.24 },
  'sakura-branch': { x: 0.3, z: 0.3 },
  dresser: { x: 0.59, z: 0.25 },
  'vase-branches': { x: 0.15, z: 0.15 },
  slippers: { x: 0.15, z: 0.12 },
}

export const DEFAULT_OBJECT_HALF: HalfExtents = { x: 0.35, z: 0.35 }

/** World-space half extents of a floor item, rotation aware. */
export function floorHalfExtents(object: SceneObject): HalfExtents {
  const half = OBJECT_HALF[object.type] ?? DEFAULT_OBJECT_HALF
  const rad = (object.rotation * Math.PI) / 180
  const c = Math.abs(Math.cos(rad)) * object.scale
  const s = Math.abs(Math.sin(rad)) * object.scale
  return { x: c * half.x + s * half.z, z: s * half.x + c * half.z }
}

/* ————————————————————————— wall items ————————————————————————— */

export interface WallFit {
  /** local z of the rearmost point (negative = behind the origin) */
  back: number
  /** half of the extent along the wall */
  half: number
  /**
   * 0 = flat against the wall, 1 = hangs in front of something else (blinds
   * in front of a window). Two items only conflict when their layers match.
   */
  layer?: number
}

export const WALL_FIT: Record<string, WallFit> = {
  'window-arched': { back: -0.03, half: 1.125 },
  'window-classic': { back: -0.03, half: 0.82 },
  door: { back: -0.05, half: 0.61 },
  painting: { back: -0.035, half: 0.5 },
  'wall-shelf': { back: -0.05, half: 0.6 },
  'kitchen-wall-cabinet': { back: -0.17, half: 1.2 },
  'shoji-screen': { back: -0.025, half: 0.96 },
  lantern: { back: -0.17, half: 0.19 },
  blinds: { back: -0.04, half: 0.78, layer: 1 },
  mirror: { back: -0.042, half: 0.495 },
  radiator: { back: -0.03, half: 0.35 },
  'wall-clock': { back: -0.02, half: 0.252 },  // torus rim (r 0.24 + tube 0.03) centred 0.01 in front
  'range-hood': { back: -0.297, half: 0.297 },  // 4-sided cone rotated 45°: half-diagonal 0.42*sqrt(2)/2
}

export const DEFAULT_WALL_FIT: WallFit = { back: -0.05, half: 0.5 }

/**
 * Lowest point of each wall model in *local* space. Most wall items are built
 * around their centre, so their geometry reaches below the origin — a door
 * (2.3 m jambs centred on the origin) goes 1.15 m under it. Without this table
 * a door dragged to `y = 0.3` sinks half a metre through the floor.
 */
export const WALL_MIN_Y: Record<string, number> = {
  'window-arched': -1.3, // curtains
  'window-classic': -0.98, // sill
  door: -1.15, // jambs
  painting: -0.385, // frame
  'wall-shelf': -0.27, // diagonal bracket
  'kitchen-wall-cabinet': -0.37, // carcass
  'shoji-screen': -0.965, // frame
  lantern: -0.39, // tassel
  blinds: -0.318, // bottom rail
  mirror: -0.547, // beaded rim
  'wall-clock': -0.27, // rim tube
  radiator: -0.29, // bottom rail
  'range-hood': -0.21, // grease filter
}

/** Local-space lowest point of a model (0 when unknown — floor items sit on y=0). */
export function wallMinY(type: string): number {
  return WALL_MIN_Y[type] ?? 0
}

/**
 * Lowest allowed world `y` for an object. Wall items are lifted so that their
 * lowest vertex rests exactly on the floor; floor items simply cannot go below
 * the floor plane.
 */
export function minObjectY(object: SceneObject): number {
  if (object.mount !== 'wall') return 0
  return Math.max(0.3, -wallMinY(object.type) * object.scale)
}

/**
 * Distance from the room centre to the origin of a wall item, so that the
 * item's back plane rests `WALL_GAP` in front of the inner wall face.
 */
export function wallDepthOffset(type: string, scale = 1): number {
  const fit = WALL_FIT[type] ?? DEFAULT_WALL_FIT
  return -INNER_HALF + WALL_GAP - fit.back * scale
}

/**
 * Local-space back plane of a model, so the caller can tell how far the item
 * really reaches behind its origin (torus/box extents included).
 */
export function wallBack(type: string): number {
  return (WALL_FIT[type] ?? DEFAULT_WALL_FIT).back
}

/** Coordinate along the wall (x for the back wall, z for the left wall). */
export function alongWall(object: SceneObject): number {
  return object.wall === 'left' ? object.z : object.x
}

export function setAlongWall(object: SceneObject, value: number): SceneObject {
  return object.wall === 'left' ? { ...object, z: value } : { ...object, x: value }
}

/** World-space foot print of any item (wall items use their mount convention). */
export function objectBounds(object: SceneObject): Bounds {
  if (object.mount === 'wall') {
    const fit = WALL_FIT[object.type] ?? DEFAULT_WALL_FIT
    const s = object.scale
    const depth = wallDepthOffset(object.type, s)
    const along = alongWall(object)
    return {
      minX: object.wall === 'left' ? depth + fit.back * s : along - fit.half * s,
      maxX: object.wall === 'left' ? depth - fit.back * s : along + fit.half * s,
      minZ: object.wall === 'left' ? along - fit.half * s : depth + fit.back * s,
      maxZ: object.wall === 'left' ? along + fit.half * s : depth - fit.back * s,
    }
  }
  const half = floorHalfExtents(object)
  return {
    minX: object.x - half.x,
    maxX: object.x + half.x,
    minZ: object.z - half.z,
    maxZ: object.z + half.z,
  }
}


/** Coordinate strip [min, max] a window occupies along its wall. */
export function windowStrip(object: SceneObject): { min: number; max: number } {
  const fit = WALL_FIT[object.type] ?? DEFAULT_WALL_FIT
  const along = alongWall(object)
  return { min: along - fit.half * object.scale, max: along + fit.half * object.scale }
}

/** `exclude` — wall items that must never sit in front of a window (blinds excepted). */
export const WINDOW_EXCLUDED = new Set(['kitchen-wall-cabinet', 'wall-shelf', 'painting', 'mirror', 'wall-clock', 'radiator', 'shoji-screen', 'door'])

/* ————————————————————————— validation ————————————————————————— */

export interface BoundsViolation {
  id: string
  type: string
  mount: 'floor' | 'wall'
  kind: 'floor-out' | 'wall-corner' | 'wall-overlap'
  detail: string
}

export interface BoundsReport {
  bounds: Bounds
  items: { id: string; type: string; mount: 'floor' | 'wall'; box: Bounds }[]
  violations: BoundsViolation[]
}

/** Read-only check used by the CI probe. */
export function checkRoomBounds(objects: SceneObject[]): BoundsReport {
  const bounds = innerBounds()
  const items = objects.map((object) => ({ id: object.id, type: object.type, mount: object.mount, box: objectBounds(object) }))
  const violations: BoundsViolation[] = []

  objects.forEach((object, index) => {
    const box = items[index].box
    if (object.mount === 'wall') {
      const fit = WALL_FIT[object.type] ?? DEFAULT_WALL_FIT
      const along = alongWall(object)
      const min = bounds.minX + fit.half * object.scale + 0.015
      const max = bounds.maxX - fit.half * object.scale - 0.015
      if (along < min - 1e-6 || along > max + 1e-6) {
        violations.push({
          id: object.id,
          type: object.type,
          mount: 'wall',
          kind: 'wall-corner',
          detail: `along=${along.toFixed(3)} outside [${min.toFixed(3)}, ${max.toFixed(3)}]`,
        })
      }
      return
    }
    if (box.minX < bounds.minX - 1e-6 || box.maxX > bounds.maxX + 1e-6 || box.minZ < bounds.minZ - 1e-6 || box.maxZ > bounds.maxZ + 1e-6) {
      violations.push({
        id: object.id,
        type: object.type,
        mount: 'floor',
        kind: 'floor-out',
        detail: `x [${box.minX.toFixed(3)}, ${box.maxX.toFixed(3)}] z [${box.minZ.toFixed(3)}, ${box.maxZ.toFixed(3)}]`,
      })
    }
  })

  // Two wall items on the same wall and the same layer must not share a strip.
  const walls: ('back' | 'left')[] = ['back', 'left']
  for (const wall of walls) {
    const group = objects.filter((o) => o.mount === 'wall' && o.wall === wall)
    for (let i = 0; i < group.length; i++) {
      for (let j = i + 1; j < group.length; j++) {
        const a = group[i]
        const b = group[j]
        const aFit = WALL_FIT[a.type] ?? DEFAULT_WALL_FIT
        const bFit = WALL_FIT[b.type] ?? DEFAULT_WALL_FIT
        if ((aFit.layer ?? 0) !== (bFit.layer ?? 0)) continue
        const a0 = alongWall(a) - aFit.half * a.scale
        const a1 = alongWall(a) + aFit.half * a.scale
        const b0 = alongWall(b) - bFit.half * b.scale
        const b1 = alongWall(b) + bFit.half * b.scale
        if (a0 < b1 - 1e-6 && b0 < a1 - 1e-6) {
          violations.push({
            id: b.id,
            type: b.type,
            mount: 'wall',
            kind: 'wall-overlap',
            detail: `shares the ${wall} wall with ${a.id} (${a.type})`,
          })
        }
      }
    }
  }

  // wall items must not sit in front of a window
  for (const wall of ['back', 'left'] as const) {
    const windows = objects.filter((o) => o.mount === 'wall' && o.wall === wall && (o.type === 'window-arched' || o.type === 'window-classic'))
    const blockers = objects.filter((o) => o.mount === 'wall' && o.wall === wall && WINDOW_EXCLUDED.has(o.type))
    blockers.forEach((blocker) => {
      const strip = windowStrip(blocker)
      windows.forEach((window) => {
        const w = windowStrip(window)
        if (strip.min < w.max - 1e-6 && w.min < strip.max + 1e-6) {
          violations.push({
            id: blocker.id,
            type: blocker.type,
            mount: 'wall',
            kind: 'wall-overlap',
            detail: `covers the ${wall} window ${window.id}`,
          })
        }
      })
    })
  }

  return { bounds, items, violations }
}

export interface FitResult {
  objects: SceneObject[]
  report: BoundsReport
  changed: string[]
}

/**
 * Clamp every item of a preset into the room: floor items keep
 * `FLOOR_CLEARANCE` from the platform edge, wall items are pressed against
 * their wall with `WALL_GAP` and kept clear of the corner. Wall items that
 * would share a strip of wall are pushed apart along the wall.
 */
export function validateAndFitPreset(objects: SceneObject[]): FitResult {
  const bounds = innerBounds()
  const changed: string[] = []
  const next = objects.map((object) => ({ ...object }))

  // 1. floor items — fit the (rotated) box inside the platform
  next.forEach((object, index) => {
    if (object.mount !== 'floor') return
    const half = floorHalfExtents(object)
    const min = bounds.minX + FLOOR_CLEARANCE + half.x
    const max = bounds.maxX - FLOOR_CLEARANCE - half.x
    const minZ = bounds.minZ + FLOOR_CLEARANCE + half.z
    const maxZ = bounds.maxZ - FLOOR_CLEARANCE - half.z
    const x = clamp(object.x, min, max)
    const z = clamp(object.z, minZ, maxZ)
    if (Math.abs(x - object.x) > 1e-6 || Math.abs(z - object.z) > 1e-6) {
      changed.push(`${object.id}: x ${object.x.toFixed(3)}→${x.toFixed(3)}, z ${object.z.toFixed(3)}→${z.toFixed(3)}`)
    }
    next[index] = { ...object, x, z }
  })

  // 2. wall items — press to the wall, clamp along it, then separate overlaps
  const walls: ('back' | 'left')[] = ['back', 'left']
  for (const wall of walls) {
    const indices = next
      .map((object, index) => ({ object, index }))
      .filter(({ object }) => object.mount === 'wall' && object.wall === wall)
      .map(({ index }) => index)

    // windows occupy a strip of the wall; some items must not sit in front of one
    const windows = next.filter((o) => o.mount === 'wall' && o.wall === wall && (o.type === 'window-arched' || o.type === 'window-classic'))

    // press to the wall + clamp the coordinate that runs along the wall
    indices.forEach((index) => {
      const object = next[index]
      const fit = WALL_FIT[object.type] ?? DEFAULT_WALL_FIT
      const half = fit.half * object.scale
      const margin = 0.015
      let min = bounds.minX + half + margin
      let max = bounds.maxX - half - margin
      if (WINDOW_EXCLUDED.has(object.type)) {
        windows.forEach((window) => {
          const strip = windowStrip(window)
          const gap = half + 0.04
          // the window can be avoided on either side — pick the side that
          // keeps the item closest to where the preset put it
          const before = alongWall(object)
          const canLeft = strip.min - gap >= bounds.minX + half - 1e-6
          const canRight = strip.max + gap <= bounds.maxX - half + 1e-6
          if (canLeft && canRight) {
            if (before > strip.max) {
              max = Math.min(max, strip.min - gap)
            } else {
              min = Math.max(min, strip.max + gap)
            }
          } else if (canLeft) {
            max = Math.min(max, strip.min - gap)
          } else if (canRight) {
            min = Math.max(min, strip.max + gap)
          } else {
            min = Infinity
            max = -Infinity
          }
        })
      }
      const before = alongWall(object)
      const along = clamp(before, min, max)
      const depth = wallDepthOffset(object.type, object.scale)
      // A wall item is centred on its origin, so a door dragged low would put
      // its jambs through the floor. Lift it until its lowest vertex touches y=0.
      const minY = minObjectY(object)
      const y = clamp(object.y, minY, 2.7)
      next[index] =
        wall === 'left'
          ? { ...object, x: depth, y, z: along }
          : { ...object, x: along, y, z: depth }
      if (Math.abs(along - before) > 1e-6) {
        changed.push(`${object.id}: along ${before.toFixed(3)}→${along.toFixed(3)}`)
      }
      if (Math.abs(y - object.y) > 1e-6) {
        changed.push(`${object.id}: y ${object.y.toFixed(3)}→${y.toFixed(3)}`)
      }
    })

    // greedy separation inside each layer: push each item clear of the previous
    const byLayer = new Map<number, number[]>()
    indices.forEach((index) => {
      const layer = (WALL_FIT[next[index].type] ?? DEFAULT_WALL_FIT).layer ?? 0
      const list = byLayer.get(layer) ?? []
      list.push(index)
      byLayer.set(layer, list)
    })
    byLayer.forEach((list) => {
      list
        .slice()
        .sort((a, b) => alongWall(next[a]) - alongWall(next[b]))
        .forEach((index, position, sorted) => {
          if (position === 0) return
          const object = next[index]
          const fit = WALL_FIT[object.type] ?? DEFAULT_WALL_FIT
          const prev = next[sorted[position - 1]]
          const prevFit = WALL_FIT[prev.type] ?? DEFAULT_WALL_FIT
          const min = bounds.minX + fit.half * object.scale + 0.015
          const max = bounds.maxX - fit.half * object.scale - 0.015
          const before = alongWall(object)
          // window-aware clamp is applied above; separation only pushes right
          const needed = alongWall(prev) + prevFit.half * prev.scale + fit.half * object.scale
          const along = clamp(Math.max(before, needed), min, max)
          const depth = wallDepthOffset(object.type, object.scale)
          next[index] =
            wall === 'left' ? { ...object, x: depth, z: along } : { ...object, x: along, z: depth }
          if (Math.abs(along - before) > 1e-6) {
            changed.push(`${object.id}: along ${before.toFixed(3)}→${along.toFixed(3)} (clear ${prev.id})`)
          }
        })
    })
  }

  const report = checkRoomBounds(next)
  return { objects: next, report, changed }
}
