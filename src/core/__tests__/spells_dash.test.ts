import { describe, expect, it } from 'vitest'
import { WorldManager } from '../world/WorldManager'
import { InputAccumulator } from '../input/InputAccumulator'
import { SPELLS } from '../combat/Spells'
import { updateCombat } from '../combat/CombatSystem'
import { updateTargetStatuses } from '../combat/StatusEffects'

const dt = 1 / 60
const idle = new InputAccumulator().consumeTickFrame()
function cast(slot: number) {
  const frame = new InputAccumulator().consumeTickFrame()
  frame.spellJustPressed[slot] = true
  frame.aimDirection = { x: 1, y: 0 }
  return frame
}
function arena(x = 120, y = 0) {
  const world = new WorldManager('dueling_club')
  world.wizard.position = { x: 0, y: 0 }
  world.wizard.magicRegenPerSec = 0
  world.combatTargets[0].position = { x, y }
  return world
}

describe('Esquiva e magia elemental', () => {
  it('esquiva a 720 px/s, ignora o impacto e exige 1,3 s para repetir', () => {
    const w = arena()
    const dash = { ...idle, dashJustPressed: true, move: { x: 1, y: 0 } }
    w.projectiles.push({ id: 'incoming', ownerId: 'enemy', kind: 'arcane_spark', position: { x: 20, y: 0 },
      velocity: { x: -360, y: 0 }, radius: 6, remainingLife: 1, damage: 12, stabilityDamage: 24, magicGainOnHit: 0 })
    w.update(dt, dash)
    expect(w.wizard).toMatchObject({ hp: 110, invulnerableTimer: 0.2, velocity: { x: 720, y: 0 }, position: { x: 12, y: 0 } })
    for (let i = 0; i < 77; i++) w.update(dt, dash)
    expect(w.consumeCombatEvents().filter(e => e.type === 'dash')).toHaveLength(1)
    w.update(dt, dash)
    expect(w.wizard.dashCooldownRemaining).toBe(1.3)
  })

  it.each([0, 1, 2, 3])('cobra uma vez e rejeita saldo insuficiente no slot %i', slot => {
    const w = arena()
    const spell = SPELLS[w.wizard.equippedSpells[slot]]
    w.wizard.magic = spell.magicCost - 1
    updateCombat(dt, w, cast(slot))
    expect(w.wizard.spellCooldowns[slot]).toBe(0)
    w.wizard.magic = 100
    updateCombat(dt, w, cast(slot))
    expect(w.wizard.spellCooldowns[slot]).toBe(spell.cooldownSec)
    updateCombat(dt, w, cast(slot))
    expect(w.wizard.magic).toBe(100 - spell.magicCost)
  })

  it('Ignis incendeia por três segundos e acende a tocha quando ela intercepta o disparo', () => {
    const w = arena(60)
    updateCombat(dt, w, cast(0))
    const target = w.combatTargets[0]
    expect(target.statuses.burning).toBe(3)
    updateTargetStatuses(target, [], 3)
    expect(target.hp).toBe(210)
    expect(target.statuses.burning).toBeUndefined()
    const courtyard = new WorldManager()
    courtyard.wizard.position = { x: 490, y: 349 }
    courtyard.update(dt, cast(0))
    for (let i = 0; i < 15; i++) courtyard.update(dt, idle)
    expect(courtyard.secretWallUnlocked).toBe(true)
  })

  it('Glacius limita o cone e desacelera a cadência', () => {
    const w = arena(110)
    const t = w.combatTargets[0]
    w.combatTargets.push({ ...t, id: 'fora', position: { x: 0, y: 100 }, statuses: {} })
    updateCombat(dt, w, cast(1))
    expect(t.statuses.chilled).toBe(3.5)
    expect(w.combatTargets[1].hp).toBe(250)
    const cooldown = t.attackCooldownRemaining
    updateCombat(1, w, idle)
    expect(t.attackCooldownRemaining).toBeCloseTo(cooldown - 0.6)
  })

  it('Depulso aplica impulso e postura e o alvo desliza até a parede', () => {
    const w = arena()
    const t = w.combatTargets[0]
    updateCombat(dt, w, cast(2))
    expect(t.knockbackVelocity).toEqual({ x: 480, y: 0 })
    expect(t.stability).toBe(65)
    const wall = { id: 'wall', bounds: { x: 160, y: -50, width: 20, height: 100 } }
    for (let i = 0; i < 30; i++) updateTargetStatuses(t, [wall], dt)
    expect(t.position.x).toBe(160 - t.radius)
  })

  it('Fulmen alcança 560 px e termina na primeira parede', () => {
    const w = arena(560)
    updateCombat(dt, w, cast(3))
    expect(w.combatTargets[0].hp).toBe(210)
    const blocked = arena(250)
    blocked.projectileWalls.push({ id: 'cover', bounds: { x: 180, y: -20, width: 12, height: 40 } })
    updateCombat(dt, blocked, cast(3))
    expect(blocked.combatTargets[0].hp).toBe(250)
    expect(blocked.combatEvents.find(e => e.type === 'beam_fire')?.range).toBe(180)
  })
})
