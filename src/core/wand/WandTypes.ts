export const WAND_SLOTS = ['wood', 'core', 'grip', 'tip'] as const
export type WandPartSlot = typeof WAND_SLOTS[number]
export type WandRarity = 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary' | 'ultimate'
export type WandPassiveId = 'arc_amplification' | 'frost_resonance' | 'pyre_catalyst' | 'aegis_efficiency' | 'golden_fortune' | 'sovereign_aura'

export interface WandVisualTheme {
  primaryColor: string
  trailColor: string
  shieldColor: string
  hasUltimateAura: boolean
}
export interface WandRarityConfig {
  rarity: WandRarity
  label: string
  maxLevel: number
  statMultiplier: number
  maxPassives: number
  badgeColor: string
}
export interface WandPartInstance {
  instanceId: string
  templateId: string
  name: string
  slot: WandPartSlot
  rarity: WandRarity
  level: number
  awakeningTier: number
  passives: WandPassiveId[]
  visualTheme?: Partial<WandVisualTheme>
}
export type EquippedWandState = Record<WandPartSlot, WandPartInstance>
export const WAND_RARITY_CONFIG: Record<WandRarity, WandRarityConfig> = {
  common: { rarity: 'common', label: 'Comum', maxLevel: 10, statMultiplier: 1, maxPassives: 0, badgeColor: '#94a3b8' },
  uncommon: { rarity: 'uncommon', label: 'Incomum', maxLevel: 20, statMultiplier: 1.25, maxPassives: 0, badgeColor: '#22c55e' },
  rare: { rarity: 'rare', label: 'Raro', maxLevel: 35, statMultiplier: 1.6, maxPassives: 0, badgeColor: '#38bdf8' },
  epic: { rarity: 'epic', label: 'Épico', maxLevel: 55, statMultiplier: 2.1, maxPassives: 1, badgeColor: '#a855f7' },
  legendary: { rarity: 'legendary', label: 'Lendário', maxLevel: 75, statMultiplier: 2.8, maxPassives: 1, badgeColor: '#f59e0b' },
  ultimate: { rarity: 'ultimate', label: 'Ultimate', maxLevel: 99, statMultiplier: 3.8, maxPassives: 2, badgeColor: '#f43f5e' },
}
