import { getCatalogItem } from '../data/catalog'
import { surfaceKeyToId, useRoomStore } from '../store/useRoomStore'
import type { SceneObject, SurfaceId, SurfaceStyle, TextureSettings } from '../types'

export const surfaceLabels: Record<SurfaceId, string> = {
  floor: 'Пол',
  wallBack: 'Задняя стена',
  wallLeft: 'Левая стена',
}

export function useSelectedObject(): SceneObject | null {
  const selectedId = useRoomStore((state) => state.selectedId)
  return useRoomStore((state) => (selectedId ? state.objects.find((o) => o.id === selectedId) ?? null : null))
}

export function useSelectedPart(): string | null {
  return useRoomStore((state) => state.selectedPart)
}

export function useSelectedSurfaceId(): SurfaceId | null {
  const selectedId = useRoomStore((state) => state.selectedId)
  return selectedId ? surfaceKeyToId(selectedId) : null
}

export function useSelectedStyle(): SurfaceStyle | null {
  const object = useSelectedObject()
  const part = useSelectedPart()
  const surfaceId = useSelectedSurfaceId()
  const surfaceStyle = useRoomStore((state) => (surfaceId ? state.surfaces[surfaceId] : null))
  if (surfaceId) return surfaceStyle
  if (!object) return null
  return object.parts[part ?? ''] ?? object.parts[Object.keys(object.parts)[0]] ?? null
}

export function useSelectionTitle(): string | null {
  const object = useSelectedObject()
  const surfaceId = useSelectedSurfaceId()
  const part = useSelectedPart()
  if (surfaceId) return surfaceLabels[surfaceId]
  if (!object) return null
  const def = getCatalogItem(object.type)
  const partLabel = def.parts.find((p) => p.id === part)?.label
  return partLabel ? `${object.name} · ${partLabel}` : object.name
}

export interface PartEntry {
  id: string
  label: string
}

export function useSelectedParts(): PartEntry[] {
  const object = useSelectedObject()
  if (!object) return []
  return getCatalogItem(object.type).parts.map((part) => ({ id: part.id, label: part.label }))
}

/** Unified setters that work for both objects (per part) and room surfaces. */
export function useSelectionStyles() {
  const object = useSelectedObject()
  const part = useSelectedPart()
  const surfaceId = useSelectedSurfaceId()
  const updatePart = useRoomStore((state) => state.updatePart)
  const updatePartTexture = useRoomStore((state) => state.updatePartTexture)
  const updateSurface = useRoomStore((state) => state.updateSurface)
  const updateSurfaceTexture = useRoomStore((state) => state.updateSurfaceTexture)
  const applyTextureToObject = useRoomStore((state) => state.applyTextureToObject)

  const setStyle = (patch: Partial<SurfaceStyle>, tag?: string) => {
    if (surfaceId) {
      updateSurface(surfaceId, patch, tag)
      return
    }
    if (object && part) updatePart(object.id, part, patch, tag)
  }

  const setTexture = (patch: Partial<TextureSettings>, tag?: string) => {
    if (surfaceId) {
      updateSurfaceTexture(surfaceId, patch, tag)
      return
    }
    if (object && part) updatePartTexture(object.id, part, patch, tag)
  }

  return {
    hasTarget: Boolean(surfaceId || (object && part)),
    isSurface: Boolean(surfaceId),
    applyTextureToObject,
    setStyle,
    setTexture,
  }
}
