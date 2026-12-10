import { describe, expect, it } from 'vitest'
import { WorldManager } from '../world/WorldManager'
import { computeWandPartStats, createStarterWandLoadout } from '../wand/WandCalculator'
import { WAND_SLOTS } from '../wand/WandTypes'
import { computeWandResonance } from '../wand/WandResonance'
import { awakenWandPart, calculateAwakeningCost, calculateRefineCoinCost, calculateRefineMaterialCost,
  getWandPartUpgradeState, isAwakeningRequired, refineWandPart } from '../wand/WandRefiningSystem'

describe('Oficina da Varinha', () => {
  it('calcula materiais, moedas e fragmentos', () => {
    expect([2, 10, 99].map(calculateRefineMaterialCost)).toEqual([8, 23, 183])
    expect(calculateRefineCoinCost(1)).toBe(60)
    expect(calculateRefineCoinCost(2)).toBe(65)
    expect(calculateAwakeningCost(2)).toEqual({ bossFragments: 4, coins: 1000 })
  })

  it('bloqueia o refino raro no +10, cobra uma única vez e libera o +11', () => {
    const world = new WorldManager()
    world.equipWandPart(world.wandInventory[0].instanceId)
    const core = world.wizard.equippedWand.core
    world.wallet.coins = 10000
    world.wallet.refineMaterials = 1000
    while (core.level < 10) expect(world.refineEquippedWandPart('core')).toBe(true)
    expect(isAwakeningRequired(core)).toBe(true)
    const pc = world.wizard.computedStats.combatPower
    const before = { ...world.wallet }
    expect(world.refineEquippedWandPart('core')).toBe(false)
    expect(world.wallet).toEqual(before)
    expect(world.awakenEquippedWandPart('core')).toBe(true)
    expect(world.awakenEquippedWandPart('core')).toBe(false)
    expect(world.wallet).toEqual({ ...before, coins: before.coins - 250, bossFragments: before.bossFragments - 2 })
    expect(core).toMatchObject({ level: 10, awakeningTier: 1 })
    expect(computeWandPartStats(core)).toMatchObject({ magic: Math.round(96 * 1.08), magicRegenBonus: 2.59 })
    expect(world.wizard.computedStats.combatPower).toBeGreaterThan(pc)
    expect(world.refineEquippedWandPart('core')).toBe(true)
    expect(core.level).toBe(11)
    expect(world.wallet.coins).toBe(before.coins - 250 - calculateRefineCoinCost(11))
    expect(world.wallet.refineMaterials).toBe(before.refineMaterials - calculateRefineMaterialCost(11))
  })

  it('respeita o teto comum e rejeita saldo insuficiente sem débito parcial', () => {
    const part = createStarterWandLoadout().equipped.wood
    const wallet = { coins: 500, refineMaterials: 7, bossFragments: 1 }
    const before = { ...wallet }
    expect(refineWandPart(part, wallet)).toMatchObject({ success: false, newLevel: 1 })
    part.level = 10
    expect(getWandPartUpgradeState(part, wallet)).toEqual({ kind: 'max_rarity_cap' })
    expect(isAwakeningRequired(part)).toBe(false)
    expect(awakenWandPart(part, wallet).success).toBe(false)
    part.rarity = 'rare'
    expect(getWandPartUpgradeState(part, wallet)).toEqual({ kind: 'awakening_locked', nextTier: 1, bossFragmentsCost: 2, coinCost: 250, canAfford: false })
    expect(awakenWandPart(part, wallet).success).toBe(false)
    expect(wallet).toEqual(before)
  })

  it('a última peça no +3 ativa os seis bônus no PC e a troca desfaz a ressonância', () => {
    const world = new WorldManager()
    world.wallet.coins = 1000
    world.wallet.refineMaterials = 1000
    const wand = world.wizard.equippedWand
    for (const slot of WAND_SLOTS) {
      expect(computeWandResonance(wand).tier).toBe(0)
      world.refineEquippedWandPart(slot)
      world.refineEquippedWandPart(slot)
    }
    expect(computeWandResonance(wand)).toEqual({ minPartLevel: 3, tier: 1, activeMilestone: 3, nextMilestone: 6,
      bonusAttributes: { hp: 24, attack: 4, defense: 3, magic: 16, critDamage: 0.015, goldGain: 0.02 } })
    expect(world.wizard.statSources.wandBonuses.hp).toBe(54)
    const pc = world.wizard.computedStats.combatPower
    expect(pc).toBeGreaterThan(593)
    world.equipWandPart(world.wandInventory[0].instanceId)
    expect(computeWandResonance(world.wizard.equippedWand).tier).toBe(0)
    expect(world.wizard.computedStats.combatPower).toBeLessThan(pc)
  })

  it('percorre todos os nove despertares até o teto Ultimate +99', () => {
    const wand = createStarterWandLoadout().equipped
    const wallet = { coins: 1e9, refineMaterials: 1e6, bossFragments: 500 }
    for (const slot of WAND_SLOTS) {
      const part = wand[slot]
      part.rarity = 'ultimate'
      for (let level = 1; level < 99; level++) {
        if (level % 10 === 0) expect(awakenWandPart(part, wallet).success).toBe(true)
        expect(refineWandPart(part, wallet).newLevel).toBe(level + 1)
      }
      expect(part.awakeningTier).toBe(9)
      expect(getWandPartUpgradeState(part, wallet).kind).toBe('max_rarity_cap')
    }
    expect(computeWandResonance(wand)).toMatchObject({ tier: 12, activeMilestone: 99, nextMilestone: null })
  })
})
