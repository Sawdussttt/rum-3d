import type { CatalogItem } from '../types'

/**
 * Two-level catalog navigation: zone first, object category second.
 *   layer 1 — zones / room types
 *   layer 2 — object categories inside the zone
 *
 * An item may belong to several zones and categories at once (a mug lives in
 * "Kitchen → Kitchenware" and in "Decor").
 */

export type ZoneId =
  | 'all'
  | 'living'
  | 'bedroom'
  | 'kitchen'
  | 'bathroom'
  | 'study'
  | 'zen'
  | 'decor'

export type CategoryId =
  | 'furniture'
  | 'appliances'
  | 'lighting'
  | 'plumbing'
  | 'kitchenware'
  | 'textile'
  | 'plants'
  | 'architecture'

export const ZONES: ZoneId[] = [
  'all',
  'living',
  'bedroom',
  'kitchen',
  'bathroom',
  'study',
  'zen',
  'decor',
]

export const CATEGORIES: CategoryId[] = [
  'furniture',
  'appliances',
  'lighting',
  'plumbing',
  'kitchenware',
  'textile',
  'plants',
  'architecture',
]

export const zoneLabels: Record<ZoneId, { ru: string; en: string }> = {
  all: { ru: 'Все', en: 'All' },
  living: { ru: 'Гостиная', en: 'Living' },
  bedroom: { ru: 'Спальня', en: 'Bedroom' },
  kitchen: { ru: 'Кухня и столовая', en: 'Kitchen & Dining' },
  bathroom: { ru: 'Ванная', en: 'Bathroom' },
  study: { ru: 'Кабинет / Офис', en: 'Study / Office' },
  zen: { ru: 'Японская / Дзен', en: 'Zen / Tatami' },
  decor: { ru: 'Декор и уют', en: 'Decor & Cosy' },
}

export const categoryLabels: Record<CategoryId, { ru: string; en: string }> = {
  furniture: { ru: 'Мебель', en: 'Furniture' },
  appliances: { ru: 'Техника и приборы', en: 'Appliances' },
  lighting: { ru: 'Освещение', en: 'Lighting' },
  plumbing: { ru: 'Сантехника и ванная', en: 'Plumbing' },
  kitchenware: { ru: 'Кухня и посуда', en: 'Kitchenware' },
  textile: { ru: 'Текстиль', en: 'Textiles' },
  plants: { ru: 'Растения и уют', en: 'Plants & Cosy' },
  architecture: { ru: 'Стены и архитектура', en: 'Walls & Architecture' },
}

/** Category groups inside a zone (the spec's layer-2 list). */
export const ZONE_CATEGORIES: Record<ZoneId, CategoryId[]> = {
  all: CATEGORIES,
  living: ['furniture', 'appliances', 'lighting', 'textile', 'plants', 'architecture'],
  bedroom: ['furniture', 'textile', 'lighting', 'plants'],
  kitchen: ['furniture', 'appliances', 'kitchenware', 'lighting', 'plants'],
  bathroom: ['plumbing', 'textile', 'plants', 'furniture'],
  study: ['furniture', 'appliances', 'lighting', 'plants', 'architecture'],
  zen: ['furniture', 'textile', 'plants', 'lighting', 'architecture'],
  decor: ['plants', 'lighting', 'textile', 'kitchenware', 'architecture', 'furniture'],
}

