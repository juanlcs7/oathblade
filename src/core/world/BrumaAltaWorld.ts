import type { Rect, Size } from '../../shared/types'
import type { WallCollider } from '../physics/Collision'
import type { InteractiveProp } from './RoomTypes'

export const BRUMA_ALTA_SIZE: Size = { width: 4400, height: 2200 }
export const BRUMA_TAVERN_2F_SIZE: Size = { width: 920, height: 680 }

export type BrumaAltaSubRegionId =
  | 'pine_hills_trail'
  | 'bruma_alta_square'
  | 'boar_alley_mansion_trail'

export interface BrumaAltaSubRegion {
  id: BrumaAltaSubRegionId
  name: string
  subtitle: string
  bounds: Rect
}

export const BRUMA_ALTA_SUB_REGIONS: readonly BrumaAltaSubRegion[] = [
  {
    id: 'pine_hills_trail',
    name: 'Trilha das Colinas & Pinheiros',
    subtitle: 'Estrada do Vale · Mirante do Lago',
    bounds: { x: -2200, y: -1100, width: 1520, height: 2200 },
  },
  {
    id: 'bruma_alta_square',
    name: 'Praça Central de Bruma-Alta',
    subtitle: 'Rua Principal · Vitrines & Coreto',
    bounds: { x: -680, y: -1100, width: 1660, height: 2200 },
  },
  {
    id: 'boar_alley_mansion_trail',
    name: 'Viela do Javali & Trilha da Mansão Uivante',
    subtitle: 'Estalagem Clandestina · Colina Sombria',
    bounds: { x: 980, y: -1100, width: 1220, height: 2200 },
  },
]

export type WalkInBuildingId =
  | 'three_cauldrons'
  | 'moon_honey_sweets'
  | 'gear_and_rune'
  | 'one_eyed_boar'

export interface WalkInBuildingZone {
  id: WalkInBuildingId
  name: string
  signKind: 'cauldron' | 'sweets' | 'gear' | 'boar'
  bounds: Rect
  doorSide: 'south' | 'north' | 'west' | 'east'
  doorGapStart: number
  doorGapWidth: number
  wallThickness: number
  roofColor: string
  accentColor: string
  chimneyPos: { x: number; y: number }
}

export const BRUMA_ALTA_WALK_IN_BUILDINGS: readonly WalkInBuildingZone[] = [
  {
    id: 'three_cauldrons',
    name: 'Taverna dos Três Caldeirões',
    signKind: 'cauldron',
    bounds: { x: -540, y: -620, width: 480, height: 340 },
    doorSide: 'south',
    doorGapStart: -336,
    doorGapWidth: 72,
    wallThickness: 18,
    roofColor: '#3b241c',
    accentColor: '#f59e0b',
    chimneyPos: { x: -160, y: -600 },
  },
  {
    id: 'moon_honey_sweets',
    name: 'Confeitaria Lua de Mel',
    signKind: 'sweets',
    bounds: { x: 140, y: -500, width: 300, height: 220 },
    doorSide: 'south',
    doorGapStart: 254,
    doorGapWidth: 72,
    wallThickness: 18,
    roofColor: '#2d6a5d',
    accentColor: '#f472b6',
    chimneyPos: { x: 390, y: -480 },
  },
  {
    id: 'gear_and_rune',
    name: 'Oficina Engrenagem & Runa',
    signKind: 'gear',
    bounds: { x: -340, y: 240, width: 320, height: 220 },
    doorSide: 'north',
    doorGapStart: -216,
    doorGapWidth: 72,
    wallThickness: 18,
    roofColor: '#1e3a4c',
    accentColor: '#38bdf8',
    chimneyPos: { x: -70, y: 260 },
  },
  {
    id: 'one_eyed_boar',
    name: 'Estalagem do Javali Caolho',
    signKind: 'boar',
    bounds: { x: 1220, y: 180, width: 310, height: 230 },
    doorSide: 'west',
    doorGapStart: 260,
    doorGapWidth: 72,
    wallThickness: 18,
    roofColor: '#292226',
    accentColor: '#ef4444',
    chimneyPos: { x: 1480, y: 205 },
  },
]

