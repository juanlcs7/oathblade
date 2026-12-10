import { WAND_RARITY_CONFIG, type WandPartInstance } from './WandTypes'

export interface RefineResources {
  coins: number
  refineMaterials: number
  bossFragments: number
}

export function calculateRefineMaterialCost(targetLevel: number): number {
  return 5 + Math.floor(targetLevel * 1.8)
}

export function calculateRefineCoinCost(targetLevel: number): number {
  return Math.floor(60 * Math.pow(1.09, targetLevel - 1))
}

export function isAwakeningRequired(part: WandPartInstance): boolean {
  return part.level < WAND_RARITY_CONFIG[part.rarity].maxLevel && part.level % 10 === 0
    && part.awakeningTier < Math.floor(part.level / 10)
}

export function calculateAwakeningCost(nextTier: number) {
  return { bossFragments: 2 * nextTier, coins: 250 * nextTier ** 2 }
}

export type WandPartUpgradeState =
  | { kind: 'max_rarity_cap' }
  | { kind: 'awakening_locked'; nextTier: number; bossFragmentsCost: number; coinCost: number; canAfford: boolean }
  | { kind: 'can_refine'; nextLevel: number; materialCost: number; coinCost: number; canAfford: boolean }

export function getWandPartUpgradeState(part: WandPartInstance, resources: RefineResources): WandPartUpgradeState {
  if (part.level >= WAND_RARITY_CONFIG[part.rarity].maxLevel) return { kind: 'max_rarity_cap' }
  if (isAwakeningRequired(part)) {
    const nextTier = part.awakeningTier + 1
    const cost = calculateAwakeningCost(nextTier)
    return { kind: 'awakening_locked', nextTier, bossFragmentsCost: cost.bossFragments, coinCost: cost.coins,
      canAfford: resources.coins >= cost.coins && resources.bossFragments >= cost.bossFragments }
  }
  const nextLevel = part.level + 1
  const materialCost = calculateRefineMaterialCost(nextLevel)
  const coinCost = calculateRefineCoinCost(nextLevel)
  return { kind: 'can_refine', nextLevel, materialCost, coinCost,
    canAfford: resources.coins >= coinCost && resources.refineMaterials >= materialCost }
}

export function refineWandPart(part: WandPartInstance, resources: RefineResources) {
  const state = getWandPartUpgradeState(part, resources)
  if (state.kind !== 'can_refine' || !state.canAfford) {
    return { success: false, reason: state.kind === 'can_refine' ? 'insufficient_resources' : state.kind, newLevel: part.level }
  }
  resources.coins -= state.coinCost
  resources.refineMaterials -= state.materialCost
  part.level = state.nextLevel
  return { success: true, newLevel: part.level }
}

export function awakenWandPart(part: WandPartInstance, resources: RefineResources) {
  const state = getWandPartUpgradeState(part, resources)
  if (state.kind !== 'awakening_locked' || !state.canAfford) {
    return { success: false, reason: state.kind === 'awakening_locked' ? 'insufficient_resources' : state.kind, newAwakeningTier: part.awakeningTier }
  }
  resources.coins -= state.coinCost
  resources.bossFragments -= state.bossFragmentsCost
  part.awakeningTier = state.nextTier
  return { success: true, newAwakeningTier: part.awakeningTier }
}
