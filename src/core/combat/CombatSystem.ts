import type { Vector2D } from '../../shared/types'
import type { BossEntityState } from '../bosses/BossTypes'
import { updateBossEncounter } from '../bosses/BossAI'
import { calculateSpellDamage, calculateShieldStabilityDrain } from './CombatFormulas'
import { deflectProjectile } from './ShieldSystem'
import { wizardIncomingDamage, wizardOutgoingDamage } from './WizardDamage'
import { toCombatModifiers } from '../progression/StatsCalculator'
import { damageCombatTarget, type CombatTargetState } from '../entities/CombatTarget'
import { clampWizardVitals, consumeMagic, restoreMagic, type WizardState } from '../entities/Wizard'
import { SPELLS, type SpellId } from './Spells'
import { applyElementalStatus, isTargetStunned, updateTargetStatuses } from './StatusEffects'
import { tryTriggerSpellReaction, type ElementalReactionId } from './ElementalReactions'
import type { ComboTrialEvent } from './ComboTrialSystem'
import { resolveAimDirection } from '../input/AimAssist'
import type { PlayerInputFrame } from '../input/InputState'
import type { WallCollider } from '../physics/Collision'
import { rayCircle, sweepRect } from '../physics/Sweep'
import type { InteractionPayload, RoomId } from '../world/RoomTypes'
import type { CombatVisualEvent, ProjectileEntity } from './Projectile'
import { applyStabilityDamage, isGuardBroken, updateStabilityState } from './StabilitySystem'
import { isFrontalShieldBlock, PARRY_MAGIC_REFUND, SHIELD_BLOCK_MAGIC_COST, SHIELD_RADIUS_OFFSET, shatterShield, updateWizardShield } from './ShieldSystem'

import { addSpecialCharge, castWizardUltimate, SPECIAL_GAIN } from './SpecialSystem'
import { updatePendingMeteorStrikes, type PendingMeteorStrike } from './UltimateSystem'
import { computeEffectiveSpellStats, type SpellMasteryMap } from '../spells/SpellMasterySystem'
import {
  WAND_OF_WANDS_ECHO_CHANCE,
  WAND_OF_WANDS_ECHO_DAMAGE_RATIO,
} from '../progression/WandSystem'
import { finishBeamClash, shouldTriggerBeamClash, startBeamClash, updateBeamClash, type BeamClashState } from './BeamClashSystem'

import type { QuestTriggerEvent } from '../quests/QuestTypes'

import { updateDuelistAI } from '../ai/DuelistAI'
import type { DuelistActionCommand, RivalDuelistState } from '../ai/DuelistTypes'

export interface WorldCombatContext {
  boss?: BossEntityState | null
  awardBossReward?(): void
  awardSecretTrialReward?(): void
  rival?: RivalDuelistState | null
  awardRivalReward?(): number
  recordQuestEvent?(event: QuestTriggerEvent): void
  recordComboTrialEvent?(event: ComboTrialEvent): void
  recordDamageDealt?(amount: number, reaction?: ElementalReactionId): void
  comboTrialActive?: boolean
  studyFocusRemaining?: number
  beamClash?: BeamClashState | null
  currentRoom?: import('../world/RoomTypes').RoomDefinition
  movingStaircase?: import('../world/MovingStaircaseSystem').MovingStaircaseState
  unlockSecretPassage?(source: 'fire_spell'): boolean
  awardTrainingReward?(): number
  wizard: WizardState
  currentRoomId: RoomId
  activeInteraction: InteractionPayload | null
  combatTargets: CombatTargetState[]
  projectileWalls: WallCollider[]
  projectiles: ProjectileEntity[]
  combatEvents: CombatVisualEvent[]
  pendingMeteorStrikes?: PendingMeteorStrike[]
  spellMastery?: SpellMasteryMap
  nextProjectileId: number
  lockedTargetId: string | null
  random?: () => number
}

function fireSpark(state: WorldCombatContext, dir: Vector2D): ProjectileEntity {
  const { wizard } = state
  const offset = wizard.radius + 10
  const spark: ProjectileEntity = {
    id: `spark-${state.nextProjectileId++}`, ownerId: wizard.id, kind: 'arcane_spark',
    position: { x: wizard.position.x + dir.x * offset, y: wizard.position.y + dir.y * offset },
    velocity: { x: dir.x * 640, y: dir.y * 640 },
    radius: 6, damage: 14, stabilityDamage: 22, magicGainOnHit: 12, remainingLife: 1.6,
  }
  state.projectiles.push(spark)
  wizard.primaryCooldownRemaining = 0.28
  return spark
}

