import type { Rect, Size, Vector2D } from '../../shared/types'
import type { WallCollider } from '../physics/Collision'

export type RoomId = 'central_courtyard' | 'dueling_club' | 'wand_workshop' | 'library' | 'secret_chamber' | 'boss_sanctum'

export interface RoomPortal {
  id: string
  label: string
  bounds: Rect
  targetRoomId: RoomId
  targetSpawn: Vector2D
}

export interface InteractiveProp {
  id: string
  kind: 'fast_travel_hearth' | 'secret_trial_altar' | 'boss_altar' | 'duel_ladder' | 'quest_board' | 'wand_bench' | 'grimoire_lectern' | 'training_dummy' | 'secret_wall' | 'npc' | 'ancient_torch' | 'secret_chest'
  label: string
  bounds: Rect
  interactRadius: number
  solid?: boolean
  dialogueLines?: string[]
}

export type InteractionPayload =
  | { type: 'dialogue'; title: string; lines: string[] }
  | { type: 'panel'; panelKind: 'quest_board' | 'attribute_training'; title: string; description: string; stats: import('../progression/StatsTypes').ComputedWizardStats }
  | { type: 'panel'; panelKind: 'fast_travel_hearth' | 'secret_trial_altar' | 'duel_ladder' | 'wand_bench' | 'grimoire_lectern'; title: string; description: string }
  | { type: 'secret_unlocked'; title: string; message: string }
  | { type: 'chest_opened'; title: string; rewardText: string }

export interface RoomDefinition {
  id: RoomId
  name: string
  subtitle: string
  size: Size
  spawnPoint: Vector2D
  walls: WallCollider[]
  portals: RoomPortal[]
  props: InteractiveProp[]
  ambientTheme: 'courtyard' | 'arena' | 'workshop' | 'library' | 'crypt'
}
