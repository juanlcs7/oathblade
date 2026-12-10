import type { Vector2D } from '../../shared/types'
import type { CombatTargetState } from '../entities/CombatTarget'

export type BossAttackPatternId = 'arcane_fan' | 'runic_eruption' | 'sovereign_beam'
export interface BossHazardZone {
  id: string
  center: Vector2D
  radius: number
  telegraphRemaining: number
  totalTelegraph: number
  damage: number
  stabilityDamage: number
  detonated: boolean
}
export interface BossEntityState extends CombatTargetState {
  title: string
  velocity: Vector2D
  facingAngle: number
  attack: number
  defense: number
  enraged: boolean
  enrageTransitionPulse: number
  activePattern: BossAttackPatternId | null
  telegraphRemaining: number
  telegraphTargetAngle: number
  patternCooldownRemaining: number
  patternCycleIndex: number
  hazardZones: BossHazardZone[]
}