type Hit = Pick<ProjectileEntity, 'damage' | 'stabilityDamage' | 'position' | 'ownerId' | 'magicGainOnHit'>
function hitTarget(state: WorldCombatContext, shot: Hit & { kind?: ProjectileEntity['kind']; deflected?: boolean }, target: CombatTargetState) {
  const playerHit = shot.ownerId === state.wizard.id
  if (playerHit) addSpecialCharge(state.wizard, shot.kind === 'arcane_spark' ? SPECIAL_GAIN.sparkHit : SPECIAL_GAIN.spellHit)
  const broken = isGuardBroken(target)
  const { finalDamage, isCritical } = playerHit ? wizardOutgoingDamage(shot.damage, broken, state.wizard.computedStats)
    : calculateSpellDamage(shot.damage, broken)
  const amplified = playerHit && shot.kind !== 'arcane_spark' && state.wizard.activeWandPassives.includes('arc_amplification')
  const defense = target === state.rival ? state.rival.defense : target === state.boss ? state.boss.defense : 0
  const mitigation = defense / (80 + defense)
  const damage = damageCombatTarget(target, Math.max(1, Math.round(finalDamage * (amplified ? 1.12 : 1) * (1 - mitigation))), playerHit,
    playerHit && shot.deflected ? 'parry_deflect' : 'direct_attack', state.combatEvents)
  if (applyStabilityDamage(target, shot.stabilityDamage)) {
    state.combatEvents.push({ type: 'guard_break', position: { ...target.position }, playerGuardBreak: playerHit, grantsCharge: playerHit })
  }
  target.hitFlashTimer = 0.12
  if (target.hp === 0 && state.lockedTargetId === target.id) state.lockedTargetId = null
  const before = state.wizard.magic
  if (shot.ownerId === state.wizard.id) restoreMagic(state.wizard, shot.magicGainOnHit)
  if (playerHit && damage > 0) state.recordDamageDealt?.(damage)
  state.combatEvents.push({ type: 'hit', position: shot.position, amount: damage, isCritical, magicRestored: state.wizard.magic - before })
}

function hitWizard(state: WorldCombatContext, shot: ProjectileEntity, blocked: boolean): boolean {
  const { wizard, combatEvents } = state
  const position = { ...shot.position }
  if (blocked && wizard.parryWindowRemaining > 0) {
    const source = state.combatTargets.find(t => t.roomId === state.currentRoomId && t.id === shot.ownerId)
    const angle = source ? Math.atan2(source.position.y - position.y, source.position.x - position.x) : wizard.facingAngle
    deflectProjectile(shot, wizard.id, angle)
    restoreMagic(wizard, PARRY_MAGIC_REFUND)
    combatEvents.push({ type: 'parry', position })
    return true
  }
  if (blocked) {
    wizard.magic = Math.max(0, wizard.magic - SHIELD_BLOCK_MAGIC_COST)
    combatEvents.push({ type: 'shield_block', position })
    if (wizard.magic === 0) {
      shatterShield(wizard)
      combatEvents.push({ type: 'shield_shatter', position })
    }
  } else {
    const { finalDamage, isCritical: critical } = wizardIncomingDamage(shot.damage, isGuardBroken(wizard), wizard.computedStats)
    const mitigated = wizard.phoenixAegisRemaining > 0 ? Math.max(1, Math.round(finalDamage * 0.6)) : finalDamage
    const damage = Math.min(wizard.hp, mitigated)
    wizard.hp -= damage
    if (state.rival && shot.ownerId === state.rival.id) {
      state.rival.magic = Math.min(state.rival.maxMagic, state.rival.magic + shot.magicGainOnHit)
      if (shot.kind === 'ignis_bolt') wizard.statuses.burning = 3
    }
    if (damage > 0) addSpecialCharge(wizard, SPECIAL_GAIN.damageTaken)
    combatEvents.push({ type: 'hit', position, amount: damage, isCritical: critical })
  }
  const drain = blocked ? calculateShieldStabilityDrain(shot.stabilityDamage, toCombatModifiers(wizard.computedStats)) : shot.stabilityDamage
  if (applyStabilityDamage(wizard, drain)) {
    wizard.shieldActive = false
    wizard.parryWindowRemaining = 0
    combatEvents.push({ type: 'guard_break', position: { ...wizard.position }, grantsCharge: false })
  }
  return false
}

