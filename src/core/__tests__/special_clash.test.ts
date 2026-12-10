import { describe, expect, it } from 'vitest'
import { WorldManager } from '../world/WorldManager'
import { InputAccumulator } from '../input/InputAccumulator'
import { updateCombat } from '../combat/CombatSystem'
import { addSpecialCharge, castWizardUltimate } from '../combat/SpecialSystem'
import { shouldTriggerBeamClash, startBeamClash, updateBeamClash } from '../combat/BeamClashSystem'

const dt = 1 / 60
const right = { x: 1, y: 0 }
const left = { x: -1, y: 0 }
const idle = { ...new InputAccumulator().consumeTickFrame(), aimDirection: right }

function arena() {
  const world = new WorldManager('dueling_club')
  world.wizard.position = { x: 0, y: 0 }
  const [target] = world.combatTargets
  target.position = { x: 80, y: 0 }
  return { world, target, wizard: world.wizard }
}

describe('Carga e Raio do Juízo', () => {
  it('soma Faísca, feitiço e reação uma vez por evento e respeita os limites', () => {
    const { world, wizard } = arena()
    updateCombat(dt, world, { ...idle, primaryAttackHeld: true })
    for (let i = 0; i < 6; i++) updateCombat(dt, world, idle)
    expect(wizard.specialCharge).toBeCloseTo(4 * 1.004)
    updateCombat(dt, world, { ...idle, spellJustPressed: [false, true, false, false] })
    expect(wizard.specialCharge).toBeCloseTo(12 * 1.004)
    updateCombat(dt, world, { ...idle, spellJustPressed: [false, false, true, false] })
    expect(wizard.specialCharge).toBeCloseTo((12 + 8 + 15) * 1.004)
    addSpecialCharge(wizard, 100)
    expect(wizard.specialCharge).toBe(100)
    addSpecialCharge(wizard, -150)
    expect(wizard.specialCharge).toBe(0)
  })

  it.each([true, false])('premia parry (+20) ou dano sofrido (+5), parry=%s', parry => {
    const { world, wizard, target } = arena()
    world.projectiles.push({ id: 'incoming', ownerId: target.id, kind: 'arcane_spark', damage: 12, stabilityDamage: 24,
      position: { x: parry ? 40 : 25, y: 0 }, velocity: { x: -360, y: 0 }, radius: 6, remainingLife: 1, magicGainOnHit: 0 })
    updateCombat(dt, world, { ...idle, shieldHeld: parry, shieldJustPressed: parry })
    expect(wizard.specialCharge).toBeCloseTo((parry ? 20 : 5) * 1.004)
  })

  it('exige 100%, preserva magia e atinge apenas a linha de mira', () => {
    const { world, target, wizard } = arena()
    const other = world.combatTargets[1]
    wizard.specialCharge = 99
    expect(castWizardUltimate(world)).toBe(false)
    world.fillTrainingSpecial()
    wizard.shieldActive = true
    const magic = wizard.magic
    expect(castWizardUltimate(world)).toBe(true)
    expect(wizard).toMatchObject({ specialCharge: 0, magic, invulnerableTimer: 0.65, shieldActive: false })
    expect(target).toMatchObject({ hp: 158, stability: 0, guardBrokenTimer: 2 })
    expect(other.hp).toBe(other.maxHp)
    expect(world.combatEvents.at(-1)).toMatchObject({ type: 'ultimate_beam', range: 626 })
  })
})

describe('Choque de feixes', () => {
  it('exige alcance, miras opostas e linha desobstruída', () => {
    const origin = { x: 0, y: 0 }
    const enemy = { x: 580, y: 0 }
    expect(shouldTriggerBeamClash(origin, right, enemy, left)).toBe(true)
    expect(shouldTriggerBeamClash(origin, right, { ...enemy, x: 581 }, left)).toBe(false)
    expect(shouldTriggerBeamClash(origin, right, enemy, right)).toBe(false)
    expect(shouldTriggerBeamClash(origin, right, enemy, left, [{ id: 'wall', bounds: { x: 100, y: -10, width: 16, height: 20 } }])).toBe(false)
  })

  it('conta toques entre ticks e decide por pressão ou pelo tempo', () => {
    const input = new InputAccumulator()
    const clash = startBeamClash(right, 'dummy', left)
    for (let i = 0; i < 7; i++) {
      input.setAction('primary', true, 'touch')
      input.setAction('primary', false, 'touch')
    }
    expect(updateBeamClash(clash, input.consumeTickFrame().strugglePresses!, dt)).toBe('wizard_won')
    expect(input.consumeTickFrame().strugglePresses).toBe(0)
    expect(updateBeamClash(startBeamClash(right, 'dummy', left), 0, 2.5)).toBe('opponent_won')
  })

  it('Fulmen intercepta o terceiro ataque no último tick, trava movimento e X vence', () => {
    const { world, wizard, target } = arena()
    target.attackCounter = 2
    target.attackCooldownRemaining = 0
    world.update(dt, idle)
    expect(target.telegraphBeamTimer).toBe(0.75)
    for (let i = 0; i < 44; i++) world.update(dt, idle)
    world.update(dt, { ...idle, spellJustPressed: [false, false, false, true] })
    expect(world.beamClash).toMatchObject({ active: true, progress: 0.5 })
    const position = { ...wizard.position }
    world.update(dt, { ...idle, move: right, dashJustPressed: true })
    expect(wizard.position).toEqual(position)
    world.fillTrainingSpecial()
    world.update(dt, { ...idle, ultimateJustPressed: true })
    expect(world.beamClash).toBeNull()
    expect(wizard.specialCharge).toBe(0)
    expect(target).toMatchObject({ hp: 163, stability: 0 })
    expect(target.knockbackVelocity.x).toBeGreaterThan(0)
    expect(world.combatEvents.map(e => e.type)).toContain('clash_burst')
    expect(world.combatEvents.map(e => e.type)).not.toContain('enemy_beam')
  })

  it('o feixe pesado dispara ao fim do aviso e a derrota quebra a guarda do bruxo', () => {
    const { world, wizard, target } = arena()
    target.attackCounter = 2
    target.attackCooldownRemaining = 0
    for (let i = 0; i < 46; i++) world.update(dt, idle)
    expect(world.combatEvents.filter(e => e.type === 'enemy_beam')).toHaveLength(1)
    const hp = wizard.hp
    world.beamClash = startBeamClash(wizard.position, target.id, target.position)
    world.update(2.5, idle)
    expect(wizard).toMatchObject({ hp: hp - 30, stability: 0, guardBrokenTimer: 2 })
    expect(world.beamClash).toBeNull()
  })
})
