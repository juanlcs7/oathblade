import type { ElementalReactionId } from '../combat/ElementalReactions'
import type { AttributeValues } from '../progression/StatsTypes'

export type QuestId = 'quest_parry_initiate' | 'quest_elemental_alchemist' | 'quest_guard_breaker' | 'quest_castle_explorer'
export type QuestStatus = 'in_progress' | 'ready_to_claim' | 'claimed'
export type QuestTriggerEvent =
  | { type: 'parry_landed' }
  | { type: 'elemental_reaction_triggered'; reaction: ElementalReactionId }
  | { type: 'guard_break_landed' }
  | { type: 'secret_chest_opened' }

export interface QuestDefinition {
  id: QuestId
  title: string
  description: string
  targetCount: number
  permanentReward: Partial<AttributeValues>
  rewardSummaryText: string
  coinReward?: number
}

export interface QuestProgressState {
  questId: QuestId
  currentCount: number
  status: QuestStatus
}

export type QuestLog = Record<QuestId, QuestProgressState>
