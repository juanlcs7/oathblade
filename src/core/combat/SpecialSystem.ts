import type { WizardState } from '../entities/Wizard'
import { damageCombatTarget } from '../entities/CombatTarget'
import { wizardOutgoingDamage } from './WizardDamage'
import type { WorldCombatContext } from './CombatSystem'
import { isGuardBroken, applyStabilityDamage } from './StabilitySystem'
import { resolveBeamClashInstantWin, shouldTriggerBeamClash, startBeamClash } from './BeamClashSystem'
import { sweepRect } from '../physics/Sweep'

export type UltimateId = 'judgment_beam' | 'arcane_meteor' | 'phoenix_aegis'
export const SPECIAL_GAIN = { sparkHit: 4, spellHit: 8, elementalReaction: 15, parryOrGuardBreak: 20, damageTaken: 5 } as const

export function addSpecialCharge(wizard: WizardState, amount: number) {
  const gain = amount > 0 ? amount * wizard.specialChargeMultiplier : amount
  if (Number.isFinite(gain)) wizard.specialCharge = Math.max(0, Math.min(100, wizard.specialCharge + gain))
}
export function canCastUltimate(wizard: WizardState) {
  return wizard.specialCharge >= 100 && !isGuardBroken(wizard)
}
export function castWizardUltimate(state: WorldCombatContext): boolean {
  const { wizard } = state
  if (!canCastUltimate(wizard) || state.activeInteraction) return false
  wizard.specialCharge = 0
  wizard.shieldActive = false
  wizard.parryWindowRemaining = 0
  wizard.invulnerableTimer = 0.65
  if (state.beamClash?.active) {
    resolveBeamClashInstantWin(state)
    return true
  }
  const dir = { x: Math.cos(wizard.facingAngle), y: Math.sin(wizard.facingAngle) }
  const boss = state.boss
  if (boss && boss.hp > 0 && boss.telegraphBeamTimer > 0 && !isGuardBroken(boss)
    && shouldTriggerBeamClash(wizard.position, dir, boss.position, boss.beamAim, state.projectileWalls, 640)) {
    state.beamClash = startBeamClash(wizard.position, boss.id, boss.position)
    boss.telegraphBeamTimer = boss.telegraphRemaining = 0
    boss.activePattern = null
    boss.patternCooldownRemaining = 1.6 * (boss.enraged ? 0.7 : 1)
    boss.knockbackVelocity = { x: 0, y: 0 }
    wizard.velocity = { x: 0, y: 0 }
    wizard.dashTimer = 0
    return true
  }
  let range = 640
  for (const wall of state.projectileWalls) range = Math.min(range, sweepRect(wizard.position, dir, 0, wall.bounds))
  for (const target of state.combatTargets) {
    const dx = target.position.x - wizard.position.x
    const dy = target.position.y - wizard.position.y
    const along = dx * dir.x + dy * dir.y
    if (target.roomId !== state.currentRoomId || target.hp <= 0 || along < 0 || along > range || Math.abs(dx * dir.y - dy * dir.x) > 28 + target.radius) continue
    const amount = damageCombatTarget(target, wizardOutgoingDamage(90, false, wizard.computedStats).finalDamage, true, 'direct_attack', state.combatEvents)
    state.combatEvents.push({ type: 'hit', position: { ...target.position }, amount })
    target.hitFlashTimer = 0.12
    if (applyStabilityDamage(target, 100)) state.combatEvents.push({ type: 'guard_break', playerGuardBreak: true, position: { ...target.position }, grantsCharge: false })
  }
  state.combatEvents.push({ type: 'ultimate_beam', angle: wizard.facingAngle, position: { ...wizard.position }, range })
  return true
}
