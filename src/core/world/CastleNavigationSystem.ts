import { CASTLE_ROOMS } from './CastleRooms'
import { FAST_TRAVEL_DESTINATIONS } from './FastTravelSystem'
import type { CastleFloorId, RoomId, RoomPortal } from './RoomTypes'

export type MapFilterTabId =
  | 'all'
  | 'ground_floor'
  | 'first_floor'
  | 'second_floor'
  | 'towers'
  | 'dungeons'
  | 'grounds'

export interface NavigationRouteSummary {
  fromRoomId: RoomId
  toRoomId: RoomId
  path: RoomId[]
  nextHopRoomId: RoomId | null
  nextPortal: RoomPortal | null
  stepsRemaining: number
}

export interface RoomCartographicInfo {
  roomId: RoomId
  name: string
  floorId: CastleFloorId
  zoneLabel: string
  description: string
  isTower: boolean
  mapX: number
  mapY: number
  hasHearth: boolean
  hasWandWorkshop: boolean
  hasDueling: boolean
  hasGrimoire: boolean
  hasHouseChest: boolean
  hasBoss: boolean
  hasPotions: boolean
  hasHerbology: boolean
  npcs: string[]
  activities: string[]
}

export const MAP_FILTER_TABS: readonly { id: MapFilterTabId; label: string }[] = [
  { id: 'all', label: 'Todos os Andares' },
  { id: 'ground_floor', label: 'Térreo' },
  { id: 'first_floor', label: '1º Andar' },
  { id: 'second_floor', label: '2º Andar' },
  { id: 'towers', label: 'Torres' },
  { id: 'dungeons', label: 'Masmorras' },
  { id: 'grounds', label: 'Áreas Externas' },
]

/** Posições cartográficas (percentuais 0..100 no pergaminho) refletindo a topologia real do Castelo */
const CARTOGRAPHIC_COORDS: Record<RoomId, { x: number; y: number; isTower: boolean }> = {
  dormitory_aethelgard: { x: 18, y: 12, isTower: true },
  charms_classroom: { x: 50, y: 10, isTower: false },
  dormitory_ignisval: { x: 82, y: 12, isTower: true },

  library: { x: 20, y: 31, isTower: false },
  grand_staircase: { x: 50, y: 31, isTower: true },
  great_hall: { x: 80, y: 31, isTower: false },

  wand_workshop: { x: 18, y: 53, isTower: false },
  central_courtyard: { x: 50, y: 53, isTower: false },
  dueling_club: { x: 80, y: 53, isTower: false },
  dormitory_terravale: { x: 92, y: 38, isTower: false },

  secret_chamber: { x: 34, y: 42, isTower: false },
  potions_dungeon: { x: 66, y: 69, isTower: false },
  dormitory_viperion: { x: 86, y: 69, isTower: false },
  boss_sanctum: { x: 32, y: 69, isTower: false },

  herbology_greenhouse: { x: 20, y: 84, isTower: false },
  castle_grounds: { x: 50, y: 82, isTower: false },
  black_lake_bridge: { x: 80, y: 84, isTower: false },
  bruma_alta_valley: { x: 50, y: 94, isTower: false },
  bruma_alta_tavern_2f: { x: 68, y: 95, isTower: false },
}

const ROOM_NPCS: Record<RoomId, string[]> = {
  central_courtyard: ['Monitor da Academia', 'Alunos circulando pelo claustro'],
  dueling_club: ['Mestre de Duelos', 'Duelistas do Ranking'],
  wand_workshop: ['Artesão de Varinhas'],
  library: ['Bibliotecária do Arquivo', 'Estudantes de Pesquisa'],
  boss_sanctum: ['Guardião das Runas Antigas'],
  secret_chamber: ['Ecos do Juramento Oculto'],
  great_hall: ['Professores na Mesa Principal', 'Estudantes das 4 Casas'],
  grand_staircase: ['Retratos Mágicos Falantes', 'Alunos nas Galerias'],
  charms_classroom: ['Professor de Feitiços'],
  potions_dungeon: ['Mestre de Poções'],
  dormitory_ignisval: ['Estudantes de Ignisval'],
  dormitory_aethelgard: ['Estudantes de Aethelgard'],
  dormitory_viperion: ['Estudantes de Viperion'],
  dormitory_terravale: ['Estudantes de Terravale'],
  castle_grounds: ['Guardião dos Jardins', 'Estudantes ao ar livre'],
  black_lake_bridge: ['Observadores do Lago Negro'],
  herbology_greenhouse: ['Mestra de Herbologia'],
  bruma_alta_valley: [
    'Estalajadeira Clara (Três Caldeirões)',
    'Mestre Ambrosio (Confeitaria Lua de Mel)',
    'Artífice Vespera (Engrenagem & Runa)',
    'Velho Gorin (Javali Caolho)',
  ],
  bruma_alta_tavern_2f: ['Bardo Alaric (Alaúde)', 'Viajantes nas Cabines VIP'],
}

