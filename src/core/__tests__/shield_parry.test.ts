import { describe, expect, it } from 'vitest'
import { updateCombat } from '../combat/CombatSystem'
import { isFrontalShieldBlock, updateWizardShield } from '../combat/ShieldSystem'
import type { ProjectileEntity } from '../combat/Projectile'
import { createWizard } from '../entities/Wizard'
import { InputAccumulator } from '../input/InputAccumulator'
import { WorldManager } from '../world/WorldManager'

const dt = 1 / 60
const idle = new InputAccumulator().consumeTickFrame()
const held = { ...idle, shieldHeld: true, aimDirection: { x: 1, y: 0 } }
const press = { ...held, shieldJustPressed: true }

function arena() {
  const world = new WorldManager('dueling_club')
  world.wizard.position = { x: 0, y: 0 }
  world.combatTargets[0].position = { x: 120, y: 0 }
  return world
}

function incoming(world: WorldManager, x = 40) {
  const shot: ProjectileEntity = {
    id: 'incoming', ownerId: world.combatTargets[0].id, kind: 'arcane_spark',
    position: { x, y: 0 }, velocity: { x: -Math.sign(x) * 360, y: 0 },
    damage: 12, stabilityDamage: 24, radius: 6, remainingLife: 1, magicGainOnHit: 0,
  }
  world.projectiles.push(shot)
  return shot
}

describe('Protego', () => {
  it('drena 15 por segundo, estilhaça e bloqueia a reativação', () => {
    const w = createWizard(0, 0)
    for (let i = 0; i < 60; i++) updateWizardShield(w, i ? held : press, dt)
    expect(w.magic).toBeCloseTo(35)
    w.magic = 0.25
    expect(updateWizardShield(w, held, dt)).toBe(true)
    expect(w).toMatchObject({ magic: 0, shieldActive: false, parryWindowRemaining: 0, shieldLockoutTimer: 1.2 })
    w.magic = 50
    updateWizardShield(w, press, dt)
    expect(w.shieldActive).toBe(false)
  })

  it('absorve o impacto após 250 ms, cobra 10 de magia e 17 de estabilidade com defesa base', () => {
    const world = arena()
    updateCombat(dt, world, press)
    updateCombat(0.25, world, held)
    const before = world.wizard.magic
    incoming(world)
    updateCombat(dt, world, held)
    expect(world.wizard.magic).toBeCloseTo(before - 10 - 15 * dt)
    expect(world.wizard).toMatchObject({ hp: 110, stability: 83 })
    expect(world.projectiles).toHaveLength(0)
    expect(world.combatEvents.map(e => e.type)).toEqual(['shield_block'])
    world.wizard.magic = 8
    incoming(world)
    updateCombat(dt, world, held)
    expect(world.wizard).toMatchObject({ shieldActive: false, magic: 0, shieldLockoutTimer: 1.2 })
    expect(world.combatEvents.at(-1)?.type).toBe('shield_shatter')
  })

  it('devolve o disparo dentro de 180 ms e atinge o atacante', () => {
    const world = arena()
    updateCombat(dt, world, press)
    updateCombat(0.14, world, held)
    const before = world.wizard.magic
    const shot = incoming(world)
    updateCombat(dt, world, held)
    expect(world.wizard.magic).toBeCloseTo(before - 15 * dt + 15)
    expect(shot).toMatchObject({ ownerId: world.wizard.id, deflected: true, remainingLife: 1.6,
      velocity: { x: 540, y: 0 }, damage: 18, stabilityDamage: 43 })
    expect(world.combatEvents[0].type).toBe('parry')
    updateCombat(0.2, world, idle)
    expect(world.combatTargets[0]).toMatchObject({ hp: 230, stability: 57 })
  })

  it('protege até 75 graus e recebe dano de um disparo pelas costas', () => {
    const world = arena()
    incoming(world, -26)
    updateCombat(dt, world, press)
    expect(world.wizard).toMatchObject({ hp: 99, stability: 76 })
    for (const angle of [-76, -75, 75, 76]) {
      const a = angle * Math.PI / 180
      expect(isFrontalShieldBlock(world.wizard, { x: 32 * Math.cos(a), y: 32 * Math.sin(a) })).toBe(Math.abs(angle) <= 75)
    }
  })

  it('sustenta a guarda a 70% da velocidade e impede disparo simultâneo', () => {
    const world = arena()
    for (let i = 0; i < 60; i++) world.update(dt, { ...(i ? held : press), primaryAttackHeld: true, move: { x: 0, y: 1 } })
    expect(world.wizard.velocity.y).toBeCloseTo(168)
    expect(world.nextProjectileId).toBe(1)
  })

  it('faz o boneco disparar a 360 px/s após 2,4 segundos em alcance', () => {
    const world = arena()
    for (let i = 0; i < 143; i++) updateCombat(dt, world, idle)
    expect(world.projectiles).toHaveLength(0)
    updateCombat(dt, world, idle)
    expect(world.projectiles[0]).toMatchObject({ ownerId: world.combatTargets[0].id, velocity: { x: -360, y: 0 } })
  })
})