function blockRivalHit(state: WorldCombatContext, d: RivalDuelistState, contact: Vector2D, shot: ProjectileEntity) {
  if (d.statuses.shield_sealed || isTargetStunned(d) || !isFrontalShieldBlock(d, contact, shot.radius)) return false
  if (d.parryWindowRemaining > 0) {
    deflectProjectile(shot, d.id, Math.atan2(state.wizard.position.y - contact.y, state.wizard.position.x - contact.x))
    d.magic = Math.min(d.maxMagic, d.magic + PARRY_MAGIC_REFUND)
    state.combatEvents.push({ type: 'parry', position: contact, grantsCharge: false })
  } else {
    d.magic = Math.max(0, d.magic - SHIELD_BLOCK_MAGIC_COST)
    state.combatEvents.push({ type: 'shield_block', position: contact })
    if (applyStabilityDamage(d, calculateShieldStabilityDrain(shot.stabilityDamage))) {
      state.combatEvents.push({ type: 'guard_break', position: contact, playerGuardBreak: true })
    }
    if (d.magic === 0 || isGuardBroken(d)) {
      d.shieldActive = false
      d.shieldHoldTimer = d.parryWindowRemaining = 0
      d.shieldLockoutTimer = 1.2
    }
  }
  return true
}

function spellBlockedByRival(state: WorldCombatContext, target: CombatTargetState, id: SpellId) {
  const d = state.rival
  if (!d || d !== target || !d.shieldActive) return false
  const angle = Math.atan2(state.wizard.position.y - d.position.y, state.wizard.position.x - d.position.x)
  const contact = { x: d.position.x + Math.cos(angle) * d.radius, y: d.position.y + Math.sin(angle) * d.radius }
  const shot: ProjectileEntity = { id: 'counter-' + state.nextProjectileId++, ownerId: state.wizard.id, kind: 'arcane_spark',
    position: contact, velocity: { x: -500 * Math.cos(angle), y: -500 * Math.sin(angle) }, radius: 6,
    remainingLife: 1, magicGainOnHit: 0, damage: SPELLS[id].damage, stabilityDamage: SPELLS[id].stabilityDamage }
  if (!blockRivalHit(state, d, contact, shot)) return false
  if (shot.ownerId === d.id) state.projectiles.push(shot)
  return true
}

function advanceShot(state: WorldCombatContext, shot: ProjectileEntity, dt: number, justFired: boolean): boolean {
  if (shot.remainingLife <= 0) return false
  const speed = Math.hypot(shot.velocity.x, shot.velocity.y)
  const dir = speed > 0 ? { x: shot.velocity.x / speed, y: shot.velocity.y / speed } : { x: 0, y: 0 }
  // Inclui o trajeto até a ponta da varinha para impedir disparos através de uma parede encostada.
  const start = justFired ? state.wizard.position : shot.position
  const distance = speed * Math.min(dt, shot.remainingLife) + (justFired ? state.wizard.radius + 10 : 0)
  let contact = Infinity
  let victim: CombatTargetState | null = null
  let wallId: string | undefined
  for (const wall of state.projectileWalls) {
    const t = sweepRect(start, dir, shot.radius, wall.bounds)
    if (t < contact) { contact = t; wallId = wall.id }
  }
  for (const target of state.combatTargets) {
    if (target.roomId !== state.currentRoomId || target.hp <= 0 || target.id === shot.ownerId) continue
    let t = rayCircle(start, dir, target.position.x, target.position.y, target.radius + shot.radius)
    const d = state.rival
    if (d === target && d.shieldActive && !d.statuses.shield_sealed && !isTargetStunned(d)) {
      const outer = rayCircle(start, dir, d.position.x, d.position.y, d.radius + SHIELD_RADIUS_OFFSET + shot.radius)
      if (Number.isFinite(outer) && isFrontalShieldBlock(d, { x: start.x + dir.x * outer, y: start.y + dir.y * outer }, shot.radius)) t = outer
    }
    if (t < contact) {
      contact = t
      victim = target
    }
  }
  const travel = Math.min(contact, distance)
  if (shot.ownerId !== state.wizard.id && state.wizard.invulnerableTimer <= 1e-9) {
    const w = state.wizard
    const radius = w.radius + shot.radius
    const at = (t: number) => ({ x: start.x + dir.x * t, y: start.y + dir.y * t })
    const outer = rayCircle(start, dir, w.position.x, w.position.y, radius + SHIELD_RADIUS_OFFSET)
    const body = rayCircle(start, dir, w.position.x, w.position.y, radius)
    const blocked = outer <= travel && isFrontalShieldBlock(w, at(outer), shot.radius)
    const t = blocked ? outer : body
    if (t <= distance && t < contact) {
      shot.position = at(t)
      return hitWizard(state, shot, blocked || isFrontalShieldBlock(w, shot.position, shot.radius))
    }
  }
  shot.position = { x: start.x + dir.x * travel, y: start.y + dir.y * travel }
  shot.remainingLife -= dt
  if (contact > distance) return shot.remainingLife > 1e-9
  if (victim) {
    if (state.rival && victim === state.rival && blockRivalHit(state, state.rival, shot.position, shot)) return shot.ownerId === state.rival.id
    hitTarget(state, shot, victim)
    if (shot.kind === 'ignis_bolt') {
      const targetDefense = victim === state.rival ? state.rival.defense : victim === state.boss ? state.boss.defense : 0
      applyElementalStatus(victim, 'burning', shot.burnDurationSec ?? 3)
      tryTriggerSpellReaction({
        spellId: 'ignis',
        primaryTarget: victim,
        allTargets: state.combatTargets,
        walls: state.projectileWalls,
        events: state.combatEvents,
        attackStat: state.wizard.computedStats.attack,
        targetDefense,
      })
    }
  } else {
    state.combatEvents.push({ type: 'wall_impact', position: shot.position })
    if (shot.kind === 'ignis_bolt' && state.currentRoomId === 'central_courtyard'
      && state.currentRoom?.props.some(prop => prop.id === wallId && prop.kind === 'ancient_torch')) {
      state.unlockSecretPassage?.('fire_spell')
    }
  }
  return false
}

