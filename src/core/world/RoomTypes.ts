import type { Rect, Size, Vector2D } from '../../shared/types'
import type { AcademyHouseId } from '../character/HouseSystem'
import type { WallCollider } from '../physics/Collision'

export type CastleFloorId =
  | 'grounds'
  | 'dungeons'
  | 'ground_floor'
  | 'first_floor'
  | 'second_floor'

export type RoomId =
  | 'central_courtyard'
  | 'dueling_club'
  | 'wand_workshop'
  | 'library'
  | 'secret_chamber'
  | 'boss_sanctum'
  | 'castle_grounds'
  | 'black_lake_bridge'
  | 'herbology_greenhouse'
  | 'great_hall'
  | 'grand_staircase'
  | 'charms_classroom'
  | 'potions_dungeon'
  | 'dormitory_ignisval'
  | 'dormitory_aethelgard'
  | 'dormitory_viperion'
  | 'dormitory_terravale'
  | 'bruma_alta_valley'
  | 'bruma_alta_tavern_2f'

export interface RoomPortal {
  id: string
  label: string
  bounds: Rect
  targetRoomId: RoomId
  targetSpawn: Vector2D
}

export interface InteractiveProp {
  id: string
  kind:
    | 'fast_travel_hearth'
    | 'secret_trial_altar'
    | 'boss_altar'
    | 'duel_ladder'
    | 'quest_board'
    | 'wand_bench'
    | 'grimoire_lectern'
    | 'training_dummy'
    | 'secret_wall'
    | 'npc'
    | 'ancient_torch'
    | 'secret_chest'
    | 'herbology_table'
    | 'garden_lantern'
    | 'bioluminescent_planter'
    | 'house_hourglasses'
    | 'charms_podium'
    | 'potions_cauldron'
    | 'house_personal_chest'
    | 'stair_control_pedestal'
    | 'village_merchant'
    | 'tavern_seat'
    | 'quest_clue'
  label: string
  bounds: Rect
  interactRadius: number
  solid?: boolean
  houseId?: AcademyHouseId
  shopId?: import('../economy/VillageShopsSystem').VillageShopId
  seatFacingAngle?: number
  dialogueLines?: string[]
}

export type InteractionPayload =
  | { type: 'dialogue'; title: string; lines: string[] }
  | { type: 'panel'; panelKind: 'quest_board' | 'attribute_training'; title: string; description: string; stats: import('../progression/StatsTypes').ComputedWizardStats }
  | { type: 'panel'; panelKind: 'fast_travel_hearth' | 'secret_trial_altar' | 'duel_ladder' | 'wand_bench' | 'grimoire_lectern' | 'combo_trials'; title: string; description: string }
  | { type: 'panel'; panelKind: 'village_shop'; shopId: import('../economy/VillageShopsSystem').VillageShopId; title: string; description: string }
  | { type: 'secret_unlocked'; title: string; message: string }
  | { type: 'chest_opened'; title: string; rewardText: string }

export interface RoomDefinition {
  id: RoomId
  name: string
  subtitle: string
  floorId: CastleFloorId
  zoneLabel: string
  size: Size
  spawnPoint: Vector2D
  walls: WallCollider[]
  portals: RoomPortal[]
  props: InteractiveProp[]
  waterZones?: Rect[]
  ambientTheme:
    | 'courtyard'
    | 'arena'
    | 'workshop'
    | 'library'
    | 'crypt'
    | 'grounds'
    | 'lake'
    | 'greenhouse'
    | 'great_hall'
    | 'staircase'
    | 'classroom'
    | 'dungeon'
    | 'dormitory'
    | 'village'
}
