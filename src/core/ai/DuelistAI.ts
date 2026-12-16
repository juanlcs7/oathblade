import type { Vector2D } from '../../shared/types'
import type { WizardState } from '../entities/Wizard'
import { createTrainingDummy } from '../entities/CombatTarget'
import type { ProjectileEntity } from '../combat/Projectile'
import { PARRY_WINDOW_SEC, SHIELD_DRAIN_PER_SEC } from '../combat/ShieldSystem'
import { SPELLS, type SpellId } from '../combat/Spells'
import { isTargetStunned } from '../combat/StatusEffects'
import { resolveWizardCollisions, type WallCollider } from '../physics/Collision'
import { sweepRect } from '../physics/Sweep'
import type { MovingStaircaseState } from '../world/MovingStaircaseSystem'
import type { RoomDefinition } from '../world/RoomTypes'
import { resolveEntityMovement } from '../world/WalkabilityValidator'
import type { DuelistActionCommand, DuelistDifficultyProfile, RivalDuelistState } from './DuelistTypes'

export const CASSIAN_PROFILE: DuelistDifficultyProfile = {
  id: 'cassian-vance', name: 'Cassian Vance', title: 'Duelista Veterano', maxHp: 280, attack: 14, defense: 8,
  maxMagic: 100, moveSpeed: 145, preferredRangeMin: 210, preferredRangeMax: 340, reactionCooldownSec: 2.4,
  parryChance: 0.65, coinReward: 60,
}

export function createRivalDuelist(profile: DuelistDifficultyProfile, spawnPos: Vector2D): RivalDuelistState {
  return { ...createTrainingDummy(profile.id, 'dueling_club', profile.name, { ...spawnPos }), profile, title: profile.title,
    velocity: { x: 0, y: 0 }, facingAngle: 0, radius: 18, hp: profile.maxHp, maxHp: profile.maxHp,
    attack: profile.attack, defense: profile.defense, magic: profile.maxMagic, maxMagic: profile.maxMagic, magicRegenPerSec: 4,
    shieldActive: false, parryWindowRemaining: 0, shieldHoldTimer: 0, shieldLockoutTimer: 0, reactionCooldownRemaining: 0,
    primaryCooldownRemaining: 0, spellCooldowns: { ignis: 0, glacius: 0, depulso: 0, fulmen: 0, ventus: 0, accio: 0, herbivicus: 0, aqua: 0 },
    strafeSign: 1, strafeTimer: 1.8, parryCredit: 1 - profile.parryChance, aiIntentLabel: 'spacing' }
}

