import { recalculateWizardStats, type WizardState } from '../entities/Wizard'
import type { ResourceWallet } from '../inventory/ResourceTypes'
import {
  ATTRIBUTE_KEYS,
  ATTRIBUTE_MILESTONE_LEVELS,
  ATTRIBUTE_MILESTONES,
  computeAttributeMilestoneBonuses,
  computeWizardStats,
  TRAINING_GAIN_PER_LEVEL,
  type AttributeMilestone,
} from './StatsCalculator'
import type { AttributeKey, AttributeValues } from './StatsTypes'
import { ATTRIBUTE_DISPLAY_INFO, calculateAttributeUpgradeCost } from './TrainingSystem'

export {
  ATTRIBUTE_KEYS,
  ATTRIBUTE_MILESTONE_LEVELS,
  ATTRIBUTE_MILESTONES,
  computeAttributeMilestoneBonuses,
  type AttributeMilestone,
}
export const RESET_ATTRIBUTES_PATRONOS_COST = 15

export interface AttributeThemeMeta {
  key: AttributeKey
  label: string
  subtitle: string
  color: string
  glowColor: string
}

export interface WizardBuildArchetype {
  id: 'balanced' | 'vanguard' | 'bastion' | 'archmage' | 'executioner' | 'alchemist'
  title: string
  color: string
  summary: string
  dominantAttr: AttributeKey | null
}

export interface AttributeStepPreview {
  attr: AttributeKey
  steps: 1 | 5
  currentLevel: number
  targetLevel: number
  totalCost: number
  affordableSteps: number
  beforeValue: string
  afterValue: string
  deltaPc: number
  canAffordAll: boolean
  currentMilestone: AttributeMilestone | null
  nextMilestone: AttributeMilestone | null
  willUnlockMilestone: AttributeMilestone | null
  milestones: readonly AttributeMilestone[]
}

export const ATTRIBUTE_THEME_META: Record<AttributeKey, AttributeThemeMeta> = {
  hp: {
    key: 'hp',
    label: 'Vida',
    subtitle: 'Vigor físico e resistência em duelos prolongados',
    color: '#ef4444',
    glowColor: 'rgba(239, 68, 68, 0.32)',
  },
  attack: {
    key: 'attack',
    label: 'Ataque',
    subtitle: 'Potência ofensiva da Faísca e dos feitiços',
    color: '#f59e0b',
    glowColor: 'rgba(245, 158, 11, 0.34)',
  },
  defense: {
    key: 'defense',
    label: 'Defesa',
    subtitle: 'Mitigação de dano contra rivais e chefes',
    color: '#10b981',
    glowColor: 'rgba(16, 185, 129, 0.32)',
  },
  magic: {
    key: 'magic',
    label: 'Magia',
    subtitle: 'Reserva máxima e regeneração de Mana',
    color: '#38bdf8',
    glowColor: 'rgba(56, 189, 248, 0.34)',
  },
  critDamage: {
    key: 'critDamage',
    label: 'Dano Crítico',
    subtitle: 'Multiplicador letal em golpes críticos e guardas quebradas',
    color: '#c084fc',
    glowColor: 'rgba(192, 132, 252, 0.34)',
  },
  goldGain: {
    key: 'goldGain',
    label: 'Ganho de Ouro',
    subtitle: 'Multiplicador de moedas em duelos, baús e chefes',
    color: '#facc15',
    glowColor: 'rgba(250, 204, 21, 0.34)',
  },
}

export function calculateAttributeStepsCost(currentLevel: number, steps: number): number {
  let total = 0
  for (let i = 0; i < steps; i++) {
    total += calculateAttributeUpgradeCost(currentLevel + i)
  }
  return total
}

export function calculateTotalInvestedCoins(trainingLevels: AttributeValues): number {
  let total = 0
  for (const attr of ATTRIBUTE_KEYS) {
    const lvl = Math.max(0, Math.floor(trainingLevels[attr] ?? 0))
    for (let i = 0; i < lvl; i++) {
      total += calculateAttributeUpgradeCost(i)
    }
  }
  return total
}

export function calculateAttributeResetCoinFee(trainingLevels: AttributeValues): number {
  const invested = calculateTotalInvestedCoins(trainingLevels)
  if (invested <= 0) return 0
  return Math.max(50, Math.floor(invested * 0.1))
}

