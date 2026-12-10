import { calculateAttributeUpgradeCost } from './TrainingSystem'
import { computeWizardStats, createInitialStatSources } from './StatsCalculator'
import type { AttributeKey, ComputedWizardStats } from './StatsTypes'
import { computeEquippedWandEffects, createStarterWandLoadout } from '../wand/WandCalculator'
import { calculateAwakeningCost, calculateRefineCoinCost, calculateRefineMaterialCost } from '../wand/WandRefiningSystem'
import { WAND_SLOTS, type WandRarity } from '../wand/WandTypes'

export function calculateCumulativeTrainingCoins(targetLevel: number): number {
  if (!Number.isSafeInteger(targetLevel) || targetLevel < 0) throw new RangeError('Nível de treino inválido')
  let total = 0
  for (let level = 0; level < targetLevel; level++) {
    total += calculateAttributeUpgradeCost(level)
    if (!Number.isFinite(total)) return Infinity
  }
  return total
}

// Custo de uma peça que chegou ao nível inicial e ainda não pagou o despertar desse marco.
export function calculateCumulativeRefineCost(fromLevel: number, toLevel: number) {
  if (!Number.isInteger(fromLevel) || !Number.isInteger(toLevel) || fromLevel < 1 || toLevel > 99 || fromLevel > toLevel)
    throw new RangeError('Intervalo de refino inválido')
  let totalMaterials = 0
  let totalCoins = 0
  let totalBossFragments = 0
  for (let level = fromLevel; level < toLevel; level++) {
    if (level % 10 === 0) {
      const awakening = calculateAwakeningCost(level / 10)
      totalCoins += awakening.coins
      totalBossFragments += awakening.bossFragments
    }
    totalMaterials += calculateRefineMaterialCost(level + 1)
    totalCoins += calculateRefineCoinCost(level + 1)
  }
  return { totalMaterials, totalCoins, totalBossFragments }
}

export interface ProgressionMilestoneSnapshot {
  stageName: string
  trainingLevel: number
  wandLevel: number
  rarity: WandRarity
  resonanceTier: number
  stats: ComputedWizardStats
  stepGrowthRatio: number
}

type CampaignStage = Pick<ProgressionMilestoneSnapshot, 'stageName' | 'trainingLevel' | 'wandLevel' | 'rarity'> & { tipLevel?: number }
const stages: CampaignStage[] = [
  { stageName: 'Início na Academia', trainingLevel: 0, wandLevel: 1, rarity: 'common' },
  { stageName: 'Primeiros Duelos', trainingLevel: 3, wandLevel: 3, rarity: 'common' },
  // A ponta ainda não alcançou as outras três peças: a ressonância permanece no marco +10.
  { stageName: 'Clube Ranqueado', trainingLevel: 8, wandLevel: 15, tipLevel: 14, rarity: 'uncommon' },
  { stageName: 'Ala Proibida', trainingLevel: 14, wandLevel: 30, rarity: 'rare' },
  { stageName: 'Boss de Capítulo', trainingLevel: 20, wandLevel: 50, rarity: 'epic' },
  { stageName: 'Endgame Lendário', trainingLevel: 26, wandLevel: 75, rarity: 'legendary' },
  { stageName: 'Teto Supremo (+99)', trainingLevel: 32, wandLevel: 99, rarity: 'ultimate' },
]

export function simulateFullProgressionCurve(): ProgressionMilestoneSnapshot[] {
  let previousPc = 0
  return stages.map(({ stageName, trainingLevel, wandLevel, tipLevel, rarity }) => {
    const sources = createInitialStatSources()
    for (const key of Object.keys(sources.trainingLevels) as AttributeKey[]) sources.trainingLevels[key] = trainingLevel
    const { equipped } = createStarterWandLoadout()
    for (const slot of WAND_SLOTS) {
      const level = slot === 'tip' ? tipLevel ?? wandLevel : wandLevel
      Object.assign(equipped[slot], { level, rarity, awakeningTier: Math.floor((level - 1) / 10) })
    }
    const effects = computeEquippedWandEffects(equipped)
    sources.wandBonuses = effects.attributeBonuses
    const stats = computeWizardStats(sources, effects.magicRegenBonus)
    const stepGrowthRatio = previousPc ? stats.combatPower / previousPc : 1
    previousPc = stats.combatPower
    return { stageName, trainingLevel, wandLevel, rarity, resonanceTier: effects.resonance.tier, stats, stepGrowthRatio }
  })
}
