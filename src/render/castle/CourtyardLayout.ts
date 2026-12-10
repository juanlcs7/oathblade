import type { AcademyHouseId } from '../../core/character/HouseSystem'

// Layout puro (sem DOM) do Pátio Central. Todas as posições respeitam as saídas,
// props (Mural, Monitor, Lareira, Tocha) e o colisor da fonte em CastleRooms.ts.

export const COURTYARD_FOUNTAIN_CENTER = { x: 0, y: 0 } as const

export const COURTYARD_LANTERNS: readonly { x: number; y: number }[] = [
  { x: -68, y: -310 },
  { x: 68, y: -310 },
  { x: -68, y: 320 },
  { x: 68, y: 320 },
  { x: -320, y: -68 },
  { x: -320, y: 68 },
  { x: 320, y: -68 },
  { x: 320, y: 68 },
]

export interface CourtyardBench {
  x: number
  y: number
  orientation: 'horizontal' | 'vertical'
}

export const COURTYARD_BENCHES: readonly CourtyardBench[] = [
  { x: -228, y: 92, orientation: 'horizontal' },
  { x: 172, y: 92, orientation: 'horizontal' },
  { x: -264, y: -28, orientation: 'vertical' },
  { x: 248, y: -28, orientation: 'vertical' },
]

export const COURTYARD_TREES: readonly { x: number; y: number; seed: number }[] = [
  { x: -560, y: -240, seed: 11 },
  { x: 560, y: -240, seed: 23 },
  { x: -540, y: 250, seed: 37 },
  { x: 440, y: 150, seed: 51 },
]

export const COURTYARD_BEDS: readonly { x: number; y: number; seed: number }[] = [
  { x: -640, y: -460, seed: 3 },
  { x: 480, y: -460, seed: 9 },
  { x: -640, y: 350, seed: 15 },
]

export const COURTYARD_BANNERS: readonly { x: number; houseId: AcademyHouseId }[] = [
  { x: -250, houseId: 'ignisval' },
  { x: -150, houseId: 'aethelgard' },
  { x: 150, houseId: 'viperion' },
  { x: 250, houseId: 'terravale' },
]
