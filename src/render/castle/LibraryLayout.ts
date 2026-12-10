// Layout puro (sem DOM) da mobília decorativa da Biblioteca.
// Compartilhado entre o renderizador de detalhes e o coletor de luzes dinâmicas.

export const LIBRARY_TABLE_WIDTH = 96
export const LIBRARY_TABLE_HEIGHT = 60

export interface LibraryTableSpec {
  id: string
  x: number
  y: number
}

/** 2 mesas na ala norte (sob a estante superior) e 2 na ala sul (sobre a estante inferior). */
export const LIBRARY_STUDY_TABLES: readonly LibraryTableSpec[] = [
  { id: 'study_nw', x: -248, y: -155 },
  { id: 'study_ne', x: 102, y: -155 },
  { id: 'study_sw', x: -248, y: 95 },
  { id: 'study_se', x: 102, y: 95 },
]

/** Posição do candelabro dentro do sprite da mesa (px do mundo, escala 2x). */
export const LIBRARY_TABLE_CANDLE_OFFSET = { x: 16, y: 16 } as const

export function getLibraryCandlePositions(): { x: number; y: number }[] {
  return LIBRARY_STUDY_TABLES.map(table => ({
    x: table.x + LIBRARY_TABLE_CANDLE_OFFSET.x,
    y: table.y + LIBRARY_TABLE_CANDLE_OFFSET.y,
  }))
}

export interface FloatingBookSpec {
  x: number
  y: number
  phase: number
  cover: string
}

export const LIBRARY_FLOATING_BOOKS: readonly FloatingBookSpec[] = [
  { x: -230, y: -228, phase: 0, cover: '#7e22ce' },
  { x: -140, y: -236, phase: 2.1, cover: '#1d4ed8' },
  { x: -12, y: -172, phase: 4.2, cover: '#b91c1c' },
]

/** Centro do Atril do Grimório (library_grimoire_lectern). */
export const LIBRARY_LECTERN_CENTER = { x: 38, y: 0 } as const