export const BRUMA_ALTA_LAMPS: readonly { x: number; y: number; color: string; phase: number }[] = [
  { x: -1920, y: -96, color: '#fbbf24', phase: 0.2 },
  { x: -1560, y: 112, color: '#fbbf24', phase: 0.9 },
  { x: -1200, y: -116, color: '#fbbf24', phase: 1.6 },
  { x: -840, y: 108, color: '#fbbf24', phase: 2.3 },
  { x: -490, y: -246, color: '#f59e0b', phase: 0.6 },
  { x: -100, y: -246, color: '#f59e0b', phase: 1.4 },
  { x: 290, y: -246, color: '#f472b6', phase: 2.1 },
  { x: 640, y: -140, color: '#fbbf24', phase: 2.8 },
  { x: -180, y: 205, color: '#38bdf8', phase: 1.1 },
  { x: 420, y: 180, color: '#fbbf24', phase: 1.9 },
  { x: 1180, y: 240, color: '#f97316', phase: 0.4 },
  { x: 1580, y: -280, color: '#a855f7', phase: 2.6 },
]

export function getBrumaAltaSubRegionAt(x: number, y: number): BrumaAltaSubRegion {
  for (const region of BRUMA_ALTA_SUB_REGIONS) {
    const b = region.bounds
    if (x >= b.x && x <= b.x + b.width && y >= b.y && y <= b.y + b.height) {
      return region
    }
  }
  return BRUMA_ALTA_SUB_REGIONS[0]
}

export function getActiveWalkInBuildingIds(x: number, y: number, margin = 12): WalkInBuildingId[] {
  const active: WalkInBuildingId[] = []
  for (const b of BRUMA_ALTA_WALK_IN_BUILDINGS) {
    const r = b.bounds
    if (
      x >= r.x - margin &&
      x <= r.x + r.width + margin &&
      y >= r.y - margin &&
      y <= r.y + r.height + margin
    ) {
      active.push(b.id)
    }
  }
  return active
}

export function createWalkInBuildingWalls(b: WalkInBuildingZone): WallCollider[] {
  const { x, y, width, height } = b.bounds
  const t = b.wallThickness
  const walls: WallCollider[] = []
  const tag = `bruma_building_wall_${b.id}`

  // Parede Norte
  if (b.doorSide === 'north') {
    const leftW = Math.max(8, b.doorGapStart - x)
    const rightX = b.doorGapStart + b.doorGapWidth
    const rightW = Math.max(8, x + width - rightX)
    walls.push({ id: `${b.id}-n1`, bounds: { x, y, width: leftW, height: t }, tag })
    walls.push({ id: `${b.id}-n2`, bounds: { x: rightX, y, width: rightW, height: t }, tag })
  } else {
    walls.push({ id: `${b.id}-n`, bounds: { x, y, width, height: t }, tag })
  }

  // Parede Sul
  if (b.doorSide === 'south') {
    const leftW = Math.max(8, b.doorGapStart - x)
    const rightX = b.doorGapStart + b.doorGapWidth
    const rightW = Math.max(8, x + width - rightX)
    walls.push({ id: `${b.id}-s1`, bounds: { x, y: y + height - t, width: leftW, height: t }, tag })
    walls.push({ id: `${b.id}-s2`, bounds: { x: rightX, y: y + height - t, width: rightW, height: t }, tag })
  } else {
    walls.push({ id: `${b.id}-s`, bounds: { x, y: y + height - t, width, height: t }, tag })
  }

  // Parede Oeste
  if (b.doorSide === 'west') {
    const topH = Math.max(8, b.doorGapStart - y)
    const botY = b.doorGapStart + b.doorGapWidth
    const botH = Math.max(8, y + height - botY)
    walls.push({ id: `${b.id}-w1`, bounds: { x, y, width: t, height: topH }, tag })
    walls.push({ id: `${b.id}-w2`, bounds: { x, y: botY, width: t, height: botH }, tag })
  } else {
    walls.push({ id: `${b.id}-w`, bounds: { x, y, width: t, height }, tag })
  }

  // Parede Leste
  if (b.doorSide === 'east') {
    const topH = Math.max(8, b.doorGapStart - y)
    const botY = b.doorGapStart + b.doorGapWidth
    const botH = Math.max(8, y + height - botY)
    walls.push({ id: `${b.id}-e1`, bounds: { x: x + width - t, y, width: t, height: topH }, tag })
    walls.push({ id: `${b.id}-e2`, bounds: { x: x + width - t, y: botY, width: t, height: botH }, tag })
  } else {
    walls.push({ id: `${b.id}-e`, bounds: { x: x + width - t, y, width: t, height }, tag })
  }

  return walls
}

