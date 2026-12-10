import type { Vector2D } from '../../shared/types'
import { CASTLE_ROOMS } from './CastleRooms'
import type { RoomId } from './RoomTypes'

export interface FastTravelDestination {
  roomId: RoomId
  name: string
  description: string
  secretOnly?: boolean
}

export const FAST_TRAVEL_DESTINATIONS: readonly FastTravelDestination[] = [
  {
    roomId: 'central_courtyard',
    name: CASTLE_ROOMS.central_courtyard.name,
    description: 'Átrio principal com o Mural da Academia e acesso às três alas.',
  },
  {
    roomId: 'dueling_club',
    name: CASTLE_ROOMS.dueling_club.name,
    description: 'Arena de treino e combates do Clube Ranqueado.',
  },
  {
    roomId: 'wand_workshop',
    name: CASTLE_ROOMS.wand_workshop.name,
    description: 'Oficina de refino, despertar, transferência e fusão de varinhas.',
  },
  {
    roomId: 'library',
    name: CASTLE_ROOMS.library.name,
    description: 'Arquivo Celeste e Grimório com anotações de antigos duelistas.',
  },
  {
    roomId: 'boss_sanctum',
    name: CASTLE_ROOMS.boss_sanctum.name,
    description: 'Santuário das Runas Antigas onde repousa o Guardião.',
  },
  {
    roomId: 'secret_chamber',
    name: CASTLE_ROOMS.secret_chamber.name,
    description: 'Câmara secreta com o Altar do Juramento Oculto e tesouro antigo.',
    secretOnly: true,
  },
]

export interface FastTravelContext {
  currentRoomId: RoomId
  discoveredRooms: readonly RoomId[]
  hasActiveEncounter: boolean
}

export function canFastTravelTo(
  targetRoomId: RoomId,
  context: FastTravelContext,
): { allowed: boolean; reason?: string } {
  if (context.hasActiveEncounter) {
    return { allowed: false, reason: 'Não é possível viajar enquanto um combate estiver ativo.' }
  }
  if (targetRoomId === context.currentRoomId) {
    return { allowed: false, reason: 'Você já está nesta sala.' }
  }
  if (!context.discoveredRooms.includes(targetRoomId)) {
    return { allowed: false, reason: 'Explore a sala a pé antes de viajar pela lareira.' }
  }
  return { allowed: true }
}

export function getFastTravelSpawnPosition(roomId: RoomId): Vector2D {
  const room = CASTLE_ROOMS[roomId]
  const hearth = room.props.find(prop => prop.kind === 'fast_travel_hearth')
  if (!hearth) return { ...room.spawnPoint }
  const { x, y, width, height } = hearth.bounds
  const centerX = x + width / 2
  const nearBottom = y + height + 68 > room.size.height / 2 - 24
  return {
    x: centerX,
    y: nearBottom ? y - 34 : y + height + 34,
  }
}
