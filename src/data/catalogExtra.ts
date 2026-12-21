import type { CatalogItem, ObjectPartDef, PaletteRole } from '../types'
import type { CategoryId, ZoneId } from './taxonomy'

/**
 * Second catalog wave: kitchen & appliances, bathroom, office/vintage and
 * household clutter. Everything is procedural (see three/models/extras.tsx),
 * no external assets.
 */

function part(
  id: string,
  label: string,
  color: string,
  extra: Partial<ObjectPartDef> = {},
): ObjectPartDef {
  return {
    id,
    label,
    color,
    roughness: 0.6,
    metalness: 0,
    role: 'wood' as PaletteRole,
    ...extra,
  }
}

interface ExtraOpts {
  zones: ZoneId[]
  categories: CategoryId[]
  aliases: string[]
}

function item(
  type: string,
  name: string,
  description: string,
  mount: 'floor' | 'wall',
  parts: ObjectPartDef[],
  opts: ExtraOpts,
): CatalogItem {
  return {
    type,
    name,
    description,
    mount,
    parts,
    category: 'furniture',
    zones: opts.zones,
    categories: opts.categories,
    aliases: opts.aliases,
  }
}

const F = (zones: ZoneId[], categories: CategoryId[], aliases: string[]): ExtraOpts => ({
  zones,
  categories,
  aliases,
})

