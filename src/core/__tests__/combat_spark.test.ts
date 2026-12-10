import { describe, expect, it } from 'vitest'
import { GAME_CONFIG } from '../../shared/types'
import { updateCombat, type WorldCombatContext } from '../combat/CombatSystem'
import { createTrainingDummy } from '../entities/CombatTarget'
import { consumeMagic, createWizard, restoreMagic } from '../entities/Wizard'
import { InputAccumulator } from '../input/InputAccumulator'
import { WorldManager } from '../world/WorldManager'

const dt = GAME_CONFIG.FIXED_DT
const idle = new InputAccumulator().consumeTickFrame()
const fire = { ...idle, primaryAttackHeld: true }

function scene(): WorldCombatContext {
  return {
    wizard: createWizard(0, 0), currentRoomId: 'dueling_club', activeInteraction: null,
    combatTargets: [], projectileWalls: [], projectiles: [], combatEvents: [], nextProjectileId: 1, lockedTargetId: null,
  }
}

function dummy(x: number) {
  return createTrainingDummy('dummy', 'dueling_club', 'Boneco de Treino', { x, y: 0 })
}

describe('Faísca Arcana', () => {
  it('parte da varinha e respeita a cadência de 0,28 s durante fogo contínuo', () => {
    const state = scene()
    updateCombat(dt, state, fire)
    expect(state.projectiles[0].position.x).toBeCloseTo(28 + 640 * dt)
    expect(state.projectiles[0].velocity).toEqual({ x: 640, y: 0 })
    expect(state.wizard.primaryCooldownRemaining).toBe(0.28)
    for (let i = 0; i < 16; i++) updateCombat(dt, state, fire)
    expect(state.projectiles).toHaveLength(1)
    updateCombat(dt, state, fire)
    expect(state.projectiles).toHaveLength(2)
    expect(state.projectiles[0].id).not.toBe(state.projectiles[1].id)
    for (let i = 0; i < 96; i++) updateCombat(dt, state, idle)
    expect(state.projectiles).toHaveLength(0)
    expect(state.combatEvents).toHaveLength(0)
  })

  it.each([[50, 62], [100, 106]])('atingir o alvo com %i de magia deixa %i', (initial, expected) => {
    const state = scene()
    state.wizard.magic = initial
    state.wizard.magicRegenPerSec = 0
    const target = dummy(100)
    state.combatTargets.push(target)
    updateCombat(dt, state, fire)
    while (state.projectiles.length) updateCombat(dt, state, idle)
    expect(target.hp).toBe(234)
    expect(target.hitFlashTimer).toBe(0.12)
    expect(state.wizard.magic).toBe(expected)
    expect(state.combatEvents).toMatchObject([{ type: 'hit', amount: 16, magicRestored: expected - initial }])
  })

  it.each([22, 110])('intercepta uma parede estreita a %i px, mesmo com o alvo atrás', x => {
    const state = scene()
    state.projectileWalls.push({ id: 'parede', bounds: { x, y: -30, width: 1, height: 60 } })
    state.combatTargets.push(dummy(155))
    updateCombat(0.25, state, fire)
    expect(state.projectiles).toHaveLength(0)
    expect(state.combatTargets[0].hp).toBe(250)
    expect(state.combatEvents).toEqual([{ type: 'wall_impact', position: { x: x - 6, y: 0 } }])
  })

  it('atinge o alvo mais próximo antes de uma parede no mesmo passo', () => {
    const state = scene()
    state.combatTargets.push(dummy(90))
    state.projectileWalls.push({ id: 'fundo', bounds: { x: 130, y: -25, width: 20, height: 50 } })
    updateCombat(0.25, state, fire)
    expect(state.combatEvents[0].type).toBe('hit')
  })

  it('perde a trava ao derrotar o boneco e volta a mirar quando reaparece após 2 s', () => {
    const state = scene()
    const target = dummy(45)
    target.hp = 10
    state.combatTargets.push(target)
    updateCombat(dt, state, fire)
    expect(state.lockedTargetId).toBeNull()
    expect(target.hp).toBe(0)
    expect(target.respawnTimer).toBe(2)
    for (let i = 0; i < 119; i++) updateCombat(dt, state, idle)
    expect(target.hp).toBe(0)
    updateCombat(dt, state, idle)
    expect(target.hp).toBe(250)
    expect(state.lockedTargetId).toBe(target.id)
  })

  it('regenera passivamente, respeita os limites e exige saldo para consumir', () => {
    const state = scene()
    expect(state.wizard).toMatchObject({ hp: 110, maxHp: 110, magic: 50, maxMagic: 106 })
    for (let i = 0; i < 60; i++) updateCombat(dt, state, idle)
    expect(state.wizard.magic).toBeCloseTo(53.15)
    restoreMagic(state.wizard, 200)
    expect(state.wizard.magic).toBe(106)
    expect(consumeMagic(state.wizard, 107)).toBe(false)
    expect(consumeMagic(state.wizard, 106)).toBe(true)
    restoreMagic(state.wizard, -12)
    expect(consumeMagic(state.wizard, -12)).toBe(false)
    expect(state.wizard.magic).toBe(0)
  })

  it('integra a mira assistida, o acerto e o consumo único do evento no clube', () => {
    const world = new WorldManager('dueling_club')
    const target = world.combatTargets[0]
    world.update(dt, fire)
    expect(world.lockedTargetId).toBe(target.id)
    for (let i = 0; i < 60; i++) world.update(dt, idle)
    expect(target.hp).toBe(234)
    expect(world.consumeCombatEvents()).toMatchObject([{ type: 'hit' }])
    expect(world.consumeCombatEvents()).toEqual([])
  })

  it('ignora disparos durante o modal e limpa projéteis ao trocar de sala', () => {
    const world = new WorldManager()
    world.update(dt, { ...fire, interactJustPressed: true })
    expect(world.activeInteraction).not.toBeNull()
    world.update(dt, fire)
    expect(world.projectiles).toHaveLength(0)
    world.closeInteraction()
    world.update(dt, fire)
    expect(world.projectiles).toHaveLength(1)
    expect(world.lockedTargetId).toBeNull()
    world.wizard.position = { x: 0, y: -552 }
    world.update(dt, idle)
    expect(world.currentRoomId).toBe('dueling_club')
    expect(world.projectiles).toHaveLength(0)
    expect(world.consumeCombatEvents()).toEqual([])
  })
})