export function findShortestRoomPath(
  fromRoomId: RoomId,
  toRoomId: RoomId,
  options?: { includeSecretChamber?: boolean },
): RoomId[] {
  if (fromRoomId === toRoomId) return [fromRoomId]
  const allowSecret =
    options?.includeSecretChamber === true ||
    fromRoomId === 'secret_chamber' ||
    toRoomId === 'secret_chamber'

  const queue: RoomId[][] = [[fromRoomId]]
  const visited = new Set<RoomId>([fromRoomId])

  while (queue.length > 0) {
    const path = queue.shift()!
    const current = path[path.length - 1]
    const room = CASTLE_ROOMS[current]
    if (!room) continue

    for (const portal of room.portals) {
      const next = portal.targetRoomId
      if (!allowSecret && next === 'secret_chamber') continue
      if (visited.has(next)) continue
      const nextPath = [...path, next]
      if (next === toRoomId) return nextPath
      visited.add(next)
      queue.push(nextPath)
    }
  }

  return []
}

export function getNavigationRoute(
  fromRoomId: RoomId,
  toRoomId: RoomId,
  includeSecretChamber = false,
): NavigationRouteSummary | null {
  const path = findShortestRoomPath(fromRoomId, toRoomId, { includeSecretChamber })
  if (path.length === 0) return null
  const nextHopRoomId = path.length > 1 ? path[1] : null
  const currentRoom = CASTLE_ROOMS[fromRoomId]
  const nextPortal = nextHopRoomId
    ? currentRoom.portals.find(portal => portal.targetRoomId === nextHopRoomId) ?? null
    : null
  return {
    fromRoomId,
    toRoomId,
    path,
    nextHopRoomId,
    nextPortal,
    stepsRemaining: Math.max(0, path.length - 1),
  }
}

export function getRoomCartographicInfo(roomId: RoomId): RoomCartographicInfo {
  const room = CASTLE_ROOMS[roomId]
  const dest = FAST_TRAVEL_DESTINATIONS.find(d => d.roomId === roomId)
  const coords = CARTOGRAPHIC_COORDS[roomId]
  const props = room.props

  const hasHearth = props.some(p => p.kind === 'fast_travel_hearth')
  const hasWandWorkshop = props.some(p => p.kind === 'wand_bench')
  const hasDueling = roomId === 'dueling_club' || props.some(p => p.kind === 'duel_ladder')
  const hasGrimoire = props.some(p => p.kind === 'grimoire_lectern')
  const hasHouseChest = props.some(p => p.kind === 'house_personal_chest')
  const hasBoss = props.some(p => p.kind === 'boss_altar')
  const hasPotions = props.some(p => p.kind === 'potions_cauldron')
  const hasHerbology = props.some(p => p.kind === 'herbology_table')

  const activities: string[] = []
  if (hasHearth) activities.push('Lareira Arcana (Viagem Rápida)')
  if (props.some(p => p.kind === 'quest_board')) activities.push('Mural de Missões da Academia')
  if (roomId === 'central_courtyard') activities.push('Treinamento de Atributos ([C])')
  if (hasDueling) activities.push('Clube de Duelos & Treino')
  if (hasWandWorkshop) activities.push('Oficina e Refinamento de Varinhas')
  if (hasGrimoire) activities.push('Grimório & Maestria de Feitiços')
  if (hasBoss) activities.push('Desafio do Chefe Guardião')
  if (hasPotions) activities.push('Caldeirão de Poções Restaurador')
  if (hasHerbology) activities.push('Bancada de Coleta de Herbologia')
  if (props.some(p => p.kind === 'charms_podium')) activities.push('Púlpito de Foco de Estudo')
  if (hasHouseChest) activities.push('Baú Pessoal da Casa')
  if (props.some(p => p.kind === 'secret_trial_altar')) activities.push('Altar do Juramento Oculto')

  return {
    roomId,
    name: room.name,
    floorId: room.floorId,
    zoneLabel: room.zoneLabel,
    description: dest?.description ?? room.subtitle,
    isTower: coords.isTower,
    mapX: coords.x,
    mapY: coords.y,
    hasHearth,
    hasWandWorkshop,
    hasDueling,
    hasGrimoire,
    hasHouseChest,
    hasBoss,
    hasPotions,
    hasHerbology,
    npcs: ROOM_NPCS[roomId] ?? [],
    activities,
  }
}

export function getAllCartographicEdges(includeSecretChamber: boolean): Array<{ from: RoomId; to: RoomId }> {
  const seen = new Set<string>()
  const edges: Array<{ from: RoomId; to: RoomId }> = []
  for (const room of Object.values(CASTLE_ROOMS)) {
    if (!includeSecretChamber && room.id === 'secret_chamber') continue
    for (const portal of room.portals) {
      if (!includeSecretChamber && portal.targetRoomId === 'secret_chamber') continue
      const pair = [room.id, portal.targetRoomId].sort().join('::')
      if (seen.has(pair)) continue
      seen.add(pair)
      edges.push({ from: room.id, to: portal.targetRoomId })
    }
  }
  return edges
}

export function roomMatchesMapFilter(info: RoomCartographicInfo, filter: MapFilterTabId): boolean {
  if (filter === 'all') return true
  if (filter === 'towers') return info.isTower
  return info.floorId === filter
}
