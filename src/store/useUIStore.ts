import { create } from 'zustand'
import type { CategoryId, ZoneId } from '../data/taxonomy'

export type RightTab = 'inspector' | 'palettes' | 'textures' | 'lighting'
/** @deprecated kept for the legacy inspector chips */
export type CatalogCategory = CategoryId

export interface Toast {
  id: number
  text: string
  tone: 'info' | 'warn' | 'success'
}

export type TransformMode = 'translate' | 'rotate'

interface UIStore {
  rightTab: RightTab
  setRightTab: (tab: RightTab) => void
  catalogCategory: CatalogCategory
  setCatalogCategory: (category: CatalogCategory) => void
  /** layer 1 of the catalog — room zone */
  zone: ZoneId
  setZone: (zone: ZoneId) => void
  /** layer 2 of the catalog — category inside the zone */
  subcategory: CategoryId | 'all'
  setSubcategory: (category: CategoryId | 'all') => void
  /** free-text search across RU/EN names and aliases */
  search: string
  setSearch: (value: string) => void
  leftOpen: boolean
  rightOpen: boolean
  toggleLeft: () => void
  toggleRight: () => void
  setLeftOpen: (open: boolean) => void
  setRightOpen: (open: boolean) => void
  gridVisible: boolean
  toggleGrid: () => void
  helpOpen: boolean
  setHelpOpen: (open: boolean) => void
  savedRoomsOpen: boolean
  setSavedRoomsOpen: (open: boolean) => void
  toast: Toast | null
  notify: (text: string, tone?: Toast['tone']) => void
  screenshotTick: number
  requestScreenshot: () => void
  transformMode: TransformMode
  setTransformMode: (mode: TransformMode) => void
}

let toastId = 0

export const useUIStore = create<UIStore>()((set) => ({
  rightTab: 'inspector',
  setRightTab: (tab) => set({ rightTab: tab }),
  catalogCategory: 'furniture',
  setCatalogCategory: (category) => set({ catalogCategory: category }),
  zone: 'all',
  setZone: (zone) => set({ zone, subcategory: 'all', search: '' }),
  subcategory: 'all',
  setSubcategory: (subcategory) => set({ subcategory }),
  search: '',
  setSearch: (search) => set({ search }),
  leftOpen: typeof window === 'undefined' ? true : window.innerWidth >= 1024,
  rightOpen: typeof window === 'undefined' ? true : window.innerWidth >= 1024,
  toggleLeft: () => set((s) => ({ leftOpen: !s.leftOpen })),
  toggleRight: () => set((s) => ({ rightOpen: !s.rightOpen })),
  setLeftOpen: (open) => set({ leftOpen: open }),
  setRightOpen: (open) => set({ rightOpen: open }),
  gridVisible: false,
  toggleGrid: () => set((s) => ({ gridVisible: !s.gridVisible })),
  helpOpen: false,
  setHelpOpen: (open) => set({ helpOpen: open }),
  savedRoomsOpen: false,
  setSavedRoomsOpen: (open) => set({ savedRoomsOpen: open }),
  toast: null,
  notify: (text, tone = 'info') => {
    toastId += 1
    const id = toastId
    set({ toast: { id, text, tone } })
    window.setTimeout(() => {
      set((s) => (s.toast?.id === id ? { toast: null } : s))
    }, 2800)
  },
  screenshotTick: 0,
  requestScreenshot: () => set((s) => ({ screenshotTick: s.screenshotTick + 1 })),
  transformMode: 'translate',
  setTransformMode: (mode) => set({ transformMode: mode }),
}))
