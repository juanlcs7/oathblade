import { describe, expect, it } from 'vitest'
import { WorldManager } from '../world/WorldManager'
import { InputAccumulator } from '../input/InputAccumulator'
import { SPELL_LOADOUT_PRESETS } from '../combat/Spells'
import { updateCombat } from '../combat/CombatSystem'
import { isTargetStunned, updateTargetStatuses } from '../combat/StatusEffects'

const dt = 1 / 60
const idle = new InputAccumulator().consumeTickFrame()
function setup() {
  const world = new WorldManager('dueling_club')
  world.wizard.position = { x: 0, y: 0 }
  world.wizard.magic = 100
  const [primary, secondary] = world.combatTargets
  primary.position = { x: 80, y: 0 }
  secondary.position = { x: 80, y: 100 }
  function cast(slot: number) {
    const frame = new InputAccumulator().consumeTickFrame()
    frame.spellJustPressed[slot] = true
    frame.aimDirection = { x: 1, y: 0 }
    updateCombat(dt, world, frame)
  }
  return { world, cast, primary, secondary }
}

describe('Reações elementais', () => {
  it('Glacius + Depulso consome gelo e estilhaça até o boneco fora do cone', () => {
    const { world, cast, primary, secondary } = setup()
    cast(1)
    expect(primary.statuses.chilled).toBe(3.5)
    cast(2)
    expect(primary.hp).toBe(250 - 20 - 16 - 32)
    expect(primary.statuses.chilled).toBeUndefined()
    expect(secondary).toMatchObject({ hp: 230, stability: 75 })
    expect(world.combatEvents).toContainEqual(expect.objectContaining({ reaction: 'shatter', label: 'ESTILHAÇAR!', radius: 130 }))
  })

  it('Depulso detona uma única vez no primeiro contato com a parede', () => {
    const { world, cast, primary } = setup()
    world.projectileWalls.push({ id: 'pilar', bounds: { x: 115, y: -40, width: 24, height: 80 } })
    cast(2)
    expect(primary.knockbackImpactArmed).toBe(true)
    for (let i = 0; i < 4 && primary.knockbackImpactArmed; i++) updateCombat(dt, world, idle)
    expect(primary).toMatchObject({ position: { x: 93, y: 0 }, hp: 198, stability: 20, knockbackImpactArmed: false,
      knockbackVelocity: { x: 0, y: 0 }, statuses: { stunned: 1.2 } })
    primary.attackCooldownRemaining = 0
    updateCombat(dt, world, idle)
    expect(world.projectiles).toHaveLength(0)
    expect(world.combatEvents.filter(e => e.reaction === 'ballistic_impact')).toHaveLength(1)
  })

  it('amplifica o impulso de um alvo levitado antes da colisão', () => {
    const { primary, cast } = setup()
    primary.statuses.levitated = 2
    cast(2)
    expect(primary).toMatchObject({ hp: 210, knockbackVelocity: { x: 680, y: 0 }, knockbackImpactArmed: true })
  })

  it('Herbivicus + Ignis converte raízes em pira, sela o escudo e intensifica a queimadura', () => {
    const { world, cast, primary } = setup()
    world.setWizardLoadout(SPELL_LOADOUT_PRESETS.nature_storm)
    cast(0)
    expect(primary.statuses.rooted).toBe(4)
    cast(1)
    for (let i = 0; i < 15 && world.projectiles.length; i++) updateCombat(dt, world, idle)
    expect(primary.hp).toBe(250 - 14 - 28 - 28)
    expect(primary.statuses).toEqual({ burning: 5, shield_sealed: 3 })
    updateTargetStatuses(primary, [], 3)
    expect(primary.hp).toBe(156)
    expect(world.combatEvents.some(e => e.reaction === 'blazing_pyre')).toBe(true)
  })

  it('Aqua + Fulmen paralisa o alvo e propaga dano ao boneco fora do feixe', () => {
    const { world, cast, primary, secondary } = setup()
    world.setWizardLoadout(SPELL_LOADOUT_PRESETS.nature_storm)
    cast(2)
    expect(primary.statuses.soaked).toBe(4.5)
    cast(3)
    expect(primary.hp).toBe(250 - 12 - 40 - 34)
    expect(primary.statuses).toEqual({ paralyzed: 1 })
    expect(secondary).toMatchObject({ hp: 224, stability: 70, statuses: { paralyzed: 1 } })
    expect(isTargetStunned(secondary)).toBe(true)
    expect(world.combatEvents.some(e => e.reaction === 'overload')).toBe(true)
    world.setWizardLoadout(SPELL_LOADOUT_PRESETS.kinetic_frost)
    expect(world.wizard.spellCooldowns).toEqual([0, 0, 0, 0])
  })
})
