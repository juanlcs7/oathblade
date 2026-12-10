import { createTrainingDummy } from '../entities/CombatTarget'
import type { BossEntityState, BossAttackPatternId } from './BossTypes'
import type { WorldCombatContext } from '../combat/CombatSystem'
import { isTargetStunned } from '../combat/StatusEffects'
import { applyStabilityDamage } from '../combat/StabilitySystem'
import { wizardIncomingDamage } from '../combat/WizardDamage'
import { addSpecialCharge, SPECIAL_GAIN } from '../combat/SpecialSystem'
import { resolveWizardCollisions } from '../physics/Collision'
import { rayCircle, sweepRect } from '../physics/Sweep'

const PATTERNS: BossAttackPatternId[] = ['arcane_fan', 'runic_eruption', 'sovereign_beam']

export function createFirstBoss(): BossEntityState {
  return {
    ...createTrainingDummy('archon-vael', 'boss_sanctum', 'Archon Vael', { x: 0, y: -80 }),
    title: 'Guardião das Runas Antigas', radius: 30, hp: 1800, maxHp: 1800,
    attack: 28, defense: 18, stability: 160, maxStability: 160, stabilityRegenPerSec: 20,
    velocity: { x: 0, y: 0 }, facingAngle: Math.PI / 2,
    enraged: false, enrageTransitionPulse: 0, activePattern: null,
    telegraphRemaining: 0, telegraphTargetAngle: 0, patternCooldownRemaining: 1.6,
    patternCycleIndex: 0, hazardZones: [],
  }
}

function damageWizard(state: WorldCombatContext, base: number, stability: number, burning = false) {
  const w = state.wizard
  if (w.invulnerableTimer > 0 || w.hp <= 0) return
  const raw = wizardIncomingDamage(base, false, w.computedStats).finalDamage
  const mitigated = w.phoenixAegisRemaining > 0 ? Math.max(1, Math.round(raw * 0.6)) : raw
  const amount = Math.min(w.hp, mitigated)
  w.hp -= amount
  if (burning) w.statuses.burning = 3
  state.combatEvents.push({ type: 'hit', position: { ...w.position }, amount, grantsCharge: false })
  if (applyStabilityDamage(w, stability)) {
    w.shieldActive = false
    w.parryWindowRemaining = 0
    state.combatEvents.push({ type: 'guard_break', position: { ...w.position }, grantsCharge: false })
  }
  addSpecialCharge(w, SPECIAL_GAIN.damageTaken)
}

