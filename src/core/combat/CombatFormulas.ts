export interface CombatModifiers {
  attackBonus?: number
  /** Fração mitigada, de 0 a 0.75. */
  defenseReduction?: number
  critDamageMultiplier?: number
  reactionBonusMultiplier?: number
}

function afterDefense(value: number, mods: CombatModifiers) {
  return value * (1 - Math.min(0.75, Math.max(0, mods.defenseReduction ?? 0)))
}

export function calculateSpellDamage(baseDamage: number, isGuardBroken: boolean, mods: CombatModifiers = {}) {
  const damage = afterDefense(baseDamage + (mods.attackBonus ?? 0), mods)
  const multiplier = isGuardBroken ? mods.critDamageMultiplier ?? 1.5 : 1
  return { finalDamage: Math.max(1, Math.round(damage * multiplier)), isCritical: isGuardBroken }
}

export function calculateShieldStabilityDrain(incomingStabilityDamage: number, mods: CombatModifiers = {}) {
  return Math.max(1, Math.round(afterDefense(incomingStabilityDamage * 0.75, mods)))
}

export function calculateParryCounterStats(baseSpeed: number, baseDamage: number, baseStabilityDamage: number) {
  return { speed: Math.round(baseSpeed * 1.5), damage: Math.round(baseDamage * 1.5), stabilityDamage: Math.round(baseStabilityDamage * 1.8) }
}

export function calculateReactionBonusDamage(baseReactionDamage: number, mods: CombatModifiers = {}) {
  return Math.round(baseReactionDamage * (mods.reactionBonusMultiplier ?? 1))
}
