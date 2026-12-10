export interface StabilityState {
  stability: number
  maxStability: number
  stabilityRegenPerSec: number
  stabilityRegenDelayRemaining: number
  guardBrokenTimer: number
}

export function createStability(): StabilityState {
  return { stability: 100, maxStability: 100, stabilityRegenPerSec: 18, stabilityRegenDelayRemaining: 0, guardBrokenTimer: 0 }
}

export function isGuardBroken(entity: { guardBrokenTimer: number }): boolean {
  return entity.guardBrokenTimer > 0
}

export function applyStabilityDamage(entity: StabilityState, amount: number): boolean {
  if (isGuardBroken(entity) || !Number.isFinite(amount) || amount <= 0) return false
  entity.stability = Math.max(0, entity.stability - amount)
  entity.stabilityRegenDelayRemaining = 2.2
  if (entity.stability > 0) return false
  entity.guardBrokenTimer = 2
  return true
}

function countdown(seconds: number, dt: number) {
  const remaining = seconds - dt
  return remaining < 1e-9 ? 0 : remaining
}

export function updateStabilityState(entity: StabilityState, dt: number): void {
  if (!Number.isFinite(dt) || dt <= 0) return
  if (isGuardBroken(entity)) {
    entity.guardBrokenTimer = countdown(entity.guardBrokenTimer, dt)
    if (entity.guardBrokenTimer === 0) entity.stability = entity.maxStability
  } else if (entity.stabilityRegenDelayRemaining > 0) {
    entity.stabilityRegenDelayRemaining = countdown(entity.stabilityRegenDelayRemaining, dt)
  } else {
    entity.stability = Math.min(entity.maxStability, entity.stability + entity.stabilityRegenPerSec * dt)
  }
}
