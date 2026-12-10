import type { AttributeValues } from '../progression/StatsTypes'
import { WAND_SLOTS, type EquippedWandState } from './WandTypes'

export const RESONANCE_MILESTONES = [3, 6, 10, 15, 20, 30, 40, 50, 60, 75, 90, 99] as const

export function computeWandResonance(wand: EquippedWandState) {
  const minPartLevel = Math.min(...WAND_SLOTS.map(slot => wand[slot].level))
  const tier = RESONANCE_MILESTONES.filter(level => level <= minPartLevel).length
  const bonusAttributes: AttributeValues = { hp: tier * 24, attack: tier * 4, defense: tier * 3, magic: tier * 16,
    critDamage: Number((tier * 0.015).toFixed(4)), goldGain: Number((tier * 0.02).toFixed(4)) }
  return { minPartLevel, tier, activeMilestone: RESONANCE_MILESTONES[tier - 1] ?? 0,
    nextMilestone: RESONANCE_MILESTONES[tier] ?? null, bonusAttributes }
}
