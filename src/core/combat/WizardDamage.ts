import type { ComputedWizardStats } from '../progression/StatsTypes'
import { toCombatModifiers } from '../progression/StatsCalculator'
import { calculateSpellDamage } from './CombatFormulas'

export function wizardOutgoingDamage(base: number, broken: boolean, stats: ComputedWizardStats) {
  const { attackBonus, critDamageMultiplier } = toCombatModifiers(stats)
  return calculateSpellDamage(base, broken, { attackBonus, critDamageMultiplier })
}

export function wizardIncomingDamage(base: number, broken: boolean, stats: ComputedWizardStats) {
  const { defenseReduction } = toCombatModifiers(stats)
  return calculateSpellDamage(base, broken, { defenseReduction })
}