/** Extra zones/categories for the existing catalog (multi-zone membership). */
const EXTRA: Record<string, { zones: ZoneId[]; categories: CategoryId[]; aliases: string[] }> = {
  sofa: { zones: ['living', 'bedroom', 'zen'], categories: ['furniture'], aliases: ['sofa', 'couch', 'диван'] },
  'sofa-corner': { zones: ['living'], categories: ['furniture'], aliases: ['corner sofa', 'угловой диван'] },
  'sofa-curved': { zones: ['living', 'zen'], categories: ['furniture'], aliases: ['curved sofa', 'изогнутый диван'] },
  armchair: { zones: ['living', 'study', 'bedroom'], categories: ['furniture'], aliases: ['кресло', 'chair', 'armchair'] },
  'coffee-table': { zones: ['living', 'zen'], categories: ['furniture', 'kitchenware'], aliases: ['журнальный столик', 'coffee table'] },
  'side-table': { zones: ['living', 'bedroom', 'study'], categories: ['furniture'], aliases: ['столик', 'side table'] },
  bookshelf: { zones: ['study', 'living'], categories: ['furniture'], aliases: ['стеллаж', 'шкаф для книг', 'bookshelf'] },
  dresser: { zones: ['bedroom', 'living', 'study'], categories: ['furniture'], aliases: ['комод', 'dresser'] },
  fireplace: { zones: ['living', 'bedroom', 'zen'], categories: ['architecture', 'lighting'], aliases: ['камин', 'fireplace', 'очаг'] },
  'tv-console': { zones: ['living'], categories: ['furniture', 'appliances'], aliases: ['тв-тумба', 'tv console', 'тумба под телевизор'] },
  rug: { zones: ['living', 'bedroom', 'study', 'zen'], categories: ['textile'], aliases: ['ковёр', 'ковер', 'rug', 'carpet'] },
  'rug-round': { zones: ['living', 'bedroom', 'zen'], categories: ['textile'], aliases: ['круглый ковёр', 'round rug'] },
  pillow: { zones: ['living', 'bedroom', 'zen'], categories: ['textile'], aliases: ['подушка', 'pillow'] },
  candles: { zones: ['living', 'bathroom', 'zen', 'decor'], categories: ['lighting', 'plants'], aliases: ['свечи', 'candles', 'candle'] },
  'books-stack': { zones: ['study', 'living', 'bedroom'], categories: ['plants', 'furniture'], aliases: ['книги', 'books', 'стопка книг'] },
  'plant-monstera': { zones: ['living', 'bedroom', 'zen', 'decor', 'bathroom'], categories: ['plants'], aliases: ['монстера', 'monstera', 'растение'] },
  'olive-tree': { zones: ['living', 'zen', 'decor', 'study'], categories: ['plants'], aliases: ['олива', 'оливковое дерево', 'olive tree'] },
  'floor-lamp': { zones: ['living', 'bedroom', 'study'], categories: ['lighting'], aliases: ['торшер', 'floor lamp'] },
  painting: { zones: ['living', 'bedroom', 'study', 'zen', 'decor'], categories: ['architecture', 'plants'], aliases: ['картина', 'painting', 'постер', 'picture'] },
  gramophone: { zones: ['living', 'study'], categories: ['appliances', 'plants'], aliases: ['граммофон', 'gramophone'] },
  cauldron: { zones: ['decor', 'zen'], categories: ['plants'], aliases: ['котёл', 'котел', 'cauldron'] },
  skull: { zones: ['decor', 'study'], categories: ['plants'], aliases: ['череп', 'skull'] },
  crystals: { zones: ['decor', 'zen'], categories: ['plants', 'lighting'], aliases: ['кристаллы', 'crystals'] },
  'wall-shelf': { zones: ['living', 'kitchen', 'bathroom', 'study'], categories: ['furniture', 'architecture'], aliases: ['полка', 'навесная полка', 'shelf'] },
  'window-arched': { zones: ['living', 'bedroom', 'study', 'zen'], categories: ['architecture'], aliases: ['арочное окно', 'arched window'] },
  'window-classic': { zones: ['living', 'kitchen', 'bathroom', 'bedroom'], categories: ['architecture'], aliases: ['классическое окно', 'classic window'] },
  door: { zones: ['living', 'bedroom', 'kitchen', 'bathroom', 'study', 'zen'], categories: ['architecture'], aliases: ['дверь', 'door'] },
  stairs: { zones: ['living', 'study'], categories: ['architecture'], aliases: ['лестница', 'stairs'] },
}

/** Defaults derived from the old single `category` field. */
function defaultTaxonomy(category: CatalogItem['category']): {
  zones: ZoneId[]
  categories: CategoryId[]
  aliases: string[]
} {
  if (category === 'architecture') {
    return { zones: ['living', 'study', 'zen'], categories: ['architecture'], aliases: [] }
  }
  if (category === 'decor') {
    return { zones: ['decor', 'living'], categories: ['plants'], aliases: [] }
  }
  return { zones: ['living'], categories: ['furniture'], aliases: [] }
}

/** Zone list of an item (taxonomy is applied at module load). */
export function zonesOf(item: CatalogItem): ZoneId[] {
  return item.zones ?? defaultTaxonomy(item.category).zones
}

/** Category list of an item (taxonomy is applied at module load). */
export function categoriesOf(item: CatalogItem): CategoryId[] {
  return item.categories ?? defaultTaxonomy(item.category).categories
}

/** Search aliases of an item (taxonomy is applied at module load). */
export function aliasesOf(item: CatalogItem): string[] {
  return item.aliases ?? []
}

/**
 * Apply zones / categories / search aliases to the catalog in place.
 * Items that already carry their own taxonomy (second catalog wave) are kept.
 */
export function applyTaxonomy(catalog: CatalogItem[]): void {
  for (const item of catalog) {
    if (item.zones && item.categories && item.aliases) continue
    const extra = EXTRA[item.type] ?? defaultTaxonomy(item.category)
    const aliases = Array.from(new Set([item.name.toLowerCase(), ...extra.aliases]))
    item.zones = extra.zones
    item.categories = extra.categories
    item.aliases = aliases
  }
}
