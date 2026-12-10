import type { CombatTargetState } from '../entities/CombatTarget'
import type { Vector2D } from '../../shared/types'
import type { SpellId } from '../combat/Spells'

export interface DuelistDifficultyProfile {
  id: string; name: string; title: string
  maxHp: number; attack: number; defense: number; maxMagic: number; moveSpeed: number
  preferredRangeMin: number; preferredRangeMax: number; reactionCooldownSec: number; parryChance: number; coinReward: number
}

export interface RivalDuelistState extends CombatTargetState {
  profile: DuelistDifficultyProfile
  title: string; velocity: Vector2D; facingAngle: number; attack: number; defense: number
  magic: number; maxMagic: number; magicRegenPerSec: number
  shieldActive: boolean; parryWindowRemaining: number; shieldHoldTimer: number; shieldLockoutTimer: number; reactionCooldownRemaining: number
  primaryCooldownRemaining: number; spellCooldowns: Record<SpellId, number>
  strafeSign: 1 | -1; strafeTimer: number; parryCredit: number
  aiIntentLabel: 'spacing' | 'attacking' | 'combo_finisher' | 'defending' | 'recovering_magic'
}

export type DuelistActionCommand = 'idle' | 'arcane_spark' | 'glacius' | 'depulso' | 'ignis' | 'fulmen'
