import { recalculateWizardStats, type WizardState } from '../entities/Wizard'
import { computeWizardStats, TRAINING_GAIN_PER_LEVEL } from './StatsCalculator'
import type { AttributeKey, ComputedWizardStats } from './StatsTypes'

interface AttributeInfo {
  label: string
  description: string
  format: (stats: ComputedWizardStats) => string
}

export const ATTRIBUTE_DISPLAY_INFO: Record<AttributeKey, AttributeInfo> = {
  hp: { label: 'Vida', description: 'Aumenta a vida máxima.', format: s => String(s.maxHp) },
  attack: { label: 'Ataque', description: 'Fortalece a Faísca e os feitiços.', format: s => String(s.attack) },
  defense: { label: 'Defesa', description: 'Reduz o dano recebido.', format: s => String(s.defense) },
  magic: { label: 'Magia', description: 'Amplia a reserva e a regeneração de magia.', format: s => String(s.maxMagic) },
  critDamage: { label: 'Dano Crítico', description: 'Amplifica o dano contra guardas quebradas.', format: s => Math.round(s.critMultiplier * 100) + '%' },
  goldGain: { label: 'Ganho de Ouro', description: 'Aumenta as moedas recebidas em duelos.', format: s => Math.round(s.goldMultiplier * 100) + '%' },
}

export interface AttributeUpgradePreview {
  attr: AttributeKey
  currentLevel: number
  nextLevel: number
  coinCost: number
  currentDisplayValue: string
  nextDisplayValue: string
  currentPc: number
  nextPc: number
  pcDelta: number
  canAfford: boolean
}

export function calculateAttributeUpgradeCost(currentLevel: number): number {
  return Math.floor(100 * Math.pow(1.24, currentLevel))
}

export function previewAttributeUpgrade(wizard: WizardState, attr: AttributeKey, availableCoins: number): AttributeUpgradePreview {
  const currentLevel = wizard.statSources.trainingLevels[attr]
  const nextLevel = currentLevel + 1
  const next = computeWizardStats({ ...wizard.statSources, trainingLevels: { ...wizard.statSources.trainingLevels, [attr]: nextLevel } })
  const coinCost = calculateAttributeUpgradeCost(currentLevel)
  const format = ATTRIBUTE_DISPLAY_INFO[attr].format
  const currentPc = wizard.computedStats.combatPower
  return { attr, currentLevel, nextLevel, coinCost, currentDisplayValue: format(wizard.computedStats), nextDisplayValue: format(next),
    currentPc, nextPc: next.combatPower, pcDelta: next.combatPower - currentPc, canAfford: availableCoins >= coinCost }
}

export function purchaseAttributeUpgrade(wizard: WizardState, wallet: { coins: number }, attr: AttributeKey) {
  const level = wizard.statSources.trainingLevels[attr]
  const cost = calculateAttributeUpgradeCost(level)
  if (wallet.coins < cost) return { success: false, reason: 'insufficient_coins' as const, spentCoins: 0, newLevel: level, pcDelta: 0 }
  const { hp, magic, computedStats } = wizard
  wallet.coins -= cost
  wizard.statSources.trainingLevels[attr] = level + 1
  recalculateWizardStats(wizard)
  if (attr === 'hp') wizard.hp = Math.min(wizard.maxHp, hp + TRAINING_GAIN_PER_LEVEL.hp)
  if (attr === 'magic') wizard.magic = Math.min(wizard.maxMagic, magic + TRAINING_GAIN_PER_LEVEL.magic)
  return { success: true, spentCoins: cost, newLevel: level + 1, pcDelta: wizard.computedStats.combatPower - computedStats.combatPower }
}
