import { describe, expect, it } from 'vitest'
import { applyStabilityDamage, isGuardBroken, updateStabilityState } from '../combat/StabilitySystem'
import { InputAccumulator } from '../input/InputAccumulator'
import { WorldManager } from '../world/WorldManager'
import { GAME_CONFIG } from '../../shared/types'

const dt = GAME_CONFIG.FIXED_DT
const attack = { ...new InputAccumulator().consumeTickFrame(), primaryAttackHeld: true }

describe('Postura arcana', () => {
  it('quebra uma vez, ignora dano durante o atordoamento e recupera toda a postura', () => {
    const [target] = new WorldManager().combatTargets
    expect(applyStabilityDamage(target, 100)).toBe(true)
    expect(isGuardBroken(target)).toBe(true)
    expect(target.guardBrokenTimer).toBe(2)
    expect(target.stability).toBe(0)
    updateStabilityState(target, 0.5)
    expect(applyStabilityDamage(target, 22)).toBe(false)
    expect(target.guardBrokenTimer).toBe(1.5)
    updateStabilityState(target, 1.5)
    expect(isGuardBroken(target)).toBe(false)
    expect(target.stability).toBe(100)
  })

  it('espera 2,2 segundos desde o último impacto antes de regenerar 18 por segundo', () => {
    const [target] = new WorldManager().combatTargets
    applyStabilityDamage(target, 22)
    updateStabilityState(target, 1)
    expect(applyStabilityDamage(target, 22)).toBe(false)
    for (let tick = 0; tick < 132; tick++) updateStabilityState(target, dt)
    expect(target.stability).toBe(56)
    updateStabilityState(target, 1)
    expect(target.stability).toBe(74)
    updateStabilityState(target, 2)
    expect(target.stability).toBe(100)
  })

  it('o quinto acerto quebra a guarda e o sexto aplica o crítico de 24', () => {
    const world = new WorldManager('dueling_club')
    const [target] = world.combatTargets
    world.wizard.position = { x: target.position.x - 44, y: target.position.y }
    for (let tick = 0; tick < 86; tick++) world.update(dt, attack)
    const events = world.consumeCombatEvents()
    expect(events.filter(e => e.type === 'guard_break')).toHaveLength(1)
    const hits = events.filter(e => e.type === 'hit')
    expect(hits.map(e => e.amount)).toEqual([16, 16, 16, 16, 16, 24])
    expect(hits.map(e => e.isCritical)).toEqual([false, false, false, false, false, true])
    expect(target.hp).toBe(146)
  })

  it('bloqueia movimento e disparo por 120 ticks e libera ambos na recuperação', () => {
    const world = new WorldManager()
    const input = { ...attack, move: { x: 0, y: -1 } }
    const start = { ...world.wizard.position }
    world.wizard.velocity.y = -200
    applyStabilityDamage(world.wizard, 100)
    for (let tick = 0; tick < 120; tick++) world.update(dt, input)
    expect(world.wizard.velocity).toEqual({ x: 0, y: 0 })
    expect(world.wizard.position).toEqual(start)
    expect(world.projectiles).toHaveLength(0)
    expect(world.wizard.stability).toBe(100)
    world.update(dt, input)
    expect(world.projectiles).toHaveLength(1)
    expect(world.wizard.position.y).toBeLessThan(start.y)
  })
})
