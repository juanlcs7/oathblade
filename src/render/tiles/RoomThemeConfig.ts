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
    floorBaseColor: '#2c221c',
    floorAltColor: '#362a22',
    floorGroutColor: '#1b1410',
    floorAccentColor: '#b45309',
    wallTopColor: '#4a433d',
    wallFaceColor: '#292524',
    wallTrimColor: '#d97706',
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
    floorBaseColor: '#1b3826',
    floorAltColor: '#234630',
    floorGroutColor: '#14291c',
    floorAccentColor: '#3f7a4c',
    wallTopColor: '#2f4b38',
    wallFaceColor: '#1f3526',
    wallTrimColor: '#6b9a7b',
    arenaBorderColor: '#4ade80',
  },
  black_lake_bridge: {
    roomId: 'black_lake_bridge',
    enclosureKind: 'open_exterior',
    floorStyle: 'lake_bridge',
    floorBaseColor: '#3a3835',
    floorAltColor: '#45423e',
    floorGroutColor: '#252320',
    floorAccentColor: '#47593a',
    wallTopColor: '#5c5852',
    wallFaceColor: '#3a3733',
    wallTrimColor: '#a89f91',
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
    floorBaseColor: '#2d2a27',
    floorAltColor: '#37332f',
    floorGroutColor: '#1c1917',
    floorAccentColor: '#b45309',
    wallTopColor: '#4b453f',
    wallFaceColor: '#292524',
    wallTrimColor: '#d97706',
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
    floorBaseColor: '#35251b',
    floorAltColor: '#412e22',
    floorGroutColor: '#211610',
    floorAccentColor: '#6b462b',
    wallTopColor: '#4c4452',
    wallFaceColor: '#2c2633',
    wallTrimColor: '#d97706',
    arenaBorderColor: '#38bdf8',
  },
  potions_dungeon: {
    roomId: 'potions_dungeon',
    enclosureKind: 'subterranean_aquatic',
    floorStyle: 'dungeon_cobble',
    floorBaseColor: '#1b222c',
    floorAltColor: '#232c38',
    floorGroutColor: '#11161d',
    floorAccentColor: '#10b981',
    wallTopColor: '#374151',
    wallFaceColor: '#1f2937',
    wallTrimColor: '#059669',
    arenaBorderColor: '#10b981',
  },
  dormitory_ignisval: {
    roomId: 'dormitory_ignisval',
    enclosureKind: 'windowed_interior',
    floorStyle: 'dorm_ignisval',
    floorBaseColor: '#3f2117',
    floorAltColor: '#4e291d',
    floorGroutColor: '#24120c',
    floorAccentColor: '#f59e0b',
    wallTopColor: '#623020',
    wallFaceColor: '#3b1912',
    wallTrimColor: '#f59e0b',
    arenaBorderColor: '#b91c1c',
  },
  dormitory_aethelgard: {
    roomId: 'dormitory_aethelgard',
    enclosureKind: 'windowed_interior',
    floorStyle: 'dorm_aethelgard',
    floorBaseColor: '#1a253b',
    floorAltColor: '#24334f',
    floorGroutColor: '#101829',
    floorAccentColor: '#38bdf8',
    wallTopColor: '#36455e',
    wallFaceColor: '#1c263b',
    wallTrimColor: '#94a3b8',
    arenaBorderColor: '#38bdf8',
  },
  dormitory_viperion: {
    roomId: 'dormitory_viperion',
    enclosureKind: 'subterranean_aquatic',
    floorStyle: 'dorm_viperion',
    floorBaseColor: '#101f1d',
    floorAltColor: '#162b28',
    floorGroutColor: '#091412',
    floorAccentColor: '#10b981',
    wallTopColor: '#1d3632',
    wallFaceColor: '#0f201d',
    wallTrimColor: '#34d399',
    arenaBorderColor: '#10b981',
  },
  dormitory_terravale: {
    roomId: 'dormitory_terravale',
    enclosureKind: 'windowed_interior',
    floorStyle: 'dorm_terravale',
    floorBaseColor: '#3d2c17',
    floorAltColor: '#4d381e',
    floorGroutColor: '#251a0d',
    floorAccentColor: '#eab308',
    wallTopColor: '#664c2a',
    wallFaceColor: '#3d2b15',
    wallTrimColor: '#eab308',
    arenaBorderColor: '#eab308',
  },
  bruma_alta_valley: {
    roomId: 'bruma_alta_valley',
    enclosureKind: 'open_exterior',
    floorStyle: 'meadow_grass',
    floorBaseColor: '#1b2b3e',
    floorAltColor: '#23364d',
    floorGroutColor: '#121e2c',
    floorAccentColor: '#dbeafe',
    wallTopColor: '#334155',
    wallFaceColor: '#1e293b',
    wallTrimColor: '#f59e0b',
    arenaBorderColor: '#38bdf8',
  },
  bruma_alta_tavern_2f: {
    roomId: 'bruma_alta_tavern_2f',
    enclosureKind: 'windowed_interior',
    floorStyle: 'dorm_ignisval',
    floorBaseColor: '#3f2416',
    floorAltColor: '#4e2d1c',
    floorGroutColor: '#26140c',
    floorAccentColor: '#f59e0b',
    wallTopColor: '#5c341d',
    wallFaceColor: '#361e11',
    wallTrimColor: '#fbbf24',
    arenaBorderColor: '#f59e0b',
  },
}

export function getRoomVisualTheme(roomId: RoomId): RoomVisualTheme {
  return ROOM_VISUAL_THEMES[roomId]
}
