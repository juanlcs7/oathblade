import { damageCombatTarget, type CombatTargetState } from '../entities/CombatTarget'
import { calculateReactionBonusDamage } from './CombatFormulas'
import type { WallCollider } from '../physics/Collision'
import type { CombatVisualEvent } from './Projectile'
import { SPELLS, type SpellId } from './Spells'
import { applyStabilityDamage, isGuardBroken } from './StabilitySystem'

export type ElementalReactionId = 'shatter' | 'ballistic_impact' | 'blazing_pyre' | 'overload'
const labels = { shatter: 'ESTILHAÇAR!', ballistic_impact: 'IMPACTO BALÍSTICO!', blazing_pyre: 'PIRA ARDENTE!', overload: 'SOBRECARGA!' }

function damage(t: CombatTargetState, hp: number, stability: number, events: CombatVisualEvent[]) {
  const amount = damageCombatTarget(t, calculateReactionBonusDamage(hp), true, 'elemental_reaction', events)
  if (amount > 0) events.push({ type: 'hit', position: { ...t.position }, amount })
  t.hitFlashTimer = 0.12
  if (stability && applyStabilityDamage(t, stability)) events.push({ type: 'guard_break', playerGuardBreak: true, position: { ...t.position } })
}

function emit(reaction: ElementalReactionId, target: CombatTargetState, events: CombatVisualEvent[], radius?: number) {
  events.push({ type: 'elemental_reaction', reaction, label: labels[reaction], position: { ...target.position }, radius })
  return reaction
}

export function detonateBallisticImpact(t: CombatTargetState, events: CombatVisualEvent[]) {
  t.knockbackImpactArmed = false
  t.knockbackSourceDamage = 0
  t.knockbackVelocity = { x: 0, y: 0 }
  damage(t, 36, 45, events)
  t.statuses.stunned = 1.2
  emit('ballistic_impact', t, events)
}

interface ReactionParams {
  spellId: SpellId
  primaryTarget: CombatTargetState
  allTargets: CombatTargetState[]
  walls: WallCollider[]
  events: CombatVisualEvent[]
  wasGuardBroken?: boolean
}

export function tryTriggerSpellReaction({ spellId, primaryTarget: t, allTargets, events, wasGuardBroken = isGuardBroken(t) }: ReactionParams): ElementalReactionId | null {
  let reaction: ElementalReactionId | null = null
  if (spellId === 'depulso') {
    t.knockbackImpactArmed = true
    t.knockbackSourceDamage = SPELLS.depulso.damage
    if (t.statuses.levitated || wasGuardBroken) {
      const v = t.knockbackVelocity
      const speed = Math.hypot(v.x, v.y)
      t.knockbackVelocity = speed ? { x: 680 * v.x / speed, y: 680 * v.y / speed } : { x: 680, y: 0 }
      damage(t, 24, 0, events)
      reaction = emit('ballistic_impact', t, events)
    }
  }
  if (spellId === 'ignis' && t.statuses.rooted) {
    delete t.statuses.rooted
    damage(t, 28, 0, events)
    t.statuses.burning = 5
    t.statuses.shield_sealed = 3
    return emit('blazing_pyre', t, events)
  }
  const ice = spellId === 'depulso' && !!t.statuses.chilled
  const storm = spellId === 'fulmen' && !!t.statuses.soaked
  if (!ice && !storm) return reaction
  const radius = ice ? 130 : 160
  if (ice) delete t.statuses.chilled
  else {
    delete t.statuses.soaked
    t.statuses.paralyzed = 1
  }
  damage(t, ice ? 32 : 34, 0, events)
  for (const other of allTargets) {
    if (other === t || other.roomId !== t.roomId || other.hp <= 0) continue
    if (Math.hypot(other.position.x - t.position.x, other.position.y - t.position.y) > radius) continue
    damage(other, ice ? 20 : 26, ice ? 25 : 30, events)
    if (storm) other.statuses.paralyzed = 1
  }
  return emit(ice ? 'shatter' : 'overload', t, events, radius)
}
