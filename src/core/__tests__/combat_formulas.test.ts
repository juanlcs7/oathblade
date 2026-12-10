import { describe, expect, it } from 'vitest'
import { calculateParryCounterStats, calculateReactionBonusDamage, calculateShieldStabilityDrain, calculateSpellDamage } from '../combat/CombatFormulas'
import { InputAccumulator } from '../input/InputAccumulator'
import type { PlayerInputFrame } from '../input/InputState'
import { WorldManager } from '../world/WorldManager'

describe('Fórmulas de combate', () => {
  it('soma ataque, mitiga defesa e aplica o crítico antes do arredondamento', () => {
    expect(calculateSpellDamage(14, false)).toEqual({ finalDamage: 14, isCritical: false })
    expect(calculateSpellDamage(14, true)).toEqual({ finalDamage: 21, isCritical: true })
    expect(calculateSpellDamage(10, true, { attackBonus: 5, defenseReduction: 0.25, critDamageMultiplier: 2 })).toEqual({ finalDamage: 23, isCritical: true })
    expect(calculateSpellDamage(100, false, { defenseReduction: 1 }).finalDamage).toBe(25)
    expect(calculateSpellDamage(0, true).finalDamage).toBe(1)
  })
  it('calcula o bloqueio e os três atributos do projétil aparado', () => {
    expect(calculateShieldStabilityDrain(24)).toBe(18)
    expect(calculateShieldStabilityDrain(24, { defenseReduction: 0.5 })).toBe(9)
    expect(calculateShieldStabilityDrain(1, { defenseReduction: 1 })).toBe(1)
    expect(calculateParryCounterStats(361, 13, 24)).toEqual({ speed: 542, damage: 20, stabilityDamage: 43 })
  })
  it.each([
    ['Estilhaçar', 32, 40], ['Impacto Balístico', 36, 45], ['Pira Ardente', 28, 35], ['Sobrecarga', 34, 43],
  ] as const)('escala %s', (_, base, scaled) => {
    expect(calculateReactionBonusDamage(base)).toBe(base)
    expect(calculateReactionBonusDamage(base, { reactionBonusMultiplier: 1.25 })).toBe(scaled)
  })
})

it('duelo em passos de 1/60 s: parry, quebra de guarda, Estilhaçar e Supremo', () => {
  const world = new WorldManager('dueling_club')
  const wizard = world.wizard
  wizard.position = { x: 0, y: 0 }
  const target = world.combatTargets[0]
  target.position = { x: 100, y: 0 }
  world.projectiles.push({ id: 'sparring', ownerId: target.id, kind: 'arcane_spark', position: { x: 40, y: 0 },
    velocity: { x: -360, y: 0 }, radius: 6, damage: 12, stabilityDamage: 24, magicGainOnHit: 0, remainingLife: 1.6 })
  const idle = new InputAccumulator().consumeTickFrame()
  function tick(input: Partial<PlayerInputFrame> = {}) {
    world.update(1 / 60, { ...idle, aimDirection: { x: 1, y: 0 }, ...input })
    for (const [value, limit] of [[wizard.magic, wizard.maxMagic], [wizard.specialCharge, 100],
      ...[wizard, ...world.combatTargets].flatMap(e => [[e.hp, e.maxHp], [e.stability, e.maxStability]])]) {
      expect(Number.isFinite(value)).toBe(true)
      expect(value).toBeGreaterThanOrEqual(0)
      expect(value).toBeLessThanOrEqual(limit)
    }
  }
  tick({ shieldHeld: true, shieldJustPressed: true })
  expect(world.combatEvents.some(e => e.type === 'parry')).toBe(true)
  for (let i = 0; i < 90 && target.guardBrokenTimer === 0; i++) tick({ primaryAttackHeld: true })
  expect(target.guardBrokenTimer).toBeGreaterThan(0)
  tick({ spellJustPressed: [false, true, false, false] })
  tick({ spellJustPressed: [false, false, true, false] })
  expect(world.combatEvents.some(e => e.reaction === 'shatter')).toBe(true)
  expect(wizard.specialCharge).toBe(100)
  const hp = target.hp
  expect(hp).toBeGreaterThan(0)
  const before = world.combatEvents.length
  tick({ ultimateJustPressed: true })
  expect(world.combatEvents.slice(before)).toContainEqual(expect.objectContaining({ type: 'hit', amount: hp }))
  expect(world.combatEvents.some(e => e.type === 'ultimate_beam')).toBe(true)
  expect(target.hp).toBe(0)
  expect(wizard.specialCharge).toBe(0)
})
