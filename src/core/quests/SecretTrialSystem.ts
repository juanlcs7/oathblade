import type { Vector2D } from '../../shared/types'
import { createRivalDuelist } from '../ai/DuelistAI'
import type { RivalDuelistState } from '../ai/DuelistTypes'
import type { WizardState } from '../entities/Wizard'
import type { ResourceWallet } from '../inventory/ResourceTypes'
import type { WandPartInstance } from '../wand/WandTypes'
export { applyMirrorOathDamageRule } from './MirrorOathDamageRule'

export type SecretTrialId = 'trial_mirror_oath'
export interface SecretTrialState {
  trialId: SecretTrialId
  status: 'not_started' | 'active' | 'completed'
  attempts: number
  parryHitsLanded: number
  reactionHitsLanded: number
  rewardClaimed: boolean
}
export interface SecretTrialVictorySummary {
  coinsEarned: number
  bossFragmentsEarned: number
  exclusivePartName: string
}

export function createSecretTrialState(): SecretTrialState {
  return { trialId: 'trial_mirror_oath', status: 'not_started', attempts: 0,
    parryHitsLanded: 0, reactionHitsLanded: 0, rewardClaimed: false }
}

export function createMirrorOathOpponent(spawnPos: Vector2D): RivalDuelistState {
  return { ...createRivalDuelist({
    id: 'vesper_secret_echo', name: 'Vesper', title: 'Eco dos Fundadores', maxHp: 420, attack: 16,
    defense: 12, maxMagic: 140, moveSpeed: 210, reactionCooldownSec: 2.8, parryChance: 0.2,
    preferredRangeMin: 160, preferredRangeMax: 270, coinReward: 120,
  }, spawnPos), roomId: 'secret_chamber', isMirrorOathTrial: true,
    strafeSign: -1, primaryCooldownRemaining: 1,
    spellCooldowns: { ignis: 1, glacius: 1, depulso: 1, fulmen: 1, ventus: 1, accio: 1, herbivicus: 1, aqua: 1 } }
}

export function grantSecretTrialExclusiveReward({ trialState, wizard, wallet, wandInventory }: {
  trialState: SecretTrialState; wizard: WizardState; wallet: ResourceWallet; wandInventory: WandPartInstance[]
}): SecretTrialVictorySummary | null {
  if (trialState.rewardClaimed) return null
  const exclusivePartName = 'Ponta Rúnica Lendária do Juramento Oculto'
  const templateId = 'tip_legendary_mirror_oath'
  const ids = new Set([...wandInventory, ...Object.values(wizard.equippedWand)].map(p => p.instanceId))
  let serial = 1
  while (ids.has(templateId + '-' + serial)) serial++
  wandInventory.push({
    instanceId: templateId + '-' + serial, templateId, name: exclusivePartName,
    slot: 'tip', rarity: 'legendary', level: 1, awakeningTier: 0, passives: ['sovereign_aura'],
    visualTheme: { primaryColor: '#10b981', trailColor: '#fbbf24', shieldColor: '#34d399', hasUltimateAura: false },
  })
  const coinsEarned = Math.round(400 * wizard.computedStats.goldMultiplier)
  wallet.coins += coinsEarned
  wallet.bossFragments += 3
  trialState.status = 'completed'
  trialState.rewardClaimed = true
  return { coinsEarned, bossFragmentsEarned: 3, exclusivePartName }
}

