import { describe, expect, it } from 'vitest'
import { calculateCumulativeRefineCost, calculateCumulativeTrainingCoins, simulateFullProgressionCurve } from '../progression/EconomySimulator'
import { WorldManager } from '../world/WorldManager'
import { InputAccumulator } from '../input/InputAccumulator'
import { WAND_SLOTS } from '../wand/WandTypes'
import { computeWandResonance } from '../wand/WandResonance'

describe('Curva econômica da campanha', () => {
  it('acumula o custo de um atributo e de uma peça, incluindo despertares apenas ao ultrapassar o marco', () => {
    expect(calculateCumulativeTrainingCoins(0)).toBe(0)
    expect(calculateCumulativeTrainingCoins(10)).toBe(3160)
    expect(calculateCumulativeTrainingCoins(20)).toBe(30350)
    expect(calculateCumulativeRefineCost(1, 10)).toEqual({ totalMaterials: 139, totalCoins: 847, totalBossFragments: 0 })
    expect(calculateCumulativeRefineCost(10, 10)).toEqual({ totalMaterials: 0, totalCoins: 0, totalBossFragments: 0 })
    expect(calculateCumulativeRefineCost(10, 11)).toEqual({ totalMaterials: 24, totalCoins: 392, totalBossFragments: 2 })
    expect(calculateCumulativeRefineCost(1, 99).totalBossFragments).toBe(90)
  })

  it('os sete estágios aumentam PC, ataque e vida com razão de PC entre 1,5 e 2,6', () => {
    const curve = simulateFullProgressionCurve()
    expect(curve.map(s => s.resonanceTier)).toEqual([0, 1, 3, 6, 8, 10, 12])
    expect(curve.map(s => s.wandLevel)).toEqual([1, 3, 15, 30, 50, 75, 99])
    expect(curve[0].stats).toEqual(new WorldManager().wizard.computedStats)
    expect(curve[0].stepGrowthRatio).toBe(1)
    for (let i = 1; i < curve.length; i++) {
      const { stats, stepGrowthRatio } = curve[i]
      const previous = curve[i - 1].stats
      for (const key of ['combatPower', 'attack', 'maxHp'] as const) expect(stats[key]).toBeGreaterThan(previous[key])
      expect(stepGrowthRatio).toBe(stats.combatPower / previous.combatPower)
      expect(stepGrowthRatio).toBeGreaterThanOrEqual(1.5)
      expect(stepGrowthRatio).toBeLessThanOrEqual(2.6)
    }
    expect(simulateFullProgressionCurve()).toEqual(curve)
  })
})

it('mantém uma única ficha do baú e do treino ao refino, transferência, resgate e impacto', () => {
  const world = new WorldManager('secret_chamber')
  const wizard = world.wizard
  const idle = new InputAccumulator().consumeTickFrame()
  const tick = 1 / 60
  wizard.position = { x: -42, y: 0 }
  expect(world.interactWithNearby()?.type).toBe('chest_opened')
  world.closeInteraction()
  expect(world.wallet).toMatchObject({ coins: 150, mysteriousShards: 1 })
  expect(world.upgradeWizardAttribute('attack')).toBe(true)
  expect(world.wallet.coins).toBe(50)
  // Complementa o saldo do baú com 32 recompensas normais de treino.
  for (let i = 0; i < 32; i++) world.awardTrainingReward()
  const [sapphire, oak] = world.wandInventory
  expect(world.equipWandPart(sapphire.instanceId)).toBe(true)
  for (const slot of WAND_SLOTS) {
    expect(world.refineEquippedWandPart(slot)).toBe(true)
    expect(world.refineEquippedWandPart(slot)).toBe(true)
  }
  expect(computeWandResonance(wizard.equippedWand).tier).toBe(1)
  expect(world.transferWandPartRefinement(wizard.equippedWand.wood.instanceId, oak.instanceId)).toBe(true)
  expect(computeWandResonance(wizard.equippedWand).tier).toBe(0)
  expect(world.equipWandPart(oak.instanceId)).toBe(true)
  expect(computeWandResonance(wizard.equippedWand).tier).toBe(1)
  expect(world.claimSidequest('quest_castle_explorer')).toMatchObject({ success: true })
  wizard.position = { x: 0, y: -260 }
  world.update(tick, idle)
  expect(world.currentRoomId).toBe('central_courtyard')
  for (let i = 0; i < 37; i++) world.update(tick, idle)
  wizard.position = { x: 0, y: -560 }
  world.update(tick, idle)
  expect(world.currentRoomId).toBe('dueling_club')

  // Três combos no clube liberam o bônus permanente de ataque.
  const target = world.combatTargets[0]
  for (let combo = 0; combo < 3; combo++) {
    wizard.position = { x: target.position.x - 80, y: target.position.y }
    world.update(tick, { ...idle, spellJustPressed: [false, true, false, false] })
    world.update(tick, { ...idle, spellJustPressed: [false, false, true, false] })
    if (combo < 2) {
      // Entre combos, recupera magia com a Faísca até ambos os feitiços ficarem disponíveis.
      for (let i = 0; i < 150; i++) world.update(tick, { ...idle, primaryAttackHeld: true })
      for (let i = 0; i < 125; i++) world.update(tick, idle)
    }
  }
  expect(world.claimSidequest('quest_elemental_alchemist')).toMatchObject({ success: true, pcDelta: 56 })
  // Ataque base 10, treino 3, madeira épica 9, ressonância 4 e missão 4.
  expect(wizard.computedStats.attack).toBe(30)
  expect(Object.values(wizard.computedStats).every(Number.isFinite)).toBe(true)
  expect(wizard.computedStats.combatPower).toBeGreaterThan(593)
  // Deixa expirar atordoamentos e aguarda o renascimento antes de medir um acerto normal.
  for (let i = 0; i < 130; i++) world.update(tick, idle)
  wizard.position = { x: target.position.x - 80, y: target.position.y }
  const hp = target.hp
  const aim = { x: 1, y: 0 }
  world.update(tick, { ...idle, primaryAttackHeld: true, aimDirection: aim })
  for (let i = 0; i < 8; i++) world.update(tick, idle)
  expect(hp - target.hp).toBe(34)
})
