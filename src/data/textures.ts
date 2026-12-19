import type { TextureKind } from '../three/textures/generators'

export type TextureCategory = 'wood' | 'fabric' | 'stone' | 'leather' | 'paper'

export interface TextureDef {
  id: string
  name: string
  category: TextureCategory
  kind: TextureKind
  seed: number
  /** short description shown in the texture tab */
  hint: string
  /** sensible default tiling for this material, in UV repeats */
  scale: [number, number]
  /** default relief strength (0..1) */
  bump: number
  /** default roughness influence (0..1) */
  roughness: number
}

export const textureCategories: { id: TextureCategory; name: string; icon: string }[] = [
  { id: 'wood', name: 'Дерево', icon: 'TreePine' },
  { id: 'fabric', name: 'Ткани', icon: 'Shirt' },
  { id: 'stone', name: 'Камень', icon: 'Mountain' },
  { id: 'leather', name: 'Кожа', icon: 'Layers' },
  { id: 'paper', name: 'Бумага', icon: 'FileText' },
]

export const textures: TextureDef[] = [
  // ——— дерево ———
  {
    id: 'oak',
    name: 'Дуб',
    category: 'wood',
    kind: 'woodVertical',
    seed: 12,
    hint: 'Вертикальные волокна, спокойный рисунок',
    scale: [2, 2],
    bump: 0.3,
    roughness: 0.35,
  },
  {
    id: 'walnut',
    name: 'Тёмный орех',
    category: 'wood',
    kind: 'woodHorizontal',
    seed: 47,
    hint: 'Горизонтальные волокна, глубокий тон',
    scale: [2, 2],
    bump: 0.34,
    roughness: 0.3,
  },
  {
    id: 'ash',
    name: 'Ясень',
    category: 'wood',
    kind: 'woodVertical',
    seed: 88,
    hint: 'Мелкие волокна, светлая древесина',
    scale: [3, 3],
    bump: 0.22,
    roughness: 0.3,
  },
  {
    id: 'planks',
    name: 'Доска пола',
    category: 'wood',
    kind: 'planks',
    seed: 23,
    hint: 'Широкие доски с тёмными швами',
    scale: [1.4, 1.4],
    bump: 0.4,
    roughness: 0.4,
  },
  {
    id: 'parquet',
    name: 'Паркет',
    category: 'wood',
    kind: 'parquet',
    seed: 5,
    hint: 'Наборный паркет «корзина»',
    scale: [1.2, 1.2],
    bump: 0.3,
    roughness: 0.35,
  },
  {
    id: 'oak-aged',
    name: 'Состаренный дуб',
    category: 'wood',
    kind: 'woodHorizontal',
    seed: 141,
    hint: 'Грубые волокна, следы времени',
    scale: [2.4, 2.4],
    bump: 0.45,
    roughness: 0.5,
  },
  // ——— ткани ———
  {
    id: 'linen',
    name: 'Лён',
    category: 'fabric',
    kind: 'linen',
    seed: 31,
    hint: 'Переплетение нитей с узелками',
    scale: [3, 3],
    bump: 0.26,
    roughness: 0.55,
  },
  {
    id: 'velvet',
    name: 'Бархат',
    category: 'fabric',
    kind: 'velvet',
    seed: 62,
    hint: 'Мягкий ворс, лёгкие заломы',
    scale: [2.2, 2.2],
    bump: 0.18,
    roughness: 0.4,
  },
  {
    id: 'boucle',
    name: 'Букле',
    category: 'fabric',
    kind: 'boucle',
    seed: 77,
    hint: 'Крупные петли, «облачная» фактура',
    scale: [2.6, 2.6],
    bump: 0.42,
    roughness: 0.6,
  },
  {
    id: 'corduroy',
    name: 'Вельвет',
    category: 'fabric',
    kind: 'corduroy',
    seed: 19,
    hint: 'Рубчик, мягкие продольные полосы',
    scale: [3, 3],
    bump: 0.3,
    roughness: 0.5,
  },
  {
    id: 'knit',
    name: 'Вязаное полотно',
    category: 'fabric',
    kind: 'knit',
    seed: 8,
    hint: 'Крупные V-петли ручной вязки',
    scale: [2.4, 2.4],
    bump: 0.5,
    roughness: 0.7,
  },
  {
    id: 'cotton',
    name: 'Хлопок',
    category: 'fabric',
    kind: 'cotton',
    seed: 53,
    hint: 'Плотная ткань, ровное плетение',
    scale: [3, 3],
    bump: 0.2,
    roughness: 0.55,
  },
  // ——— камень ———
  {
    id: 'stone',
    name: 'Грубый камень',
    category: 'stone',
    kind: 'stone',
    seed: 27,
    hint: 'Кладка из неровных блоков',
    scale: [1.6, 1.6],
    bump: 0.6,
    roughness: 0.7,
  },
  {
    id: 'concrete',
    name: 'Бетон',
    category: 'stone',
    kind: 'concrete',
    seed: 39,
    hint: 'Пятна и мелкая пористость',
    scale: [2.2, 2.2],
    bump: 0.24,
    roughness: 0.6,
  },
  {
    id: 'plaster',
    name: 'Венецианская штукатурка',
    category: 'stone',
    kind: 'plaster',
    seed: 71,
    hint: 'Мягкие разводы, ручная работа',
    scale: [2, 2],
    bump: 0.16,
    roughness: 0.35,
  },
  {
    id: 'brick',
    name: 'Кирпич',
    category: 'stone',
    kind: 'brick',
    seed: 44,
    hint: 'Кладка вперевязку с раствором',
    scale: [1.8, 1.8],
    bump: 0.5,
    roughness: 0.65,
  },
  {
    id: 'tile',
    name: 'Керамическая плитка',
    category: 'stone',
    kind: 'tiles',
    seed: 15,
    hint: 'Квадраты с тонкими швами',
    scale: [2, 2],
    bump: 0.25,
    roughness: 0.25,
  },
  {
    id: 'terrazzo',
    name: 'Терраццо',
    category: 'stone',
    kind: 'terrazzo',
    seed: 93,
    hint: 'Вкрапления крошки в светлой основе',
    scale: [1.8, 1.8],
    bump: 0.12,
    roughness: 0.2,
  },
  // ——— кожа ———
  {
    id: 'leather',
    name: 'Натуральная кожа',
    category: 'leather',
    kind: 'leather',
    seed: 36,
    hint: 'Зернистая поверхность, патина',
    scale: [2.4, 2.4],
    bump: 0.35,
    roughness: 0.4,
  },
  {
    id: 'leather-worn',
    name: 'Состаренная кожа',
    category: 'leather',
    kind: 'leather',
    seed: 133,
    hint: 'Потёртости, глубокое зерно',
    scale: [2, 2],
    bump: 0.5,
    roughness: 0.5,
  },
  // ——— бумага ———
  {
    id: 'kraft',
    name: 'Крафт',
    category: 'paper',
    kind: 'kraft',
    seed: 58,
    hint: 'Шероховатая бумага с волокнами',
    scale: [2.6, 2.6],
    bump: 0.22,
    roughness: 0.6,
  },
  {
    id: 'damask',
    name: 'Домаск (обои)',
    category: 'paper',
    kind: 'damask',
    seed: 64,
    hint: 'Классический растительный орнамент',
    scale: [1, 1],
    bump: 0.18,
    roughness: 0.3,
  },
  {
    id: 'wicker',
    name: 'Плетёный ротанг',
    category: 'paper',
    kind: 'wicker',
    seed: 84,
    hint: 'Плетение полосами',
    scale: [2, 2],
    bump: 0.4,
    roughness: 0.45,
  },
]

export const textureById = new Map(textures.map((t) => [t.id, t]))

export function getTextureDef(id: string | null | undefined): TextureDef | null {
  if (!id) return null
  return textureById.get(id) ?? null
}
