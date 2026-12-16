import type { CombatModifiers } from '../combat/CombatFormulas'
import type { AttributeKey, AttributeValues, ComputedWizardStats, StatSourceBreakdown } from './StatsTypes'

export const BASE_WIZARD_STATS = {
  hp: 100, attack: 10, defense: 5, magic: 100, magicRegenPerSec: 3, critMultiplier: 1.5, goldMultiplier: 1,
} as const

export const TRAINING_GAIN_PER_LEVEL: Readonly<AttributeValues> = {
  hp: 18, attack: 3, defense: 2, magic: 12, critDamage: 0.03, goldGain: 0.05,
}

export const ATTRIBUTE_KEYS: readonly AttributeKey[] = [
  'hp',
  'attack',
  'defense',
  'magic',
  'critDamage',
  'goldGain',
]

export const ATTRIBUTE_MILESTONE_LEVELS = [5, 10, 15, 20, 25, 30] as const

export interface AttributeMilestone {
  level: number
  title: string
  description: string
  bonusStats: Partial<AttributeValues>
  bonusMagicRegen?: number
  bonusPc: number
}

export const ATTRIBUTE_MILESTONES: Record<AttributeKey, readonly AttributeMilestone[]> = {
  hp: [
    { level: 5, title: 'Pele de Ferro', description: '+40 Vida Máx. & +30 PC', bonusStats: { hp: 40 }, bonusPc: 30 },
    { level: 10, title: 'Vigor da Fênix', description: '+95 Vida Máx., +2% regeneração & +75 PC', bonusStats: { hp: 95 }, bonusPc: 75 },
    { level: 15, title: 'Sangue de Guardião', description: '+160 Vida Máx. & +125 PC', bonusStats: { hp: 160 }, bonusPc: 125 },
    { level: 20, title: 'Coração de Dragão', description: '+240 Vida Máx. & +190 PC', bonusStats: { hp: 240 }, bonusPc: 190 },
    { level: 25, title: 'Corpo Imortal', description: '+340 Vida Máx. & +260 PC', bonusStats: { hp: 340 }, bonusPc: 260 },
    { level: 30, title: 'Égide Viva de Hogwarts', description: '+480 Vida Máx. & +360 PC', bonusStats: { hp: 480 }, bonusPc: 360 },
  ],
  attack: [
    { level: 5, title: 'Faísca Afiada', description: '+5 Ataque & +35 PC', bonusStats: { attack: 5 }, bonusPc: 35 },
    { level: 10, title: 'Lâmina Arcana', description: '+12 Ataque & +80 PC', bonusStats: { attack: 12 }, bonusPc: 80 },
    { level: 15, title: 'Fúria Elemental', description: '+18 Ataque & +110 PC', bonusStats: { attack: 18 }, bonusPc: 110 },
    { level: 20, title: 'Chama Soberana', description: '+26 Ataque & +165 PC', bonusStats: { attack: 26 }, bonusPc: 165 },
    { level: 25, title: 'Ruptura Estelar', description: '+36 Ataque & +230 PC', bonusStats: { attack: 36 }, bonusPc: 230 },
    { level: 30, title: 'Poder de Merlin', description: '+50 Ataque & +320 PC', bonusStats: { attack: 50 }, bonusPc: 320 },
  ],
  defense: [
    { level: 5, title: 'Postura de Protego', description: '+4 Defesa & +30 PC', bonusStats: { defense: 4 }, bonusPc: 30 },
    { level: 10, title: 'Bastião Rúnico', description: '+9 Defesa & +70 PC', bonusStats: { defense: 9 }, bonusPc: 70 },
    { level: 15, title: 'Muralha de Pedra', description: '+15 Defesa & +115 PC', bonusStats: { defense: 15 }, bonusPc: 115 },
    { level: 20, title: 'Escudo Inquebrável', description: '+22 Defesa & +165 PC', bonusStats: { defense: 22 }, bonusPc: 165 },
    { level: 25, title: 'Armadura Astral', description: '+30 Defesa & +225 PC', bonusStats: { defense: 30 }, bonusPc: 225 },
    { level: 30, title: 'Fortaleza Eterna', description: '+42 Defesa & +310 PC', bonusStats: { defense: 42 }, bonusPc: 310 },
  ],
  magic: [
    { level: 5, title: 'Manancial Astral', description: '+35 Magia Máx. & +30 PC', bonusStats: { magic: 35 }, bonusPc: 30 },
    { level: 10, title: 'Fluxo Contínuo', description: '+75 Magia Máx., +0.5 MP/s & +70 PC', bonusStats: { magic: 75 }, bonusMagicRegen: 0.5, bonusPc: 70 },
    { level: 15, title: 'Poço Arcano', description: '+120 Magia Máx. & +115 PC', bonusStats: { magic: 120 }, bonusPc: 115 },
    { level: 20, title: 'Maré Etérea', description: '+175 Magia Máx., +0.8 MP/s & +165 PC', bonusStats: { magic: 175 }, bonusMagicRegen: 0.8, bonusPc: 165 },
    { level: 25, title: 'Infinito Celeste', description: '+240 Magia Máx. & +230 PC', bonusStats: { magic: 240 }, bonusPc: 230 },
    { level: 30, title: 'Fonte Primordial', description: '+320 Magia Máx., +1.2 MP/s & +310 PC', bonusStats: { magic: 320 }, bonusMagicRegen: 1.2, bonusPc: 310 },
  ],
  critDamage: [
    { level: 5, title: 'Golpe Letal', description: '+8% Dano Crítico & +40 PC', bonusStats: { critDamage: 0.08 }, bonusPc: 40 },
    { level: 10, title: 'Precisão Cirúrgica', description: '+14% Dano Crítico & +85 PC', bonusStats: { critDamage: 0.14 }, bonusPc: 85 },
    { level: 15, title: 'Execução Arcana', description: '+20% Dano Crítico & +130 PC', bonusStats: { critDamage: 0.2 }, bonusPc: 130 },
    { level: 20, title: 'Fenda Fatal', description: '+28% Dano Crítico & +185 PC', bonusStats: { critDamage: 0.28 }, bonusPc: 185 },
    { level: 25, title: 'Sentença do Relâmpago', description: '+36% Dano Crítico & +245 PC', bonusStats: { critDamage: 0.36 }, bonusPc: 245 },
    { level: 30, title: 'Juízo Supremo', description: '+48% Dano Crítico & +330 PC', bonusStats: { critDamage: 0.48 }, bonusPc: 330 },
  ],
  goldGain: [
    { level: 5, title: 'Alquimia Dourada', description: '+10% Moedas & +35 PC', bonusStats: { goldGain: 0.1 }, bonusPc: 35 },
    { level: 10, title: 'Toque de Flamel', description: '+18% Moedas & +75 PC', bonusStats: { goldGain: 0.18 }, bonusPc: 75 },
    { level: 15, title: 'Cofre de Gringotes', description: '+26% Moedas & +120 PC', bonusStats: { goldGain: 0.26 }, bonusPc: 120 },
    { level: 20, title: 'Fortuna Real', description: '+36% Moedas & +170 PC', bonusStats: { goldGain: 0.36 }, bonusPc: 170 },
    { level: 25, title: 'Midas Arcano', description: '+48% Moedas & +230 PC', bonusStats: { goldGain: 0.48 }, bonusPc: 230 },
    { level: 30, title: 'Tesouro dos Fundadores', description: '+65% Moedas & +310 PC', bonusStats: { goldGain: 0.65 }, bonusPc: 310 },
  ],
}