/** Called after player actions so a telegraphed beam can be contested on its final tick. */
export function updateBossEncounter(dt: number, state: WorldCombatContext, boss: BossEntityState): void {
  if (!Number.isFinite(dt) || dt <= 0 || boss.hp <= 0 || state.wizard.hp <= 0
    || state.currentRoomId !== boss.roomId || state.activeInteraction || state.beamClash?.active) return
  const w = state.wizard
  if (!boss.enraged && boss.hp <= boss.maxHp * 0.4) {
    boss.enraged = true
    boss.enrageTransitionPulse = 0.8
    state.combatEvents.push({ type: 'boss_enrage', position: { ...boss.position } })
  }
  if (boss.enrageTransitionPulse > 0) {
    const push = Math.min(dt, boss.enrageTransitionPulse) * 70
    const dx = w.position.x - boss.position.x, dy = w.position.y - boss.position.y
    const distance = Math.hypot(dx, dy)
    w.position.x += (distance ? dx / distance : 0) * push
    w.position.y += (distance ? dy / distance : 1) * push
    resolveWizardCollisions(w, state.projectileWalls)
    boss.enrageTransitionPulse = Math.max(0, boss.enrageTransitionPulse - dt)
  }
  // Detonated zones survive one tick for the renderer, then expire.
  boss.hazardZones = boss.hazardZones.filter(z => !z.detonated)
  for (const zone of boss.hazardZones) {
    zone.telegraphRemaining = Math.max(0, zone.telegraphRemaining - dt)
    if (zone.telegraphRemaining > 1e-9) continue
    zone.detonated = true
    state.combatEvents.push({ type: 'boss_eruption', position: { ...zone.center }, radius: zone.radius })
    if (Math.hypot(w.position.x - zone.center.x, w.position.y - zone.center.y) <= zone.radius + w.radius) {
      damageWizard(state, zone.damage, zone.stabilityDamage, true)
    }
  }
  if (isTargetStunned(boss)) {
    boss.activePattern = null
    boss.telegraphRemaining = boss.telegraphBeamTimer = 0
    boss.patternCooldownRemaining = Math.max(boss.patternCooldownRemaining, 0.6)
    return
  }
  if (boss.activePattern) {
    boss.telegraphRemaining = Math.max(0, boss.telegraphRemaining - dt)
    boss.telegraphBeamTimer = boss.activePattern === 'sovereign_beam' ? boss.telegraphRemaining : 0
    if (boss.telegraphRemaining > 1e-9) return
    if (boss.activePattern === 'arcane_fan') {
      const count = boss.enraged ? 7 : 5
      for (let i = 0; i < count; i++) {
        const angle = boss.telegraphTargetAngle + (i - (count - 1) / 2) * 14 * Math.PI / 180
        const dir = { x: Math.cos(angle), y: Math.sin(angle) }
        state.projectiles.push({
          id: 'boss-fan-' + state.nextProjectileId++, ownerId: boss.id, kind: 'arcane_spark',
          position: { x: boss.position.x + dir.x * 40, y: boss.position.y + dir.y * 40 },
          velocity: { x: dir.x * 360, y: dir.y * 360 }, radius: 6, damage: 18,
          stabilityDamage: 24, magicGainOnHit: 0, remainingLife: 2.2,
        })
      }
    } else if (boss.activePattern === 'sovereign_beam') {
      const dir = boss.beamAim
      let range = 640
      for (const wall of state.projectileWalls) range = Math.min(range, sweepRect(boss.position, dir, 0, wall.bounds))
      state.combatEvents.push({ type: 'enemy_beam', position: { ...boss.position }, angle: boss.telegraphTargetAngle, range })
      if (rayCircle(boss.position, dir, w.position.x, w.position.y, w.radius + 14) <= range) damageWizard(state, boss.attack, 40)
    }
    boss.activePattern = null
    boss.telegraphBeamTimer = 0
    boss.patternCooldownRemaining = 1.6 * (boss.enraged ? 0.7 : 1)
    return
  }
  boss.patternCooldownRemaining = Math.max(0, boss.patternCooldownRemaining - dt)
  if (boss.patternCooldownRemaining > 1e-9) return
  boss.activePattern = PATTERNS[boss.patternCycleIndex++ % PATTERNS.length]
  boss.telegraphTargetAngle = Math.atan2(w.position.y - boss.position.y, w.position.x - boss.position.x)
  boss.facingAngle = boss.telegraphTargetAngle
  boss.telegraphRemaining = boss.activePattern === 'arcane_fan' ? 0.75 : boss.activePattern === 'runic_eruption' ? 1 : 0.95
  if (boss.activePattern === 'sovereign_beam') {
    boss.telegraphBeamTimer = boss.telegraphRemaining
    boss.beamAim = { x: Math.cos(boss.facingAngle), y: Math.sin(boss.facingAngle) }
  }
  if (boss.activePattern === 'runic_eruption') {
    const count = boss.enraged ? 5 : 3
    boss.hazardZones = Array.from({ length: count }, (_, i) => {
      const angle = (i - 1) * Math.PI * 2 / (count - 1)
      return { id: 'eruption-' + boss.patternCycleIndex + '-' + i,
        center: { x: w.position.x + (i ? Math.cos(angle) * 148 : 0), y: w.position.y + (i ? Math.sin(angle) * 148 : 0) },
        radius: 62, telegraphRemaining: 1, totalTelegraph: 1, damage: 28, stabilityDamage: 35, detonated: false }
    })
  }
}