export function buildBrumaAltaWalls(): WallCollider[] {
  const halfW = BRUMA_ALTA_SIZE.width / 2
  const halfH = BRUMA_ALTA_SIZE.height / 2
  const t = 24
  const walls: WallCollider[] = [
    { id: 'north', bounds: { x: -halfW, y: -halfH, width: BRUMA_ALTA_SIZE.width, height: t } },
    { id: 'south', bounds: { x: -halfW, y: halfH - t, width: BRUMA_ALTA_SIZE.width, height: t } },
    { id: 'west', bounds: { x: -halfW, y: -halfH, width: t, height: BRUMA_ALTA_SIZE.height } },
    { id: 'east', bounds: { x: halfW - t, y: -halfH, width: t, height: BRUMA_ALTA_SIZE.height } },
  ]

  // 4 estabelecimentos walk-in com paredes perimetrais e vãos de porta reais
  for (const building of BRUMA_ALTA_WALK_IN_BUILDINGS) {
    walls.push(...createWalkInBuildingWalls(building))
  }

  // Pinheiros escoceses nevados (3 tamanhos) ladeando a estrada e colinas
  const pines: Array<{ id: string; x: number; y: number; s: number; tag: string }> = [
    { id: 'pine-1', x: -1960, y: -380, s: 84, tag: 'bruma_pine_lg' },
    { id: 'pine-2', x: -1720, y: -440, s: 72, tag: 'bruma_pine_md' },
    { id: 'pine-3', x: -1440, y: -360, s: 84, tag: 'bruma_pine_lg' },
    { id: 'pine-4', x: -1120, y: -420, s: 64, tag: 'bruma_pine_sm' },
    { id: 'pine-5', x: -1880, y: 260, s: 84, tag: 'bruma_pine_lg' },
    { id: 'pine-6', x: -1520, y: 340, s: 72, tag: 'bruma_pine_md' },
    { id: 'pine-7', x: -1160, y: 290, s: 84, tag: 'bruma_pine_lg' },
    { id: 'pine-8', x: -840, y: 360, s: 64, tag: 'bruma_pine_sm' },
    { id: 'pine-9', x: 640, y: -520, s: 84, tag: 'bruma_pine_lg' },
    { id: 'pine-10', x: 860, y: -420, s: 72, tag: 'bruma_pine_md' },
    { id: 'pine-11', x: 760, y: 360, s: 84, tag: 'bruma_pine_lg' },
    { id: 'pine-12', x: 1120, y: -540, s: 84, tag: 'bruma_pine_lg' },
    { id: 'pine-13', x: 1460, y: -620, s: 72, tag: 'bruma_pine_md' },
    { id: 'pine-14', x: 1860, y: -220, s: 84, tag: 'bruma_pine_lg' },
    { id: 'pine-15', x: 1720, y: 360, s: 72, tag: 'bruma_pine_md' },
  ]
  for (const p of pines) {
    walls.push({ id: p.id, bounds: { x: p.x, y: p.y, width: p.s, height: p.s }, tag: p.tag })
  }

  // Poço central de pedra na Praça de Bruma-Alta & fachada da Mansão Uivante ao nordeste
  walls.push({ id: 'bruma-well', bounds: { x: 260, y: -36, width: 72, height: 72 }, tag: 'bruma_well' })
  walls.push({ id: 'bruma-mansion', bounds: { x: 1620, y: -640, width: 340, height: 210 }, tag: 'bruma_haunted_mansion' })

  return walls
}

