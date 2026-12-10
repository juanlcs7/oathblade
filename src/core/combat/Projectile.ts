import type { Vector2D } from '../../shared/types'

export interface ProjectileEntity {
  id: string
  ownerId: string
  deflected?: boolean
  kind: 'arcane_spark' | 'ignis_bolt'
  position: Vector2D
  velocity: Vector2D
  radius: number
  damage: number
  stabilityDamage: number
  magicGainOnHit: number
  remainingLife: number
  burnDurationSec?: number
}

export type CombatVisualEvent = (
  | { type: 'hit'; amount: number }
  | { type: 'coins_earned'; amount: number }
  | { type: 'boss_enrage' | 'boss_eruption' | 'mirror_aegis' | 'fast_travel' | 'arcane_spark' | 'meteor_impact' | 'phoenix_wave' }
  | { type: 'clash_burst'; wizardWon: boolean }
  | { type: 'wall_impact' | 'guard_break' | 'parry' | 'shield_block' | 'shield_shatter' | 'spell_cast' | 'beam_fire' | 'cone_wave' | 'dash' | 'elemental_reaction' | 'ultimate_beam' | 'enemy_beam' }
) & {
  reaction?: import('./ElementalReactions').ElementalReactionId
  label?: string
  radius?: number
  playerGuardBreak?: boolean
  grantsCharge?: boolean
  spell?: import('./Spells').SpellId
  angle?: number
  range?: number
  isCritical?: boolean
  position: Vector2D
  amount?: number
  magicRestored?: number
}
