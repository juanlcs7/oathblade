import { damageCombatTarget, type CombatTargetState, type ElementalStatusKind } from '../entities/CombatTarget'
import { resolveWizardCollisions, type WallCollider } from '../physics/Collision'
import { sweepRect } from '../physics/Sweep'
import type { MovingStaircaseState } from '../world/MovingStaircaseSystem'
import type { RoomDefinition } from '../world/RoomTypes'
import { resolveEntityMovement } from '../world/WalkabilityValidator'
import { detonateBallisticImpact } from './ElementalReactions'
import type { CombatVisualEvent } from './Projectile'
import { isGuardBroken } from './StabilitySystem'

export function isTargetStunned(target: CombatTargetState): boolean {
  return isGuardBroken(target) || (target.statuses.paralyzed ?? 0) > 0 || (target.statuses.stunned ?? 0) > 0
}

export function applyElementalStatus(target: CombatTargetState, status: ElementalStatusKind, durationSec: number) {
  if (durationSec > 0) target.statuses[status] = Math.max(target.statuses[status] ?? 0, durationSec)
}

export function updateTargetStatuses(
  target: CombatTargetState,
  walls: WallCollider[],
  dt: number,
  events: CombatVisualEvent[] = [],
  room?: RoomDefinition,
  movingStaircase?: MovingStaircaseState,
) {
  if (dt <= 0 || !Number.isFinite(dt) || target.hp <= 0) return
  const burn = Math.min(target.statuses.burning ?? 0, dt)
  const intense = Math.min(dt, Math.max(0, (target.statuses.burning ?? 0) - 3))
  // A égide absorve o dano contínuo, mas mantém o status para permitir combos.
  if (burn > 0 && !target.isMirrorOathTrial) damageCombatTarget(target, 4 * burn + 6 * intense, true)
  for (const kind of Object.keys(target.statuses) as ElementalStatusKind[]) {
    const remaining = target.statuses[kind]! - dt
    if (remaining < 1e-9) delete target.statuses[kind]
    else target.statuses[kind] = remaining
  }
  const v = target.knockbackVelocity
  if (!v.x && !v.y) return
  const damping = Math.exp(-8 * dt)
  const travel = (1 - damping) / 8
  if (target.knockbackImpactArmed) {
    const speed = Math.hypot(v.x, v.y)
    const dir = { x: v.x / speed, y: v.y / speed }
    let contact = Infinity
    for (const { bounds } of walls) {
      const x = Math.max(bounds.x, Math.min(target.position.x, bounds.x + bounds.width))
      const y = Math.max(bounds.y, Math.min(target.position.y, bounds.y + bounds.height))
      if ((target.position.x - x) * dir.x + (target.position.y - y) * dir.y >= 0) continue
      contact = Math.min(contact, sweepRect(target.position, dir, target.radius, bounds))
    }
    if (contact <= speed * travel) {
      target.position = { x: target.position.x + dir.x * contact, y: target.position.y + dir.y * contact }
      detonateBallisticImpact(target, events)
      return
    }
  }
  const nextX = target.position.x + v.x * travel
  const nextY = target.position.y + v.y * travel
  if (room) {
    const resolved = resolveEntityMovement(room, target.position.x, target.position.y, nextX, nextY, target.radius, movingStaircase)
    target.position = { x: resolved.x, y: resolved.y }
    if (resolved.didCollide) {
      v.x *= 0.35
      v.y *= 0.35
    }
  } else {
    const body = { position: { x: nextX, y: nextY }, velocity: v, radius: target.radius }
    resolveWizardCollisions(body, walls)
    target.position = body.position
  }
  v.x *= damping
  v.y *= damping
  if (Math.hypot(v.x, v.y) < 0.1) {
    target.knockbackVelocity = { x: 0, y: 0 }
    target.knockbackImpactArmed = false
    target.knockbackSourceDamage = 0
  }
}
