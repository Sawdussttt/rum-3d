import { useSettingsStore } from '../store/useSettingsStore'

/**
 * Tiny two-language dictionary (RU / EN). Only the strings that are visible
 * before the user dives into the editor are fully translated; the editor
 * itself keeps its Russian labels so the codebase stays readable.
 */
const dict = {
  ru: {
    'app.name': 'Homi',
    'app.fullName': 'Homi 3D Room Builder',
    'menu.moyHomi': 'Мой Homi',
    'menu.settings': 'Настройки',
    'menu.back': 'Вернуться в комнату',
    'menu.about': 'О программе',
    'settings.title': 'Настройки',
    'settings.audio': 'Звук',
    'settings.muted': 'Без звука',
    'settings.soundOn': 'Звук включён',
    'settings.language': 'Язык',
    'settings.russian': 'Русский',
    'settings.english': 'English',
    'settings.music': 'Фоновая музыка',
    'settings.musicHint': 'Спокойный эмбиент-луп, создаёт уют',
    'settings.musicVolume': 'Громкость музыки',
    'settings.sounds': 'Звуки комнаты',
    'settings.soundsHint': 'Камин, котёл, свечи',
    'settings.soundsVolume': 'Громкость звуков',
    'settings.close': 'Закрыть',
    'topbar.save': 'Сохранить',
    'topbar.open': 'Открыть',
    'topbar.png': 'Скачать PNG',
    'topbar.help': 'Справка',
    'topbar.undo': 'Отменить',
    'topbar.redo': 'Повторить',
    'topbar.grid': 'Сетка пола',
    'topbar.camera': 'Сбросить камеру',
    'topbar.mute': 'Выключить звук',
    'topbar.unmute': 'Включить звук',
    'topbar.room': 'Комната',
    'topbar.clearRoom': 'Очистить комнату',
    'tabs.inspector': 'Инспектор',
    'tabs.palettes': 'Палитры',
    'tabs.textures': 'Фактуры',
    'tabs.lighting': 'Свет',
    'catalog.title': 'Каталог',
    'artwork.title': 'Картина',
    'artwork.variations': 'Варианты',
    'artwork.upload': 'Загрузить своё',
    'artwork.readError': 'Не получилось прочитать изображение',
    'artwork.added': 'Фотография добавлена в рамку',
    'artwork.reset': 'Сбросить',
    'artwork.hint': 'Своя фотография ужимается до ~480 px, чтобы не грузить сцену.',
    'photo.warning.title': 'Сжатие фотографии',
    'photo.warning.text': 'Своя фотография ужимается до ~480 px, чтобы не грузить сцену.',
    'photo.warning.hide': 'Больше не показывать',
    'photo.warning.cancel': 'Отмена',
    'photo.warning.continue': 'Продолжить',
    'cropper.title': 'Обрезка фотографии',
    'cropper.hint': 'Перетаскивайте рамок обрезки по фото. Обрезка сохранит пропорции картины.',
    'cropper.size': 'Результат — до {edge} px по большей стороне.',
    'cropper.cancel': 'Отмена',
    'cropper.apply': 'Применить',
    'lighting.title': 'Освещение',
    'common.on': 'Вкл',
    'common.off': 'Выкл',
    'splash.start': 'Начать',
  },
  en: {
    'app.name': 'Homi',
    'app.fullName': 'Homi 3D Room Builder',
    'menu.moyHomi': 'My Homi',
    'menu.settings': 'Settings',
    'menu.back': 'Back to the room',
    'menu.about': 'About',
    'settings.title': 'Settings',
    'settings.audio': 'Sound',
    'settings.muted': 'Muted',
    'settings.soundOn': 'Sound on',
    'settings.language': 'Language',
    'settings.russian': 'Русский',
    'settings.english': 'English',
    'settings.music': 'Background music',
    'settings.musicHint': 'A calm ambient loop for extra cosiness',
    'settings.musicVolume': 'Music volume',
    'settings.sounds': 'Room sounds',
    'settings.soundsHint': 'Fireplace, cauldron, candles',
    'settings.soundsVolume': 'Sound volume',
    'settings.close': 'Close',
    'topbar.save': 'Save',
    'topbar.open': 'Open',
    'topbar.png': 'Download PNG',
    'topbar.help': 'Help',
    'topbar.undo': 'Undo',
    'topbar.redo': 'Redo',
    'topbar.grid': 'Floor grid',
    'topbar.camera': 'Reset camera',
    'topbar.mute': 'Mute',
    'topbar.unmute': 'Unmute',
    'topbar.room': 'Room',
    'topbar.clearRoom': 'Clear room',
    'tabs.inspector': 'Inspector',
    'tabs.palettes': 'Palettes',
    'tabs.textures': 'Textures',
    'tabs.lighting': 'Lighting',
    'catalog.title': 'Catalog',
    'artwork.title': 'Artwork',
    'artwork.variations': 'Variations',
    'artwork.upload': 'Upload your own',
    'artwork.readError': 'Could not read that image',
    'artwork.added': 'Photo added to the frame',
    'artwork.reset': 'Reset',
    'artwork.hint': 'Your photo is downscaled to ~480 px to keep the scene light.',
    'photo.warning.title': 'Photo compression',
    'photo.warning.text': 'Your photo is downscaled to ~480 px to keep the scene light.',
    'photo.warning.hide': "Don't show again",
    'photo.warning.cancel': 'Cancel',
    'photo.warning.continue': 'Continue',
    'cropper.title': 'Crop photo',
    'cropper.hint': 'Drag the crop box over the photo. The crop keeps the painting aspect ratio.',
    'cropper.size': 'Result is up to {edge} px on the long edge.',
    'cropper.cancel': 'Cancel',
    'cropper.apply': 'Apply',
    'lighting.title': 'Lighting',
    'common.on': 'On',
    'common.off': 'Off',
    'splash.start': 'Start',
  },
} as const

