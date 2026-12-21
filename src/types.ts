/**
 * Core domain types of the room builder.
 *
 * Every interactive piece of the room (walls, floor and every sub-mesh of every
 * furniture item) is described by a `SurfaceStyle`: a base color plus an optional
 * neutral (grayscale) seamless texture that modulates the color in the shader.
 */

import type { CategoryId, ZoneId } from './data/taxonomy'

export type BlendMode = 'normal' | 'multiply' | 'overlay' | 'softlight' | 'luminosity'

export interface TextureSettings {
  /** id of a texture from `data/textures.ts`, null = no texture */
  id: string | null
  /** how the grayscale texture is composited with the base color */
  blend: BlendMode
  /** 0..1 — how much the texture modulates the base color */
  strength: number
  /** tiling */
  scaleX: number
  scaleY: number
  /** degrees */
  rotation: number
  offsetX: number
  offsetY: number
  /** relief strength (derivative bump mapping in the shader) */
  bump: number
  /** how strongly the texture changes roughness */
  roughness: number
}

export interface SurfaceStyle {
  color: string
  roughness: number
  metalness: number
  texture: TextureSettings
  /**
   * Picture shown on this part instead of the plain colour (paintings only).
   * `artworkId` picks one of the built-in designs, `photo` is a downscaled
   * user image stored as a data URL.
   */
  artworkId?: string | null
  photo?: string | null
}

export type SurfaceId = 'floor' | 'wallBack' | 'wallLeft'

export type SelectionKind = 'object' | 'surface'

export interface SceneObject {
  id: string
  /** key of an entry in the object catalog */
  type: string
  name: string
  /** world position (floor items sit at y = 0, wall items at their mount height) */
  x: number
  y: number
  z: number
  /** floor items slide on the floor plane, wall items slide along a wall */
  mount: 'floor' | 'wall'
  /** for wall items: which wall the object is mounted on */
  wall?: 'back' | 'left'
  /** y-rotation in degrees (ignored for wall items — derived from `wall`) */
  rotation: number
  scale: number
  /** per sub-mesh customization, keyed by part id */
  parts: Record<string, SurfaceStyle>
}

export interface RoomSnapshot {
  objects: SceneObject[]
  surfaces: Record<SurfaceId, SurfaceStyle>
}

export interface LightingState {
  presetId: string
  /** overall light multiplier, 0..2 */
  intensity: number
  /** color temperature of ambient/window light, 1800..9000 K */
  kelvin: number
  /** bloom strength, 0..3 */
  bloom: number
  /** shadow softness, 0..1 */
  shadows: number
  exposure: number
  /** individual light switches */
  windowLight: boolean
  fireplaceLight: boolean
  lampLight: boolean
  cauldronLight: boolean
}

/** A palette maps semantic roles to colors so "apply palette" can repaint a whole room. */
export type PaletteRole =
  | 'wall'
  | 'wallAccent'
  | 'floor'
  | 'wood'
  | 'upholstery'
  | 'accent'
  | 'metal'
  | 'stone'
  | 'foliage'
  | 'glow'

export interface Palette {
  id: string
  name: string
  subtitle: string
  swatches: { name: string; hex: string }[]
  roles: Partial<Record<PaletteRole, string>>
  /** three-stop gradient used for the little preview cards in the UI */
  gradient: [string, string, string]
}

export interface ObjectPartDef {
  id: string
  label: string
  color: string
  roughness: number
  metalness: number
  role: PaletteRole
  defaultTextureId?: string | null
  /** built-in picture design shown on this part (paintings) */
  defaultArtworkId?: string | null
  /** aspect ratio (w/h) of the picture area, used by the photo cropper */
  artworkAspect?: number
}

export interface CatalogItem {
  type: string
  name: string
  /** legacy single category, kept for the old inspector filters */
  category: 'architecture' | 'furniture' | 'decor'
  description: string
  mount: 'floor' | 'wall'
  parts: ObjectPartDef[]
  /**
   * Room zones this item belongs to (layer 1 of the catalog).
   * Filled in by `applyTaxonomy` at module load; optional so the raw catalog
   * literals stay terse.
   */
  zones?: ZoneId[]
  /** item categories inside a zone (layer 2 of the catalog) */
  categories?: CategoryId[]
  /** extra search aliases (EN + RU), lowercase */
  aliases?: string[]
}

export interface RoomPreset {
  id: string
  name: string
  subtitle: string
  accent: string
  lighting: string
  snapshot: RoomSnapshot
}