export const extraCatalog: CatalogItem[] = [
  // ———————————————————— Мебель ————————————————————
  item(
    'rocking-chair',
    'Кресло-качалка',
    'Деревянное кресло на полозьях',
    'floor',
    [
      part('wood', 'Дерево', '#8B5E3C', { defaultTextureId: 'oak' }),
      part('seat', 'Сиденье', '#C9A27A', { role: 'upholstery', roughness: 0.85 }),
      part('back', 'Спинка', '#C9A27A', { role: 'upholstery', roughness: 0.85 }),
    ],
    F(['living', 'bedroom', 'zen'], ['furniture'], ['rocking chair', 'качалка']),
  ),
  item(
    'pouf',
    'Пуф',
    'Мягкий круглый пуф',
    'floor',
    [part('fabric', 'Ткань', '#C9A27A', { role: 'upholstery', roughness: 0.9, defaultTextureId: 'boucle' })],
    F(['living', 'bedroom', 'zen', 'decor'], ['furniture', 'textile'], ['pouf', 'пуф', 'ottoman']),
  ),
  item(
    'bar-stool',
    'Барный стул',
    'Высокий стул с круглым сиденьем и подфутником',
    'floor',
    [
      part('seat', 'Сиденье', '#4A3324', { role: 'wood', defaultTextureId: 'walnut' }),
      part('legs', 'Ножки', '#6E473B', { role: 'wood', defaultTextureId: 'oak' }),
    ],
    F(['kitchen'], ['furniture'], ['bar stool', 'барный стул', 'стул']),
  ),
  item(
    'desk',
    'Письменный стол',
    'Дубовый стол с двумя ящиками',
    'floor',
    [
      part('top', 'Столешница', '#8B5E3C', { defaultTextureId: 'oak' }),
      part('body', 'Корпус', '#6E473B', { defaultTextureId: 'oak-aged' }),
      part('handles', 'Ручки', '#E2B44F', { role: 'metal', roughness: 0.3, metalness: 0.85 }),
    ],
    F(['study'], ['furniture'], ['desk', 'письменный стол', 'стол']),
  ),
  item(
    'low-table',
    'Низкий стол',
    'Низкий деревянный стол для дзен-комнаты',
    'floor',
    [
      part('top', 'Столешница', '#4A3324', { defaultTextureId: 'walnut' }),
      part('legs', 'Ножки', '#3B322C'),
    ],
    F(['zen', 'living'], ['furniture'], ['low table', 'низкий стол', 'чайный стол']),
  ),
  item(
    'kitchen-island',
    'Кухонный остров',
    'Остров со столешницей и открытыми полками',
    'floor',
    [
      part('top', 'Столешница', '#E8E6E1', { role: 'stone', defaultTextureId: 'terrazzo' }),
      part('body', 'Корпус', '#C89D66', { defaultTextureId: 'oak' }),
      part('shelf', 'Полки', '#8B5E3C', { defaultTextureId: 'oak-aged' }),
    ],
    F(['kitchen'], ['furniture'], ['kitchen island', 'остров', 'кухонный остров']),
  ),
  item(
    'tall-cabinet',
    'Пенал-шкаф',
    'Узкий высокий шкаф',
    'floor',
    [
      part('body', 'Корпус', '#C89D66', { defaultTextureId: 'oak' }),
      part('door', 'Дверца', '#E8E6E1', { role: 'stone' }),
      part('handle', 'Ручка', '#9EA3A8', { role: 'metal', metalness: 0.8, roughness: 0.35 }),
    ],
    F(['bathroom', 'kitchen', 'bedroom'], ['furniture', 'plumbing'], ['tall cabinet', 'пенал', 'шкаф']),
  ),
  item(
    'nightstand',
    'Тумбочка',
    'Ночная тумба с ящиком',
    'floor',
    [
      part('body', 'Корпус', '#6E473B', { defaultTextureId: 'walnut' }),
      part('drawer', 'Ящик', '#8B5E3C', { defaultTextureId: 'oak' }),
      part('knob', 'Ручка', '#E2B44F', { role: 'metal', metalness: 0.85, roughness: 0.3 }),
    ],
    F(['bedroom'], ['furniture'], ['nightstand', 'тумбочка', 'тумба']),
  ),
  item(
    'bed',
    'Кровать',
    'Деревянная кровать с подушками и пледом',
    'floor',
    [
      part('frame', 'Каркас', '#6E473B', { defaultTextureId: 'oak-aged' }),
      part('mattress', 'Матрас', '#F2E9DC', { role: 'upholstery', roughness: 0.9 }),
      part('pillow', 'Подушки', '#FFF3E0', { role: 'upholstery', roughness: 0.9 }),
      part('blanket', 'Плед', '#7A2E2E', { role: 'upholstery', roughness: 0.92, defaultTextureId: 'knit' }),
    ],
    F(['bedroom'], ['furniture', 'textile'], ['bed', 'кровать']),
  ),
  item(
    'card-catalog',
    'Картотека',
    'Деревянная картотека с карточками',
    'floor',
    [
      part('body', 'Корпус', '#6E473B', { defaultTextureId: 'oak-aged' }),
      part('cards', 'Карточки', '#F2E9DC', { role: 'accent' }),
      part('labels', 'Этикетки', '#E2B44F', { role: 'metal', metalness: 0.7, roughness: 0.35 }),
    ],
    F(['study'], ['furniture'], ['card catalog', 'картотека']),
  ),

  // ———————————————————— Техника ————————————————————
  item(
    'fridge',
    'Холодильник',
    'Высокий холодильник из нержавейки',
    'floor',
    [
      part('body', 'Корпус', '#9EA3A8', { role: 'metal', metalness: 0.85, roughness: 0.3 }),
      part('doors', 'Дверцы', '#C7CCD1', { role: 'metal', metalness: 0.7, roughness: 0.35 }),
      part('handles', 'Ручки', '#262626', { role: 'metal', metalness: 0.6, roughness: 0.4 }),
    ],
    F(['kitchen'], ['appliances'], ['fridge', 'холодильник', 'refrigerator']),
  ),
  item(
    'stove',
    'Плита с духовкой',
    'Газовая плита с духовкой и конфорками',
    'floor',
    [
      part('body', 'Корпус', '#262626', { role: 'metal', metalness: 0.6, roughness: 0.4 }),
      part('top', 'Плита', '#3A3A3A', { role: 'metal', metalness: 0.7, roughness: 0.35 }),
      part('oven', 'Духовка', '#9EA3A8', { role: 'metal', metalness: 0.7, roughness: 0.3 }),
      part('knobs', 'Ручки', '#E8E6E1', { role: 'accent' }),
    ],
    F(['kitchen'], ['appliances'], ['stove', 'плита', 'духовка', 'oven', 'cookers']),
  ),
  item(
    'range-hood',
    'Вытяжка',
    'Чёрная наклонная вытяжка',
    'wall',
    [
      part('body', 'Корпус', '#262626', { role: 'metal', metalness: 0.6, roughness: 0.4 }),
      part('filter', 'Фильтр', '#9EA3A8', { role: 'metal', metalness: 0.7, roughness: 0.35 }),
    ],
    F(['kitchen'], ['appliances'], ['range hood', 'вытяжка', 'hood']),
  ),
  item(
    'microwave',
    'Микроволновка',
    'Микроволновая печь',
    'floor',
    [
      part('body', 'Корпус', '#262626', { role: 'metal', metalness: 0.6, roughness: 0.4 }),
      part('door', 'Дверца', '#3A3A3A', { role: 'metal', metalness: 0.5, roughness: 0.25 }),
      part('panel', 'Панель', '#9EA3A8', { role: 'metal', metalness: 0.6, roughness: 0.35 }),
    ],
    F(['kitchen'], ['appliances'], ['microwave', 'микроволновка', 'микроволновая печь']),
  ),
  item(
    'washer',
    'Стиральная машина',
    'Стиральная машина с круглым люком',
    'floor',
    [
      part('body', 'Корпус', '#E8E6E1', { role: 'stone', roughness: 0.35 }),
      part('door', 'Люк', '#262626', { role: 'metal', metalness: 0.7, roughness: 0.25 }),
      part('panel', 'Панель', '#9EA3A8', { role: 'metal', metalness: 0.6, roughness: 0.35 }),
    ],
    F(['bathroom', 'kitchen'], ['appliances'], ['washer', 'стиральная машина', 'washing machine']),
  ),
  item(
    'kettle',
    'Чайник',
    'Электрический чайник',
    'floor',
    [
      part('body', 'Корпус', '#E8E6E1', { role: 'metal', metalness: 0.5, roughness: 0.3 }),
      part('base', 'Подставка', '#262626', { role: 'metal', roughness: 0.4 }),
      part('handle', 'Ручка', '#262626', { roughness: 0.5 }),
    ],
    F(['kitchen'], ['appliances', 'kitchenware'], ['kettle', 'чайник', 'электрочайник']),
  ),
  item(
    'blender',
    'Блендер',
    'Стационарный блендер',
    'floor',
    [
      part('jar', 'Стакан', '#CFE3E6', { role: 'glow', roughness: 0.15 }),
      part('base', 'База', '#262626', { role: 'metal', roughness: 0.4 }),
    ],
    F(['kitchen'], ['appliances'], ['blender', 'блендер']),
  ),
  item(
    'toaster',
    'Тостер',
    'Двухслотовый тостер',
    'floor',
    [
      part('body', 'Корпус', '#C7CCD1', { role: 'metal', metalness: 0.7, roughness: 0.3 }),
      part('slots', 'Слоты', '#262626'),
    ],
    F(['kitchen'], ['appliances'], ['toaster', 'тостер']),
  ),
  item(
    'coffee-machine',
    'Кофемашина',
    'Капсульная кофемашина',
    'floor',
    [
      part('body', 'Корпус', '#262626', { role: 'metal', metalness: 0.6, roughness: 0.35 }),
      part('front', 'Фронт', '#9EA3A8', { role: 'metal', metalness: 0.7, roughness: 0.3 }),
      part('tray', 'Поддон', '#3A3A3A', { role: 'metal', roughness: 0.4 }),
    ],
    F(['kitchen', 'study'], ['appliances'], ['coffee machine', 'кофемашина', 'кофеварка']),
  ),

  // ———————————————————— Ванная ————————————————————
  item(
    'bathtub',
    'Ванна',
    'Овальная ванна с рифлёными боками',
    'floor',
    [
      part('body', 'Корпус', '#A9BDA0', { role: 'stone', roughness: 0.3 }),
      part('water', 'Вода', '#9BB0C4', { role: 'glow', roughness: 0.1 }),
      part('tap', 'Смеситель', '#E2B44F', { role: 'metal', metalness: 0.9, roughness: 0.2 }),
    ],
    F(['bathroom'], ['plumbing'], ['bathtub', 'ванна', 'bath']),
  ),
  item(
    'toilet',
    'Унитаз',
    'Унитаз с деревянной крышкой',
    'floor',
    [
      part('body', 'Корпус', '#F2E9DC', { role: 'stone', roughness: 0.3 }),
      part('seat', 'Крышка', '#C89D66', { role: 'wood', defaultTextureId: 'oak' }),
      part('tank', 'Бачок', '#E8E6E1', { role: 'stone', roughness: 0.35 }),
    ],
    F(['bathroom'], ['plumbing'], ['toilet', 'унитаз']),
  ),
  item(
    'sink-vanity',
    'Раковина с тумбой',
    'Деревянная тумба с раковиной и двумя ящиками',
    'floor',
    [
      part('vanity', 'Тумба', '#8B5E3C', { defaultTextureId: 'oak-aged' }),
      part('basin', 'Раковина', '#F2E9DC', { role: 'stone', roughness: 0.25 }),
      part('tap', 'Смеситель', '#E2B44F', { role: 'metal', metalness: 0.9, roughness: 0.2 }),
      part('handles', 'Ручки', '#E2B44F', { role: 'metal', metalness: 0.85, roughness: 0.3 }),
    ],
    F(['bathroom'], ['plumbing', 'furniture'], ['sink', 'раковина', 'тумба под раковину', 'vanity']),
  ),
  item(
    'mirror',
    'Фигурное зеркало',
    'Зеркало с шалфейной рамой',
    'wall',
    [
      part('frame', 'Рама', '#9BB08A', { role: 'wood', defaultTextureId: 'ash' }),
      part('glass', 'Зеркало', '#DCE7EA', { role: 'glow', roughness: 0.05, metalness: 0.4 }),
    ],
    F(['bathroom', 'bedroom', 'living'], ['plumbing', 'architecture'], ['mirror', 'зеркало']),
  ),
  item(
    'towels-stack',
    'Полотенца',
    'Стопка полотенец',
    'floor',
    [
      part('towels', 'Полотенца', '#F2E9DC', { role: 'upholstery', roughness: 0.95, defaultTextureId: 'linen' }),
      part('accent', 'Акцент', '#9BB08A', { role: 'upholstery', roughness: 0.95 }),
    ],
    F(['bathroom', 'decor'], ['textile'], ['towels', 'полотенца']),
  ),
  item(
    'laundry-basket',
    'Корзина для белья',
    'Плетёная корзина с бельём',
    'floor',
    [
      part('basket', 'Корзина', '#C9A987', { role: 'wood', defaultTextureId: 'oak' }),
      part('linen', 'Бельё', '#F2E9DC', { role: 'upholstery', roughness: 0.95 }),
    ],
    F(['bathroom', 'bedroom'], ['textile', 'plants'], ['laundry basket', 'корзина', 'basket']),
  ),
  item(
    'bath-mat',
    'Коврик для ванной',
    'Коврик с волнистым краем',
    'floor',
    [part('fabric', 'Ткань', '#9BB08A', { role: 'upholstery', roughness: 0.95, defaultTextureId: 'linen' })],
    F(['bathroom'], ['textile'], ['bath mat', 'коврик']),
  ),
  item(
    'soap-dispenser',
    'Дозатор',
    'Дозатор для мыла',
    'floor',
    [
      part('glass', 'Стекло', '#CFE3E6', { role: 'glow', roughness: 0.15 }),
      part('pump', 'Насадка', '#E2B44F', { role: 'metal', metalness: 0.9, roughness: 0.2 }),
    ],
    F(['bathroom', 'kitchen'], ['plumbing', 'kitchenware'], ['soap dispenser', 'дозатор']),
  ),
  item(
    'toothbrush-holder',
    'Стаканчик с щётками',
    'Стаканчик с зубными щётками',
    'floor',
    [
      part('cup', 'Стакан', '#F2E9DC', { role: 'stone', roughness: 0.3 }),
      part('brushes', 'Щётки', '#9BB08A', { role: 'accent', roughness: 0.6 }),
    ],
    F(['bathroom'], ['plumbing'], ['toothbrush', 'щётки', 'зубные щётки']),
  ),

  // ———————————————————— Кабинет / винтаж ————————————————————
  item(
    'globe',
    'Глобус',
    'Глобус на подставке',
    'floor',
    [
      part('sphere', 'Сфера', '#7FA3A8', { role: 'accent', roughness: 0.5 }),
      part('stand', 'Подставка', '#6E473B', { defaultTextureId: 'walnut' }),
      part('ring', 'Кольцо', '#E2B44F', { role: 'metal', metalness: 0.85, roughness: 0.25 }),
    ],
    F(['study'], ['plants', 'furniture'], ['globe', 'глобус']),
  ),
  item(
    'wall-clock',
    'Настенные часы',
    'Круглые часы с деревянным корпусом',
    'wall',
    [
      part('case', 'Корпус', '#6E473B', { defaultTextureId: 'walnut' }),
      part('face', 'Циферблат', '#F2E9DC', { role: 'accent' }),
      part('hands', 'Стрелки', '#3B322C'),
    ],
    F(['study', 'living', 'kitchen'], ['architecture', 'plants'], ['wall clock', 'часы', 'настенные часы', 'clock']),
  ),
  item(
    'typewriter',
    'Пишущая машинка',
    'Винтажная пишущая машинка',
    'floor',
    [
      part('body', 'Корпус', '#2B2B2B', { role: 'metal', metalness: 0.6, roughness: 0.4 }),
      part('keys', 'Клавиши', '#F2E9DC', { role: 'accent' }),
      part('roller', 'Вал', '#3B322C', { role: 'metal', metalness: 0.7, roughness: 0.35 }),
    ],
    F(['study'], ['plants'], ['typewriter', 'пишущая машинка', 'машинка']),
  ),
  item(
    'vintage-phone',
    'Винтажный телефон',
    'Дисковый телефон на подставке',
    'floor',
    [
      part('body', 'Корпус', '#2B2B2B', { role: 'metal', metalness: 0.5, roughness: 0.4 }),
      part('dial', 'Диск', '#E2B44F', { role: 'metal', metalness: 0.85, roughness: 0.25 }),
      part('handset', 'Трубка', '#3B322C'),
    ],
    F(['study', 'living'], ['plants'], ['vintage phone', 'телефон', 'дисковый телефон']),
  ),
  item(
    'blinds',
    'Жалюзи',
    'Горизонтальные жалюзи',
    'wall',
    [
      part('slats', 'Планки', '#E8E6E1', { role: 'wood', defaultTextureId: 'ash' }),
      part('rail', 'Карниз', '#9EA3A8', { role: 'metal', metalness: 0.6, roughness: 0.4 }),
    ],
    F(['study', 'living', 'bedroom', 'zen'], ['architecture'], ['blinds', 'жалюзи']),
  ),
  item(
    'coat-rack',
    'Напольная вешалка',
    'Вешалка с шляпой и плащом',
    'floor',
    [
      part('wood', 'Дерево', '#6E473B', { defaultTextureId: 'oak-aged' }),
      part('hat', 'Шляпа', '#3B322C', { role: 'accent', roughness: 0.8 }),
      part('coat', 'Плащ', '#5A6351', { role: 'upholstery', roughness: 0.9 }),
    ],
    F(['study', 'living', 'bedroom'], ['furniture'], ['coat rack', 'вешалка']),
  ),
  item(
    'radiator',
    'Радиатор',
    'Чугунный радиатор отопления',
    'wall',
    [part('metal', 'Металл', '#D8D3C8', { role: 'metal', metalness: 0.6, roughness: 0.45 })],
    F(['study', 'living', 'bedroom'], ['appliances', 'architecture'], ['radiator', 'радиатор', 'батарея']),
  ),
  item(
    'file-boxes',
    'Коробки и папки',
    'Ступка архивных коробок с папками',
    'floor',
    [
      part('boxes', 'Коробки', '#C9A987', { defaultTextureId: 'kraft' }),
      part('folders', 'Папки', '#5A6351', { role: 'accent', roughness: 0.8 }),
      part('labels', 'Наклейки', '#F2E9DC'),
    ],
    F(['study'], ['plants'], ['file boxes', 'коробки', 'папки', 'архив']),
  ),

  // ———————————————————— Быт и уют ————————————————————
  item(
    'speaker',
    'Колонка',
    'Небольшая колонка',
    'floor',
    [
      part('body', 'Корпус', '#2B2B2B', { role: 'metal', roughness: 0.4 }),
      part('grille', 'Решётка', '#3B322C', { role: 'accent' }),
    ],
    F(['living', 'study', 'decor'], ['appliances'], ['speaker', 'колонка']),
  ),
  item(
    'tv-screen',
    'Экран',
    'Плоский экран на подставке',
    'floor',
    [
      part('frame', 'Корпус', '#262626', { role: 'metal', metalness: 0.5, roughness: 0.35 }),
      part('screen', 'Экран', '#1B2A33', { role: 'glow', roughness: 0.12 }),
      part('stand', 'Подставка', '#3A3A3A', { role: 'metal', metalness: 0.6, roughness: 0.35 }),
    ],
    F(['living', 'bedroom'], ['appliances'], ['tv', 'телевизор', 'экран', 'screen']),
  ),
  item(
    'mug',
    'Кружка',
    'Керамическая кружка',
    'floor',
    [part('ceramic', 'Керамика', '#F2E9DC', { role: 'stone', roughness: 0.3 })],
    F(['kitchen', 'decor', 'study'], ['kitchenware'], ['mug', 'кружка', 'cup']),
  ),
  item(
    'bowl',
    'Миска',
    'Неглубокая миска',
    'floor',
    [part('ceramic', 'Керамика', '#D98C9C', { role: 'stone', roughness: 0.3 })],
    F(['kitchen'], ['kitchenware'], ['bowl', 'миска']),
  ),
  item(
    'cutting-board',
    'Разделочная доска',
    'Деревянная доска',
    'floor',
    [part('wood', 'Дерево', '#C89D66', { defaultTextureId: 'oak' })],
    F(['kitchen'], ['kitchenware'], ['cutting board', 'доска', 'разделочная доска']),
  ),
  item(
    'spice-jars',
    'Банки со специями',
    'Три банки с специями',
    'floor',
    [
      part('jars', 'Банки', '#CFE3E6', { role: 'glow', roughness: 0.15 }),
      part('lids', 'Крышки', '#8B5E3C', { role: 'wood' }),
      part('spices', 'Специи', '#B5643A', { role: 'accent' }),
    ],
    F(['kitchen'], ['kitchenware'], ['spice jars', 'специи', 'банки']),
  ),
  item(
    'photo-frame-small',
    'Фоторамка',
    'Небольшая фоторамка',
    'floor',
    [
      part('frame', 'Рама', '#E2B44F', { role: 'metal', metalness: 0.8, roughness: 0.3 }),
      part('photo', 'Фото', '#DCE7EA', { role: 'accent' }),
    ],
    F(['living', 'bedroom', 'study', 'decor'], ['plants'], ['photo frame', 'фоторамка', 'рамка']),
  ),
  item(
    'plant-pot',
    'Растение в горшке',
    'Небольшое горшечное растение',
    'floor',
    [
      part('pot', 'Горшок', '#B5643A', { role: 'stone', roughness: 0.7 }),
      part('leaves', 'Листья', '#5B7056', { role: 'foliage', roughness: 0.85 }),
    ],
    F(['living', 'bedroom', 'kitchen', 'bathroom', 'zen', 'decor'], ['plants'], ['plant', 'растение', 'горшок', 'pot plant']),
  ),
  item(
    'vase-branches',
    'Ваза с ветвями',
    'Высокая ваза с сухоцветами',
    'floor',
    [
      part('vase', 'Ваза', '#9BB08A', { role: 'stone', roughness: 0.35 }),
      part('branches', 'Ветви', '#8B5E3C', { role: 'foliage', roughness: 0.8 }),
    ],
    F(['living', 'zen', 'decor'], ['plants'], ['vase', 'ваза', 'ветви']),
  ),
  item(
    'sakura-branch',
    'Ветви сакуры',
    'Ветви сакуры в вазе',
    'floor',
    [
      part('vase', 'Ваза', '#F3EFE6', { role: 'stone', roughness: 0.35 }),
      part('flowers', 'Цветы', '#E7A9B4', { role: 'accent', roughness: 0.7 }),
      part('branches', 'Ветви', '#4A3324'),
    ],
    F(['zen', 'decor'], ['plants'], ['sakura', 'сакура', 'цветы']),
  ),
  item(
    'cactus',
    'Кактус',
    'Кактус в горшке',
    'floor',
    [
      part('pot', 'Горшок', '#D98C9C', { role: 'stone', roughness: 0.6 }),
      part('cactus', 'Кактус', '#4E7A51', { role: 'foliage', roughness: 0.8 }),
    ],
    F(['living', 'decor', 'zen'], ['plants'], ['cactus', 'кактус']),
  ),
  item(
    'watering-can',
    'Лейка',
    'Лейка для растений',
    'floor',
    [part('metal', 'Металл', '#9EA3A8', { role: 'metal', metalness: 0.7, roughness: 0.35 })],
    F(['decor', 'living'], ['plants'], ['watering can', 'лейка']),
  ),
  item(
    'pet-bowl',
    'Миски для питомца',
    'Две миски на подставке',
    'floor',
    [
      part('stand', 'Подставка', '#6E473B', { defaultTextureId: 'oak' }),
      part('bowls', 'Миски', '#9EA3A8', { role: 'metal', metalness: 0.6, roughness: 0.35 }),
    ],
    F(['living', 'kitchen', 'decor'], ['plants'], ['pet bowls', 'миски', 'питомец']),
  ),
  item(
    'pet-house',
    'Домик для питомца',
    'Тканый домик для питомца',
    'floor',
    [
      part('body', 'Домик', '#C9A27A', { role: 'upholstery', roughness: 0.95 }),
      part('cushion', 'Подушка', '#7A2E2E', { role: 'upholstery', roughness: 0.95 }),
    ],
    F(['living', 'bedroom'], ['plants', 'textile'], ['pet house', 'домик', 'питомец']),
  ),
  item(
    'robot-vacuum',
    'Робот-пылесос',
    'Круглый робот-пылесос',
    'floor',
    [
      part('body', 'Корпус', '#E8E6E1', { role: 'metal', metalness: 0.5, roughness: 0.3 }),
      part('sensor', 'Датчик', '#262626'),
    ],
    F(['living', 'bedroom', 'decor'], ['appliances'], ['robot vacuum', 'робот-пылесос', 'пылесос']),
  ),
  item(
    'fan',
    'Вентилятор',
    'Небольшой настольный вентилятор',
    'floor',
    [
      part('body', 'Корпус', '#E8E6E1', { role: 'metal', metalness: 0.4, roughness: 0.35 }),
      part('blades', 'Лопасти', '#9EA3A8', { role: 'metal', metalness: 0.5, roughness: 0.3 }),
    ],
    F(['living', 'bedroom', 'study'], ['appliances'], ['fan', 'вентилятор']),
  ),
  item(
    'dumbbells',
    'Гантели',
    'Пара гантелей на стойке',
    'floor',
    [
      part('rack', 'Стойка', '#262626', { role: 'metal', roughness: 0.4 }),
      part('weights', 'Гантели', '#3B322C', { role: 'metal', metalness: 0.7, roughness: 0.35 }),
    ],
    F(['living', 'bedroom'], ['plants'], ['dumbbells', 'гантели', 'гиря']),
  ),
  item(
    'slippers',
    'Тапки',
    'Пара тапочек',
    'floor',
    [part('fabric', 'Ткань', '#C9A27A', { role: 'upholstery', roughness: 0.95 })],
    F(['bedroom', 'bathroom', 'zen'], ['textile'], ['slippers', 'тапки', 'тапочки']),
  ),
  item(
    'book-single',
    'Книга',
    'Одна книга в твёрдом переплёте',
    'floor',
    [
      part('cover', 'Обложка', '#7A2E2E', { role: 'accent', roughness: 0.7 }),
      part('pages', 'Страницы', '#F2E9DC'),
    ],
    F(['study', 'living', 'bedroom', 'zen', 'decor'], ['plants'], ['book', 'книга']),
  ),
  item(
    'kitchen-counter',
    'Кухонная тумба',
    'Г-образный гарнитур с филёнчатыми фасадами и дубовой столешницей',
    'floor',
    [
      part('carcass', 'Корпус', '#C89D66', { defaultTextureId: 'oak' }),
      part('doors', 'Фасады', '#D9BE9A', { defaultTextureId: 'oak' }),
      part('top', 'Столешница', '#8B5E3C', { defaultTextureId: 'walnut' }),
      part('handles', 'Ручки', '#B08A4A', { role: 'metal', metalness: 0.85, roughness: 0.28 }),
    ],
    F(['kitchen'], ['furniture'], ['kitchen counter', 'тумба', 'гарнитур', 'кухонный гарнитур']),
  ),
  item(
    'kitchen-wall-cabinet',
    'Навесной шкаф',
    'Верхний навесной шкаф с филёнчатыми фасадами',
    'wall',
    [
      part('carcass', 'Корпус', '#C89D66', { defaultTextureId: 'oak' }),
      part('doors', 'Фасады', '#D9BE9A', { defaultTextureId: 'oak' }),
      part('handles', 'Ручки', '#B08A4A', { role: 'metal', metalness: 0.85, roughness: 0.28 }),
    ],
    F(['kitchen'], ['furniture'], ['wall cabinet', 'навесной шкаф', 'шкаф']),
  ),
  item(
    'desk-lamp',
    'Настольная лампа',
    'Лампа с латунным основанием и зелёным стеклянным абажуром',
    'floor',
    [
      part('base', 'Латунь', '#E2B44F', { role: 'metal', metalness: 0.9, roughness: 0.25 }),
      part('shade', 'Абажур', '#1F5A4A', { role: 'glow', roughness: 0.25 }),
    ],
    F(['study', 'bedroom'], ['lighting'], ['desk lamp', 'настольная лампа', 'лампа']),
  ),
  item(
    'wood-armchair',
    'Деревянное кресло',
    'Кресло с деревянным каркасом, подлокотниками и кожаными подушками',
    'floor',
    [
      part('wood', 'Дерево', '#6E473B', { defaultTextureId: 'oak-aged' }),
      part('cushion', 'Подушки', '#7A2E2E', { role: 'upholstery', roughness: 0.55, defaultTextureId: 'leather' }),
    ],
    F(['study', 'living'], ['furniture'], ['wooden armchair', 'деревянное кресло', 'кресло']),
  ),
  item(
    'shoji-screen',
    'Перегородка сёдзи',
    'Деревянная решётка с полупрозрачной бумагой',
    'wall',
    [
      part('frame', 'Рама', '#4A3324', { role: 'wood', defaultTextureId: 'walnut' }),
      part('paper', 'Бумага', '#F3EFE6', { role: 'glow', roughness: 0.7, defaultTextureId: 'shoji' }),
    ],
    F(['zen', 'bedroom', 'living'], ['architecture'], ['shoji', 'сёдзи', 'сендзё', 'перегородка', 'ширма']),
  ),
  item(
    'lantern',
    'Бумажный фонарь',
    'Красный бумажный фонарь на крючке',
    'wall',
    [
      part('paper', 'Бумага', '#A82E2E', { role: 'glow', roughness: 0.75 }),
      part('frame', 'Каркас', '#3B322C', { role: 'wood', defaultTextureId: 'walnut' }),
    ],
    F(['zen', 'decor'], ['lighting'], ['lantern', 'фонарь', 'фонарик', 'paper lantern']),
  ),
  item(
    'plate', 'Тарелка', 'Небольшая тарелка', 'floor',
    [part('ceramic', 'Керамика', '#F2E9DC', { role: 'stone', roughness: 0.3 })],
    F(['kitchen', 'zen'], ['kitchenware'], ['plate', 'тарелка']),
  ),
  item(
    'tea-set', 'Чайный набор', 'Поднос с чайником и чашками', 'floor',
    [
      part('wood', 'Поднос', '#4A3324', { defaultTextureId: 'walnut' }),
      part('ceramic', 'Керамика', '#F3EFE6', { role: 'stone', roughness: 0.3 }),
    ],
    F(['zen', 'kitchen', 'study'], ['kitchenware'], ['tea set', 'чайный набор', 'чайник', 'поднос']),
  ),
  item(
    'fruit-bowl', 'Миска с фруктами', 'Миска с фруктами для острова', 'floor',
    [
      part('bowl', 'Миска', '#9BB08A', { role: 'stone', roughness: 0.35 }),
      part('fruit', 'Фрукты', '#D98C4A', { role: 'accent', roughness: 0.5 }),
    ],
    F(['kitchen'], ['kitchenware'], ['fruit bowl', 'фрукты', 'миска с фруктами']),
  ),
  item(
    'towel-shelf', 'Этажерка с полотенцами', 'Открытая этажерка со сложенными полотенцами', 'floor',
    [
      part('wood', 'Дерево', '#C9A987', { role: 'wood', defaultTextureId: 'oak' }),
      part('towels', 'Полотенца', '#F2E9DC', { role: 'upholstery', roughness: 0.95, defaultTextureId: 'linen' }),
    ],
    F(['bathroom'], ['furniture', 'textile'], ['towel shelf', 'этажерка', 'полотенца']),
  ),
  item(
    'kitchen-sink',
    'Кухонная мойка',
    'Прямоугольная белая мойка с хромированным смесителем',
    'floor',
    [
      part('basin', 'Мойка', '#F2E9DC', { role: 'stone', roughness: 0.28 }),
      part('tap', 'Смеситель', '#9EA3A8', { role: 'metal', metalness: 0.9, roughness: 0.2 }),
    ],
    F(['kitchen'], ['furniture', 'kitchenware'], ['kitchen sink', 'мойка', 'раковина']),
  ),
]