export function evaluateWizardBuildArchetype(trainingLevels: AttributeValues): WizardBuildArchetype {
  const entries = ATTRIBUTE_KEYS.map(key => ({ key, level: Math.max(0, Math.floor(trainingLevels[key] ?? 0)) }))
  const totalLevels = entries.reduce((sum, e) => sum + e.level, 0)
  if (totalLevels < 3) {
    return {
      id: 'balanced',
      title: 'Iniciado Equilibrado',
      color: '#94a3b8',
      summary: 'Distribua níveis nos atributos para moldar seu estilo de duelo em Hogwarts.',
      dominantAttr: null,
    }
  }

  const sorted = [...entries].sort((a, b) => b.level - a.level)
  const top = sorted[0]
  const second = sorted[1]

  // Se estiver bem distribuído (diferença pequena), classifica como Iniciado Equilibrado
  if (top.level - second.level <= 1 && top.level < totalLevels * 0.34) {
    return {
      id: 'balanced',
      title: 'Iniciado Equilibrado',
      color: '#38bdf8',
      summary: 'Build versátil com boa distribuição entre ataque, defesa e recursos arcanos.',
      dominantAttr: null,
    }
  }

  switch (top.key) {
    case 'attack':
      return {
        id: 'vanguard',
        title: 'Vanguarda Ofensiva',
        color: '#f59e0b',
        summary: 'Foco em pressão ofensiva máxima e alto dano base em cada feitiço.',
        dominantAttr: 'attack',
      }
    case 'hp':
    case 'defense':
      return {
        id: 'bastion',
        title: 'Bastião Indestrutível',
        color: '#10b981',
        summary: 'Alta sobrevivência e mitigação de dano para dominar duelos longos e chefes.',
        dominantAttr: top.key,
      }
    case 'magic':
      return {
        id: 'archmage',
        title: 'Arquimago Elemental',
        color: '#38bdf8',
        summary: 'Reserva abundante e regeneração veloz de Magia para combos elementais constantes.',
        dominantAttr: 'magic',
      }
    case 'critDamage':
      return {
        id: 'executioner',
        title: 'Carrasco Crítico',
        color: '#c084fc',
        summary: 'Especialista em punir guardas quebradas e explodir alvos com dano crítico massivo.',
        dominantAttr: 'critDamage',
      }
    case 'goldGain':
      return {
        id: 'alchemist',
        title: 'Mestre da Alquimia',
        color: '#facc15',
        summary: 'Maximiza a geração de Moedas em duelos para acelerar equipamentos e varinha.',
        dominantAttr: 'goldGain',
      }
  }
}

export function previewAttributeSteps(
  wizard: WizardState,
  attr: AttributeKey,
  steps: 1 | 5,
  availableCoins: number,
): AttributeStepPreview {
  const currentLevel = wizard.statSources.trainingLevels[attr]
  const targetLevel = currentLevel + steps
  const totalCost = calculateAttributeStepsCost(currentLevel, steps)

  let affordableSteps = 0
  let runningCost = 0
  for (let i = 0; i < steps; i++) {
    const stepCost = calculateAttributeUpgradeCost(currentLevel + i)
    if (runningCost + stepCost <= availableCoins) {
      runningCost += stepCost
      affordableSteps += 1
    } else {
      break
    }
  }

  const baseStatsNow = computeWizardStats(wizard.statSources)
  const nextStats = computeWizardStats({
    ...wizard.statSources,
    trainingLevels: { ...wizard.statSources.trainingLevels, [attr]: targetLevel },
  })

  const format = ATTRIBUTE_DISPLAY_INFO[attr].format
  const milestones = ATTRIBUTE_MILESTONES[attr]
  const currentMilestone = [...milestones].reverse().find(m => currentLevel >= m.level) ?? null
  const nextMilestone = milestones.find(m => currentLevel < m.level) ?? null
  const willUnlockMilestone =
    milestones.find(m => m.level > currentLevel && m.level <= targetLevel) ?? null

  return {
    attr,
    steps,
    currentLevel,
    targetLevel,
    totalCost,
    affordableSteps,
    beforeValue: format(wizard.computedStats),
    afterValue: format(nextStats),
    deltaPc: Math.max(0, nextStats.combatPower - baseStatsNow.combatPower),
    canAffordAll: availableCoins >= totalCost,
    currentMilestone,
    nextMilestone,
    willUnlockMilestone,
    milestones,
  }
}

