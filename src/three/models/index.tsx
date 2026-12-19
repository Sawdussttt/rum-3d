import type { ComponentType } from 'react'
import { Door, SpiralStairs, WallShelf, WindowArched, WindowClassic } from './architecture'
import { Armchair, FloorPillow, Sofa, SofaCorner, SofaCurved } from './seating'
import { Bookshelf, CoffeeTable, Dresser, Fireplace, SideTable, TvConsole } from './storage'
import {
  BooksStack,
  Candles,
  Cauldron,
  Crystals,
  FloorLamp,
  Gramophone,
  OliveTree,
  Painting,
  PlantMonstera,
  Rug,
  RugRound,
  Skull,
} from './decor'

/** type id from the catalog → procedural model */
export const modelRegistry: Record<string, ComponentType> = {
  'window-arched': WindowArched,
  'window-classic': WindowClassic,
  door: Door,
  stairs: SpiralStairs,
  'wall-shelf': WallShelf,

  sofa: Sofa,
  'sofa-corner': SofaCorner,
  'sofa-curved': SofaCurved,
  armchair: Armchair,
  'coffee-table': CoffeeTable,
  'side-table': SideTable,
  bookshelf: Bookshelf,
  fireplace: Fireplace,
  dresser: Dresser,
  'tv-console': TvConsole,

  rug: Rug,
  'rug-round': RugRound,
  pillow: FloorPillow,
  candles: Candles,
  'books-stack': BooksStack,
  'plant-monstera': PlantMonstera,
  'olive-tree': OliveTree,
  'floor-lamp': FloorLamp,
  painting: Painting,
  gramophone: Gramophone,
  cauldron: Cauldron,
  skull: Skull,
  crystals: Crystals,
}
