export type AttributeKey = 'hp' | 'attack' | 'defense' | 'magic' | 'critDamage' | 'goldGain'
export type AttributeValues = Record<AttributeKey, number>

export interface StatSourceBreakdown {
  trainingLevels: AttributeValues
  wandBonuses: AttributeValues
  questBonuses: AttributeValues
  relicBonuses?: AttributeValues
}

export interface ComputedWizardStats {
  maxHp: number
  attack: number
  defense: number
  defenseMitigation: number
  maxMagic: number
  magicRegenPerSec: number
  critMultiplier: number
  goldMultiplier: number
  combatPower: number
}