export type TranslationKey = keyof (typeof dict)['ru']

/** English names/descriptions for the object catalog (Russian stays in the data). */
export const catalogNamesEn: Record<string, string> = {
  'window-arched': 'Arched window',
  'window-classic': 'Classic window',
  door: 'Door',
  stairs: 'Spiral staircase',
  sofa: 'Sofa',
  'sofa-corner': 'Corner sofa',
  'sofa-curved': 'Curved sofa',
  armchair: 'Armchair',
  'coffee-table': 'Coffee table',
  'side-table': 'Side table',
  bookshelf: 'Bookshelf',
  fireplace: 'Fireplace',
  dresser: 'Dresser',
  'tv-console': 'TV console',
  'wall-shelf': 'Wall shelf',
  rug: 'Rug',
  'rug-round': 'Round rug',
  pillow: 'Pillow',
  candles: 'Candles',
  'books-stack': 'Books',
  'plant-monstera': 'Monstera',
  'olive-tree': 'Olive tree',
  'floor-lamp': 'Floor lamp',
  painting: 'Painting',
  gramophone: 'Gramophone',
  cauldron: 'Cauldron',
  skull: 'Skull',
  crystals: 'Crystals',
  'kitchen-counter': 'Base cabinet',
  'kitchen-wall-cabinet': 'Wall cabinet',
  'desk-lamp': 'Desk lamp',
  'wood-armchair': 'Wooden armchair',
  'shoji-screen': 'Shoji screen',
  lantern: 'Paper lantern',
  plate: 'Plate',
  'tea-set': 'Tea set',
  'fruit-bowl': 'Fruit bowl',
  'towel-shelf': 'Towel shelf',
  'kitchen-sink': 'Kitchen sink',
}

