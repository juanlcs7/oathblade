import type { Vector2D } from '../../shared/types'
import { ACADEMY_HOUSES, type AcademyHouseId } from '../character/HouseSystem'
import { CASTLE_ROOMS } from './CastleRooms'
import type { CastleFloorId, RoomId } from './RoomTypes'

export interface FastTravelDestination {
  roomId: RoomId
  name: string
  floorId: CastleFloorId
  zoneLabel: string
  description: string
  secretOnly?: boolean
  houseId?: AcademyHouseId
}

export interface FloorFastTravelGroup {
  floorId: CastleFloorId
  floorLabel: string
  destinations: Array<FastTravelDestination & { isPlayerHouseDormitory: boolean }>
}

export const FLOOR_DISPLAY_ORDER: readonly { floorId: CastleFloorId; label: string }[] = [
  { floorId: 'second_floor', label: '2º Andar' },
  { floorId: 'first_floor', label: '1º Andar' },
  { floorId: 'ground_floor', label: 'Térreo' },
  { floorId: 'dungeons', label: 'Masmorras' },
  { floorId: 'grounds', label: 'Área Externa' },
]

export const FAST_TRAVEL_DESTINATIONS: readonly FastTravelDestination[] = [
  {
    roomId: 'dormitory_ignisval',
    name: CASTLE_ROOMS.dormitory_ignisval.name,
    floorId: CASTLE_ROOMS.dormitory_ignisval.floorId,
    zoneLabel: CASTLE_ROOMS.dormitory_ignisval.zoneLabel,
    description: 'Sala Comunal da Casa Ignisval na Torre Leste com lareira e Baú Pessoal.',
    houseId: 'ignisval',
  },
  {
    roomId: 'dormitory_aethelgard',
    name: CASTLE_ROOMS.dormitory_aethelgard.name,
    floorId: CASTLE_ROOMS.dormitory_aethelgard.floorId,
    zoneLabel: CASTLE_ROOMS.dormitory_aethelgard.zoneLabel,
    description: 'Sala Comunal da Casa Aethelgard na Torre Oeste sob o céu estrelado.',
    houseId: 'aethelgard',
  },
  {
    roomId: 'grand_staircase',
    name: CASTLE_ROOMS.grand_staircase.name,
    floorId: CASTLE_ROOMS.grand_staircase.floorId,
    zoneLabel: CASTLE_ROOMS.grand_staircase.zoneLabel,
    description: 'Torre monumental que interliga Térreo, 1º Andar, Biblioteca e Masmorras.',
  },
  {
    roomId: 'library',
    name: CASTLE_ROOMS.library.name,
    floorId: CASTLE_ROOMS.library.floorId,
    zoneLabel: CASTLE_ROOMS.library.zoneLabel,
    description: 'Arquivo Celeste e Grimório com anotações de antigos duelistas.',
  },
  {
    roomId: 'charms_classroom',
    name: CASTLE_ROOMS.charms_classroom.name,
    floorId: CASTLE_ROOMS.charms_classroom.floorId,
    zoneLabel: CASTLE_ROOMS.charms_classroom.zoneLabel,
    description: 'Sala de aula com Púlpito de Feitiços que ativa Foco de Estudo (+12% Magia/s).',
  },
  {
    roomId: 'central_courtyard',
    name: CASTLE_ROOMS.central_courtyard.name,
    floorId: CASTLE_ROOMS.central_courtyard.floorId,
    zoneLabel: CASTLE_ROOMS.central_courtyard.zoneLabel,
    description: 'Átrio principal com o Mural da Academia e acesso às três alas.',
  },
  {
    roomId: 'great_hall',
    name: CASTLE_ROOMS.great_hall.name,
    floorId: CASTLE_ROOMS.great_hall.floorId,
    zoneLabel: CASTLE_ROOMS.great_hall.zoneLabel,
    description: 'Salão das quatro Casas iluminado por velas flutuantes e Ampulhetas das Casas.',
  },
  {
    roomId: 'dueling_club',
    name: CASTLE_ROOMS.dueling_club.name,
    floorId: CASTLE_ROOMS.dueling_club.floorId,
    zoneLabel: CASTLE_ROOMS.dueling_club.zoneLabel,
    description: 'Arena de treino e combates do Clube Ranqueado.',
  },
  {
    roomId: 'wand_workshop',
    name: CASTLE_ROOMS.wand_workshop.name,
    floorId: CASTLE_ROOMS.wand_workshop.floorId,
    zoneLabel: CASTLE_ROOMS.wand_workshop.zoneLabel,
    description: 'Oficina de refino, despertar, transferência e fusão de varinhas.',
  },
  {
    roomId: 'dormitory_terravale',
    name: CASTLE_ROOMS.dormitory_terravale.name,
    floorId: CASTLE_ROOMS.dormitory_terravale.floorId,
    zoneLabel: CASTLE_ROOMS.dormitory_terravale.zoneLabel,
    description: 'Sala Comunal aconchegante da Casa Terravale junto à Ala das Estufas.',
    houseId: 'terravale',
  },
  {
    roomId: 'potions_dungeon',
    name: CASTLE_ROOMS.potions_dungeon.name,
    floorId: CASTLE_ROOMS.potions_dungeon.floorId,
    zoneLabel: CASTLE_ROOMS.potions_dungeon.zoneLabel,
    description: 'Laboratório subterrâneo com Caldeirão de Poções restaurador.',
  },
  {
    roomId: 'dormitory_viperion',
    name: CASTLE_ROOMS.dormitory_viperion.name,
    floorId: CASTLE_ROOMS.dormitory_viperion.floorId,
    zoneLabel: CASTLE_ROOMS.dormitory_viperion.zoneLabel,
    description: 'Salão submerso da Casa Viperion sob as águas esmeralda do Lago Negro.',
    houseId: 'viperion',
  },
  {
    roomId: 'boss_sanctum',
    name: CASTLE_ROOMS.boss_sanctum.name,
    floorId: CASTLE_ROOMS.boss_sanctum.floorId,
    zoneLabel: CASTLE_ROOMS.boss_sanctum.zoneLabel,
    description: 'Santuário das Runas Antigas onde repousa o Guardião.',
  },
  {
    roomId: 'secret_chamber',
    name: CASTLE_ROOMS.secret_chamber.name,
    floorId: CASTLE_ROOMS.secret_chamber.floorId,
    zoneLabel: CASTLE_ROOMS.secret_chamber.zoneLabel,
    description: 'Câmara secreta com o Altar do Juramento Oculto e tesouro antigo.',
    secretOnly: true,
  },
  {
    roomId: 'castle_grounds',
    name: CASTLE_ROOMS.castle_grounds.name,
    floorId: CASTLE_ROOMS.castle_grounds.floorId,
    zoneLabel: CASTLE_ROOMS.castle_grounds.zoneLabel,
    description: 'Alamedas externas arborizadas ligando o castelo ao Lago Negro e às Estufas.',
  },
  {
    roomId: 'black_lake_bridge',
    name: CASTLE_ROOMS.black_lake_bridge.name,
    floorId: CASTLE_ROOMS.black_lake_bridge.floorId,
    zoneLabel: CASTLE_ROOMS.black_lake_bridge.zoneLabel,
    description: 'Ponte de pedra e pier de madeira sobre as águas profundas do Lago Negro.',
  },
  {
    roomId: 'herbology_greenhouse',
    name: CASTLE_ROOMS.herbology_greenhouse.name,
    floorId: CASTLE_ROOMS.herbology_greenhouse.floorId,
    zoneLabel: CASTLE_ROOMS.herbology_greenhouse.zoneLabel,
    description: 'Estufas de flora bioluminescente com Bancada de Herbologia para coleta.',
  },
  {
    roomId: 'bruma_alta_valley',
    name: CASTLE_ROOMS.bruma_alta_valley.name,
    floorId: CASTLE_ROOMS.bruma_alta_valley.floorId,
    zoneLabel: CASTLE_ROOMS.bruma_alta_valley.zoneLabel,
    description: 'Vila mágica nevada ligada aos portões do Castelo com taverna, confeitaria e lojas walk-in.',
  },
  {
    roomId: 'bruma_alta_tavern_2f',
    name: CASTLE_ROOMS.bruma_alta_tavern_2f.name,
    floorId: CASTLE_ROOMS.bruma_alta_tavern_2f.floorId,
    zoneLabel: CASTLE_ROOMS.bruma_alta_tavern_2f.zoneLabel,
    description: 'Mezanino aconchegante de madeira com cabines VIP, alaúde ao vivo e janela panorâmica nevada.',
  },
]

export function groupFastTravelDestinationsByFloor(
  destinations: readonly FastTravelDestination[],
  playerHouseId: AcademyHouseId,
): FloorFastTravelGroup[] {
  const playerDormId = ACADEMY_HOUSES[playerHouseId].dormitoryRoomId
  return FLOOR_DISPLAY_ORDER.map(({ floorId, label }) => ({
    floorId,
    floorLabel: label,
    destinations: destinations
      .filter(dest => dest.floorId === floorId)
      .map(dest => ({
        ...dest,
        isPlayerHouseDormitory: dest.roomId === playerDormId,
      })),
  }))
}

export interface FastTravelContext {
  currentRoomId: RoomId
  discoveredRooms: readonly RoomId[]
  hasActiveEncounter: boolean
  playerHouseId?: AcademyHouseId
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
  const isOwnDormitory =
    context.playerHouseId !== undefined &&
    ACADEMY_HOUSES[context.playerHouseId].dormitoryRoomId === targetRoomId
  if (!isOwnDormitory && !context.discoveredRooms.includes(targetRoomId)) {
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
