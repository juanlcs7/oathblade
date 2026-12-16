import { SPELL_CATALOG, type SpellId } from '../combat/Spells'
import type { ResourceWallet } from '../inventory/ResourceTypes'

export const MAX_SPELL_MASTERY_LEVEL = 5

export type SpellMasteryMap = Record<SpellId, number>

export interface SpellMasteryCost {
  targetLevel: number
  runes: number
  coins: number
}

export interface SpellMasteryPerk {
  title: string
  description: string
}

export interface EffectiveSpellStats {
  spellId: SpellId
  masteryLevel: number
  damageMultiplier: number
  cooldownMultiplier: number
  stabilityMultiplier: number
  magicCostReduction: number
  effectiveMagicCost: number
  effectiveCooldownSec: number
  effectiveDamage: number
  effectiveStabilityDamage: number
  hasMaxMasteryPerk: boolean
}

const MASTERY_COSTS: Record<number, { runes: number; coins: number }> = {
  2: { runes: 2, coins: 150 },
  3: { runes: 4, coins: 320 },
  4: { runes: 7, coins: 650 },
  5: { runes: 12, coins: 1200 },
}

export const SPELL_MASTERY_PERKS: Record<SpellId, SpellMasteryPerk> = {
  ignis: {
    title: 'Chama Persistente',
    description: '+1.5s na duração de queimadura.',
  },
  glacius: {
    title: 'Frente Polar',
    description: '+15% de alcance no cone congelante.',
  },
  fulmen: {
    title: 'Arco Disruptor',
    description: '+6 de dano extra na Estabilidade.',
  },
  ventus: {
    title: 'Vendaval',
    description: '+20% de força de empurrão.',
  },
  depulso: {
    title: 'Ruptura Cinética',
    description: '+25% de dano ao detonar Estilhaçar ou Impacto Balístico.',
  },
  accio: {
    title: 'Sifão Magnético',
    description: 'Recupera +6 de Magia ao puxar um oponente.',
  },
  herbivicus: {
    title: 'Raízes Profundas',
    description: '+1.0s na duração de enraizamento.',
  },
  aqua: {
    title: 'Maré Concentrada',
    description: '+1.0s na duração de encharcamento.',
  },
}

export function createInitialSpellMasteryMap(): SpellMasteryMap {
  return {
    ignis: 1,
    glacius: 1,
    depulso: 1,
    fulmen: 1,
    ventus: 1,
    accio: 1,
    herbivicus: 1,
    aqua: 1,
  }
}

export function getSpellMasteryUpgradeCost(currentLevel: number): SpellMasteryCost | null {
  if (!Number.isFinite(currentLevel) || currentLevel >= MAX_SPELL_MASTERY_LEVEL) return null
  const targetLevel = Math.max(2, Math.floor(currentLevel) + 1)
  const cost = MASTERY_COSTS[targetLevel]
  if (!cost) return null
  return { targetLevel, runes: cost.runes, coins: cost.coins }
}

export function computeEffectiveSpellStats(
  spellId: SpellId,
  masteryLevel: number,
): EffectiveSpellStats {
  const baseSpec = SPELL_CATALOG[spellId]
  const safeLevel = Number.isFinite(masteryLevel)
    ? Math.max(1, Math.min(MAX_SPELL_MASTERY_LEVEL, Math.floor(masteryLevel)))
    : 1
  const steps = Math.max(0, Math.min(4, safeLevel - 1))
  const damageMultiplier = Number((1 + steps * 0.07).toFixed(4))
  const cooldownMultiplier = Number((1 - steps * 0.04).toFixed(4))
  const stabilityMultiplier = Number((1 + steps * 0.06).toFixed(4))
  const magicCostReduction = Math.floor(steps * 1.5)
  const effectiveMagicCost = Math.max(6, baseSpec.magicCost - magicCostReduction)
  const effectiveCooldownSec = Number((baseSpec.cooldownSec * cooldownMultiplier).toFixed(3))
  const effectiveDamage = Math.round(baseSpec.damage * damageMultiplier)
  const effectiveStabilityDamage = Math.round(baseSpec.stabilityDamage * stabilityMultiplier)
  const hasMaxMasteryPerk = safeLevel >= MAX_SPELL_MASTERY_LEVEL

  return {
    spellId,
    masteryLevel: safeLevel,
    damageMultiplier,
    cooldownMultiplier,
    stabilityMultiplier,
    magicCostReduction,
    effectiveMagicCost,
    effectiveCooldownSec,
    effectiveDamage,
    effectiveStabilityDamage,
    hasMaxMasteryPerk,
  }
}

export function upgradeSpellMastery(
  spellId: SpellId,
  masteryMap: SpellMasteryMap,
  wallet: Pick<ResourceWallet, 'runes' | 'coins'>,
): { success: boolean; reason?: string; newLevel: number } {
  const currentLevel = masteryMap[spellId] ?? 1
  if (currentLevel >= MAX_SPELL_MASTERY_LEVEL) {
    return { success: false, reason: 'already_max_level', newLevel: currentLevel }
  }
  const cost = getSpellMasteryUpgradeCost(currentLevel)
  if (!cost) {
    return { success: false, reason: 'invalid_level', newLevel: currentLevel }
  }
  if (wallet.runes < cost.runes || wallet.coins < cost.coins) {
    return { success: false, reason: 'insufficient_resources', newLevel: currentLevel }
  }
  wallet.runes -= cost.runes
  wallet.coins -= cost.coins
  masteryMap[spellId] = cost.targetLevel
  return { success: true, newLevel: cost.targetLevel }
}
