import type { Vector2D } from '../../shared/types'
import { applyMirrorOathDamageRule, type MirrorOathDamageSource } from '../quests/MirrorOathDamageRule'
import type { CombatVisualEvent } from '../combat/Projectile'
import type { RoomId } from '../world/RoomTypes'

import { createStability, type StabilityState } from '../combat/StabilitySystem'

export type ElementalStatusKind = 'burning' | 'chilled' | 'soaked' | 'rooted' | 'levitated' | 'shield_sealed' | 'paralyzed' | 'stunned' | 'crystallized'
export interface CombatTargetState extends StabilityState {
  isMirrorOathTrial?: boolean
  mirrorOathProgress?: { parryHitsLanded: number; reactionHitsLanded: number }
  statuses: Partial<Record<ElementalStatusKind, number>>
  knockbackVelocity: Vector2D
  knockbackImpactArmed: boolean
  knockbackSourceDamage: number
  id: string
  roomId: RoomId
  name: string
  position: Vector2D
  radius: number
  hp: number
  maxHp: number
  hitFlashTimer: number
  respawnTimer: number
  playerDefeatRewardPending: boolean
  attackCooldownRemaining: number
  attackCounter: number
  telegraphBeamTimer: number
  beamAim: Vector2D
}

export function damageCombatTarget(target: CombatTargetState, damage: number, playerOwned: boolean,
  source: MirrorOathDamageSource = 'direct_attack', events?: CombatVisualEvent[]): number {
  if (target.hp <= 0 || !Number.isFinite(damage) || damage <= 0) return 0
  if (target.statuses.crystallized && target.statuses.crystallized > 0 && !target.isMirrorOathTrial) {
    delete target.statuses.crystallized
    damage = Math.round(damage * 1.2)
  }
  if (target.isMirrorOathTrial) {
    damage = applyMirrorOathDamageRule({ rawDamage: damage, source })
    if (playerOwned && target.mirrorOathProgress) {
      if (source === 'parry_deflect') target.mirrorOathProgress.parryHitsLanded++
      if (source === 'elemental_reaction') target.mirrorOathProgress.reactionHitsLanded++
    }
    if (source === 'direct_attack') events?.push({ type: 'mirror_aegis', position: { ...target.position } })
  }
  const amount = Math.min(target.hp, damage)
  target.hp -= amount
  if (amount > 0 && target.hp === 0) {
    target.respawnTimer = 2
    target.playerDefeatRewardPending = playerOwned
  }
  return amount
}

export function createTrainingDummy(id: string, roomId: RoomId, name: string, position: Vector2D): CombatTargetState {
  return { ...createStability(), id, roomId, name, position, radius: 22, hp: 250, maxHp: 250, hitFlashTimer: 0,
    respawnTimer: 0, playerDefeatRewardPending: false, attackCooldownRemaining: 2.4, statuses: {}, knockbackVelocity: { x: 0, y: 0 },
    knockbackImpactArmed: false, knockbackSourceDamage: 0, attackCounter: 0, telegraphBeamTimer: 0, beamAim: { x: 1, y: 0 } }
}