function spar(state: WorldCombatContext, target: CombatTargetState, dt: number) {
  if (target.roomId !== 'dueling_club' || target.roomId !== state.currentRoomId || isTargetStunned(target)) return
  const dx = state.wizard.position.x - target.position.x
  const dy = state.wizard.position.y - target.position.y
  const range = Math.hypot(dx, dy)
  if (range >= 560 || range === 0 || target.telegraphBeamTimer > 0) return
  target.attackCooldownRemaining -= dt
  if (target.attackCooldownRemaining > 1e-9) return
  target.attackCooldownRemaining = 2.4
  if (++target.attackCounter % 3 === 0) {
    target.beamAim = { x: dx / range, y: dy / range }
    target.telegraphBeamTimer = 0.75
    return
  }
  state.projectiles.push({
    id: `spark-${state.nextProjectileId++}`, ownerId: target.id, kind: 'arcane_spark',
    position: { ...target.position }, velocity: { x: 360 * dx / range, y: 360 * dy / range },
    radius: 6, damage: 12, stabilityDamage: 24, remainingLife: 1.6, magicGainOnHit: 0,
  })
}

function performRivalAttack(state: WorldCombatContext, d: RivalDuelistState, command: DuelistActionCommand) {
  if (command === 'idle') return
  const { wizard } = state
  const dir = { x: Math.cos(d.facingAngle), y: Math.sin(d.facingAngle) }
  const spark = command === 'arcane_spark'
  const spell = spark ? { damage: 14, stabilityDamage: 22 } : SPELLS[command]
  const shot: ProjectileEntity = {
    id: 'rival-' + state.nextProjectileId++, ownerId: d.id, kind: command === 'ignis' ? 'ignis_bolt' : 'arcane_spark',
    position: { ...d.position }, velocity: { x: dir.x * 540, y: dir.y * 540 }, radius: command === 'ignis' ? 10 : 6,
    damage: Math.max(1, spell.damage + d.attack - 10), stabilityDamage: spell.stabilityDamage, remainingLife: 1.6, magicGainOnHit: spark ? 12 : 0,
  }
  if (spark || command === 'ignis') {
    state.projectiles.push(shot)
    return
  }
  let range = command === 'fulmen' ? 520 : command === 'depulso' ? 210 : 185
  for (const wall of state.projectileWalls) range = Math.min(range, sweepRect(d.position, dir, 0, wall.bounds))
  state.combatEvents.push({ type: command === 'fulmen' ? 'beam_fire' : 'cone_wave', spell: command,
    position: { ...d.position }, angle: d.facingAngle, range })
  if (wizard.invulnerableTimer > 0 || rayCircle(d.position, dir, wizard.position.x, wizard.position.y, wizard.radius) > range) return
  shot.position = { x: wizard.position.x - dir.x * wizard.radius, y: wizard.position.y - dir.y * wizard.radius }
  const blocked = isFrontalShieldBlock(wizard, shot.position)
  const shatter = !blocked && command === 'depulso' && !!wizard.statuses.chilled
  if (shatter) {
    shot.damage += 32
    delete wizard.statuses.chilled
    state.combatEvents.push({ type: 'elemental_reaction', reaction: 'shatter', label: 'ESTILHAÇAR!', position: { ...wizard.position }, grantsCharge: false })
  }
  if (hitWizard(state, shot, blocked)) state.projectiles.push(shot)
  if (!blocked && command === 'glacius') wizard.statuses.chilled = 3.5
}

