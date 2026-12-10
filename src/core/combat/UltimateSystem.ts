import type { Vector2D } from '../../shared/types'
import { damageCombatTarget } from '../entities/CombatTarget'
import { clampWizardVitals, restoreMagic, type WizardState } from '../entities/Wizard'
import { sweepRect } from '../physics/Sweep'
import { resolveBeamClashInstantWin, shouldTriggerBeamClash, startBeamClash } from './BeamClashSystem'
import type { WorldCombatContext } from './CombatSystem'
import { tryTriggerSpellReaction } from './ElementalReactions'
import { applyStabilityDamage, isGuardBroken } from './StabilitySystem'
import { applyElementalStatus } from './StatusEffects'
import { wizardOutgoingDamage } from './WizardDamage'

export type UltimateId = 'astral_beam' | 'meteor_shower' | 'phoenix_aegis'

export interface UltimateDefinition {
  id: UltimateId
  name: string
  shortName: string
  tag: string
  description: string
}

export const ULTIMATE_CATALOG: Record<UltimateId, UltimateDefinition> = {
  astral_beam: {
    id: 'astral_beam',
    name: 'Feixe Soberano',
    shortName: 'Feixe',
    tag: 'Precisão & Choque',
    description: 'Dispara um feixe arcano contínuo de 650px que atravessa projéteis, quebra a guarda e pode iniciar Choque de Feixes.',
  },
  meteor_shower: {
    id: 'meteor_shower',
    name: 'Chuva de Meteoros',
    shortName: 'Meteoros',
    tag: 'Área & Queimadura',
    description: 'Invoca 5 impactos meteóricos em cascata (raio 85px) causando dano mágico, quebra de estabilidade e Queimadura.',
  },
  phoenix_aegis: {
    id: 'phoenix_aegis',
    name: 'Égide da Fênix',
    shortName: 'Fênix',
    tag: 'Cura & Escudo Solar',
    description: 'Detona onda solar (raio 175px) com repulsão, purifica debuffs, cura 35% HP + 40 Magia e reduz dano em 40% por 4s.',
  },
}

export const ULTIMATE_LIST: readonly UltimateDefinition[] = [
  ULTIMATE_CATALOG.astral_beam,
  ULTIMATE_CATALOG.meteor_shower,
  ULTIMATE_CATALOG.phoenix_aegis,
]

export interface PendingMeteorStrike {
  id: string
  x: number
  y: number
  radius: number
  delayRemaining: number
  totalDelay: number
  damage: number
  stabilityDamage: number
}

const METEOR_DELAYS = [0, 0.18, 0.36, 0.54, 0.72] as const
const METEOR_OFFSETS: readonly Vector2D[] = [
  { x: 0, y: 0 },
  { x: 56, y: -38 },
  { x: -56, y: 38 },
  { x: 48, y: 46 },
  { x: -48, y: -46 },
]
const METEOR_RADIUS = 85
const METEOR_STABILITY_DAMAGE = 28
const PHOENIX_WAVE_RADIUS = 175
const PHOENIX_AEGIS_DURATION = 4.0

export function canActivateUltimate(wizard: WizardState): boolean {
  return wizard.specialCharge >= 100 && !isGuardBroken(wizard)
}

export function activateSelectedUltimate(state: WorldCombatContext): boolean {
  const { wizard } = state
  if (!canActivateUltimate(wizard) || state.activeInteraction) return false

  wizard.specialCharge = 0
  wizard.shieldActive = false
  wizard.parryWindowRemaining = 0
  wizard.invulnerableTimer = 0.65
  state.recordComboTrialEvent?.({ type: 'ultimate_cast' })

  switch (wizard.equippedUltimate) {
    case 'astral_beam':
      executeAstralBeam(state)
      return true
    case 'meteor_shower':
      scheduleMeteorShower(state)
      return true
    case 'phoenix_aegis':
      executePhoenixAegis(state)
      return true
  }
}