export function buildBrumaAltaProps(): InteractiveProp[] {
  return [
    // Lareira Arcana dentro da Taverna dos Três Caldeirões (amplo espaço livre à esquerda)
    {
      id: 'bruma_tavern_hearth',
      kind: 'fast_travel_hearth',
      label: 'Lareira de Viagem Rápida',
      bounds: { x: -252, y: -586, width: 56, height: 34 },
      interactRadius: 84,
    },
    // 1. Estalajadeira Clara — Taverna dos Três Caldeirões
    {
      id: 'bruma_shop_cauldrons',
      kind: 'village_merchant',
      shopId: 'tres_caldeiroes',
      label: 'Estalajadeira Clara (Três Caldeirões)',
      bounds: { x: -492, y: -560, width: 38, height: 96 },
      interactRadius: 88,
      solid: true,
    },
    // Cadeiras interativas do térreo da Taverna
    {
      id: 'tavern_seat_1f_a',
      kind: 'tavern_seat',
      label: 'Sentar na Mesa da Taverna',
      bounds: { x: -420, y: -420, width: 28, height: 28 },
      interactRadius: 56,
      solid: false,
      seatFacingAngle: 0,
    },
    {
      id: 'tavern_seat_1f_b',
      kind: 'tavern_seat',
      label: 'Sentar na Mesa da Taverna',
      bounds: { x: -230, y: -420, width: 28, height: 28 },
      interactRadius: 56,
      solid: false,
      seatFacingAngle: Math.PI,
    },
    {
      id: 'tavern_seat_1f_c',
      kind: 'tavern_seat',
      label: 'Sentar perto da Lareira',
      bounds: { x: -160, y: -450, width: 28, height: 28 },
      interactRadius: 56,
      solid: false,
      seatFacingAngle: -Math.PI / 2,
    },
    // 2. Mestre Ambrosio — Confeitaria Lua de Mel
    {
      id: 'bruma_shop_sweets',
      kind: 'village_merchant',
      shopId: 'confeitaria_lua_de_mel',
      label: 'Mestre Ambrosio (Confeitaria Lua de Mel)',
      bounds: { x: 224, y: -458, width: 132, height: 36 },
      interactRadius: 88,
      solid: true,
    },
    // 3. Artífice Vespera — Oficina Engrenagem & Runa
    {
      id: 'bruma_shop_gear',
      kind: 'village_merchant',
      shopId: 'oficina_engrenagem_runa',
      label: 'Artífice Vespera (Engrenagem & Runa)',
      bounds: { x: -246, y: 396, width: 132, height: 36 },
      interactRadius: 88,
      solid: true,
    },
    // 4. Velho Gorin — Estalagem do Javali Caolho
    {
      id: 'bruma_shop_boar',
      kind: 'village_merchant',
      shopId: 'estalagem_javali_caolho',
      label: 'Velho Gorin (Javali Caolho)',
      bounds: { x: 1384, y: 240, width: 96, height: 112 },
      interactRadius: 88,
      solid: true,
    },
    // Marco da Mansão Uivante
    {
      id: 'bruma_mansion_shrine',
      kind: 'npc',
      label: 'Portão da Mansão Uivante',
      bounds: { x: 1756, y: -414, width: 68, height: 32 },
      interactRadius: 92,
      solid: false,
      dialogueLines: [
        'O vento uiva através das tábuas seladas da Mansão Uivante. Runas antigas tremeluzem no portão de ferro.',
        'Sussurro do Vale: "Apenas bruxos de alta patente suportam o frio desta colina."',
      ],
    },
    // Pistas de Missões Interativas em Bruma-Alta
    {
      id: 'clue_tavern_order_note',
      kind: 'quest_clue',
      label: 'Bilhete da Encomenda (Três Caldeirões)',
      bounds: { x: -446, y: -512, width: 28, height: 28 },
      interactRadius: 76,
      solid: false,
    },
    {
      id: 'clue_bruma_spices',
      kind: 'quest_clue',
      label: 'Caixa de Especiarias Lunares',
      bounds: { x: 102, y: -332, width: 32, height: 28 },
      interactRadius: 80,
      solid: false,
    },
  ]
}

