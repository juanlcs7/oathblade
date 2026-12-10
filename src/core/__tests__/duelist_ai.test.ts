import { describe, expect, it } from 'vitest'
import { CASSIAN_PROFILE, createRivalDuelist, updateDuelistAI } from '../ai/DuelistAI'
import { createWizard } from '../entities/Wizard'
import type { ProjectileEntity } from '../combat/Projectile'
import { WorldManager } from '../world/WorldManager'
import { InputAccumulator } from '../input/InputAccumulator'

const dt = 1 / 60
const idle = new InputAccumulator().consumeTickFrame()
function scene(distance: number) {
  return { duelist: createRivalDuelist(CASSIAN_PROFILE, { x: 0, y: 0 }), wizard: createWizard(distance, 0),
    projectiles: [] as ProjectileEntity[], walls: [], dt }
}
function spark(ownerId: string, x: number, vx: number): ProjectileEntity {
  return { id: 'spark', kind: 'arcane_spark', ownerId, position: { x, y: 0 }, velocity: { x: vx, y: 0 },
    remainingLife: 1, radius: 6, damage: 14, stabilityDamage: 22, magicGainOnHit: 12 }
}
function arena(distance: number) {
  const world = new WorldManager('dueling_club')
  world.setDuelingMode('rival')
  world.wizard.position = { x: distance, y: 0 }
  const d = world.rival!
  d.position = { x: 0, y: 0 }
  return { world, d }
}

describe('Cassian Vance', () => {
  it.each([[500, 1], [100, -1], [270, 0]])('controla a distância a %i px', (dist, radial) => {
    const s = scene(dist)
    updateDuelistAI(s)
    expect(Math.sign(s.duelist.velocity.x)).toBe(radial)
    expect(s.duelist.position.y).toBeGreaterThan(0)
  })
  it('abre parry contra um projétil em aproximação e respeita o selo, o cooldown e o sentido do disparo', () => {
    const s = scene(150)
    const shot = spark(s.wizard.id, 120, -640)
    s.projectiles.push(shot)
    expect(updateDuelistAI(s)).toBe('idle')
    expect(s.duelist).toMatchObject({ shieldActive: true, parryWindowRemaining: 0.18, reactionCooldownRemaining: 2.4 })
    s.duelist.statuses.shield_sealed = 1
    updateDuelistAI(s)
    expect(s.duelist.shieldActive).toBe(false)
    delete s.duelist.statuses.shield_sealed
    updateDuelistAI(s)
    expect(s.duelist.shieldActive).toBe(false)
    shot.velocity.x = 640
    s.duelist.reactionCooldownRemaining = 0
    updateDuelistAI(s)
    expect(s.duelist.shieldActive).toBe(false)
  })
  it('respeita imobilização, frio, atordoamento e paralisia', () => {
    const s = scene(150)
    s.duelist.statuses.chilled = 1
    updateDuelistAI(s)
    expect(Math.hypot(s.duelist.velocity.x, s.duelist.velocity.y)).toBeCloseTo(CASSIAN_PROFILE.moveSpeed * 0.6)
    s.duelist.statuses.rooted = 1
    const position = { ...s.duelist.position }
    updateDuelistAI(s)
    expect(s.duelist.position).toEqual(position)
    s.duelist.statuses.paralyzed = 1
    expect(updateDuelistAI(s)).toBe('idle')
    expect(s.duelist.velocity).toEqual({ x: 0, y: 0 })
  })
  it('aplica Glacius e finaliza com Depulso quando a guarda está aberta', () => {
    const { world, d } = arena(150)
    world.update(dt, idle)
    expect(world.wizard.statuses.chilled).toBe(3.5)
    const hp = world.wizard.hp
    world.update(dt, idle)
    expect(d.aiIntentLabel).toBe('combo_finisher')
    expect(world.wizard.hp).toBeLessThan(hp)
    expect(world.wizard.statuses.chilled).toBeUndefined()
    expect(world.combatEvents.some(e => e.reaction === 'shatter')).toBe(true)
    expect(world.questLog.quest_elemental_alchemist.currentCount).toBe(0)
  })
  it('prefere Faísca com 15 de magia e recupera +12 apenas no impacto', () => {
    const { world, d } = arena(150)
    d.magic = 15
    world.update(dt, idle)
    expect(world.projectiles[0]).toMatchObject({ kind: 'arcane_spark', ownerId: d.id })
    for (let i = 0; i < 25; i++) world.update(dt, idle)
    expect(d.magic).toBeCloseTo(15 + 12 + 26 * dt * 4)
  })
  it('rebate a Faísca do jogador sem creditar a quest de Parry', () => {
    const { world, d } = arena(150)
    const shot = spark(world.wizard.id, 120, -640)
    world.projectiles.push(shot)
    for (let i = 0; i < 12; i++) world.update(dt, idle)
    expect(shot.ownerId).toBe(d.id)
    expect(shot.velocity.x).toBeGreaterThan(0)
    expect(d.hp).toBe(d.maxHp)
    expect(world.questLog.quest_parry_initiate.currentCount).toBe(0)
  })
  it('o jogador rebate o feitiço frontal de Cassian e pode disputar Fulmen no mesmo tick', () => {
    const { world } = arena(150)
    world.update(dt, { ...idle, aimDirection: { x: -1, y: 0 }, shieldHeld: true, shieldJustPressed: true })
    expect(world.wizard.statuses.chilled).toBeUndefined()
    expect(world.questLog.quest_parry_initiate.currentCount).toBe(1)
    expect(world.projectiles[0]).toMatchObject({ ownerId: world.wizard.id, deflected: true })
    const duel = arena(280)
    duel.world.update(dt, { ...idle, spellJustPressed: [false, false, false, true] })
    expect(duel.world.beamClash).toMatchObject({ active: true, opponentId: duel.d.id })
  })
  it('o Supremo atravessa Protego, recompensa a vitória uma vez e permite revanche', () => {
    const { world, d } = arena(150)
    world.fillTrainingSpecial()
    d.hp = 1
    d.shieldActive = true
    d.shieldHoldTimer = 0.45
    world.update(dt, { ...idle, ultimateJustPressed: true })
    expect(world.lockedTargetId === null || world.lockedTargetId === d.id).toBe(true)
    expect(d.hp).toBe(0)
    for (let i = 0; i < 130; i++) world.update(dt, idle)
    expect(d.hp).toBe(0)
    expect(world.wallet).toMatchObject({ coins: 60, refineMaterials: 49 })
    world.setDuelingMode('rival')
    expect(world.combatTargets).toHaveLength(1)
    expect(world.rival!.hp).toBe(CASSIAN_PROFILE.maxHp)
    world.setDuelingMode('dummies')
    expect(world.combatTargets).toHaveLength(2)
    expect(world.currentRoom.props.filter(p => p.kind === 'training_dummy')).toHaveLength(2)
  })
})
