import type { WizardState } from '../entities/Wizard'
import type { PlayerInputFrame } from '../input/InputState'
import type { Vector2D } from '../../shared/types'
import { isGuardBroken } from './StabilitySystem'

import { calculateParryCounterStats } from './CombatFormulas'
import type { ProjectileEntity } from './Projectile'

export function deflectProjectile(shot: ProjectileEntity, ownerId: string, angle: number) {
  const counter = calculateParryCounterStats(Math.hypot(shot.velocity.x, shot.velocity.y), shot.damage, shot.stabilityDamage)
  shot.velocity = { x: counter.speed * Math.cos(angle), y: counter.speed * Math.sin(angle) }
  shot.damage = counter.damage
  shot.stabilityDamage = counter.stabilityDamage
  shot.ownerId = ownerId
  shot.deflected = true
  shot.remainingLife = 1.6
}

export const PARRY_WINDOW_SEC = 0.18
export const SHIELD_DRAIN_PER_SEC = 15
export const SHIELD_BLOCK_MAGIC_COST = 10
export const PARRY_MAGIC_REFUND = 15
export const SHIELD_HALF_ARC_RAD = 75 * Math.PI / 180
export const SHIELD_RADIUS_OFFSET = 14

export function wantsShield(wizard: WizardState, input: PlayerInputFrame, dt: number): boolean {
  return input.shieldHeld && !isGuardBroken(wizard) && wizard.shieldLockoutTimer <= dt
    && (wizard.shieldActive || (input.shieldJustPressed && wizard.magic >= 5))
}

export function shatterShield(wizard: WizardState): void {
  wizard.magic = 0
  wizard.shieldActive = false
  wizard.parryWindowRemaining = 0
  wizard.shieldLockoutTimer = 1.2
}

export function updateWizardShield(wizard: WizardState, input: PlayerInputFrame, dt: number): boolean {
  if (!Number.isFinite(dt) || dt <= 0) return false
  const active = wantsShield(wizard, input, dt)
  wizard.shieldLockoutTimer = Math.max(0, wizard.shieldLockoutTimer - dt)
  wizard.parryWindowRemaining = Math.max(0, wizard.parryWindowRemaining - dt)
  wizard.shieldActive = active
  if (!active) {
    wizard.parryWindowRemaining = 0
    return false
  }
  if (input.shieldJustPressed && wizard.magic >= 5) wizard.parryWindowRemaining = PARRY_WINDOW_SEC
  wizard.magic -= SHIELD_DRAIN_PER_SEC * dt
  if (wizard.magic > 0) return false
  shatterShield(wizard)
  return true
}

export function isFrontalShieldBlock(wizard: Pick<WizardState, 'position' | 'radius' | 'facingAngle' | 'shieldActive'>, projectilePos: Vector2D, radius = 6): boolean {
  const x = projectilePos.x - wizard.position.x
  const y = projectilePos.y - wizard.position.y
  const distance = Math.hypot(x, y)
  return wizard.shieldActive && distance > 0 && distance <= wizard.radius + SHIELD_RADIUS_OFFSET + radius + 1e-9
    && x * Math.cos(wizard.facingAngle) + y * Math.sin(wizard.facingAngle) >= distance * Math.cos(SHIELD_HALF_ARC_RAD) - 1e-9
}