function executeAstralBeam(state: WorldCombatContext): void {
  const { wizard } = state
  if (state.beamClash?.active) {
    resolveBeamClashInstantWin(state)
    return
  }
  const dir = { x: Math.cos(wizard.facingAngle), y: Math.sin(wizard.facingAngle) }
  const boss = state.boss
  if (
    boss &&
    boss.hp > 0 &&
    boss.telegraphBeamTimer > 0 &&
    !isGuardBroken(boss) &&
    shouldTriggerBeamClash(wizard.position, dir, boss.position, boss.beamAim, state.projectileWalls, 650)
  ) {
    state.beamClash = startBeamClash(wizard.position, boss.id, boss.position)
    boss.telegraphBeamTimer = boss.telegraphRemaining = 0
    boss.activePattern = null
    boss.patternCooldownRemaining = 1.6 * (boss.enraged ? 0.7 : 1)
    boss.knockbackVelocity = { x: 0, y: 0 }
    wizard.velocity = { x: 0, y: 0 }
    wizard.dashTimer = 0
    return
  }

  let range = 650
  for (const wall of state.projectileWalls) {
    range = Math.min(range, sweepRect(wizard.position, dir, 0, wall.bounds))
  }

  // Atravessa e destrói projéteis inimigos menores na linha do feixe
  for (let i = state.projectiles.length - 1; i >= 0; i--) {
    const shot = state.projectiles[i]
    if (shot.ownerId === wizard.id) continue
    const dx = shot.position.x - wizard.position.x
    const dy = shot.position.y - wizard.position.y
    const along = dx * dir.x + dy * dir.y
    if (along >= 0 && along <= range && Math.abs(dx * dir.y - dy * dir.x) <= 28 + shot.radius) {
      state.projectiles.splice(i, 1)
    }
  }

  for (const target of state.combatTargets) {
    const dx = target.position.x - wizard.position.x
    const dy = target.position.y - wizard.position.y
    const along = dx * dir.x + dy * dir.y
    if (
      target.roomId !== state.currentRoomId ||
      target.hp <= 0 ||
      along < 0 ||
      along > range ||
      Math.abs(dx * dir.y - dy * dir.x) > 28 + target.radius
    ) {
      continue
    }
    const amount = damageCombatTarget(
      target,
      wizardOutgoingDamage(90, false, wizard.computedStats).finalDamage,
      true,
      'direct_attack',
      state.combatEvents,
    )
    state.recordDamageDealt?.(amount)
    state.combatEvents.push({ type: 'hit', position: { ...target.position }, amount })
    target.hitFlashTimer = 0.12
    if (applyStabilityDamage(target, 100)) {
      state.combatEvents.push({
        type: 'guard_break',
        playerGuardBreak: true,
        position: { ...target.position },
        grantsCharge: false,
      })
    }
  }

  state.combatEvents.push({
    type: 'ultimate_beam',
    angle: wizard.facingAngle,
    position: { ...wizard.position },
    range,
  })
}

function scheduleMeteorShower(state: WorldCombatContext): void {
  const { wizard } = state
  const locked = state.lockedTargetId
    ? state.combatTargets.find(t => t.id === state.lockedTargetId && t.roomId === state.currentRoomId && t.hp > 0)
    : undefined
  const center: Vector2D = locked
    ? { x: locked.position.x, y: locked.position.y }
    : {
        x: wizard.position.x + Math.cos(wizard.facingAngle) * 180,
        y: wizard.position.y + Math.sin(wizard.facingAngle) * 180,
      }

  const damage = Math.max(1, Math.round(0.85 * wizard.computedStats.attack))
  if (!state.pendingMeteorStrikes) state.pendingMeteorStrikes = []
  const strikes = state.pendingMeteorStrikes
  for (let i = 0; i < METEOR_DELAYS.length; i++) {
    const offset = METEOR_OFFSETS[i]
    const delay = METEOR_DELAYS[i]
    strikes.push({
      id: `meteor-${state.nextProjectileId++}`,
      x: center.x + offset.x,
      y: center.y + offset.y,
      radius: METEOR_RADIUS,
      delayRemaining: delay,
      totalDelay: Math.max(0.18, delay),
      damage,
      stabilityDamage: METEOR_STABILITY_DAMAGE,
    })
  }
}

