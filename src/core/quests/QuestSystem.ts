import { recalculateWizardStats, type WizardState } from '../entities/Wizard'
import type { ResourceWallet } from '../inventory/ResourceTypes'
import type { AttributeKey } from '../progression/StatsTypes'
import { SIDEQUEST_CATALOG, SIDEQUEST_LIST } from './QuestCatalog'
import type { QuestId, QuestLog, QuestTriggerEvent } from './QuestTypes'

const questByEvent: Record<QuestTriggerEvent['type'], QuestId> = {
  parry_landed: 'quest_parry_initiate', elemental_reaction_triggered: 'quest_elemental_alchemist',
  guard_break_landed: 'quest_guard_breaker', secret_chest_opened: 'quest_castle_explorer',
}

export function createInitialQuestLog(secretChestAlreadyOpened = false): QuestLog {
  const log = Object.fromEntries(SIDEQUEST_LIST.map(({ id }) => [id, { questId: id, currentCount: 0, status: 'in_progress' }])) as QuestLog
  if (secretChestAlreadyOpened) recordQuestEvent(log, { type: 'secret_chest_opened' })
  return log
}

export function recordQuestEvent(log: QuestLog, event: QuestTriggerEvent): QuestId[] {
  const id = questByEvent[event.type]
  const entry = log[id]
  if (entry.status !== 'in_progress') return []
  const target = SIDEQUEST_CATALOG[id].targetCount
  entry.currentCount = Math.min(target, entry.currentCount + 1)
  if (entry.currentCount < target) return []
  entry.status = 'ready_to_claim'
  return [id]
}

export function claimQuestReward(id: QuestId, log: QuestLog, wizard: WizardState, wallet: ResourceWallet) {
  if (log[id].status !== 'ready_to_claim') return { success: false, reason: 'not_ready_or_already_claimed', pcDelta: 0 }
  const { hp, magic, computedStats } = wizard
  const { permanentReward, coinReward } = SIDEQUEST_CATALOG[id]
  log[id].status = 'claimed'
  const bonuses = wizard.statSources.questBonuses
  for (const key of Object.keys(permanentReward) as AttributeKey[]) {
    bonuses[key] = Number((bonuses[key] + permanentReward[key]!).toFixed(4))
  }
  wallet.coins += coinReward ?? 0
  recalculateWizardStats(wizard)
  wizard.hp = Math.min(wizard.maxHp, hp + (permanentReward.hp ?? 0))
  wizard.magic = Math.min(wizard.maxMagic, magic + (permanentReward.magic ?? 0))
  return { success: true, pcDelta: wizard.computedStats.combatPower - computedStats.combatPower }
}