function releaseHeavyBeam(state: WorldCombatContext, target: CombatTargetState) {
  const { wizard } = state
  const dir = target.beamAim
  let range = 580
  for (const wall of state.projectileWalls) range = Math.min(range, sweepRect(target.position, dir, 0, wall.bounds))
  state.combatEvents.push({ type: 'enemy_beam', position: { ...target.position }, angle: Math.atan2(dir.y, dir.x), range })
  if (wizard.invulnerableTimer > 0 || rayCircle(target.position, dir, wizard.position.x, wizard.position.y, wizard.radius + 12) > range) return
  const amount = Math.min(wizard.hp, wizardIncomingDamage(24, false, wizard.computedStats).finalDamage)
  wizard.hp -= amount
  state.combatEvents.push({ type: 'hit', position: { ...wizard.position }, amount })
  if (applyStabilityDamage(wizard, 40)) state.combatEvents.push({ type: 'guard_break', position: { ...wizard.position }, grantsCharge: false })
  addSpecialCharge(wizard, SPECIAL_GAIN.damageTaken)
}

export function updateCombat(dt: number, state: WorldCombatContext, input: PlayerInputFrame): void {
  const start = state.combatEvents.length
  stepCombat(dt, state, input)
  for (const target of state.combatTargets) {
    if (target.isMirrorOathTrial && target.hp <= 0) {
      target.playerDefeatRewardPending = false
      state.awardSecretTrialReward?.()
      continue
    }
    if (target === state.boss && target.hp <= 0) {
      target.playerDefeatRewardPending = false
      state.awardBossReward?.()
      continue
    }
    if (!target.playerDefeatRewardPending || target.roomId !== 'dueling_club' || state.currentRoomId !== target.roomId) continue
    target.playerDefeatRewardPending = false
    const coins = target === state.rival ? state.awardRivalReward?.() : state.awardTrainingReward?.()
    if (coins !== undefined) state.combatEvents.push({ type: 'coins_earned', amount: coins, position: { ...target.position } })
  }
  for (let i = start; i < state.combatEvents.length; i++) {
    const event = state.combatEvents[i]
    if (event.grantsCharge === false && (event.type === 'parry' || event.type === 'elemental_reaction')) continue
    if (event.type === 'parry') state.recordQuestEvent?.({ type: 'parry_landed' })
    if (event.type === 'guard_break' && event.playerGuardBreak) {
      state.recordQuestEvent?.({ type: 'guard_break_landed' })
      state.recordComboTrialEvent?.({ type: 'guard_break' })
    }
    if (event.type === 'elemental_reaction' && event.reaction) {
      state.recordQuestEvent?.({ type: 'elemental_reaction_triggered', reaction: event.reaction })
      state.recordComboTrialEvent?.({ type: 'elemental_reaction', reaction: event.reaction })
      state.recordDamageDealt?.(0, event.reaction)
    }
    if (event.type === 'elemental_reaction') addSpecialCharge(state.wizard, SPECIAL_GAIN.elementalReaction)
    if ((event.type === 'parry' || event.type === 'guard_break') && event.grantsCharge !== false)
      addSpecialCharge(state.wizard, SPECIAL_GAIN.parryOrGuardBreak)
  }
  clampWizardVitals(state.wizard)
}