export function buildTavern2fWalls(): WallCollider[] {
  const halfW = BRUMA_TAVERN_2F_SIZE.width / 2
  const halfH = BRUMA_TAVERN_2F_SIZE.height / 2
  const t = 24
  return [
    { id: 'north', bounds: { x: -halfW, y: -halfH, width: BRUMA_TAVERN_2F_SIZE.width, height: t } },
    { id: 'south', bounds: { x: -halfW, y: halfH - t, width: BRUMA_TAVERN_2F_SIZE.width, height: t } },
    { id: 'west', bounds: { x: -halfW, y: -halfH, width: t, height: BRUMA_TAVERN_2F_SIZE.height } },
    { id: 'east', bounds: { x: halfW - t, y: -halfH, width: t, height: BRUMA_TAVERN_2F_SIZE.height } },
    // Cabines VIP de madeira & mesas do mezanino
    { id: 'tavern2f-table-nw', bounds: { x: -330, y: -170, width: 88, height: 54 }, tag: 'tavern_table' },
    { id: 'tavern2f-table-ne', bounds: { x: 242, y: -170, width: 88, height: 54 }, tag: 'tavern_table' },
    { id: 'tavern2f-table-sw', bounds: { x: -330, y: 120, width: 88, height: 54 }, tag: 'tavern_table' },
  ]
}

export function buildTavern2fProps(): InteractiveProp[] {
  return [
    {
      id: 'tavern2f_hearth',
      kind: 'fast_travel_hearth',
      label: 'Lareira de Viagem Rápida',
      bounds: { x: -28, y: -286, width: 56, height: 34 },
      interactRadius: 84,
    },
    {
      id: 'tavern2f_bard',
      kind: 'npc',
      label: 'Bardo Alaric (Alaúde)',
      bounds: { x: 260, y: -260, width: 40, height: 40 },
      interactRadius: 84,
      solid: true,
      dialogueLines: [
        'Bardo Alaric dedilha uma melodia celta suave no alaúde enquanto a neve cai lá fora.',
        '"Sente-se em uma das cabines VIP do mezanino para recuperar suas energias, jovem bruxo!"',
      ],
    },
    {
      id: 'tavern2f_seat_nw',
      kind: 'tavern_seat',
      label: 'Sentar na Cabine VIP Oeste',
      bounds: { x: -300, y: -102, width: 28, height: 28 },
      interactRadius: 56,
      solid: false,
      seatFacingAngle: -Math.PI / 2,
    },
    {
      id: 'tavern2f_seat_ne',
      kind: 'tavern_seat',
      label: 'Sentar na Cabine VIP Leste',
      bounds: { x: 272, y: -102, width: 28, height: 28 },
      interactRadius: 56,
      solid: false,
      seatFacingAngle: -Math.PI / 2,
    },
    {
      id: 'tavern2f_seat_sw',
      kind: 'tavern_seat',
      label: 'Sentar na Varanda Interna',
      bounds: { x: -300, y: 186, width: 28, height: 28 },
      interactRadius: 56,
      solid: false,
      seatFacingAngle: -Math.PI / 2,
    },
  ]
}
