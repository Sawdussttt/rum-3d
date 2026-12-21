import type { CatalogItem } from '../types'
import { extraCatalog } from './catalogExtra'
import { applyTaxonomy } from './taxonomy'

/**
 * Object catalog. Every entry declares its sub-meshes ("parts") which can be
 * recoloured / textured independently in the inspector.
 *
 * Floor items are modelled with their origin at the bottom centre (y = 0 sits on
 * the floor). Wall items are modelled around their centre so `y` positions them
 * vertically on the wall.
 */
export const catalog: CatalogItem[] = [
  // ————————————————————— Архитектура —————————————————————
  {
    type: 'window-arched',
    name: 'Арочное окно',
    category: 'architecture',
    description: 'Высокое окно с аркой и шторами — источник дневного света',
    mount: 'wall',
    parts: [
      { id: 'frame', label: 'Рама', color: '#d9c9ae', roughness: 0.55, metalness: 0, role: 'wood', defaultTextureId: 'ash' },
      { id: 'glass', label: 'Стекло', color: '#cfe3e6', roughness: 0.08, metalness: 0.1, role: 'glow' },
      { id: 'sill', label: 'Подоконник', color: '#c9bfae', roughness: 0.7, metalness: 0, role: 'stone', defaultTextureId: 'plaster' },
      { id: 'curtain', label: 'Шторы', color: '#efe4d2', roughness: 0.9, metalness: 0, role: 'upholstery', defaultTextureId: 'linen' },
    ],
  },
  {
    type: 'window-classic',
    name: 'Классическое окно',
    category: 'architecture',
    description: 'Прямоугольное окно с переплётом',
    mount: 'wall',
    parts: [
      { id: 'frame', label: 'Рама', color: '#e6d9c2', roughness: 0.5, metalness: 0, role: 'wood' },
      { id: 'glass', label: 'Стекло', color: '#d7e7ea', roughness: 0.08, metalness: 0.1, role: 'glow' },
      { id: 'sill', label: 'Подоконник', color: '#cfc3b0', roughness: 0.7, metalness: 0, role: 'stone' },
    ],
  },
  {
    type: 'door',
    name: 'Дверь',
    category: 'architecture',
    description: 'Деревянная дверь с филёнками и латунной ручкой',
    mount: 'wall',
    parts: [
      { id: 'frame', label: 'Наличник', color: '#4a3627', roughness: 0.6, metalness: 0, role: 'wood', defaultTextureId: 'walnut' },
      { id: 'panel', label: 'Полотно', color: '#5b4433', roughness: 0.6, metalness: 0, role: 'wood', defaultTextureId: 'oak-aged' },
      { id: 'handle', label: 'Ручка', color: '#b08a4a', roughness: 0.3, metalness: 0.9, role: 'metal' },
    ],
  },
  {
    type: 'stairs',
    name: 'Винтовая лестница',
    category: 'architecture',
    description: 'Чугунный столб и деревянные ступени',
    mount: 'floor',
    parts: [
      { id: 'steps', label: 'Ступени', color: '#6b4a30', roughness: 0.65, metalness: 0, role: 'wood', defaultTextureId: 'oak-aged' },
      { id: 'pole', label: 'Столб', color: '#2c2622', roughness: 0.45, metalness: 0.7, role: 'metal' },
      { id: 'rail', label: 'Перила', color: '#3a3029', roughness: 0.4, metalness: 0.6, role: 'metal' },
    ],
  },

  // ————————————————————— Мебель —————————————————————
  {
    type: 'sofa',
    name: 'Диван',
    category: 'furniture',
    description: 'Прямой трёхместный диван с подушками',
    mount: 'floor',
    parts: [
      { id: 'upholstery', label: 'Обивка', color: '#8d9a87', roughness: 0.85, metalness: 0, role: 'upholstery', defaultTextureId: 'linen' },
      { id: 'cushions', label: 'Подушки сиденья', color: '#99a693', roughness: 0.9, metalness: 0, role: 'upholstery', defaultTextureId: 'linen' },
      { id: 'pillow', label: 'Декоративная подушка', color: '#c68f5e', roughness: 0.9, metalness: 0, role: 'accent', defaultTextureId: 'boucle' },
      { id: 'legs', label: 'Ножки', color: '#46311f', roughness: 0.5, metalness: 0, role: 'wood', defaultTextureId: 'walnut' },
    ],
  },
  {
    type: 'sofa-corner',
    name: 'Угловой диван',
    category: 'furniture',
    description: 'Г-образный диван для гостиной',
    mount: 'floor',
    parts: [
      { id: 'upholstery', label: 'Обивка', color: '#7f8a92', roughness: 0.85, metalness: 0, role: 'upholstery', defaultTextureId: 'cotton' },
      { id: 'cushions', label: 'Подушки сиденья', color: '#8b959d', roughness: 0.9, metalness: 0, role: 'upholstery', defaultTextureId: 'cotton' },
      { id: 'pillow', label: 'Декоративные подушки', color: '#c2a06b', roughness: 0.9, metalness: 0, role: 'accent', defaultTextureId: 'velvet' },
      { id: 'legs', label: 'Ножки', color: '#33261c', roughness: 0.5, metalness: 0, role: 'wood', defaultTextureId: 'walnut' },
    ],
  },
  {
    type: 'sofa-curved',
    name: 'Изогнутый диван',
    category: 'furniture',
    description: 'Мягкий дугообразный диван в стиле japandi',
    mount: 'floor',
    parts: [
      { id: 'upholstery', label: 'Обивка', color: '#a3ab95', roughness: 0.9, metalness: 0, role: 'upholstery', defaultTextureId: 'boucle' },
      { id: 'cushions', label: 'Подушки', color: '#b0b7a2', roughness: 0.92, metalness: 0, role: 'upholstery', defaultTextureId: 'boucle' },
      { id: 'legs', label: 'Основание', color: '#7d6a53', roughness: 0.6, metalness: 0, role: 'wood', defaultTextureId: 'oak' },
    ],
  },
  {
    type: 'armchair',
    name: 'Кресло',
    category: 'furniture',
    description: 'Винтажное кресло с мягкой спинкой',
    mount: 'floor',
    parts: [
      { id: 'upholstery', label: 'Обивка', color: '#8c4a3f', roughness: 0.8, metalness: 0, role: 'upholstery', defaultTextureId: 'velvet' },
      { id: 'cushion', label: 'Подушка сиденья', color: '#985449', roughness: 0.85, metalness: 0, role: 'upholstery', defaultTextureId: 'velvet' },
      { id: 'pillow', label: 'Подушка', color: '#d8c3a5', roughness: 0.9, metalness: 0, role: 'accent', defaultTextureId: 'linen' },
      { id: 'legs', label: 'Ножки', color: '#3a281b', roughness: 0.45, metalness: 0, role: 'wood', defaultTextureId: 'walnut' },
    ],
  },
  {
    type: 'coffee-table',
    name: 'Кофейный столик',
    category: 'furniture',
    description: 'Низкий столик с деревянной столешницей',
    mount: 'floor',
    parts: [
      { id: 'top', label: 'Столешница', color: '#8a6748', roughness: 0.45, metalness: 0, role: 'wood', defaultTextureId: 'oak' },
      { id: 'legs', label: 'Опоры', color: '#3a281b', roughness: 0.5, metalness: 0, role: 'wood', defaultTextureId: 'walnut' },
    ],
  },
  {
    type: 'side-table',
    name: 'Столик-приставка',
    category: 'furniture',
    description: 'Маленький столик для чая и свечей',
    mount: 'floor',
    parts: [
      { id: 'top', label: 'Столешница', color: '#cbb79a', roughness: 0.35, metalness: 0, role: 'stone', defaultTextureId: 'plaster' },
      { id: 'legs', label: 'Опоры', color: '#b08a4a', roughness: 0.35, metalness: 0.85, role: 'metal' },
    ],
  },
  {
    type: 'bookshelf',
    name: 'Стеллаж',
    category: 'furniture',
    description: 'Открытый стеллаж с книгами',
    mount: 'floor',
    parts: [
      { id: 'frame', label: 'Каркас', color: '#4d3826', roughness: 0.6, metalness: 0, role: 'wood', defaultTextureId: 'walnut' },
      { id: 'shelves', label: 'Полки', color: '#60472f', roughness: 0.6, metalness: 0, role: 'wood', defaultTextureId: 'oak' },
      { id: 'books', label: 'Книги', color: '#8c5a3c', roughness: 0.7, metalness: 0, role: 'accent' },
    ],
  },
  {
    type: 'fireplace',
    name: 'Камин',
    category: 'furniture',
    description: 'Каменный камин с живым огнём и полкой',
    mount: 'floor',
    parts: [
      { id: 'stone', label: 'Каменный портал', color: '#9a948b', roughness: 0.85, metalness: 0, role: 'stone', defaultTextureId: 'stone' },
      { id: 'mantel', label: 'Полка', color: '#584030', roughness: 0.55, metalness: 0, role: 'wood', defaultTextureId: 'walnut' },
      { id: 'hearth', label: 'Подиум', color: '#7d786f', roughness: 0.8, metalness: 0, role: 'stone', defaultTextureId: 'concrete' },
      { id: 'logs', label: 'Дрова', color: '#4a3524', roughness: 0.75, metalness: 0, role: 'wood', defaultTextureId: 'oak-aged' },
    ],
  },
  {
    type: 'dresser',
    name: 'Комод',
    category: 'furniture',
    description: 'Комод с ящиками и латунными ручками',
    mount: 'floor',
    parts: [
      { id: 'body', label: 'Корпус', color: '#6f553c', roughness: 0.55, metalness: 0, role: 'wood', defaultTextureId: 'oak' },
      { id: 'drawers', label: 'Фасады', color: '#7d6247', roughness: 0.55, metalness: 0, role: 'wood', defaultTextureId: 'oak' },
      { id: 'knobs', label: 'Ручки', color: '#b08a4a', roughness: 0.3, metalness: 0.9, role: 'metal' },
      { id: 'legs', label: 'Ножки', color: '#33251a', roughness: 0.5, metalness: 0, role: 'wood' },
    ],
  },
  {
    type: 'tv-console',
    name: 'ТВ-зона',
    category: 'furniture',
    description: 'Тумба с реечной деревянной панелью',
    mount: 'floor',
    parts: [
      { id: 'slats', label: 'Рейки', color: '#a67a4e', roughness: 0.55, metalness: 0, role: 'wood', defaultTextureId: 'oak' },
      { id: 'cabinet', label: 'Тумба', color: '#232323', roughness: 0.5, metalness: 0.05, role: 'wood', defaultTextureId: 'concrete' },
      { id: 'screen', label: 'Экран', color: '#0e1112', roughness: 0.15, metalness: 0.4, role: 'stone' },
    ],
  },
  {
    type: 'wall-shelf',
    name: 'Навесная полка',
    category: 'furniture',
    description: 'Полка на кронштейнах для мелочей',
    mount: 'wall',
    parts: [
      { id: 'board', label: 'Полка', color: '#7a5a3c', roughness: 0.55, metalness: 0, role: 'wood', defaultTextureId: 'oak' },
      { id: 'brackets', label: 'Кронштейны', color: '#2f2a26', roughness: 0.4, metalness: 0.7, role: 'metal' },
    ],
  },

  // ————————————————————— Декор —————————————————————
  {
    type: 'rug',
    name: 'Ковёр',
    category: 'decor',
    description: 'Большой прямоугольный ковёр с каймой',
    mount: 'floor',
    parts: [
      { id: 'wool', label: 'Ворс', color: '#b9a487', roughness: 0.95, metalness: 0, role: 'accent', defaultTextureId: 'knit' },
      { id: 'border', label: 'Кайма', color: '#8a6a4d', roughness: 0.95, metalness: 0, role: 'accent', defaultTextureId: 'knit' },
    ],
  },
  {
    type: 'rug-round',
    name: 'Круглый ковёр',
    category: 'decor',
    description: 'Мягкий круглый ковёр',
    mount: 'floor',
    parts: [
      { id: 'wool', label: 'Ворс', color: '#c3b195', roughness: 0.95, metalness: 0, role: 'accent', defaultTextureId: 'boucle' },
      { id: 'border', label: 'Кайма', color: '#9c7f5e', roughness: 0.95, metalness: 0, role: 'accent' },
    ],
  },
  {
    type: 'pillow',
    name: 'Подушка',
    category: 'decor',
    description: 'Декоративная подушка на пол',
    mount: 'floor',
    parts: [
      { id: 'fabric', label: 'Ткань', color: '#c9a06b', roughness: 0.92, metalness: 0, role: 'accent', defaultTextureId: 'boucle' },
      { id: 'trim', label: 'Кант', color: '#8f6b45', roughness: 0.9, metalness: 0, role: 'accent' },
    ],
  },
  {
    type: 'candles',
    name: 'Свечи',
    category: 'decor',
    description: 'Три свечи на латунном подносе',
    mount: 'floor',
    parts: [
      { id: 'wax', label: 'Воск', color: '#efe2c8', roughness: 0.65, metalness: 0, role: 'upholstery' },
      { id: 'tray', label: 'Поднос', color: '#b08a4a', roughness: 0.3, metalness: 0.9, role: 'metal' },
      { id: 'holders', label: 'Подсвечники', color: '#2b2622', roughness: 0.4, metalness: 0.8, role: 'metal' },
    ],
  },
  {
    type: 'books-stack',
    name: 'Книги',
    category: 'decor',
    description: 'Стопка книг и раскрытый том',
    mount: 'floor',
    parts: [
      { id: 'covers', label: 'Обложки', color: '#7b3b32', roughness: 0.6, metalness: 0, role: 'accent', defaultTextureId: 'leather' },
      { id: 'pages', label: 'Страницы', color: '#e8dcc4', roughness: 0.8, metalness: 0, role: 'wood' },
    ],
  },
  {
    type: 'plant-monstera',
    name: 'Монстера',
    category: 'decor',
    description: 'Крупное комнатное растение в керамическом кашпо',
    mount: 'floor',
    parts: [
      { id: 'pot', label: 'Кашпо', color: '#c9b8a0', roughness: 0.7, metalness: 0, role: 'stone', defaultTextureId: 'plaster' },
      { id: 'soil', label: 'Грунт', color: '#3a2b20', roughness: 0.95, metalness: 0, role: 'wood' },
      { id: 'foliage', label: 'Листья', color: '#4f7350', roughness: 0.6, metalness: 0, role: 'foliage', defaultTextureId: 'linen' },
    ],
  },
  {
    type: 'olive-tree',
    name: 'Олива',
    category: 'decor',
    description: 'Стройное дерево в кашпо',
    mount: 'floor',
    parts: [
      { id: 'pot', label: 'Кашпо', color: '#8d8377', roughness: 0.75, metalness: 0, role: 'stone', defaultTextureId: 'concrete' },
      { id: 'trunk', label: 'Ствол', color: '#6b5340', roughness: 0.7, metalness: 0, role: 'wood', defaultTextureId: 'oak' },
      { id: 'foliage', label: 'Крона', color: '#6d7f5c', roughness: 0.75, metalness: 0, role: 'foliage' },
      { id: 'soil', label: 'Грунт', color: '#3a2b20', roughness: 0.95, metalness: 0, role: 'wood' },
    ],
  },
  {
    type: 'floor-lamp',
    name: 'Торшер',
    category: 'decor',
    description: 'Тёплый торшер с тканевым абажуром',
    mount: 'floor',
    parts: [
      { id: 'base', label: 'Основание', color: '#2f2a25', roughness: 0.35, metalness: 0.8, role: 'metal' },
      { id: 'shade', label: 'Абажур', color: '#f0d9b5', roughness: 0.85, metalness: 0, role: 'upholstery', defaultTextureId: 'linen' },
    ],
  },
  {
    type: 'painting',
    name: 'Картина',
    category: 'decor',
    description: 'Картина в золочёной раме',
    mount: 'wall',
    parts: [
      { id: 'frame', label: 'Рама', color: '#a9814a', roughness: 0.4, metalness: 0.6, role: 'metal' },
      {
        id: 'canvas',
        label: 'Холст',
        color: '#5f7f76',
        roughness: 0.85,
        metalness: 0,
        role: 'accent',
        defaultTextureId: 'kraft',
        defaultArtworkId: 'forest',
        // matches the canvas mesh in models/decor.tsx (0.9 × 0.67)
        artworkAspect: 0.9 / 0.67,
      },
    ],
  },
  {
    type: 'gramophone',
    name: 'Граммофон',
    category: 'decor',
    description: 'Винтажный граммофон с латунной трубой',
    mount: 'floor',
    parts: [
      { id: 'body', label: 'Корпус', color: '#5a3d28', roughness: 0.55, metalness: 0, role: 'wood', defaultTextureId: 'walnut' },
      { id: 'horn', label: 'Труба', color: '#c19a55', roughness: 0.25, metalness: 0.95, role: 'metal' },
      { id: 'disc', label: 'Пластинка', color: '#1a1817', roughness: 0.3, metalness: 0.2, role: 'stone' },
    ],
  },
  {
    type: 'cauldron',
    name: 'Котёл',
    category: 'decor',
    description: 'Котёл с зельем и магическим свечением',
    mount: 'floor',
    parts: [
      { id: 'iron', label: 'Чугун', color: '#33302c', roughness: 0.55, metalness: 0.75, role: 'metal' },
      { id: 'base', label: 'Очаг', color: '#5b5349', roughness: 0.9, metalness: 0, role: 'stone', defaultTextureId: 'stone' },
      { id: 'liquid', label: 'Зелье', color: '#5fd6a4', roughness: 0.15, metalness: 0.1, role: 'glow' },
    ],
  },
  {
    type: 'skull',
    name: 'Череп',
    category: 'decor',
    description: 'Череп с рогами — алхимический атрибут',
    mount: 'floor',
    parts: [
      { id: 'bone', label: 'Кость', color: '#ded3ba', roughness: 0.75, metalness: 0, role: 'stone', defaultTextureId: 'plaster' },
      { id: 'horns', label: 'Рога', color: '#4a3b2c', roughness: 0.6, metalness: 0, role: 'wood', defaultTextureId: 'oak-aged' },
    ],
  },
  {
    type: 'crystals',
    name: 'Кристаллы',
    category: 'decor',
    description: 'Растущие кристаллы с мягким свечением',
    mount: 'floor',
    parts: [
      { id: 'crystal', label: 'Кристалл', color: '#7fe6c8', roughness: 0.15, metalness: 0.2, role: 'glow' },
      { id: 'base', label: 'Порода', color: '#4b453d', roughness: 0.9, metalness: 0, role: 'stone', defaultTextureId: 'stone' },
    ],
  },
]

// Second wave (kitchen, bathroom, office, clutter) + zone/category metadata.
catalog.push(...extraCatalog)
applyTaxonomy(catalog)

export const catalogByType = new Map(catalog.map((item) => [item.type, item]))

export const categoryLabels: Record<CatalogItem['category'], string> = {
  architecture: 'Архитектура',
  furniture: 'Мебель',
  decor: 'Декор',
}

export function getCatalogItem(type: string): CatalogItem {
  return catalogByType.get(type) ?? catalog[0]
}
