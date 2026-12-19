import {
  AppWindow,
  Archive,
  Armchair,
  BookOpen,
  Circle,
  Disc3,
  DoorOpen,
  Feather,
  Flame,
  FlaskConical,
  Frame,
  Gem,
  Lamp,
  Layers,
  Library,
  PanelTop,
  Skull,
  Sofa,
  Sprout,
  Square,
  Table,
  TreePine,
  TrendingUp,
  Tv,
  type LucideIcon,
} from 'lucide-react'

/** Catalog icon per object type. */
export const objectIcons: Record<string, LucideIcon> = {
  'window-arched': AppWindow,
  'window-classic': AppWindow,
  door: DoorOpen,
  stairs: TrendingUp,
  'wall-shelf': PanelTop,

  sofa: Sofa,
  'sofa-corner': Sofa,
  'sofa-curved': Sofa,
  armchair: Armchair,
  'coffee-table': Table,
  'side-table': Table,
  bookshelf: Library,
  fireplace: Flame,
  dresser: Archive,
  'tv-console': Tv,

  rug: Square,
  'rug-round': Circle,
  pillow: Feather,
  candles: Flame,
  'books-stack': BookOpen,
  'plant-monstera': Sprout,
  'olive-tree': TreePine,
  'floor-lamp': Lamp,
  painting: Frame,
  gramophone: Disc3,
  cauldron: FlaskConical,
  skull: Skull,
  crystals: Gem,
}

export const textureCategoryIcons: Record<string, LucideIcon> = {
  wood: TreePine,
  fabric: Layers,
  stone: Square,
  leather: Feather,
  paper: Frame,
}

export function iconForType(type: string): LucideIcon {
  return objectIcons[type] ?? Sofa
}
