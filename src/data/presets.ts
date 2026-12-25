import { createSceneObject, createSurfaceStyle } from '../lib/factory'
import type { RoomPreset } from '../types'

/**
 * The four reference rooms. They are complete snapshots: surfaces, furniture,
 * per-part colours/textures and the matching lighting preset.
 */
export const roomPresets: RoomPreset[] = [
  {
    id: 'alchemist',
    name: 'Мастерская алхимика',
    subtitle: 'Каменные стены, котёл и свечи',
    accent: '#45D6A3',
    lighting: 'magical-dusk',
    snapshot: {
      surfaces: {
        floor: createSurfaceStyle('#3E3128', 'planks', {
          texture: { scaleX: 3.6, scaleY: 3.6, bump: 0.5, blend: 'softlight' },
        }),
        wallBack: createSurfaceStyle('#615C52', 'stone', {
          texture: { scaleX: 2.4, scaleY: 2.4, bump: 0.65, strength: 0.95 },
        }),
        wallLeft: createSurfaceStyle('#575247', 'stone', {
          texture: { scaleX: 2.4, scaleY: 2.4, bump: 0.65, strength: 0.95 },
        }),
      },
      objects: [
        createSceneObject('door', {
          id: 'alc-door',
          x: -0.9,
          wall: 'back',
          parts: {
            frame: { color: '#3c2c1f', textureId: 'walnut' },
            panel: { color: '#4b3626', textureId: 'oak-aged' },
            handle: { color: '#9c7c46' },
          },
        }),
        createSceneObject('fireplace', {
          id: 'alc-fireplace',
          x: 1.2,
          z: -2.12,
          parts: {
            stone: { color: '#6E685D', textureId: 'stone' },
            mantel: { color: '#46311f', textureId: 'walnut' },
            hearth: { color: '#57504A', textureId: 'concrete' },
            logs: { color: '#3f2c1c' },
          },
        }),
        createSceneObject('dresser', {
          id: 'alc-dresser',
          x: -1.85,
          z: -2.2,
          parts: {
            body: { color: '#4A3626', textureId: 'walnut' },
            drawers: { color: '#57402C', textureId: 'oak' },
            knobs: { color: '#9C7C46' },
            legs: { color: '#2a1d14' },
          },
        }),
        createSceneObject('bookshelf', {
          id: 'alc-bookshelf',
          x: -2.14,
          z: -1.05,
          rotation: 90,
          parts: {
            frame: { color: '#3F2C1D', textureId: 'walnut' },
            shelves: { color: '#4D3622', textureId: 'oak' },
            books: { color: '#8A5A3A' },
          },
        }),
        createSceneObject('window-arched', {
          id: 'alc-window',
          z: -0.1,
          y: 1.62,
          wall: 'left',
          parts: {
            frame: { color: '#3B2D22', textureId: 'walnut' },
            glass: { color: '#5b6b8c' },
            sill: { color: '#5b564d', textureId: 'stone' },
            curtain: { color: '#3d2c4a', textureId: 'velvet' },
          },
        }),
        createSceneObject('stairs', {
          id: 'alc-stairs',
          x: -1.55,
          z: 1.5,
          rotation: 24,
          scale: 0.95,
          parts: {
            steps: { color: '#58402b', textureId: 'oak-aged' },
            pole: { color: '#262220', metalness: 0.75 },
            rail: { color: '#332b25' },
          },
        }),
        createSceneObject('cauldron', {
          id: 'alc-cauldron',
          x: 1.55,
          z: 0.55,
          parts: {
            iron: { color: '#2E2C29', metalness: 0.8 },
            base: { color: '#544c42', textureId: 'stone' },
            liquid: { color: '#4BD9A2' },
          },
        }),
        createSceneObject('rug-round', {
          id: 'alc-rug',
          x: 0.15,
          z: 0.75,
          scale: 1.15,
          parts: {
            wool: { color: '#5A3F33', textureId: 'knit' },
            border: { color: '#3E2A22' },
          },
        }),
        createSceneObject('candles', { id: 'alc-candles', x: 0.45, z: -1.62, scale: 0.95 }),
        createSceneObject('skull', { id: 'alc-skull', x: 0.95, z: -1.5, scale: 0.85, rotation: -25 }),
        createSceneObject('crystals', { id: 'alc-crystals', x: 2.0, z: 1.85, scale: 1.05 }),
        createSceneObject('books-stack', { id: 'alc-books', x: -0.75, z: -1.45, scale: 0.95, rotation: 18 }),
        createSceneObject('wall-shelf', {
          id: 'alc-shelf',
          wall: 'back',
          x: 2.0,
          y: 2.05,
          parts: { board: { color: '#46311f', textureId: 'oak-aged' }, brackets: { color: '#262220' } },
        }),
      ],
    },
  },
  {
    id: 'vintage',
    name: 'Винтажная гостиная',
    subtitle: 'Изумрудные обои, бордовые кресла, граммофон',
    accent: '#B08A4A',
    lighting: 'vintage-tungsten',
    snapshot: {
      surfaces: {
        floor: createSurfaceStyle('#6B4A2F', 'parquet', {
          texture: { scaleX: 2.8, scaleY: 2.8, bump: 0.4 },
        }),
        wallBack: createSurfaceStyle('#22493D', 'damask', {
          texture: { scaleX: 2.2, scaleY: 2.2, strength: 0.9, blend: 'overlay', bump: 0.22 },
        }),
        wallLeft: createSurfaceStyle('#26513F', 'damask', {
          texture: { scaleX: 2.2, scaleY: 2.2, strength: 0.9, blend: 'overlay', bump: 0.22 },
        }),
      },
      objects: [
        createSceneObject('fireplace', {
          id: 'vin-fireplace',
          x: 1.15,
          z: -2.12,
          parts: {
            stone: { color: '#8D8578', textureId: 'stone' },
            mantel: { color: '#4A2F20', textureId: 'walnut' },
            hearth: { color: '#6E675C', textureId: 'concrete' },
            logs: { color: '#3E2A1C' },
          },
        }),
        createSceneObject('painting', {
          id: 'vin-painting',
          x: -1.65,
          y: 1.95,
          wall: 'back',
          scale: 1.1,
          parts: { frame: { color: '#B08A4A' }, canvas: { color: '#4F6B5A', textureId: 'kraft' } },
        }),
        createSceneObject('rug', {
          id: 'vin-rug',
          x: 0.1,
          z: 0.45,
          scale: 1.35,
          parts: {
            wool: { color: '#7D4436', textureId: 'knit' },
            border: { color: '#4F2A24' },
          },
        }),
        createSceneObject('coffee-table', {
          id: 'vin-table',
          x: 0.1,
          z: 0.15,
          parts: { top: { color: '#4A2F1E', textureId: 'walnut' }, legs: { color: '#2B1C13' } },
        }),
        createSceneObject('armchair', {
          id: 'vin-armchair-1',
          x: -0.95,
          z: 0.65,
          rotation: 32,
          parts: {
            upholstery: { color: '#6E1F2B', textureId: 'velvet' },
            cushion: { color: '#7C2431', textureId: 'velvet' },
            pillow: { color: '#EADFCB', textureId: 'linen' },
            legs: { color: '#3A2418' },
          },
        }),
        createSceneObject('armchair', {
          id: 'vin-armchair-2',
          x: 1.4,
          z: 1.35,
          rotation: -134,
          parts: {
            upholstery: { color: '#264F42', textureId: 'velvet' },
            cushion: { color: '#2D5B4C', textureId: 'velvet' },
            pillow: { color: '#D9C08A', textureId: 'linen' },
            legs: { color: '#3A2418' },
          },
        }),
        createSceneObject('gramophone', {
          id: 'vin-gramophone',
          x: -1.95,
          z: -1.9,
          rotation: 38,
          parts: { body: { color: '#4A2F1E', textureId: 'walnut' }, horn: { color: '#B08A4A' }, disc: { color: '#141312' } },
        }),
        createSceneObject('bookshelf', {
          id: 'vin-bookshelf',
          x: -2.14,
          z: 0.95,
          rotation: 90,
          parts: {
            frame: { color: '#3A2418', textureId: 'walnut' },
            shelves: { color: '#4A2F1E', textureId: 'oak' },
            books: { color: '#6E1F2B' },
          },
        }),
        createSceneObject('window-classic', {
          id: 'vin-window',
          z: -0.95,
          y: 1.75,
          wall: 'left',
          parts: {
            frame: { color: '#EADFCB', textureId: 'ash' },
            glass: { color: '#cfe0de' },
            sill: { color: '#CFC3B0', textureId: 'plaster' },
          },
        }),
        createSceneObject('floor-lamp', {
          id: 'vin-lamp',
          x: -2.02,
          z: 2.0,
          parts: { base: { color: '#8A6A3C' }, shade: { color: '#EADFCB', textureId: 'linen' } },
        }),
        createSceneObject('candles', { id: 'vin-candles', x: 0.95, z: -1.55, scale: 0.95 }),
        createSceneObject('books-stack', { id: 'vin-books', x: -0.4, z: -1.62, rotation: -12 }),
        createSceneObject('plant-monstera', { id: 'vin-plant', x: 2.05, z: 1.9, scale: 1.05 }),
      ],
    },
  },
  {
    id: 'japandi',
    name: 'Japandi',
    subtitle: 'Арочное окно, изогнутый диван, лён',
    accent: '#A8B5A2',
    lighting: 'daylight',
    snapshot: {
      surfaces: {
        floor: createSurfaceStyle('#C9A87F', 'planks', {
          texture: { scaleX: 3.4, scaleY: 3.4, strength: 0.8, bump: 0.35 },
        }),
        wallBack: createSurfaceStyle('#E9E2D5', 'plaster', {
          texture: { scaleX: 2.0, scaleY: 2.0, strength: 0.7, bump: 0.18 },
        }),
        wallLeft: createSurfaceStyle('#E3DBCB', 'plaster', {
          texture: { scaleX: 2.0, scaleY: 2.0, strength: 0.7, bump: 0.18 },
        }),
      },
      objects: [
        createSceneObject('window-arched', {
          id: 'jap-window',
          x: -0.4,
          y: 1.58,
          wall: 'back',
          scale: 1.1,
          parts: {
            frame: { color: '#CDB28C', textureId: 'ash' },
            glass: { color: '#E3F0F0' },
            sill: { color: '#D8CDB9', textureId: 'plaster' },
            curtain: { color: '#F1E7D6', textureId: 'linen' },
          },
        }),
        createSceneObject('painting', {
          id: 'jap-painting',
          x: 1.55,
          y: 2.0,
          wall: 'back',
          scale: 0.9,
          parts: { frame: { color: '#B49B77' }, canvas: { color: '#B7C2AE', textureId: 'kraft' } },
        }),
        createSceneObject('sofa-curved', {
          id: 'jap-sofa',
          x: -1.15,
          z: 0.3,
          rotation: 90,
          parts: {
            upholstery: { color: '#A8B5A2', textureId: 'boucle' },
            cushions: { color: '#B5C0AE', textureId: 'boucle' },
            legs: { color: '#8A6F51', textureId: 'oak' },
          },
        }),
        createSceneObject('rug-round', {
          id: 'jap-rug',
          x: 0.1,
          z: 0.3,
          scale: 1.35,
          parts: { wool: { color: '#E4D8C3', textureId: 'boucle' }, border: { color: '#CBB89C' } },
        }),
        createSceneObject('coffee-table', {
          id: 'jap-table',
          x: 0.0,
          z: 0.2,
          scale: 0.95,
          parts: { top: { color: '#B58F63', textureId: 'oak' }, legs: { color: '#8A6A48' } },
        }),
        createSceneObject('side-table', {
          id: 'jap-side',
          x: 1.75,
          z: -0.35,
          parts: { top: { color: '#D8CDB9', textureId: 'plaster' }, legs: { color: '#8A6A48' } },
        }),
        createSceneObject('candles', { id: 'jap-candles', x: 1.75, z: -0.35, scale: 0.85 }),
        createSceneObject('floor-lamp', {
          id: 'jap-lamp',
          x: 1.9,
          z: -1.75,
          parts: { base: { color: '#7C6A55' }, shade: { color: '#F3E7D3', textureId: 'linen' } },
        }),
        createSceneObject('olive-tree', { id: 'jap-olive', x: 2.0, z: 1.85, scale: 1.15 }),
        createSceneObject('plant-monstera', { id: 'jap-monstera', x: -2.05, z: 1.9, scale: 1.05 }),
        createSceneObject('books-stack', { id: 'jap-books', x: 0.85, z: 1.55, scale: 0.9, rotation: 12 }),
        createSceneObject('pillow', {
          id: 'jap-pillow',
          x: -0.55,
          z: 1.15,
          rotation: 24,
          parts: { fabric: { color: '#C1775C', textureId: 'boucle' }, trim: { color: '#9C5C46' } },
        }),
      ],
    },
  },
  {
    id: 'modern',
    name: 'Современная гостиная',
    subtitle: 'Реечные панели, модульный диван, олива',
    accent: '#A67A4E',
    lighting: 'daylight',
    snapshot: {
      surfaces: {
        floor: createSurfaceStyle('#8E8880', 'concrete', {
          texture: { scaleX: 2.2, scaleY: 2.2, strength: 0.8, bump: 0.25 },
        }),
        wallBack: createSurfaceStyle('#6E6961', 'concrete', {
          texture: { scaleX: 2.0, scaleY: 2.0, strength: 0.85, bump: 0.3 },
        }),
        wallLeft: createSurfaceStyle('#D8D2C7', 'plaster', {
          texture: { scaleX: 2.0, scaleY: 2.0, strength: 0.75, bump: 0.2 },
        }),
      },
      objects: [
        createSceneObject('tv-console', {
          id: 'mod-tv',
          x: 0.45,
          z: -2.2,
          parts: {
            slats: { color: '#A67A4E', textureId: 'oak' },
            cabinet: { color: '#232323', textureId: 'concrete' },
            screen: { color: '#0D0F10' },
          },
        }),
        createSceneObject('sofa-corner', {
          id: 'mod-sofa',
          x: -1.35,
          z: 1.0,
          rotation: 90,
          parts: {
            upholstery: { color: '#8B8F93', textureId: 'boucle' },
            cushions: { color: '#969A9E', textureId: 'boucle' },
            pillow: { color: '#C08552', textureId: 'velvet' },
            legs: { color: '#2F2A26' },
          },
        }),
        createSceneObject('rug', {
          id: 'mod-rug',
          x: 0.25,
          z: 0.35,
          scale: 1.35,
          parts: { wool: { color: '#9A958C', textureId: 'knit' }, border: { color: '#6E6961' } },
        }),
        createSceneObject('coffee-table', {
          id: 'mod-table',
          x: 0.25,
          z: 0.3,
          parts: { top: { color: '#2B2B2B', textureId: 'concrete' }, legs: { color: '#171717' } },
        }),
        createSceneObject('side-table', {
          id: 'mod-side',
          x: 1.85,
          z: 0.75,
          parts: { top: { color: '#3A3A38', textureId: 'concrete' }, legs: { color: '#171717' } },
        }),
        createSceneObject('olive-tree', {
          id: 'mod-olive',
          x: 2.0,
          z: 1.85,
          scale: 1.3,
          parts: { pot: { color: '#8D8377', textureId: 'concrete' } },
        }),
        createSceneObject('floor-lamp', {
          id: 'mod-lamp',
          x: -2.02,
          z: 2.0,
          parts: { base: { color: '#2F2A25' }, shade: { color: '#E8DCC8', textureId: 'linen' } },
        }),
        createSceneObject('books-stack', { id: 'mod-books', x: 1.4, z: -1.3, rotation: -8 }),
        createSceneObject('painting', {
          id: 'mod-painting',
          x: -0.85,
          y: 1.9,
          wall: 'left',
          scale: 1.05,
          parts: { frame: { color: '#2A2724' }, canvas: { color: '#B9A98E', textureId: 'plaster' } },
        }),
        createSceneObject('pillow', {
          id: 'mod-pillow',
          x: 0.55,
          z: 1.55,
          rotation: 15,
          parts: { fabric: { color: '#C08552', textureId: 'boucle' }, trim: { color: '#9A6740' } },
        }),
      ],
    },
  },
  {
    id: 'detective',
    name: 'Винтажный кабинет',
    subtitle: 'Детектив 1940-х · оливковые обои и тёмное дерево',
    accent: '#E2B44F',
    lighting: 'vintage-tungsten',
    snapshot: {
      surfaces: {
        floor: createSurfaceStyle('#46352A', 'planks', {
          texture: { scaleX: 3.0, scaleY: 3.0, bump: 0.4, strength: 0.7 },
        }),
        wallBack: createSurfaceStyle('#5A6351', 'damask', {
          texture: { scaleX: 1.1, scaleY: 1.1, strength: 0.42, bump: 0.14 },
        }),
        wallLeft: createSurfaceStyle('#4C5545', 'plaster', {
          texture: { scaleX: 2.4, scaleY: 2.4, strength: 0.5, bump: 0.18 },
        }),
      },
      objects: [
        // ——— рабочая зона: ковёр, стол, кресло ———
        createSceneObject('rug', {
          id: 'det-rug',
          x: 0.3,
          z: -1.3,
          scale: 0.62,
          parts: {
            wool: { color: '#7A2E2E', textureId: 'rug-oriental' },
            border: { color: '#EADFCB' },
          },
        }),
        createSceneObject('desk', {
          id: 'det-desk',
          x: 0.3,
          z: -2.2,
          parts: {
            top: { color: '#6E473B', textureId: 'oak-aged' },
            body: { color: '#5A3A28', textureId: 'oak-aged' },
            handles: { color: '#B08A4A' },
          },
        }),
        createSceneObject('wood-armchair', {
          id: 'det-chair',
          x: 0.3,
          z: -1.05,
          rotation: 180,
          parts: {
            wood: { color: '#5A3A28', textureId: 'oak-aged' },
            cushion: { color: '#7A2E2E', textureId: 'leather' },
          },
        }),
        // ——— на столе ———
        createSceneObject('desk-lamp', {
          id: 'det-lamp',
          x: -0.15,
          y: 0.77,
          z: -2.1,
          parts: { base: { color: '#E2B44F' }, shade: { color: '#2E6B50' } },
        }),
        createSceneObject('vintage-phone', {
          id: 'det-phone',
          x: 0.68,
          y: 0.77,
          z: -2.34,
          parts: { body: { color: '#2B2B2B' }, dial: { color: '#B08A4A' }, handset: { color: '#3B322C' } },
        }),
        createSceneObject('typewriter', {
          id: 'det-typewriter',
          x: 0.05,
          y: 0.77,
          z: -2.2,
          parts: { body: { color: '#2B2B2B' }, keys: { color: '#EADFCB' }, roller: { color: '#3B322C' } },
        }),
        createSceneObject('book-single', { id: 'det-book', x: 0.4, y: 0.77, z: -2.05, rotation: 20 }),
        createSceneObject('candles', { id: 'det-candles', x: -0.15, y: 0.77, z: -2.35, scale: 0.7 }),
        createSceneObject('file-boxes', {
          id: 'det-papers',
          x: 0.65,
          y: 0.77,
          z: -2.05,
          scale: 0.7,
          parts: { boxes: { color: '#C9A987', textureId: 'kraft' }, folders: { color: '#5A6351' }, labels: { color: '#EADFCB' } },
        }),
        // ——— левую стену: картотека, глобус, вешалка ———
        createSceneObject('card-catalog', {
          id: 'det-cards',
          x: -2.18,
          z: -1.9,
          rotation: 90,
          parts: {
            body: { color: '#5A3A28', textureId: 'oak-aged' },
            cards: { color: '#EADFCB' },
            labels: { color: '#B08A4A' },
          },
        }),
        createSceneObject('books-stack', { id: 'det-stack', x: -2.18, y: 0.8, z: -1.9, rotation: 90 }),
        createSceneObject('globe', {
          id: 'det-globe',
          x: -2.18,
          y: 1.02,
          z: -1.9,
          scale: 0.95,
          parts: { sphere: { color: '#7FA3A8' }, stand: { color: '#4A2E1E', textureId: 'walnut' }, ring: { color: '#B08A4A' } },
        }),
        createSceneObject('coat-rack', {
          id: 'det-rack',
          x: -2.16,
          z: 0.9,
          parts: {
            wood: { color: '#4A2E1E', textureId: 'oak-aged' },
            hat: { color: '#3B322C', textureId: 'velvet' },
          },
        }),
        // ——— стены ———
        createSceneObject('window-classic', {
          id: 'det-window',
          x: -0.4,
          y: 1.65,
          wall: 'left',
          parts: { frame: { color: '#3B2D22', textureId: 'walnut' }, glass: { color: '#4A5A63' }, sill: { color: '#4A3A2C' } },
        }),
        createSceneObject('blinds', {
          id: 'det-blinds',
          x: -0.4,
          y: 1.74,
          z: -2.33,
          wall: 'left',
          parts: { slats: { color: '#D8D3C8', textureId: 'ash' }, rail: { color: '#8C8275' } },
        }),
        createSceneObject('wall-clock', {
          id: 'det-clock',
          x: -1.15,
          y: 2.0,
          wall: 'back',
          parts: { case: { color: '#4A2E1E', textureId: 'walnut' }, face: { color: '#EADFCB' }, hands: { color: '#3B322C' } },
        }),
        createSceneObject('painting', {
          id: 'det-board',
          x: 0.15,
          y: 1.95,
          wall: 'back',
          scale: 0.95,
          parts: { frame: { color: '#3B2D22', textureId: 'walnut' }, canvas: { color: '#8C8275', textureId: 'plaster' } },
        }),
        createSceneObject('radiator', {
          id: 'det-radiator',
          x: 1.55,
          y: 0.45,
          wall: 'left',
          parts: { metal: { color: '#C9C2B4' } },
        }),
        // ——— пол у правой стены ———
        createSceneObject('file-boxes', {
          id: 'det-boxes',
          x: 1.7,
          z: -2.05,
          parts: { boxes: { color: '#C9A987', textureId: 'kraft' }, folders: { color: '#5A6351' }, labels: { color: '#EADFCB' } },
        }),
        createSceneObject('books-stack', { id: 'det-books', x: 2.2, z: -1.6, rotation: -14, scale: 0.9 }),
        createSceneObject('book-single', { id: 'det-book-floor', x: 1.25, z: -1.85, rotation: 35 }),
      ],
    },
  },
  {
    id: 'nordic-kitchen',
    name: 'Кухня Nordic Wood',
    subtitle: 'Светлый дуб, Г-образный гарнитур и остров',
    accent: '#4E7A51',
    lighting: 'daylight',
    snapshot: {
      surfaces: {
        floor: createSurfaceStyle('#B08A5F', 'planks', {
          texture: { scaleX: 3.2, scaleY: 3.2, bump: 0.38, strength: 0.72 },
        }),
        wallBack: createSurfaceStyle('#EFE7D8', 'plaster', {
          texture: { scaleX: 2.2, scaleY: 2.2, strength: 0.55, bump: 0.16 },
        }),
        wallLeft: createSurfaceStyle('#E7DCC8', 'plaster', {
          texture: { scaleX: 2.2, scaleY: 2.2, strength: 0.55, bump: 0.16 },
        }),
      },
      objects: [
        // ——— Г-образный гарнитур по двум стенам ———
        createSceneObject('kitchen-counter', {
          id: 'nrd-counter-back',
          x: -1.27,
          z: -2.18,
          parts: {
            carcass: { color: '#C89D66', textureId: 'oak' },
            doors: { color: '#D9BE9A', textureId: 'oak' },
            top: { color: '#8B5E3C', textureId: 'walnut' },
            handles: { color: '#9EA3A8' },
          },
        }),
        createSceneObject('kitchen-counter', {
          id: 'nrd-counter-left',
          x: -2.18,
          z: -1.27,
          rotation: 90,
          parts: {
            carcass: { color: '#C89D66', textureId: 'oak' },
            doors: { color: '#D9BE9A', textureId: 'oak' },
            top: { color: '#8B5E3C', textureId: 'walnut' },
            handles: { color: '#9EA3A8' },
          },
        }),
        createSceneObject('kitchen-wall-cabinet', {
          id: 'nrd-wall-cabinet',
          x: -1.27,
          y: 1.55,
          wall: 'back',
          parts: { carcass: { color: '#C89D66', textureId: 'oak' }, doors: { color: '#D9BE9A', textureId: 'oak' }, handles: { color: '#9EA3A8' } },
        }),
        createSceneObject('kitchen-sink', {
          id: 'nrd-sink',
          x: -1.95,
          y: 0.925,
          z: -2.18,
          parts: {
            basin: { color: '#F2E9DC' },
            tap: { color: '#9EA3A8' },
          },
        }),
        createSceneObject('stove', {
          id: 'nrd-stove',
          x: 0.29,
          z: -2.2,
          parts: { body: { color: '#262626' }, top: { color: '#3A3A3A' }, oven: { color: '#9EA3A8' }, knobs: { color: '#E8E6E1' } },
        }),
        createSceneObject('range-hood', {
          id: 'nrd-hood',
          x: 0.29,
          y: 1.7,
          wall: 'back',
          parts: { body: { color: '#262626' }, filter: { color: '#9EA3A8' } },
        }),
        createSceneObject('fridge', {
          id: 'nrd-fridge',
          x: 0.98,
          z: -2.16,
          parts: { body: { color: '#9EA3A8' }, doors: { color: '#C7CCD1' }, handles: { color: '#262626' } },
        }),
        // ——— остров и барные стулья ———
        createSceneObject('kitchen-island', {
          id: 'nrd-island',
          x: 0.3,
          z: 0.45,
          parts: {
            top: { color: '#E8E6E1', textureId: 'terrazzo' },
            body: { color: '#C89D66', textureId: 'oak' },
            shelf: { color: '#8B5E3C', textureId: 'oak-aged' },
          },
        }),
        createSceneObject('bar-stool', {
          id: 'nrd-stool-1',
          x: -0.35,
          z: 1.25,
          rotation: 180,
          parts: { seat: { color: '#4A3324', textureId: 'walnut' }, legs: { color: '#6E473B', textureId: 'oak' } },
        }),
        createSceneObject('bar-stool', {
          id: 'nrd-stool-2',
          x: 0.95,
          z: 1.25,
          rotation: 180,
          parts: { seat: { color: '#4A3324', textureId: 'walnut' }, legs: { color: '#6E473B', textureId: 'oak' } },
        }),
        // ——— на острове ———
        createSceneObject('fruit-bowl', { id: 'nrd-fruit', x: 0.05, y: 0.925, z: 0.35 }),
        createSceneObject('plate', { id: 'nrd-plate-1', x: 0.5, y: 0.925, z: 0.6, rotation: 20 }),
        createSceneObject('plate', { id: 'nrd-plate-2', x: 0.45, y: 0.925, z: 0.28, rotation: -15 }),
        createSceneObject('mug', { id: 'nrd-mug', x: -0.2, y: 0.925, z: 0.62, scale: 1.3 }),
        createSceneObject('cutting-board', { id: 'nrd-board', x: 0.72, y: 0.925, z: 0.45, rotation: 25 }),
        // ——— на столешницах ———
        createSceneObject('kettle', {
          id: 'nrd-kettle',
          x: -0.85,
          y: 0.925,
          z: -2.25,
          parts: { body: { color: '#E8E6E1' }, base: { color: '#262626' }, handle: { color: '#262626' } },
        }),
        createSceneObject('coffee-machine', {
          id: 'nrd-coffee',
          x: -0.25,
          y: 0.925,
          z: -2.25,
          parts: { body: { color: '#262626' }, front: { color: '#9EA3A8' }, tray: { color: '#3A3A3A' } },
        }),
        createSceneObject('spice-jars', { id: 'nrd-spices', x: -2.2, y: 0.925, z: -1.9, scale: 0.9, rotation: 90 }),
        createSceneObject('cutting-board', { id: 'nrd-board-left', x: -2.2, y: 0.925, z: -1.15, rotation: 90 }),
        createSceneObject('plant-pot', {
          id: 'nrd-herb-left',
          x: -2.2,
          y: 0.925,
          z: -0.55,
          scale: 0.8,
          parts: { pot: { color: '#4E7A51', textureId: 'concrete' }, leaves: { color: '#5B7056' } },
        }),
        // ——— открытые полки на стене ———
        createSceneObject('wall-shelf', {
          id: 'nrd-shelf-1',
          x: 1.9,
          y: 1.95,
          wall: 'back',
          parts: { board: { color: '#C89D66', textureId: 'oak' }, brackets: { color: '#262626' } },
        }),
        createSceneObject('plant-pot', {
          id: 'nrd-herb',
          x: 1.9,
          y: 1.98,
          z: -2.34,
          scale: 0.8,
          parts: { pot: { color: '#4E7A51', textureId: 'concrete' }, leaves: { color: '#5B7056' } },
        }),
        createSceneObject('window-classic', {
          id: 'nrd-window',
          x: 1.75,
          y: 1.65,
          wall: 'left',
          parts: { frame: { color: '#EFEBE3', textureId: 'ash' }, glass: { color: '#DCE9EE' }, sill: { color: '#E7E2D8' } },
        }),
        createSceneObject('plant-pot', {
          id: 'nrd-plant',
          x: -2.2,
          z: 2.2,
          scale: 1.25,
          parts: { pot: { color: '#B5643A', textureId: 'concrete' }, leaves: { color: '#5B7056' } },
        }),
      ],
    },
  },
  {
    id: 'velora-bathroom',
    name: 'Ванная Velora',
    subtitle: 'Пудрово-шалфейные стены, овальная ванна и латунь',
    accent: '#D98C9C',
    lighting: 'studio',
    snapshot: {
      surfaces: {
        floor: createSurfaceStyle('#F0E7D8', 'tile', {
          texture: { scaleX: 4.4, scaleY: 4.4, bump: 0.12, strength: 0.42 },
        }),
        wallBack: createSurfaceStyle('#A9BC9C', 'plaster', {
          texture: { scaleX: 2.6, scaleY: 2.6, strength: 0.48, bump: 0.14 },
        }),
        wallLeft: createSurfaceStyle('#9BB08A', 'plaster', {
          texture: { scaleX: 2.6, scaleY: 2.6, strength: 0.48, bump: 0.14 },
        }),
      },
      objects: [
        // ——— левая стена: овальная ванна ———
        createSceneObject('bathtub', {
          id: 'vel-tub',
          x: -1.5,
          z: -1.35,
          rotation: 90,
          parts: { body: { color: '#9BB08A' }, water: { color: '#C6DCE2' }, tap: { color: '#E2B44F' } },
        }),
        createSceneObject('bath-mat', {
          id: 'vel-mat',
          x: -1.5,
          z: -0.15,
          scale: 1.15,
          parts: { fabric: { color: '#F2E9DC', textureId: 'linen' } },
        }),
        // ——— задняя стена: тумба, зеркало, этажерка, унитаз ———
        createSceneObject('sink-vanity', {
          id: 'vel-vanity',
          x: -0.2,
          z: -2.2,
          parts: {
            vanity: { color: '#C9A987', textureId: 'oak' },
            basin: { color: '#F2E9DC' },
            tap: { color: '#9EA3A8' },
            handles: { color: '#E2B44F' },
          },
        }),
        createSceneObject('mirror', {
          id: 'vel-mirror',
          x: -0.2,
          y: 1.82,
          wall: 'back',
          parts: { frame: { color: '#9BB08A', textureId: 'ash' }, glass: { color: '#DCE7EA' } },
        }),
        createSceneObject('towel-shelf', {
          id: 'vel-shelf',
          x: 2.2,
          z: -1.8,
          rotation: -90,
          parts: { wood: { color: '#C9A987', textureId: 'oak' }, towels: { color: '#F2E9DC', textureId: 'linen' } },
        }),
        createSceneObject('toilet', {
          id: 'vel-toilet',
          x: 1.0,
          z: -2.15,
          parts: { body: { color: '#F2E9DC' }, seat: { color: '#F2E9DC', textureId: null }, tank: { color: '#E8E6E1' } },
        }),
        // ——— на тумбе и верхней полке этажерки ———
        createSceneObject('soap-dispenser', { id: 'vel-soap', x: -0.62, y: 0.81, z: -2.15, scale: 1.2 }),
        createSceneObject('toothbrush-holder', { id: 'vel-brushes', x: 0.22, y: 0.81, z: -2.15, scale: 1.2 }),
        // Keep the basin clear: small decor sits on the top shelf of vel-shelf.
        createSceneObject('cactus', { id: 'vel-cactus', x: 2.2, y: 1.465, z: -1.8, scale: 0.6 }),
        createSceneObject('candles', { id: 'vel-candles', x: 2.2, y: 1.465, z: -2.0, scale: 0.6 }),
        // ——— декор ———
        createSceneObject('towels-stack', {
          id: 'vel-towels',
          x: 2.25,
          z: 0.2,
          parts: { towels: { color: '#F2E9DC', textureId: 'linen' }, accent: { color: '#9BB08A' } },
        }),
        createSceneObject('laundry-basket', {
          id: 'vel-basket',
          x: -2.15,
          z: 1.4,
          parts: { basket: { color: '#C9A987', textureId: 'oak' }, linen: { color: '#F2E9DC', textureId: 'linen' } },
        }),
        createSceneObject('plant-pot', {
          id: 'vel-plant',
          x: -2.15,
          z: -0.15,
          scale: 1.15,
          parts: { pot: { color: '#B5643A', textureId: 'concrete' }, leaves: { color: '#5B7056' } },
        }),
        createSceneObject('pouf', {
          id: 'vel-pouf',
          x: 0.9,
          z: -1.2,
          parts: { fabric: { color: '#D98C9C', textureId: 'boucle' } },
        }),
        createSceneObject('window-classic', {
          id: 'vel-window',
          x: 1.5,
          y: 1.65,
          wall: 'left',
          parts: { frame: { color: '#F2E9DC', textureId: 'ash' }, glass: { color: '#E4EFEF' }, sill: { color: '#E7DCCB' } },
        }),
      ],
    },
  },
  {
    id: 'kyoto-zen',
    name: 'Японская комната',
    subtitle: 'Татами, сёдзи, низкий стол и сакура',
    accent: '#A82E2E',
    lighting: 'daylight',
    snapshot: {
      surfaces: {
        floor: createSurfaceStyle('#C6B875', 'tatami', {
          texture: { scaleX: 2.6, scaleY: 2.6, bump: 0.18, strength: 0.55 },
        }),
        wallBack: createSurfaceStyle('#F3EFE6', 'plaster', {
          texture: { scaleX: 2.2, scaleY: 2.2, strength: 0.45, bump: 0.1 },
        }),
        wallLeft: createSurfaceStyle('#EDE6D2', 'plaster', {
          texture: { scaleX: 2.2, scaleY: 2.2, strength: 0.45, bump: 0.1 },
        }),
      },
      objects: [
        // ——— сёдзи по двум стенам ———
        createSceneObject('shoji-screen', {
          id: 'kyo-shoji-1',
          x: -1.05,
          y: 1.02,
          wall: 'left',
          parts: { frame: { color: '#4A3324', textureId: 'walnut' }, paper: { color: '#F3EFE6', textureId: 'shoji' } },
        }),
        createSceneObject('shoji-screen', {
          id: 'kyo-shoji-2',
          x: 1.08,
          y: 1.02,
          wall: 'left',
          parts: { frame: { color: '#4A3324', textureId: 'walnut' }, paper: { color: '#F3EFE6', textureId: 'shoji' } },
        }),
        createSceneObject('shoji-screen', {
          id: 'kyo-shoji-3',
          x: -1.55,
          y: 1.02,
          wall: 'back',
          parts: { frame: { color: '#4A3324', textureId: 'walnut' }, paper: { color: '#F3EFE6', textureId: 'shoji' } },
        }),
        // ——— центр: низкий стол, подушки, чайный набор ———
        createSceneObject('low-table', {
          id: 'kyo-table',
          x: 0.25,
          z: 0.15,
          parts: { top: { color: '#4A3324', textureId: 'walnut' }, legs: { color: '#3B322C' } },
        }),
        createSceneObject('tea-set', { id: 'kyo-tea', x: 0.05, y: 0.36, z: 0.1, rotation: 12 }),
        createSceneObject('mug', { id: 'kyo-mug-1', x: 0.55, y: 0.36, z: 0.3, scale: 1.2 }),
        createSceneObject('mug', { id: 'kyo-mug-2', x: 0.5, y: 0.36, z: -0.05, scale: 1.2 }),
        createSceneObject('bowl', { id: 'kyo-bowl', x: 0.3, y: 0.36, z: 0.35, scale: 1.2 }),
        createSceneObject('pillow', {
          id: 'kyo-pillow-1',
          x: -0.7,
          z: 0.15,
          rotation: 8,
          parts: { fabric: { color: '#A82E2E', textureId: 'boucle' }, trim: { color: '#C6B875' } },
        }),
        createSceneObject('pillow', {
          id: 'kyo-pillow-2',
          x: 1.2,
          z: 0.15,
          rotation: -8,
          parts: { fabric: { color: '#A82E2E', textureId: 'boucle' }, trim: { color: '#C6B875' } },
        }),
        createSceneObject('pillow', {
          id: 'kyo-pillow-3',
          x: 0.25,
          z: 1.0,
          rotation: 180,
          parts: { fabric: { color: '#A82E2E', textureId: 'boucle' }, trim: { color: '#C6B875' } },
        }),
        createSceneObject('pillow', {
          id: 'kyo-pillow-4',
          x: 0.25,
          z: -0.7,
          rotation: 0,
          parts: { fabric: { color: '#A82E2E', textureId: 'boucle' }, trim: { color: '#C6B875' } },
        }),
        // ——— декор ———
        createSceneObject('lantern', {
          id: 'kyo-lantern',
          x: 1.7,
          y: 1.98,
          wall: 'back',
          parts: { paper: { color: '#A82E2E' }, frame: { color: '#3B322C' } },
        }),
        createSceneObject('sakura-branch', {
          id: 'kyo-sakura',
          x: -2.05,
          z: -1.85,
          scale: 1.5,
          parts: { vase: { color: '#F3EFE6' }, flowers: { color: '#E7A9B4' }, branches: { color: '#4A3324' } },
        }),
        createSceneObject('dresser', {
          id: 'kyo-cabinet',
          x: 2.15,
          z: -1.85,
          rotation: -90,
          parts: {
            body: { color: '#4A3324', textureId: 'walnut' },
            drawers: { color: '#6E473B', textureId: 'walnut' },
            knobs: { color: '#C6B875' },
            legs: { color: '#3B322C' },
          },
        }),
        createSceneObject('vase-branches', {
          id: 'kyo-vase',
          x: 2.15,
          y: 0.985,
          z: -1.85,
          scale: 0.9,
          parts: { vase: { color: '#5B7056' }, branches: { color: '#8B5E3C' } },
        }),
        createSceneObject('painting', {
          id: 'kyo-scroll',
          x: 0.1,
          y: 1.86,
          wall: 'back',
          scale: 0.85,
          parts: { frame: { color: '#4A3324', textureId: 'walnut' }, canvas: { color: '#F3EFE6', textureId: 'shoji' } },
        }),
        createSceneObject('plant-pot', {
          id: 'kyo-bonsai',
          x: 2.2,
          z: 1.7,
          scale: 1.0,
          parts: { pot: { color: '#4A3324', textureId: 'concrete' }, leaves: { color: '#5B7056' } },
        }),
        createSceneObject('slippers', { id: 'kyo-slippers', x: -0.5, z: 1.2, rotation: 12 }),
        createSceneObject('book-single', { id: 'kyo-book', x: 0.9, z: 0.9, rotation: 30 }),
      ],
    },
  },
]

export const presetById = new Map(roomPresets.map((p) => [p.id, p]))
