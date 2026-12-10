import { describe, expect, it } from 'vitest'
import { WorldManager } from '../world/WorldManager'
import { previewRefineTransfer } from '../wand/WandTransferSystem'
import { canCraftRecipe, WORKSHOP_RECIPES } from '../inventory/CraftingFusionSystem'

describe('Transferência de refino', () => {
  it('move +3 da madeira equipada para a épica, preserva instâncias e recalcula PC', () => {
    const world = new WorldManager()
    world.wallet.coins = 1000
    world.refineEquippedWandPart('wood')
    world.refineEquippedWandPart('wood')
    world.wallet.coins = 500
    const source = world.wizard.equippedWand.wood
    const target = world.wandInventory[1]
    const before = world.wizard.computedStats.combatPower
    expect(previewRefineTransfer(source, target, 500)).toMatchObject({ valid: true, canAfford: true, transferredLevel: 3, coinCost: 225 })
    expect(world.transferWandPartRefinement(source.instanceId, target.instanceId)).toBe(true)
    expect(world.wallet.coins).toBe(275)
    expect(source).toMatchObject({ level: 1, awakeningTier: 0 })
    expect(target).toMatchObject({ level: 3, awakeningTier: 0 })
    expect(world.wizard.computedStats.combatPower).toBeLessThan(before)
    expect(world.wizard.computedStats.combatPower).toBe(593)
    expect(world.wandInventory).toHaveLength(2)
    expect(world.transferWandPartRefinement(source.instanceId, target.instanceId)).toBe(false)
    expect(world.wallet.coins).toBe(275)
  })

  it('rejeita encaixe, raridade, saldo ou identidade inválidos sem alterar peças ou carteira', () => {
    const w = new WorldManager()
    const common = w.wizard.equippedWand.wood
    const epic = w.wandInventory[1]
    epic.level = 5
    common.level = 3
    w.wallet.coins = 500
    expect(w.transferWandPartRefinement(epic.instanceId, common.instanceId)).toBe(false)
    expect(w.transferWandPartRefinement(common.instanceId, w.wandInventory[0].instanceId)).toBe(false)
    expect(w.transferWandPartRefinement(common.instanceId, common.instanceId)).toBe(false)
    expect(w.transferWandPartRefinement('ausente', epic.instanceId)).toBe(false)
    expect(w.wallet.coins).toBe(500)
    epic.level = 1
    w.wallet.coins = 224
    expect(w.transferWandPartRefinement(common.instanceId, epic.instanceId)).toBe(false)
    expect([common.level, epic.level, w.wallet.coins]).toEqual([3, 1, 224])
  })

  it('limita o despertar ao último marco ultrapassado e preserva o grau da receptora', () => {
    const w = new WorldManager()
    const donor = { ...w.wandInventory[0], level: 20, awakeningTier: 2 }
    const receiver = { ...donor, instanceId: 'outro', level: 1, awakeningTier: 0 }
    expect(previewRefineTransfer(donor, receiver, 1000).transferredAwakeningTier).toBe(1)
    donor.level = 21
    expect(previewRefineTransfer(donor, receiver, 1000).transferredAwakeningTier).toBe(2)
    receiver.level = 20
    receiver.awakeningTier = 2
    donor.awakeningTier = 1
    expect(previewRefineTransfer(donor, receiver, 1000).transferredAwakeningTier).toBe(2)
  })
})

describe('Fusão e forja', () => {
  it('converte as duas receitas e rejeita compras incompletas sem débito parcial', () => {
    const world = new WorldManager()
    const wallet = world.wallet
    wallet.coins = 250
    expect(canCraftRecipe(WORKSHOP_RECIPES.find(recipe => recipe.id === 'fuse_boss_fragment')!, wallet)).toBe(true)
    expect(world.craftRecipe('fuse_boss_fragment')).toBe(true)
    expect(wallet).toMatchObject({ coins: 100, refineMaterials: 30, bossFragments: 5 })
    const before = { ...wallet }
    expect(world.craftRecipe('transmute_mysterious_shard')).toBe(false)
    expect(world.craftRecipe('ausente')).toBe(false)
    expect(wallet).toEqual(before)
    wallet.mysteriousShards = 1
    expect(world.craftRecipe('transmute_mysterious_shard')).toBe(true)
    expect(wallet).toMatchObject({ mysteriousShards: 0, coins: 0, refineMaterials: 20, bossFragments: 7 })
  })

  it('forja peças independentes e mantém IDs únicos inclusive após equipar', () => {
    const world = new WorldManager()
    Object.assign(world.wallet, { coins: 1000, epicPieceShards: 40, rarePieceShards: 20 })
    expect(world.craftRecipe('forge_rare_grip')).toBe(true)
    expect(world.wandInventory.at(-1)).toMatchObject({ slot: 'grip', rarity: 'rare', level: 1 })
    expect(world.craftRecipe('forge_epic_tip')).toBe(true)
    const tip = world.wandInventory.at(-1)!
    expect(tip).toMatchObject({ slot: 'tip', rarity: 'epic', level: 1, awakeningTier: 0, passives: ['golden_fortune'] })
    world.equipWandPart(tip.instanceId)
    expect(world.craftRecipe('forge_epic_tip')).toBe(true)
    const parts = [...world.wandInventory, ...Object.values(world.wizard.equippedWand)]
    expect(new Set(parts.map(p => p.instanceId)).size).toBe(parts.length)
    expect(world.wandInventory.at(-1)!.passives).not.toBe(tip.passives)
    expect(world.wallet).toMatchObject({ coins: 0, rarePieceShards: 0, epicPieceShards: 0 })
  })
})