function stepCombat(dt: number, state: WorldCombatContext, input: PlayerInputFrame): void {
  if (dt <= 0 || !Number.isFinite(dt)) return
  const { wizard, projectiles } = state
  if (state.beamClash?.active) {
    if (state.activeInteraction || (input.ultimateJustPressed && castWizardUltimate(state))) return
    const outcome = updateBeamClash(state.beamClash, input.strugglePresses ?? input.spellJustPressed.filter(Boolean).length, dt)
    if (outcome !== 'ongoing') {
      finishBeamClash(state, outcome === 'wizard_won')
      addSpecialCharge(wizard, outcome === 'wizard_won' ? SPECIAL_GAIN.parryOrGuardBreak : SPECIAL_GAIN.damageTaken)
    }
    return
  }
  const charging = state.combatTargets.filter(t => t !== state.boss && t.roomId === state.currentRoomId && t.telegraphBeamTimer > 0)
  const shattered = updateWizardShield(wizard, state.activeInteraction || wizard.dashTimer > 0 ? { ...input, shieldHeld: false } : input, dt)
  for (let i = 0; i < wizard.spellCooldowns.length; i++) wizard.spellCooldowns[i] = Math.max(0, wizard.spellCooldowns[i] - dt)
  if (shattered) state.combatEvents.push({ type: 'shield_shatter', position: { ...wizard.position } })
  else if (!wizard.shieldActive) {
    const studyMultiplier = (state.studyFocusRemaining ?? 0) > 0 ? 1.12 : 1
    restoreMagic(wizard, (wizard.magicRegenPerSec * studyMultiplier + (state.comboTrialActive ? 25 : 0)) * dt)
  }
  wizard.primaryCooldownRemaining = Math.max(0, wizard.primaryCooldownRemaining - dt)
  const stunned = isGuardBroken(wizard)
  wizard.phoenixAegisRemaining = Math.max(0, wizard.phoenixAegisRemaining - dt)
  updateStabilityState(wizard, dt)
  updatePendingMeteorStrikes(dt, state)
  for (const target of state.combatTargets) {
    if (target.hp > 0) updateStabilityState(target, dt)
  }
  if (state.activeInteraction) return
  const burning = Math.min(dt, wizard.statuses.burning ?? 0)
  wizard.hp = Math.max(0, wizard.hp - 4 * burning)
  for (const key of Object.keys(wizard.statuses) as (keyof typeof wizard.statuses)[]) {
    const left = wizard.statuses[key]! - dt
    if (left <= 0) delete wizard.statuses[key]
    else wizard.statuses[key] = left
  }
  if (wizard.hp <= 0) return
  let rivalCommand: DuelistActionCommand = 'idle'

  for (const target of state.combatTargets) {
    target.hitFlashTimer = Math.max(0, target.hitFlashTimer - dt)
    if (target.hp <= 0) {
      if (target === state.rival || target === state.boss) continue
      target.respawnTimer = Math.max(0, target.respawnTimer - dt)
      if (target.respawnTimer < 1e-9) {
        target.respawnTimer = 0
        target.hp = target.maxHp
        target.attackCooldownRemaining = 2.4
        target.telegraphBeamTimer = 0
        target.attackCounter = 0
        target.statuses = {}
        target.knockbackImpactArmed = false
        target.knockbackSourceDamage = 0
        target.knockbackVelocity = { x: 0, y: 0 }
        target.stability = target.maxStability
        target.guardBrokenTimer = 0
        target.stabilityRegenDelayRemaining = 0
      }
    } else if (target.roomId === state.currentRoomId) {
      const chilled = Math.min(dt, target.statuses.chilled ?? 0)
      updateTargetStatuses(
        target,
        state.projectileWalls,
        dt,
        state.combatEvents,
        state.currentRoom,
        state.movingStaircase,
      )
      if (target === state.rival) {
        rivalCommand = updateDuelistAI({
          duelist: state.rival,
          wizard,
          projectiles,
          walls: state.projectileWalls,
          dt,
          room: state.currentRoom,
          movingStaircase: state.movingStaircase,
        })
        if (rivalCommand === 'fulmen') {
          target.telegraphBeamTimer = dt
          target.beamAim = { x: Math.cos(state.rival.facingAngle), y: Math.sin(state.rival.facingAngle) }
        }
      } else if (target.hp > 0 && target !== state.boss) spar(state, target, dt - 0.4 * chilled)
    }
  }
  const aim = resolveAimDirection({
    wizardPos: wizard.position, currentFacingAngle: wizard.facingAngle,
    manualAim: input.aimDirection, moveIntent: input.move,
    targets: state.combatTargets.filter(t => t.roomId === state.currentRoomId && t.id !== wizard.id)
      .map(t => ({ id: t.id, position: t.position, active: t.hp > 0 })),
  })
  state.lockedTargetId = aim.lockedTargetId
  wizard.facingAngle = Math.atan2(aim.direction.y, aim.direction.x)
  const usedUltimate = !stunned && input.ultimateJustPressed && castWizardUltimate(state)
  if (state.beamClash?.active) return
  const firstNewIndex = projectiles.length
  for (let i = 0; i < 4; i++) {
    if (stunned || usedUltimate || !input.spellJustPressed[i] || wizard.spellCooldowns[i] > 1e-9) continue
    const id = wizard.equippedSpells[i]
    const effective = computeEffectiveSpellStats(id, state.spellMastery?.[id] ?? 1)
    if (!consumeMagic(wizard, effective.effectiveMagicCost)) continue
    wizard.shieldActive = false
    wizard.parryWindowRemaining = 0
    wizard.spellCooldowns[i] = Number((effective.effectiveCooldownSec * (wizard.spellCooldownMultiplier ?? 1)).toFixed(3))
    castSpell(state, id, aim.direction)
    if (state.beamClash?.active) return
  }
  if (!usedUltimate && !stunned && !wizard.shieldActive && !shattered && input.primaryAttackHeld && wizard.primaryCooldownRemaining <= 0) fireSpark(state, aim.direction)
  for (const target of charging) {
    if (target.hp <= 0 || isTargetStunned(target)) target.telegraphBeamTimer = 0
    else {
      target.telegraphBeamTimer = Math.max(0, target.telegraphBeamTimer - dt)
      if (target.telegraphBeamTimer < 1e-9) {
        target.telegraphBeamTimer = 0
        releaseHeavyBeam(state, target)
      }
    }
  }
  const launched = projectiles.slice(firstNewIndex).filter(p => p.ownerId === wizard.id && !p.deflected)
  if (state.rival && state.rival.hp > 0 && !isTargetStunned(state.rival)) performRivalAttack(state, state.rival, rivalCommand)
  if (state.rival) state.rival.telegraphBeamTimer = 0
  for (let i = 0; i < projectiles.length;) {
    const shot = projectiles[i]
    if (advanceShot(state, shot, dt, launched.includes(shot))) i++
    else projectiles.splice(i, 1)
  }
  if (state.boss) updateBossEncounter(dt, state, state.boss)
}

