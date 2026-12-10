import { damageCombatTarget, type CombatTargetState } from '../entities/CombatTarget'
import { calculateReactionBonusDamage } from './CombatFormulas'
import type { WallCollider } from '../physics/Collision'
import type { CombatVisualEvent } from './Projectile'
import { SPELLS, type SpellId } from './Spells'
import { applyStabilityDamage, isGuardBroken } from './StabilitySystem'

export type ElementalReactionId =
  | 'shatter'
  | 'ballistic_impact'
  | 'blazing_pyre'
  | 'overload'
  | 'scalding_steam'
  | 'crystalline_prison'

const labels: Record<ElementalReactionId, string> = {
  shatter: 'ESTILHAÇAR!',
  ballistic_impact: 'IMPACTO BALÍSTICO!',
  blazing_pyre: 'PIRA ARDENTE!',
  overload: 'SOBRECARGA!',
  scalding_steam: 'VAPOR ESCALDANTE!',
  crystalline_prison: 'PRISÃO CRISTALINA!',
}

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
  attackStat?: number
  targetDefense?: number
  reactionBonusMultiplier?: number
}

export function tryTriggerSpellReaction({
  spellId,
  primaryTarget: t,
  allTargets,
  events,
  wasGuardBroken = isGuardBroken(t),
  attackStat = 10,
  targetDefense = 0,
  reactionBonusMultiplier = 1,
}: ReactionParams): ElementalReactionId | null {
  let reaction: ElementalReactionId | null = null
  if (spellId === 'depulso') {
    t.knockbackImpactArmed = true
    t.knockbackSourceDamage = SPELLS.depulso.damage
    if (t.statuses.levitated || wasGuardBroken) {
      const v = t.knockbackVelocity
      const speed = Math.hypot(v.x, v.y)
      t.knockbackVelocity = speed ? { x: 680 * v.x / speed, y: 680 * v.y / speed } : { x: 680, y: 0 }
      damage(t, Math.round(24 * reactionBonusMultiplier), 0, events)
      reaction = emit('ballistic_impact', t, events)
    }
  }
  if ((spellId === 'ignis' && !!t.statuses.chilled) || (spellId === 'glacius' && !!t.statuses.burning)) {
    delete t.statuses.chilled
    delete t.statuses.burning
    const effectiveDefense = Math.max(0, targetDefense * 0.5)
    const mitigation = effectiveDefense / (80 + effectiveDefense)
    const steamDamage = Math.max(1, Math.round(1.25 * attackStat * (1 - mitigation)))
    damage(t, steamDamage, 0, events)
    t.statuses.shield_sealed = Math.max(t.statuses.shield_sealed ?? 0, 2.5)
    return emit('scalding_steam', t, events, 110)
  }
  if (
    (spellId === 'fulmen' && !!t.statuses.chilled) ||
    (spellId === 'glacius' && (!!t.statuses.paralyzed || !!t.statuses.stunned))
  ) {
    delete t.statuses.chilled
    delete t.statuses.paralyzed
    delete t.statuses.stunned
    const prisonDamage = Math.max(1, Math.round(1.15 * attackStat))
    damage(t, prisonDamage, 0, events)
    t.statuses.rooted = Math.max(t.statuses.rooted ?? 0, 1.6)
    t.statuses.crystallized = 2.0
    return emit('crystalline_prison', t, events, 100)
  }
  if ((spellId === 'ignis' && t.statuses.rooted) || (spellId === 'ventus' && t.statuses.burning)) {
    delete t.statuses.rooted
    damage(t, 28, 0, events)
    t.statuses.burning = 5
    t.statuses.shield_sealed = 3
    return emit('blazing_pyre', t, events)
  }
  const ice = spellId === 'depulso' && !!t.statuses.chilled
  const storm = (spellId === 'fulmen' || spellId === 'ventus') && !!t.statuses.soaked
  if (!ice && !storm) return reaction
  const radius = ice ? 130 : 160
  if (ice) delete t.statuses.chilled
  else {
    delete t.statuses.soaked
    t.statuses.paralyzed = 1
  }
  damage(t, ice ? Math.round(32 * reactionBonusMultiplier) : 34, 0, events)
  for (const other of allTargets) {
    if (other === t || other.roomId !== t.roomId || other.hp <= 0) continue
    if (Math.hypot(other.position.x - t.position.x, other.position.y - t.position.y) > radius) continue
    damage(other, ice ? Math.round(20 * reactionBonusMultiplier) : 26, ice ? 25 : 30, events)
    if (storm) other.statuses.paralyzed = 1
  }
  return emit(ice ? 'shatter' : 'overload', t, events, radius)
}
