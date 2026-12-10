import type { RoomId } from '../../core/world/RoomTypes'

export type RoomFloorStyle =
  | 'cobblestone'
  | 'duel_marble'
  | 'workshop_wood'
  | 'library_carpet'
  | 'obsidian_runic'
  | 'emerald_sanctum'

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
}

export function getRoomVisualTheme(roomId: RoomId): RoomVisualTheme {
  return ROOM_VISUAL_THEMES[roomId]
}