function castSpell(state: WorldCombatContext, id: SpellId, dir: Vector2D) {
  const { wizard } = state
  const position = { ...wizard.position }
  const angle = Math.atan2(dir.y, dir.x)
  const effective = computeEffectiveSpellStats(id, state.spellMastery?.[id] ?? 1)
  const spell = {
    ...SPELLS[id],
    damage: effective.effectiveDamage,
    stabilityDamage: effective.effectiveStabilityDamage + (id === 'fulmen' && effective.hasMaxMasteryPerk ? 6 : 0),
  }
  state.combatEvents.push({ type: 'spell_cast', position, spell: id, angle })
  // Passiva exclusiva Eco do Destino (Varinha das Varinhas): 15% de chance de Eco Arcano gratuito (0 MP, 65% dano)
  if (wizard.wand?.wandOfWandsEquipped && (state.random ?? Math.random)() < WAND_OF_WANDS_ECHO_CHANCE) {
    const offset = wizard.radius + 14
    const echoDamage = Math.max(1, Math.round(spell.damage * WAND_OF_WANDS_ECHO_DAMAGE_RATIO))
    state.projectiles.push({
      id: `echo-destiny-${state.nextProjectileId++}`,
      ownerId: wizard.id,
      kind: 'arcane_spark',
      position: { x: position.x + dir.x * offset, y: position.y + dir.y * offset },
      velocity: { x: dir.x * 680, y: dir.y * 680 },
      radius: 8,
      remainingLife: 1.6,
      damage: echoDamage,
      stabilityDamage: Math.round(spell.stabilityDamage * 0.65),
      magicGainOnHit: 0,
    })
  }
  if (id === 'ignis') {
    const offset = wizard.radius + 10
    state.projectiles.push({ id: `ignis-${state.nextProjectileId++}`, ownerId: wizard.id, kind: 'ignis_bolt',
      position: { x: position.x + dir.x * offset, y: position.y + dir.y * offset },
      velocity: { x: dir.x * 540, y: dir.y * 540 }, radius: 10, remainingLife: 1.6,
      damage: spell.damage, stabilityDamage: spell.stabilityDamage, magicGainOnHit: 0,
      burnDurationSec: effective.hasMaxMasteryPerk ? 4.5 : 3 })
    return
  }
  if (id === 'herbivicus' || id === 'aqua') {
    const vines = id === 'herbivicus'
    const range = vines ? 240 : 280
    const radius = vines ? 56 : 68
    let reach = range
    for (const t of state.combatTargets) {
      if (t.roomId !== state.currentRoomId || t.hp <= 0) continue
      const dx = t.position.x - position.x
      const dy = t.position.y - position.y
      const forward = dx * dir.x + dy * dir.y
      if (forward >= 0 && forward < reach && Math.abs(dx * dir.y - dy * dir.x) <= t.radius) reach = forward
    }
    const center = { x: position.x + dir.x * reach, y: position.y + dir.y * reach }
    for (const t of state.combatTargets) {
      if (t.roomId !== state.currentRoomId || t.hp <= 0 || Math.hypot(t.position.x - center.x, t.position.y - center.y) > radius + t.radius) continue
      if (spellBlockedByRival(state, t, id)) continue
      hitTarget(state, { ...spell, position: { ...t.position }, ownerId: wizard.id, magicGainOnHit: 0 }, t)
      applyElementalStatus(t, vines ? 'rooted' : 'soaked', (vines ? 4 : 4.5) + (effective.hasMaxMasteryPerk ? 1 : 0))
    }
    return
  }
  let range =
    id === 'fulmen'
      ? 560
      : id === 'glacius'
        ? Math.round(175 * (effective.hasMaxMasteryPerk ? 1.15 : 1))
        : id === 'accio'
          ? 290
          : id === 'ventus'
            ? 230
            : 215
  if (id === 'fulmen') {
    const rival = state.combatTargets.find(t => t.roomId === state.currentRoomId && t.hp > 0 && !isTargetStunned(t)
      && t.telegraphBeamTimer > 0 && shouldTriggerBeamClash(position, dir, t.position, t.beamAim, state.projectileWalls, t === state.boss ? 640 : 580))
    if (rival) {
      state.beamClash = startBeamClash(position, rival.id, rival.position)
      rival.telegraphBeamTimer = 0
      if (rival === state.boss) {
        state.boss.activePattern = null
        state.boss.telegraphRemaining = 0
        state.boss.patternCooldownRemaining = 1.6 * (state.boss.enraged ? 0.7 : 1)
      }
      rival.knockbackVelocity = { x: 0, y: 0 }
      wizard.velocity = { x: 0, y: 0 }
      wizard.dashTimer = 0
      return
    }
    for (const wall of state.projectileWalls) range = Math.min(range, sweepRect(position, dir, 0, wall.bounds))
  }
  state.combatEvents.push({ type: id === 'fulmen' ? 'beam_fire' : 'cone_wave', position, angle, range, spell: id })
  for (const target of state.combatTargets) {
    if (target.hp <= 0 || target.roomId !== state.currentRoomId) continue
    const dx = target.position.x - position.x
    const dy = target.position.y - position.y
    const distance = Math.hypot(dx, dy)
    const forward = dx * dir.x + dy * dir.y
    if (id === 'fulmen') {
      if (forward < 0 || forward > range || Math.abs(dx * dir.y - dy * dir.x) > 14 + target.radius) continue
    } else if (distance > range || forward < distance * Math.cos((id === 'glacius' ? 42 : 36) * Math.PI / 180)) continue
    if (spellBlockedByRival(state, target, id)) continue
    const wasGuardBroken = isGuardBroken(target)
    const targetDefense = target === state.rival ? state.rival.defense : target === state.boss ? state.boss.defense : 0
    hitTarget(state, { ...spell, position: { ...target.position }, ownerId: wizard.id, magicGainOnHit: 0 }, target)
    if (id === 'glacius') {
      const reacted = tryTriggerSpellReaction({
        spellId: 'glacius',
        primaryTarget: target,
        allTargets: state.combatTargets,
        walls: state.projectileWalls,
        events: state.combatEvents,
        wasGuardBroken,
        attackStat: wizard.computedStats.attack,
        targetDefense,
      })
      if (!reacted) applyElementalStatus(target, 'chilled', 3.5)
    }
    if (id === 'accio') {
      applyElementalStatus(target, 'levitated', 2.5)
      if (distance > 0) target.knockbackVelocity = { x: -340 * dx / distance, y: -340 * dy / distance }
      if (effective.hasMaxMasteryPerk) restoreMagic(wizard, 6)
    }
    if (id === 'ventus') {
      const pushSpeed = 260 * (effective.hasMaxMasteryPerk ? 1.2 : 1)
      if (distance > 0) target.knockbackVelocity = { x: pushSpeed * dx / distance, y: pushSpeed * dy / distance }
      if (!target.statuses.burning) applyElementalStatus(target, 'soaked', 3.5)
    }
    if (id === 'depulso' && distance > 0) target.knockbackVelocity = { x: 480 * dx / distance, y: 480 * dy / distance }
    if (id === 'depulso' || id === 'fulmen' || id === 'ventus') {
      tryTriggerSpellReaction({
        spellId: id,
        primaryTarget: target,
        allTargets: state.combatTargets,
        walls: state.projectileWalls,
        events: state.combatEvents,
        wasGuardBroken,
        attackStat: wizard.computedStats.attack,
        targetDefense,
        reactionBonusMultiplier: id === 'depulso' && effective.hasMaxMasteryPerk ? 1.25 : 1,
      })
    }
  }
}
