import type { Vector2D } from '../../shared/types'

export interface PlayerInputFrame {
  move: Vector2D
  aimDirection: Vector2D | null
  primaryAttackHeld: boolean
  shieldHeld: boolean
  shieldJustPressed: boolean
  dashJustPressed: boolean
  interactJustPressed: boolean
  spellJustPressed: [boolean, boolean, boolean, boolean]
  ultimateJustPressed: boolean
  strugglePresses?: number
}

export const spellActions = ['spell1', 'spell2', 'spell3', 'spell4'] as const
export type InputAction = 'primary' | 'shield' | 'dash' | 'interact' | 'ultimate' | typeof spellActions[number]
