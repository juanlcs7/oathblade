import type { WizardState } from '../entities/Wizard'
import type { PlayerInputFrame } from '../input/InputState'
import { isGuardBroken } from './StabilitySystem'

export const DASH_DURATION_SEC = 0.18
export const DASH_IFRAMES_SEC = 0.20
export const DASH_SPEED = 720
export const DASH_COOLDOWN_SEC = 1.3

export function updateWizardDash(w: WizardState, input: PlayerInputFrame, dt: number): boolean {
  if (!Number.isFinite(dt) || dt <= 0) return false
  const wasDashing = w.dashTimer > 0
  w.dashTimer = Math.max(0, w.dashTimer - dt)
  w.invulnerableTimer = Math.max(0, w.invulnerableTimer - dt)
  w.dashCooldownRemaining = Math.max(0, w.dashCooldownRemaining - dt)
  const start = input.dashJustPressed && !isGuardBroken(w) && w.dashCooldownRemaining < 1e-9
  if (start) {
    const length = Math.hypot(input.move.x, input.move.y)
    w.dashDirection = length > 0.1 ? { x: input.move.x / length, y: input.move.y / length }
      : { x: Math.cos(w.facingAngle), y: Math.sin(w.facingAngle) }
    w.dashTimer = DASH_DURATION_SEC
    w.invulnerableTimer = DASH_IFRAMES_SEC
    w.dashCooldownRemaining = DASH_COOLDOWN_SEC
    w.shieldActive = false
    w.parryWindowRemaining = 0
  }
  if (w.dashTimer > 0) w.velocity = { x: w.dashDirection.x * DASH_SPEED, y: w.dashDirection.y * DASH_SPEED }
  else if (wasDashing) w.velocity = { x: 0, y: 0 }
  return start
}