export const catalogDescriptionsEn: Record<string, string> = {
  'window-arched': 'Tall arched window with curtains — a source of daylight',
  'window-classic': 'Rectangular window with muntins',
  door: 'Wooden door with panels and a brass handle',
  stairs: 'Cast-iron column and wooden steps',
  sofa: 'Straight three-seat sofa with cushions',
  'sofa-corner': 'L-shaped sofa for the living room',
  'sofa-curved': 'Soft arc-shaped sofa, japandi style',
  armchair: 'Vintage armchair with a soft back',
  'coffee-table': 'Low table with a wooden top',
  'side-table': 'Small table for tea and candles',
  bookshelf: 'Open bookshelf with books',
  fireplace: 'Stone fireplace with a live fire and mantel',
  dresser: 'Dresser with drawers and brass handles',
  'tv-console': 'Console with a slatted wooden panel',
  'wall-shelf': 'Bracket shelf for small things',
  rug: 'Large rectangular rug with a border',
  'rug-round': 'Soft round rug',
  pillow: 'Decorative floor pillow',
  candles: 'Three candles on a brass tray',
  'books-stack': 'A stack of books and an open volume',
  'plant-monstera': 'Large houseplant in a ceramic pot',
  'olive-tree': 'Slender tree in a planter',
  'floor-lamp': 'Warm floor lamp with a fabric shade',
  painting: 'Painting in a gilded frame',
  gramophone: 'Vintage gramophone with a brass horn',
  cauldron: 'Cauldron with a potion and a magical glow',
  skull: 'Horned skull — an alchemical attribute',
  crystals: 'Growing crystals with a soft glow',
  'kitchen-counter': 'Base cabinet with panel doors and an oak worktop',
  'kitchen-wall-cabinet': 'Wall-mounted cabinet with panel doors',
  'desk-lamp': 'Brass lamp with a green glass shade',
  'wood-armchair': 'Armchair with a wooden frame and leather cushions',
  'shoji-screen': 'Wooden lattice with translucent paper',
  lantern: 'Red paper lantern on a hook',
  plate: 'Small side plate',
  'tea-set': 'Lacquered tray with a teapot and cups',
  'fruit-bowl': 'Bowl of fruit for the island',
  'towel-shelf': 'Open shelf with folded towels',
  'kitchen-sink': 'Rectangular white sink with a chrome mixer',
}

export const presetNamesEn: Record<string, string> = {
  alchemist: "Alchemist's workshop",
  vintage: 'Vintage living room',
  japandi: 'Japandi',
  modern: 'Modern living room',
  detective: 'Vintage detective study',
  'nordic-kitchen': 'Nordic Wood kitchen',
  'velora-bathroom': 'Velora bathroom',
  'kyoto-zen': 'Kyoto zen',
}

/** Translated catalog item name. */
export function catalogName(language: 'ru' | 'en', type: string, fallback: string): string {
  if (language === 'en') return catalogNamesEn[type] ?? fallback
  return fallback
}

export function catalogDescription(language: 'ru' | 'en', type: string, fallback: string): string {
  if (language === 'en') return catalogDescriptionsEn[type] ?? fallback
  return fallback
}

export function presetName(language: 'ru' | 'en', id: string, fallback: string): string {
  if (language === 'en') return presetNamesEn[id] ?? fallback
  return fallback
}

export function translate(
  language: 'ru' | 'en',
  key: TranslationKey,
  vars?: Record<string, string | number>,
): string {
  const template: string = dict[language][key] ?? dict.ru[key] ?? key
  if (!vars) return template
  let text = template
  for (const [name, value] of Object.entries(vars)) {
    text = text.replace(new RegExp(`\\{${name}\\}`, 'g'), String(value))
  }
  return text
}

/** Reactive translator bound to the current language. */
export function useT() {
  const language = useSettingsStore((state) => state.language)
  return (key: TranslationKey, vars?: Record<string, string | number>) => translate(language, key, vars)
}
