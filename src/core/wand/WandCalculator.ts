import type { AttributeKey, AttributeValues } from '../progression/StatsTypes'
import { computeWandResonance } from './WandResonance'
import { WAND_RARITY_CONFIG, WAND_SLOTS, type EquippedWandState, type WandPartInstance, type WandPartSlot, type WandPassiveId, type WandRarity, type WandVisualTheme } from './WandTypes'

export type WandPartStats = Partial<AttributeValues> & { magicRegenBonus?: number; specialChargeMultiplier?: number }

export function computeWandPartStats(part: WandPartInstance): WandPartStats {
  const config = WAND_RARITY_CONFIG[part.rarity]
  const level = Math.min(config.maxLevel, Math.max(1, Math.trunc(part.level)))
  const power = level * config.statMultiplier * (1 + part.awakeningTier * 0.08)
  switch (part.slot) {
    case 'wood': return { attack: Math.round(1.5 * power), critDamage: Number((0.004 * power).toFixed(4)) }
    case 'core': return { magic: Math.round(6 * power), magicRegenBonus: Number((0.15 * power).toFixed(2)) }
    case 'grip': return { hp: Math.round(10 * power), defense: Math.round(1.2 * power) }
    case 'tip': return { goldGain: Number((0.005 * power).toFixed(4)), specialChargeMultiplier: Number((1 + 0.004 * power).toFixed(4)) }
  }
}

export function computeEquippedWandEffects(wand: EquippedWandState) {
  const resonance = computeWandResonance(wand)
  const attributeBonuses = { ...resonance.bonusAttributes }
  const passives = new Set<WandPassiveId>()
  let magicRegenBonus = 0
  let specialChargeMultiplier = 1
  for (const slot of WAND_SLOTS) {
    const part = wand[slot]
    const stats = computeWandPartStats(part)
    for (const key of Object.keys(attributeBonuses) as AttributeKey[]) attributeBonuses[key] += stats[key] ?? 0
    magicRegenBonus += stats.magicRegenBonus ?? 0
    specialChargeMultiplier *= stats.specialChargeMultiplier ?? 1
    for (const passive of part.passives.slice(0, WAND_RARITY_CONFIG[part.rarity].maxPassives)) passives.add(passive)
  }
  const visualTheme: WandVisualTheme = { primaryColor: '#fff0c0', trailColor: '#abfff4', shieldColor: '#7aeadb',
    ...wand.wood.visualTheme, ...wand.grip.visualTheme, ...wand.tip.visualTheme, ...wand.core.visualTheme,
    hasUltimateAura: WAND_SLOTS.some(slot => wand[slot].rarity === 'ultimate') }
  return { attributeBonuses, magicRegenBonus, specialChargeMultiplier, activePassives: [...passives], visualTheme, resonance }
}

export function createStarterWandLoadout(): { equipped: EquippedWandState; inventory: WandPartInstance[] } {
  function part(templateId: string, name: string, slot: WandPartSlot, rarity: WandRarity = 'common'): WandPartInstance {
    return { instanceId: 'starter-' + templateId, templateId, name, slot, rarity, level: 1, awakeningTier: 0, passives: [] }
  }
  const sapphire = part('astral-sapphire', 'Núcleo Raro de Safira Astral', 'core', 'rare')
  sapphire.visualTheme = { primaryColor: '#b6e4ff', trailColor: '#4285ff', shieldColor: '#698cff' }
  const oak = part('crimson-oak', 'Madeira Épica de Carvalho Carmesim', 'wood', 'epic')
  oak.passives.push('arc_amplification')
  return { equipped: {
    wood: part('ash', 'Madeira de Freixo', 'wood'),
    core: part('owl-feather', 'Núcleo de Pena de Coruja', 'core'),
    grip: part('leather', 'Empunhadura de Couro Simples', 'grip'),
    tip: part('quartz', 'Ponta de Quartzo Bruto', 'tip'),
  }, inventory: [sapphire, oak] }
}
