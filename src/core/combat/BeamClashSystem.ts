import type { Vector2D } from '../../shared/types'
import { damageCombatTarget } from '../entities/CombatTarget'
import { wizardIncomingDamage, wizardOutgoingDamage } from './WizardDamage'
import type { WallCollider } from '../physics/Collision'
import { sweepRect } from '../physics/Sweep'
import type { WorldCombatContext } from './CombatSystem'
import { applyStabilityDamage } from './StabilitySystem'

export interface BeamClashState {
  active: boolean
  opponentId: string
  wizardOrigin: Vector2D
  opponentOrigin: Vector2D
  progress: number
  remainingTime: number
}

export function shouldTriggerBeamClash(wizardPos: Vector2D, wizardAim: Vector2D, enemyPos: Vector2D, enemyAim: Vector2D, walls: WallCollider[] = [], maxRange = 580) {
  const dx = enemyPos.x - wizardPos.x
  const dy = enemyPos.y - wizardPos.y
  const distance = Math.hypot(dx, dy)
  if (!distance || distance > maxRange) return false
  const dir = { x: dx / distance, y: dy / distance }
  const dot = (aim: Vector2D) => (dir.x * aim.x + dir.y * aim.y) / Math.hypot(aim.x, aim.y)
  return dot(wizardAim) >= 0.88 && -dot(enemyAim) >= 0.88
    && walls.every(w => sweepRect(wizardPos, dir, 0, w.bounds) > distance)
}

export function startBeamClash(wizardPos: Vector2D, opponentId: string, opponentPos: Vector2D): BeamClashState {
  return { active: true, opponentId, wizardOrigin: { ...wizardPos }, opponentOrigin: { ...opponentPos }, progress: 0.5, remainingTime: 2.5 }
}

export function updateBeamClash(clash: BeamClashState, wizardStrugglePresses: number, dt: number): 'ongoing' | 'wizard_won' | 'opponent_won' {
  if (clash.active) {
    clash.progress = Math.max(0, Math.min(1, clash.progress + 0.085 * wizardStrugglePresses - 0.24 * dt))
    clash.remainingTime = Math.max(0, clash.remainingTime - dt)
    if (clash.progress > 0 && clash.progress < 1 && clash.remainingTime > 1e-9) return 'ongoing'
    clash.active = false
  }
  return clash.progress >= 0.5 ? 'wizard_won' : 'opponent_won'
}

export function finishBeamClash(state: WorldCombatContext, wizardWon: boolean) {
  const clash = state.beamClash
  if (!clash) return
  const target = state.combatTargets.find(t => t.id === clash.opponentId)
  const victim = wizardWon ? target : state.wizard
  if (victim) {
    const stats = state.wizard.computedStats
    const damage = wizardWon ? wizardOutgoingDamage(85, false, stats) : wizardIncomingDamage(32, false, stats)
    const amount = wizardWon && target ? damageCombatTarget(target, damage.finalDamage, true, 'direct_attack', state.combatEvents) : Math.min(victim.hp, damage.finalDamage)
    if (!wizardWon) victim.hp -= amount
    state.combatEvents.push({ type: 'hit', position: { ...victim.position }, amount })
    if (applyStabilityDamage(victim, 100)) state.combatEvents.push({ type: 'guard_break', playerGuardBreak: wizardWon, position: { ...victim.position }, grantsCharge: false })
    state.combatEvents.push({ type: 'clash_burst', wizardWon, position: { ...victim.position } })
  }
  if (wizardWon && target) {
    const angle = Math.atan2(target.position.y - state.wizard.position.y, target.position.x - state.wizard.position.x)
    target.knockbackVelocity = { x: 480 * Math.cos(angle), y: 480 * Math.sin(angle) }
  }
  clash.active = false
  state.beamClash = null
}

export function resolveBeamClashInstantWin(state: WorldCombatContext) {
  if (state.beamClash?.active) finishBeamClash(state, true)
}
