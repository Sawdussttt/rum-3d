import { memo, type ComponentType } from 'react'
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
import { extraModels } from './extras'


/** type id from the catalog → procedural model (memoized: no re-render unless props change) */
export const modelRegistry: Record<string, ComponentType> = {
  'window-arched': memo(WindowArched),
  'window-classic': memo(WindowClassic),
  door: memo(Door),
  stairs: memo(SpiralStairs),
  'wall-shelf': memo(WallShelf),

  sofa: memo(Sofa),
  'sofa-corner': memo(SofaCorner),
  'sofa-curved': memo(SofaCurved),
  armchair: memo(Armchair),
  'coffee-table': memo(CoffeeTable),
  'side-table': memo(SideTable),
  bookshelf: Bookshelf,
  fireplace: memo(Fireplace),
  dresser: memo(Dresser),
  'tv-console': TvConsole,

  rug: memo(Rug),
  'rug-round': memo(RugRound),
  pillow: memo(FloorPillow),
  candles: Candles,
  'books-stack': memo(BooksStack),
  'plant-monstera': memo(PlantMonstera),
  'olive-tree': memo(OliveTree),
  'floor-lamp': memo(FloorLamp),
  painting: memo(Painting),
  gramophone: memo(Gramophone),
  cauldron: memo(Cauldron),
  skull: memo(Skull),
  crystals: memo(Crystals),

  ...extraModels,
}
