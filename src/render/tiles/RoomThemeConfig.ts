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

export type RoomEnclosureKind =
  | 'open_exterior'
  | 'open_courtyard'
  | 'windowed_interior'
  | 'subterranean_aquatic'

export interface RoomVisualTheme {
  roomId: RoomId
  enclosureKind: RoomEnclosureKind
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
    enclosureKind: 'open_courtyard',
    floorStyle: 'cobblestone',
    floorBaseColor: '#3d3a35',
    floorAltColor: '#48443e',
    floorGroutColor: '#292622',
    floorAccentColor: '#4d5e3c',
    wallTopColor: '#57534e',
    wallFaceColor: '#36322e',
    wallTrimColor: '#d97706',
    arenaBorderColor: '#b48a4e',
  },
  dueling_club: {
    roomId: 'dueling_club',
    enclosureKind: 'windowed_interior',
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
    enclosureKind: 'windowed_interior',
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
    enclosureKind: 'windowed_interior',
    floorStyle: 'library_carpet',
    floorBaseColor: '#281c16',
    floorAltColor: '#31221b',
    floorGroutColor: '#19110d',
    floorAccentColor: '#5c3a21',
    wallTopColor: '#4a2c1d',
    wallFaceColor: '#2d1911',
    wallTrimColor: '#b45309',
    arenaBorderColor: '#b45309',
  },
  boss_sanctum: {
    roomId: 'boss_sanctum',
    enclosureKind: 'subterranean_aquatic',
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
    enclosureKind: 'subterranean_aquatic',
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
    enclosureKind: 'open_exterior',
    floorStyle: 'meadow_grass',
    floorBaseColor: '#1e3a29',
    floorAltColor: '#264934',
    floorGroutColor: '#152b1e',
    floorAccentColor: '#fde047',
    wallTopColor: '#2f4b38',
    wallFaceColor: '#1f3526',
    wallTrimColor: '#6b9a7b',
    arenaBorderColor: '#4ade80',
  },
  black_lake_bridge: {
    roomId: 'black_lake_bridge',
    enclosureKind: 'open_exterior',
    floorStyle: 'lake_bridge',
    floorBaseColor: '#3b4252',
    floorAltColor: '#4c566a',
    floorGroutColor: '#2e3440',
    floorAccentColor: '#3f6212',
    wallTopColor: '#5c667a',
    wallFaceColor: '#3b4252',
    wallTrimColor: '#9aa5ba',
    arenaBorderColor: '#d8dee9',
  },
  herbology_greenhouse: {
    roomId: 'herbology_greenhouse',
    enclosureKind: 'open_exterior',
    floorStyle: 'greenhouse_soil',
    floorBaseColor: '#272018',
    floorAltColor: '#32291f',
    floorGroutColor: '#1a1510',
    floorAccentColor: '#34d399',
    wallTopColor: '#2e4a44',
    wallFaceColor: '#1f3530',
    wallTrimColor: '#6ee7b7',
    arenaBorderColor: '#34d399',
  },
  great_hall: {
    roomId: 'great_hall',
    enclosureKind: 'windowed_interior',
    floorStyle: 'great_hall_flagstone',
    floorBaseColor: '#2a2420',
    floorAltColor: '#342c27',
    floorGroutColor: '#1a1613',
    floorAccentColor: '#d97706',
    wallTopColor: '#473d38',
    wallFaceColor: '#2e2724',
    wallTrimColor: '#d4a756',
    arenaBorderColor: '#f59e0b',
  },
  grand_staircase: {
    roomId: 'grand_staircase',
    enclosureKind: 'windowed_interior',
    floorStyle: 'staircase_marble',
    floorBaseColor: '#2b303f',
    floorAltColor: '#363c4f',
    floorGroutColor: '#1b1f2a',
    floorAccentColor: '#cbd5e1',
    wallTopColor: '#4a5166',
    wallFaceColor: '#313647',
    wallTrimColor: '#a8b3c7',
    arenaBorderColor: '#cbd5e1',
  },
  charms_classroom: {
    roomId: 'charms_classroom',
    enclosureKind: 'windowed_interior',
    floorStyle: 'classroom_parquet',
    floorBaseColor: '#33241a',
    floorAltColor: '#3f2d21',
    floorGroutColor: '#211710',
    floorAccentColor: '#38bdf8',
    wallTopColor: '#4a415e',
    wallFaceColor: '#302a40',
    wallTrimColor: '#93c5fd',
    arenaBorderColor: '#38bdf8',
  },
  potions_dungeon: {
    roomId: 'potions_dungeon',
    enclosureKind: 'subterranean_aquatic',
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
    enclosureKind: 'windowed_interior',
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
    enclosureKind: 'windowed_interior',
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
    enclosureKind: 'subterranean_aquatic',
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
    enclosureKind: 'windowed_interior',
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