export function updatePendingMeteorStrikes(dt: number, state: WorldCombatContext): void {
  if (!Number.isFinite(dt) || dt < 0 || !state.pendingMeteorStrikes || state.pendingMeteorStrikes.length === 0) return
  for (let i = state.pendingMeteorStrikes.length - 1; i >= 0; i--) {
    const meteor = state.pendingMeteorStrikes[i]
    meteor.delayRemaining -= dt
    if (meteor.delayRemaining > 1e-9) continue
    state.pendingMeteorStrikes.splice(i, 1)

    const pos = { x: meteor.x, y: meteor.y }
    state.combatEvents.push({ type: 'meteor_impact', position: pos, radius: meteor.radius })

    for (const target of state.combatTargets) {
      if (target.roomId !== state.currentRoomId || target.hp <= 0) continue
      const dist = Math.hypot(target.position.x - meteor.x, target.position.y - meteor.y)
      if (dist > meteor.radius + target.radius) continue
      const amount = damageCombatTarget(target, meteor.damage, true, 'direct_attack', state.combatEvents)
      state.recordDamageDealt?.(amount)
      state.combatEvents.push({ type: 'hit', position: { ...target.position }, amount })
      target.hitFlashTimer = 0.12
      if (applyStabilityDamage(target, meteor.stabilityDamage)) {
        state.combatEvents.push({
          type: 'guard_break',
          playerGuardBreak: true,
          position: { ...target.position },
          grantsCharge: false,
        })
      }
      applyElementalStatus(target, 'burning', 3)
      tryTriggerSpellReaction({
        spellId: 'ignis',
        primaryTarget: target,
        allTargets: state.combatTargets,
        walls: state.projectileWalls,
        events: state.combatEvents,
        attackStat: state.wizard.computedStats.attack,
      })
    }
  }
}

function executePhoenixAegis(state: WorldCombatContext): void {
  const { wizard } = state
  const waveDamage = Math.max(1, Math.round(1.4 * wizard.computedStats.attack))

  // Purifica debuffs ativos
  delete wizard.statuses.chilled
  delete wizard.statuses.burning
  delete wizard.statuses.rooted
  delete wizard.statuses.shield_sealed

  // Cura 35% do HP máximo + 40 de Magia e ativa redução de dano de 40% por 4s
  const healAmount = Math.round(wizard.maxHp * 0.35)
  wizard.hp = Math.min(wizard.maxHp, wizard.hp + healAmount)
  restoreMagic(wizard, 40)
  wizard.phoenixAegisRemaining = PHOENIX_AEGIS_DURATION
  clampWizardVitals(wizard)

  state.combatEvents.push({
    type: 'phoenix_wave',
    position: { ...wizard.position },
    radius: PHOENIX_WAVE_RADIUS,
  })

  for (const target of state.combatTargets) {
    if (target.roomId !== state.currentRoomId || target.hp <= 0) continue
    const dx = target.position.x - wizard.position.x
    const dy = target.position.y - wizard.position.y
    const dist = Math.hypot(dx, dy)
    if (dist > PHOENIX_WAVE_RADIUS + target.radius) continue
    const amount = damageCombatTarget(target, waveDamage, true, 'direct_attack', state.combatEvents)
    state.recordDamageDealt?.(amount)
    state.combatEvents.push({ type: 'hit', position: { ...target.position }, amount })
    target.hitFlashTimer = 0.12
    const nx = dist > 0 ? dx / dist : 1
    const ny = dist > 0 ? dy / dist : 0
    target.knockbackVelocity = { x: nx * 420, y: ny * 420 }
  }
}
