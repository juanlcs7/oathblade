import type { CombatModifiers } from '../combat/CombatFormulas'
import type { AttributeKey, AttributeValues, ComputedWizardStats, StatSourceBreakdown } from './StatsTypes'

export const BASE_WIZARD_STATS = {
  hp: 100, attack: 10, defense: 5, magic: 100, magicRegenPerSec: 3, critMultiplier: 1.5, goldMultiplier: 1,
} as const

export const TRAINING_GAIN_PER_LEVEL: Readonly<AttributeValues> = {
  hp: 18, attack: 3, defense: 2, magic: 12, critDamage: 0.03, goldGain: 0.05,
}

export function createInitialStatSources(): StatSourceBreakdown {
  const zero = { hp: 0, attack: 0, defense: 0, magic: 0, critDamage: 0, goldGain: 0 }
  return { trainingLevels: { ...zero }, wandBonuses: { ...zero }, questBonuses: { ...zero } }
}

export function computeWizardStats(sources: StatSourceBreakdown, magicRegenBonus = 0): ComputedWizardStats {
  const { trainingLevels, wandBonuses, questBonuses } = sources
  function bonus(key: AttributeKey) {
    return trainingLevels[key] * TRAINING_GAIN_PER_LEVEL[key] + wandBonuses[key] + questBonuses[key]
  }
  const maxHp = BASE_WIZARD_STATS.hp + bonus('hp')
  const attack = BASE_WIZARD_STATS.attack + bonus('attack')
  const defense = BASE_WIZARD_STATS.defense + bonus('defense')
  const maxMagic = BASE_WIZARD_STATS.magic + bonus('magic')
  const critMultiplier = BASE_WIZARD_STATS.critMultiplier + bonus('critDamage')
  const goldMultiplier = BASE_WIZARD_STATS.goldMultiplier + bonus('goldGain')
  const effectiveDefense = Math.max(0, defense)
  const defenseMitigation = Math.min(0.75, effectiveDefense / (effectiveDefense + 80))
  const magicRegenPerSec = BASE_WIZARD_STATS.magicRegenPerSec + 0.25 * trainingLevels.magic + magicRegenBonus
  const combatPower = Math.round(maxHp * 0.6 + attack * 14 + defense * 12 + maxMagic * 0.8
    + (critMultiplier - 1) * 400 + (goldMultiplier - 1) * 200)
  return { maxHp, attack, defense, defenseMitigation, maxMagic, magicRegenPerSec, critMultiplier, goldMultiplier, combatPower }
}

export function toCombatModifiers(stats: ComputedWizardStats): CombatModifiers {
  return { attackBonus: stats.attack - BASE_WIZARD_STATS.attack, defenseReduction: stats.defenseMitigation,
    critDamageMultiplier: stats.critMultiplier }
}
