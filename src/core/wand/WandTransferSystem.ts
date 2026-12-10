import type { ResourceWallet } from '../inventory/ResourceTypes'
import { WAND_RARITY_CONFIG, type WandPartInstance, type WandRarity } from './WandTypes'

export const RARITY_RANK: Record<WandRarity, number> = { common: 1, uncommon: 2, rare: 3, epic: 4, legendary: 5, ultimate: 6 }

function transferBlock(source: WandPartInstance, target: WandPartInstance) {
  if (source.instanceId === target.instanceId) return 'same_part'
  if (source.slot !== target.slot) return 'incompatible_slot'
  if (RARITY_RANK[target.rarity] < RARITY_RANK[source.rarity]) return 'lower_rarity'
  if (source.level <= 1 || target.level >= source.level) return 'incompatible_level'
}

export function previewRefineTransfer(sourcePart: WandPartInstance, targetPart: WandPartInstance, availableCoins: number) {
  const reason = transferBlock(sourcePart, targetPart)
  const transferredLevel = Math.min(sourcePart.level, WAND_RARITY_CONFIG[targetPart.rarity].maxLevel)
  const transferredAwakeningTier = Math.max(targetPart.awakeningTier,
    Math.min(sourcePart.awakeningTier, Math.floor((transferredLevel - 1) / 10)))
  const coinCost = 120 + transferredLevel * 35
  return { valid: !reason, reason, transferredLevel, transferredAwakeningTier, coinCost, canAfford: availableCoins >= coinCost }
}

export function executeRefineTransfer(sourcePart: WandPartInstance, targetPart: WandPartInstance, wallet: ResourceWallet) {
  const preview = previewRefineTransfer(sourcePart, targetPart, wallet.coins)
  if (!preview.valid || !preview.canAfford) return { success: false, reason: preview.reason ?? 'insufficient_coins', spentCoins: 0 }
  wallet.coins -= preview.coinCost
  targetPart.level = preview.transferredLevel
  targetPart.awakeningTier = preview.transferredAwakeningTier
  sourcePart.level = 1
  sourcePart.awakeningTier = 0
  return { success: true, spentCoins: preview.coinCost }
}
