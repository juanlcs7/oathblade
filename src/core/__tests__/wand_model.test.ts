import { describe, expect, it } from 'vitest'
import { computeEquippedWandEffects, computeWandPartStats, createStarterWandLoadout } from '../wand/WandCalculator'
import { WAND_RARITY_CONFIG } from '../wand/WandTypes'
import { WorldManager } from '../world/WorldManager'
import { InputAccumulator } from '../input/InputAccumulator'
import { addSpecialCharge } from '../combat/SpecialSystem'

describe('Varinha modular', () => {
  it('define os seis tetos de nível e os limites de passivas', () => {
    expect(Object.values(WAND_RARITY_CONFIG).map(r => r.maxLevel)).toEqual([10, 20, 35, 55, 75, 99])
    expect(Object.values(WAND_RARITY_CONFIG).map(r => r.maxPassives)).toEqual([0, 0, 0, 1, 1, 2])
  })

  it('agrega quatro peças e ativa aura e passivas de uma ponta Ultimate +99', () => {
    const { equipped } = createStarterWandLoadout()
    expect(computeEquippedWandEffects(equipped)).toMatchObject({
      attributeBonuses: { hp: 10, attack: 2, defense: 1, magic: 6, critDamage: 0.004, goldGain: 0.005 },
      magicRegenBonus: 0.15, specialChargeMultiplier: 1.004, activePassives: [], visualTheme: { hasUltimateAura: false },
    })
    equipped.tip = { ...equipped.tip, rarity: 'ultimate', level: 99, passives: ['golden_fortune', 'sovereign_aura'] }
    expect(computeWandPartStats(equipped.tip)).toEqual({ goldGain: 1.881, specialChargeMultiplier: 2.5048 })
    expect(computeEquippedWandEffects(equipped)).toMatchObject({ activePassives: equipped.tip.passives, visualTheme: { hasUltimateAura: true } })
  })

  it('a prévia coincide com o PC equipado e a troca preserva as seis instâncias', () => {
    const world = new WorldManager('wand_workshop')
    const w = world.wizard
    const ids = () => [...Object.values(w.equippedWand), ...world.wandInventory].map(p => p.instanceId).sort()
    const all = ids()
    const [sapphire, oak] = world.wandInventory
    const original = w.equippedWand.core
    expect(w.computedStats.combatPower).toBe(593)
    const next = world.previewWandPart(sapphire)
    expect(world.equipWandPart(sapphire.instanceId)).toBe(true)
    expect(w.computedStats.combatPower).toBe(next)
    expect(next).toBeGreaterThan(593)
    expect(w.statSources.wandBonuses.magic).toBe(10)
    expect(w.wandVisualTheme).toMatchObject(sapphire.visualTheme!)
    expect(w.magicRegenPerSec).toBe(3.24)
    expect(w.equippedWand.core).toBe(sapphire)
    expect(world.wandInventory).toContain(original)
    expect(world.equipWandPart(sapphire.instanceId)).toBe(false)
    world.equipWandPart(oak.instanceId)
    expect(w.computedStats.combatPower).toBeGreaterThan(next)
    expect(w.activeWandPassives).toEqual(['arc_amplification'])
    expect(ids()).toEqual(all)
    world.equipWandPart(original.instanceId)
    expect(w.magicRegenPerSec).toBe(3.15)
    expect(ids()).toEqual(all)
  })

  it('a madeira épica amplifica Glacius e a ponta escala a carga especial', () => {
    const world = new WorldManager('dueling_club')
    world.equipWandPart(world.wandInventory.find(p => p.slot === 'wood')!.instanceId)
    world.wizard.position = { x: 0, y: 0 }
    const target = world.combatTargets[0]
    target.position = { x: 80, y: 0 }
    const hp = target.hp
    world.update(1 / 60, { ...new InputAccumulator().consumeTickFrame(), aimDirection: { x: 1, y: 0 }, spellJustPressed: [false, true, false, false] })
    expect(hp - target.hp).toBe(Math.round((18 + 3) * 1.12))
    expect(world.wizard.specialCharge).toBeCloseTo(8 * 1.004)
    addSpecialCharge(world.wizard, 100)
    expect(world.wizard.specialCharge).toBe(100)
  })
})