export function computeAttributeMilestoneBonuses(trainingLevels: AttributeValues): {
  stats: AttributeValues
  magicRegenBonus: number
  bonusPc: number
  unlockedCount: number
} {
  const stats: AttributeValues = { hp: 0, attack: 0, defense: 0, magic: 0, critDamage: 0, goldGain: 0 }
  let magicRegenBonus = 0
  let bonusPc = 0
  let unlockedCount = 0

  for (const attr of ATTRIBUTE_KEYS) {
    const level = trainingLevels[attr] ?? 0
    if (level < 5) continue
    for (const m of ATTRIBUTE_MILESTONES[attr]) {
      if (level >= m.level) {
        unlockedCount += 1
        bonusPc += m.bonusPc
        if (m.bonusMagicRegen) magicRegenBonus += m.bonusMagicRegen
        if (m.bonusStats.hp) stats.hp += m.bonusStats.hp
        if (m.bonusStats.attack) stats.attack += m.bonusStats.attack
        if (m.bonusStats.defense) stats.defense += m.bonusStats.defense
        if (m.bonusStats.magic) stats.magic += m.bonusStats.magic
        if (m.bonusStats.critDamage) stats.critDamage = Number((stats.critDamage + m.bonusStats.critDamage).toFixed(4))
        if (m.bonusStats.goldGain) stats.goldGain = Number((stats.goldGain + m.bonusStats.goldGain).toFixed(4))
      }
    }
  }

  return { stats, magicRegenBonus, bonusPc, unlockedCount }
}

export function createInitialStatSources(): StatSourceBreakdown {
  const zero = { hp: 0, attack: 0, defense: 0, magic: 0, critDamage: 0, goldGain: 0 }
  return { trainingLevels: { ...zero }, wandBonuses: { ...zero }, questBonuses: { ...zero } }
}

export function computeWizardStats(sources: StatSourceBreakdown, magicRegenBonus = 0): ComputedWizardStats {
  const { trainingLevels, wandBonuses, questBonuses, relicBonuses } = sources
  const milestones = computeAttributeMilestoneBonuses(trainingLevels)
  function bonus(key: AttributeKey) {
    return (
      trainingLevels[key] * TRAINING_GAIN_PER_LEVEL[key] +
      milestones.stats[key] +
      wandBonuses[key] +
      questBonuses[key] +
      (relicBonuses?.[key] ?? 0)
    )
  }
  const maxHp = BASE_WIZARD_STATS.hp + bonus('hp')
  const attack = BASE_WIZARD_STATS.attack + bonus('attack')
  const defense = BASE_WIZARD_STATS.defense + bonus('defense')
  const maxMagic = BASE_WIZARD_STATS.magic + bonus('magic')
  const critMultiplier = BASE_WIZARD_STATS.critMultiplier + bonus('critDamage')
  const goldMultiplier = BASE_WIZARD_STATS.goldMultiplier + bonus('goldGain')
  const effectiveDefense = Math.max(0, defense)
  const defenseMitigation = Math.min(0.75, effectiveDefense / (effectiveDefense + 80))
  const magicRegenPerSec =
    BASE_WIZARD_STATS.magicRegenPerSec + 0.25 * trainingLevels.magic + milestones.magicRegenBonus + magicRegenBonus
  const combatPower = Math.round(
    maxHp * 0.6 +
      attack * 14 +
      defense * 12 +
      maxMagic * 0.8 +
      (critMultiplier - 1) * 400 +
      (goldMultiplier - 1) * 200,
  )
  return { maxHp, attack, defense, defenseMitigation, maxMagic, magicRegenPerSec, critMultiplier, goldMultiplier, combatPower }
}

export function toCombatModifiers(stats: ComputedWizardStats): CombatModifiers {
  return { attackBonus: stats.attack - BASE_WIZARD_STATS.attack, defenseReduction: stats.defenseMitigation,
    critDamageMultiplier: stats.critMultiplier }
}