export function trainAttributeSteps(
  wizard: WizardState,
  wallet: Pick<ResourceWallet, 'coins'>,
  attr: AttributeKey,
  steps: 1 | 5,
):
  | {
      ok: true
      levelsGained: number
      newLevel: number
      spentCoins: number
      pcDelta: number
      unlockedMilestones: AttributeMilestone[]
    }
  | { ok: false; reason: string } {
  const startLevel = wizard.statSources.trainingLevels[attr]
  const firstCost = calculateAttributeUpgradeCost(startLevel)
  if (wallet.coins < firstCost) {
    return { ok: false, reason: `Moedas insuficientes (${wallet.coins}/${firstCost}).` }
  }

  const prevPc = wizard.computedStats.combatPower
  const prevHp = wizard.hp
  const prevMagic = wizard.magic
  let levelsGained = 0
  let spentCoins = 0

  for (let i = 0; i < steps; i++) {
    const cost = calculateAttributeUpgradeCost(wizard.statSources.trainingLevels[attr])
    if (wallet.coins < cost) break
    wallet.coins -= cost
    spentCoins += cost
    wizard.statSources.trainingLevels[attr] += 1
    levelsGained += 1
  }

  const newLevel = wizard.statSources.trainingLevels[attr]
  const unlockedMilestones = ATTRIBUTE_MILESTONES[attr].filter(
    m => m.level > startLevel && m.level <= newLevel,
  )

  recalculateWizardStats(wizard)
  if (attr === 'hp') {
    const milestoneHp = unlockedMilestones.reduce((s, m) => s + (m.bonusStats.hp ?? 0), 0)
    wizard.hp = Math.min(wizard.maxHp, prevHp + levelsGained * TRAINING_GAIN_PER_LEVEL.hp + milestoneHp)
  }
  if (attr === 'magic') {
    const milestoneMp = unlockedMilestones.reduce((s, m) => s + (m.bonusStats.magic ?? 0), 0)
    wizard.magic = Math.min(wizard.maxMagic, prevMagic + levelsGained * TRAINING_GAIN_PER_LEVEL.magic + milestoneMp)
  }

  return {
    ok: true,
    levelsGained,
    newLevel,
    spentCoins,
    pcDelta: Math.max(0, wizard.computedStats.combatPower - prevPc),
    unlockedMilestones,
  }
}

export function resetAttributeTraining(
  wizard: WizardState,
  wallet: Pick<ResourceWallet, 'coins' | 'patronos'>,
  currency: 'coins' | 'patronos',
):
  | { ok: true; refundedCoins: number; feePaid: number; currency: 'coins' | 'patronos' }
  | { ok: false; reason: string } {
  const totalInvested = calculateTotalInvestedCoins(wizard.statSources.trainingLevels)
  if (totalInvested <= 0) {
    return { ok: false, reason: 'Nenhum nível de atributo investido para redistribuir.' }
  }

  if (currency === 'patronos') {
    if (wallet.patronos < RESET_ATTRIBUTES_PATRONOS_COST) {
      return {
        ok: false,
        reason: `Patronos insuficientes (${wallet.patronos}/${RESET_ATTRIBUTES_PATRONOS_COST}).`,
      }
    }
    wallet.patronos -= RESET_ATTRIBUTES_PATRONOS_COST
    wallet.coins += totalInvested
  } else {
    const fee = calculateAttributeResetCoinFee(wizard.statSources.trainingLevels)
    if (wallet.coins + totalInvested < fee) {
      return { ok: false, reason: `Moedas insuficientes para a taxa (${fee} Moedas).` }
    }
    wallet.coins = wallet.coins + totalInvested - fee
  }

  const feePaid =
    currency === 'patronos'
      ? RESET_ATTRIBUTES_PATRONOS_COST
      : calculateAttributeResetCoinFee(wizard.statSources.trainingLevels)

  for (const attr of ATTRIBUTE_KEYS) {
    wizard.statSources.trainingLevels[attr] = 0
  }
  recalculateWizardStats(wizard)

  return {
    ok: true,
    refundedCoins: totalInvested,
    feePaid,
    currency,
  }
}
