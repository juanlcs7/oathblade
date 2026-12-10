import type { RoomId } from '../../core/world/RoomTypes'

export type RoomFloorStyle =
  | 'cobblestone'
  | 'duel_marble'
  | 'workshop_wood'
  | 'library_carpet'
  | 'obsidian_runic'
  | 'emerald_sanctum'
  | 'meadow_grass'
  | 'lake_bridge'
  | 'greenhouse_soil'
  | 'great_hall_flagstone'
  | 'staircase_marble'
  | 'classroom_parquet'
  | 'dungeon_cobble'
  | 'dorm_ignisval'
  | 'dorm_aethelgard'
  | 'dorm_viperion'
  | 'dorm_terravale'

export interface RoomVisualTheme {
  roomId: RoomId
  floorStyle: RoomFloorStyle
  floorBaseColor: string
  floorAltColor: string
  floorGroutColor: string
  floorAccentColor: string
  wallTopColor: string
  wallFaceColor: string
  wallTrimColor: string
  arenaBorderColor: string
}

export const ROOM_VISUAL_THEMES: Record<RoomId, RoomVisualTheme> = {
  central_courtyard: {
    roomId: 'central_courtyard',
    floorStyle: 'cobblestone',
    floorBaseColor: '#1c2331',
    floorAltColor: '#21293a',
    floorGroutColor: '#111622',
    floorAccentColor: '#2a3b47',
    wallTopColor: '#364152',
    wallFaceColor: '#252e3c',
    wallTrimColor: '#6f8196',
    arenaBorderColor: '#3d5263',
  },
  dueling_club: {
    roomId: 'dueling_club',
    floorStyle: 'duel_marble',
    floorBaseColor: '#1b1f2e',
    floorAltColor: '#212638',
    floorGroutColor: '#121521',
    floorAccentColor: '#b45309',
    wallTopColor: '#353d56',
    wallFaceColor: '#23293d',
    wallTrimColor: '#7783a3',
    arenaBorderColor: '#d97706',
  },
  wand_workshop: {
    roomId: 'wand_workshop',
    floorStyle: 'workshop_wood',
    floorBaseColor: '#271d18',
    floorAltColor: '#2d221c',
    floorGroutColor: '#1a120e',
    floorAccentColor: '#9a3412',
    wallTopColor: '#4c3a32',
    wallFaceColor: '#332621',
    wallTrimColor: '#967661',
    arenaBorderColor: '#b45309',
  },
  library: {
    roomId: 'library',
    floorStyle: 'library_carpet',
    floorBaseColor: '#221916',
    floorAltColor: '#4c1d24',
    floorGroutColor: '#16100e',
    floorAccentColor: '#92400e',
    wallTopColor: '#433852',
    wallFaceColor: '#2d243a',
    wallTrimColor: '#88789e',
    arenaBorderColor: '#b45309',
  },
  boss_sanctum: {
    roomId: 'boss_sanctum',
    floorStyle: 'obsidian_runic',
    floorBaseColor: '#14151f',
    floorAltColor: '#191b28',
    floorGroutColor: '#0d0e15',
    floorAccentColor: '#1e3a5f',
    wallTopColor: '#313545',
    wallFaceColor: '#1f2230',
    wallTrimColor: '#66718a',
    arenaBorderColor: '#2b4c78',
  },
  secret_chamber: {
    roomId: 'secret_chamber',
    floorStyle: 'emerald_sanctum',
    floorBaseColor: '#132220',
    floorAltColor: '#182b28',
    floorGroutColor: '#0d1715',
    floorAccentColor: '#065f46',
    wallTopColor: '#2b433f',
    wallFaceColor: '#1c2d2a',
    wallTrimColor: '#5c8f82',
    arenaBorderColor: '#10b981',
  },
  castle_grounds: {
    roomId: 'castle_grounds',
    floorStyle: 'meadow_grass',
    floorBaseColor: '#182920',
    floorAltColor: '#1e3428',
    floorGroutColor: '#111e17',
    floorAccentColor: '#86efac',
    wallTopColor: '#2d3d35',
    wallFaceColor: '#1e2a24',
    wallTrimColor: '#6b8e7b',
    arenaBorderColor: '#4ade80',
  },
  black_lake_bridge: {
    roomId: 'black_lake_bridge',
    floorStyle: 'lake_bridge',
    floorBaseColor: '#1d2432',
    floorAltColor: '#242d3e',
    floorGroutColor: '#111722',
    floorAccentColor: '#38bdf8',
    wallTopColor: '#334155',
    wallFaceColor: '#1e293b',
    wallTrimColor: '#7dd3fc',
    arenaBorderColor: '#38bdf8',
  },
  herbology_greenhouse: {
    roomId: 'herbology_greenhouse',
    floorStyle: 'greenhouse_soil',
    floorBaseColor: '#221d18',
    floorAltColor: '#2a231c',
    floorGroutColor: '#16120e',
    floorAccentColor: '#34d399',
    wallTopColor: '#2e4a44',
    wallFaceColor: '#1f3530',
    wallTrimColor: '#6ee7b7',
    arenaBorderColor: '#34d399',
  },
  great_hall: {
    roomId: 'great_hall',
    floorStyle: 'great_hall_flagstone',
    floorBaseColor: '#1e1c24',
    floorAltColor: '#26232e',
    floorGroutColor: '#121017',
    floorAccentColor: '#f59e0b',
    wallTopColor: '#3d3547',
    wallFaceColor: '#292331',
    wallTrimColor: '#d4a756',
    arenaBorderColor: '#f59e0b',
  },
  grand_staircase: {
    roomId: 'grand_staircase',
    floorStyle: 'staircase_marble',
    floorBaseColor: '#222634',
    floorAltColor: '#2a3042',
    floorGroutColor: '#151822',
    floorAccentColor: '#cbd5e1',
    wallTopColor: '#41475c',
    wallFaceColor: '#2b3042',
    wallTrimColor: '#94a3b8',
    arenaBorderColor: '#cbd5e1',
  },
  charms_classroom: {
    roomId: 'charms_classroom',
    floorStyle: 'classroom_parquet',
    floorBaseColor: '#251c17',
    floorAltColor: '#2f231c',
    floorGroutColor: '#17110d',
    floorAccentColor: '#38bdf8',
    wallTopColor: '#3d3652',
    wallFaceColor: '#292338',
    wallTrimColor: '#93c5fd',
    arenaBorderColor: '#38bdf8',
  },
  potions_dungeon: {
    roomId: 'potions_dungeon',
    floorStyle: 'dungeon_cobble',
    floorBaseColor: '#141a1d',
    floorAltColor: '#1a2326',
    floorGroutColor: '#0c1012',
    floorAccentColor: '#10b981',
    wallTopColor: '#28363b',
    wallFaceColor: '#1a2428',
    wallTrimColor: '#527078',
    arenaBorderColor: '#10b981',
  },
  dormitory_ignisval: {
    roomId: 'dormitory_ignisval',
    floorStyle: 'dorm_ignisval',
    floorBaseColor: '#261719',
    floorAltColor: '#311d20',
    floorGroutColor: '#180e10',
    floorAccentColor: '#f59e0b',
    wallTopColor: '#542327',
    wallFaceColor: '#38171a',
    wallTrimColor: '#f59e0b',
    arenaBorderColor: '#b91c1c',
  },
  dormitory_aethelgard: {
    roomId: 'dormitory_aethelgard',
    floorStyle: 'dorm_aethelgard',
    floorBaseColor: '#161c2e',
    floorAltColor: '#1d263d',
    floorGroutColor: '#0e1320',
    floorAccentColor: '#cbd5e1',
    wallTopColor: '#24355c',
    wallFaceColor: '#17233d',
    wallTrimColor: '#cbd5e1',
    arenaBorderColor: '#1d4ed8',
  },
  dormitory_viperion: {
    roomId: 'dormitory_viperion',
    floorStyle: 'dorm_viperion',
    floorBaseColor: '#11211c',
    floorAltColor: '#172d26',
    floorGroutColor: '#0a1411',
    floorAccentColor: '#10b981',
    wallTopColor: '#1c3d34',
    wallFaceColor: '#122923',
    wallTrimColor: '#94a3b8',
    arenaBorderColor: '#047857',
  },
  dormitory_terravale: {
    roomId: 'dormitory_terravale',
    floorStyle: 'dorm_terravale',
    floorBaseColor: '#241e16',
    floorAltColor: '#2e261b',
    floorGroutColor: '#17130e',
    floorAccentColor: '#d97706',
    wallTopColor: '#4a3a26',
    wallFaceColor: '#302619',
    wallTrimColor: '#d97706',
    arenaBorderColor: '#d97706',
  },
}

export function getRoomVisualTheme(roomId: RoomId): RoomVisualTheme {
  return ROOM_VISUAL_THEMES[roomId]
}