export function updateDuelistAI({ duelist: d, wizard, projectiles, walls, dt, room, movingStaircase }: {
  duelist: RivalDuelistState
  wizard: WizardState
  projectiles: ProjectileEntity[]
  walls: WallCollider[]
  dt: number
  room?: RoomDefinition
  movingStaircase?: MovingStaircaseState
}): DuelistActionCommand {
  if (!Number.isFinite(dt) || dt <= 0) return 'idle'
  const decay = (time: number) => Math.max(0, time - dt)
  d.parryWindowRemaining = decay(d.parryWindowRemaining)
  d.shieldHoldTimer = decay(d.shieldHoldTimer)
  d.shieldLockoutTimer = decay(d.shieldLockoutTimer)
  d.reactionCooldownRemaining = decay(d.reactionCooldownRemaining)
  d.primaryCooldownRemaining = decay(d.primaryCooldownRemaining)
  for (const id of Object.keys(d.spellCooldowns) as SpellId[]) d.spellCooldowns[id] = decay(d.spellCooldowns[id])
  d.magic = Math.max(0, Math.min(d.maxMagic, d.magic + (d.shieldActive ? -SHIELD_DRAIN_PER_SEC : d.magicRegenPerSec) * dt))
  if (d.magic === 0 && d.shieldActive) d.shieldLockoutTimer = 1.2
  if (d.hp <= 0 || isTargetStunned(d) || d.statuses.shield_sealed || !d.magic) {
    d.shieldHoldTimer = d.parryWindowRemaining = 0
  }
  d.shieldActive = d.shieldHoldTimer > 0
  d.velocity = { x: 0, y: 0 }
  if (d.hp <= 0 || isTargetStunned(d)) return 'idle'
  if (!d.statuses.shield_sealed && !d.shieldLockoutTimer && !d.reactionCooldownRemaining && d.magic >= 12) {
    const threat = projectiles.find(p => {
      const x = d.position.x - p.position.x, y = d.position.y - p.position.y
      const distance = Math.hypot(x, y)
      return p.ownerId === wizard.id && distance < 175 && x * p.velocity.x + y * p.velocity.y > 0.75 * distance * Math.hypot(p.velocity.x, p.velocity.y)
    })
    if (threat) {
      d.facingAngle = Math.atan2(threat.position.y - d.position.y, threat.position.x - d.position.x)
      d.shieldActive = true
      d.shieldHoldTimer = 0.45
      d.reactionCooldownRemaining = d.profile.reactionCooldownSec
      d.parryCredit += d.profile.parryChance
      if (d.parryCredit >= 1 && d.profile.parryChance > 0) { d.parryWindowRemaining = PARRY_WINDOW_SEC; d.parryCredit -= 1 }
    }
  }
  if (d.shieldActive) { d.aiIntentLabel = 'defending'; return 'idle' }
  const dx = wizard.position.x - d.position.x, dy = wizard.position.y - d.position.y
  const distance = Math.hypot(dx, dy)
  d.facingAngle = Math.atan2(dy, dx)
  const x = Math.cos(d.facingAngle), y = Math.sin(d.facingAngle)
  d.strafeTimer -= dt
  if (d.strafeTimer <= 0) { d.strafeSign = d.strafeSign === 1 ? -1 : 1; d.strafeTimer = d.strafeSign === 1 ? 1.6 : 2 }
  const radial = distance < d.profile.preferredRangeMin ? -1 : distance > d.profile.preferredRangeMax ? 1 : 0
  const lateral = d.strafeSign * 0.55
  const speed = d.profile.moveSpeed * (d.statuses.rooted ? 0 : d.statuses.chilled ? 0.6 : 1) / Math.hypot(radial, lateral)
  d.velocity = { x: (x * radial - y * lateral) * speed, y: (y * radial + x * lateral) * speed }
  const nextX = d.position.x + d.velocity.x * dt
  const nextY = d.position.y + d.velocity.y * dt
  if (room) {
    const resolved = resolveEntityMovement(room, d.position.x, d.position.y, nextX, nextY, d.radius, movingStaircase)
    d.position.x = resolved.x
    d.position.y = resolved.y
    if (resolved.didCollide) {
      d.strafeSign = d.strafeSign === 1 ? -1 : 1
    }
  } else {
    d.position.x = nextX
    d.position.y = nextY
  }
  resolveWizardCollisions(d, walls)
  const aimX = wizard.position.x - d.position.x, aimY = wizard.position.y - d.position.y
  d.facingAngle = Math.atan2(aimY, aimX)
  const dir = { x: Math.cos(d.facingAngle), y: Math.sin(d.facingAngle) }
  d.aiIntentLabel = 'spacing'
  if (walls.some(w => sweepRect(d.position, dir, 0, w.bounds) < Math.hypot(aimX, aimY))) return 'idle'
  const cd = d.spellCooldowns
  let spell: 'depulso' | 'glacius' | 'fulmen' | 'ignis' | undefined
  if (wizard.statuses.chilled && distance <= 210 && !cd.depulso && d.magic >= 18) spell = 'depulso'
  else if (distance <= 185 && !cd.glacius && cd.depulso <= 0.6 && d.magic >= 40) spell = 'glacius'
  else if (distance >= 260 && distance <= 520 && !cd.fulmen && d.magic >= 45) spell = 'fulmen'
  else if (distance >= 180 && distance <= 420 && !cd.ignis && d.magic >= 38) spell = 'ignis'
  if (spell) {
    d.magic -= SPELLS[spell].magicCost
    cd[spell] = SPELLS[spell].cooldownSec
    d.aiIntentLabel = spell === 'depulso' ? 'combo_finisher' : 'attacking'
    return spell
  }
  if (!d.primaryCooldownRemaining && distance <= 520) {
    d.primaryCooldownRemaining = 0.8
    d.aiIntentLabel = 'recovering_magic'
    return 'arcane_spark'
  }
  return 'idle'
}
