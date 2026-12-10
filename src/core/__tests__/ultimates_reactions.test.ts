import { describe, expect, it } from 'vitest'
import { GAME_CONFIG } from '../../shared/types'
import { updateCombat } from '../combat/CombatSystem'
import { activateSelectedUltimate, ULTIMATE_CATALOG } from '../combat/UltimateSystem'
import { damageCombatTarget } from '../entities/CombatTarget'
import { InputAccumulator } from '../input/InputAccumulator'
import { analyzeDeckElementalSynergies } from '../spells/GrimoireSystem'
import { WorldManager } from '../world/WorldManager'

const dt = GAME_CONFIG.FIXED_DT
const idle = new InputAccumulator().consumeTickFrame()

describe('Os 3 Ataques Supremos Selecionáveis', () => {
  it('astral_beam consome 100 specialCharge e causa dano em linha', () => {
    const world = new WorldManager('dueling_club')
    const target = world.combatTargets[0]
    world.wizard.position = { x: 0, y: 0 }
    world.wizard.facingAngle = 0
    target.position = { x: 160, y: 0 }

    expect(world.selectUltimate('astral_beam')).toBe('astral_beam')
    expect(ULTIMATE_CATALOG.astral_beam.name).toBe('Feixe Soberano')
    world.wizard.specialCharge = 100

    expect(activateSelectedUltimate(world)).toBe(true)
    expect(world.wizard.specialCharge).toBe(0)
    expect(target.hp).toBeLessThan(target.maxHp)
    expect(world.combatEvents.some(e => e.type === 'ultimate_beam')).toBe(true)
  })

  it('meteor_shower agenda 5 meteoros e detona todos em 0.8s aplicando dano e burning', () => {
    const world = new WorldManager('dueling_club')
    const target = world.combatTargets[0]
    world.wizard.position = { x: 0, y: 0 }
    world.wizard.facingAngle = 0
    target.position = { x: 180, y: 0 }
    world.lockedTargetId = target.id

    world.selectUltimate('meteor_shower')
    world.wizard.specialCharge = 100
    expect(activateSelectedUltimate(world)).toBe(true)
    expect(world.wizard.specialCharge).toBe(0)
    expect(world.pendingMeteorStrikes).toHaveLength(5)

    const initialHp = target.hp
    // Avança 0.8s em passos fixos de 1/60s
    for (let i = 0; i < 48; i++) {
      updateCombat(dt, world, idle)
    }

    expect(world.pendingMeteorStrikes).toHaveLength(0)
    const impacts = world.combatEvents.filter(e => e.type === 'meteor_impact')
    expect(impacts).toHaveLength(5)
    expect(target.hp).toBeLessThan(initialHp)
    expect(target.statuses.burning).toBeGreaterThan(0)
  })

  it('phoenix_aegis cura 35% do HP máximo, restaura +40 Magia, purifica debuffs e ativa escudo solar', () => {
    const world = new WorldManager('dueling_club')
    const target = world.combatTargets[0]
    world.wizard.position = { x: 0, y: 0 }
    target.position = { x: 90, y: 0 }

    world.wizard.hp = 20
    world.wizard.magic = 10
    world.wizard.statuses = { chilled: 3, burning: 3, rooted: 2, shield_sealed: 2 }
    world.selectUltimate('phoenix_aegis')
    world.wizard.specialCharge = 100

    expect(activateSelectedUltimate(world)).toBe(true)
    expect(world.wizard.specialCharge).toBe(0)
    expect(world.wizard.hp).toBe(20 + Math.round(world.wizard.maxHp * 0.35))
    expect(world.wizard.magic).toBe(50)
    expect(world.wizard.statuses.chilled).toBeUndefined()
    expect(world.wizard.statuses.burning).toBeUndefined()
    expect(world.wizard.statuses.rooted).toBeUndefined()
    expect(world.wizard.statuses.shield_sealed).toBeUndefined()
    expect(world.wizard.phoenixAegisRemaining).toBe(4.0)
    expect(target.hp).toBeLessThan(target.maxHp)
    expect(Math.hypot(target.knockbackVelocity.x, target.knockbackVelocity.y)).toBeGreaterThan(0)
    expect(world.combatEvents.some(e => e.type === 'phoenix_wave')).toBe(true)
  })
})

describe('Novas Reações Elementais e Detector de 6 Sinergias', () => {
  it('Glacius seguido de Ignis detona scalding_steam e aplica shield_sealed', () => {
    const world = new WorldManager('dueling_club')
    const target = world.combatTargets[0]
    world.wizard.position = { x: 0, y: 0 }
    world.wizard.magic = world.wizard.maxMagic
    target.position = { x: 90, y: 0 }

    // Slot 1 = glacius, Slot 0 = ignis
    updateCombat(dt, world, { ...idle, aimDirection: { x: 1, y: 0 }, spellJustPressed: [false, true, false, false] })
    expect(target.statuses.chilled).toBeGreaterThan(0)

    world.wizard.magic = world.wizard.maxMagic
    updateCombat(dt, world, { ...idle, aimDirection: { x: 1, y: 0 }, spellJustPressed: [true, false, false, false] })
    for (let i = 0; i < 20 && world.projectiles.length > 0; i++) {
      updateCombat(dt, world, idle)
    }

    expect(world.combatEvents.some(e => e.type === 'elemental_reaction' && e.reaction === 'scalding_steam')).toBe(true)
    expect(target.statuses.shield_sealed).toBeGreaterThan(0)
  })

  it('Glacius seguido de Fulmen detona crystalline_prison, imobiliza e amplifica o próximo golpe em 20%', () => {
    const world = new WorldManager('dueling_club')
    const target = world.combatTargets[0]
    world.wizard.position = { x: 0, y: 0 }
    world.wizard.magic = world.wizard.maxMagic
    target.position = { x: 110, y: 0 }

    // Slot 1 = glacius, Slot 3 = fulmen
    updateCombat(dt, world, { ...idle, aimDirection: { x: 1, y: 0 }, spellJustPressed: [false, true, false, false] })
    expect(target.statuses.chilled).toBeGreaterThan(0)

    world.wizard.magic = world.wizard.maxMagic
    updateCombat(dt, world, { ...idle, aimDirection: { x: 1, y: 0 }, spellJustPressed: [false, false, false, true] })

    expect(world.combatEvents.some(e => e.type === 'elemental_reaction' && e.reaction === 'crystalline_prison')).toBe(true)
    expect(target.statuses.rooted).toBeGreaterThan(0)
    expect(target.statuses.crystallized).toBeGreaterThan(0)

    const dealt = damageCombatTarget(target, 50, true)
    expect(dealt).toBe(60)
    expect(target.statuses.crystallized).toBeUndefined()
  })

  it('analyzeDeckElementalSynergies detecta as 4 sinergias de ignis + glacius + fulmen + ventus', () => {
    const synergies = analyzeDeckElementalSynergies(['ignis', 'glacius', 'fulmen', 'ventus'])
    const ids = synergies.map(s => s.reactionId)
    expect(ids).toContain('scalding_steam')
    expect(ids).toContain('crystalline_prison')
    expect(ids).toContain('blazing_pyre')
    expect(ids).toContain('overload')
    expect(ids).toHaveLength(4)
  })
})
