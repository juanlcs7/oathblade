import { describe, expect, it } from 'vitest'
import {
  calculateAttributeStepsCost,
  calculateTotalInvestedCoins,
  evaluateWizardBuildArchetype,
  RESET_ATTRIBUTES_PATRONOS_COST,
} from '../progression/AttributeTrainingSystem'
import { TRAINING_GAIN_PER_LEVEL } from '../progression/StatsCalculator'
import { WorldManager } from '../world/WorldManager'

describe('Câmara de Treinamento de Atributos (Marcos, Lote +1/+5, Arquétipo e Redistribuição)', () => {
  it('trainAttributeSteps (+1 e +5) debita moedas corretamente, eleva atributos/PC e dispara lastPowerSurge', () => {
    const world = new WorldManager('central_courtyard')
    world.wallet.coins = 50_000

    const pcStart = world.wizard.computedStats.combatPower
    const atkStart = world.wizard.computedStats.attack
    const cost1 = calculateAttributeStepsCost(0, 1)

    const r1 = world.trainAttribute('attack', 1)
    expect(r1.ok).toBe(true)
    if (!r1.ok) return
    expect(r1.levelsGained).toBe(1)
    expect(r1.newLevel).toBe(1)
    expect(r1.spentCoins).toBe(cost1)
    expect(world.wallet.coins).toBe(50_000 - cost1)
    expect(world.wizard.computedStats.attack).toBe(atkStart + TRAINING_GAIN_PER_LEVEL.attack)
    expect(world.wizard.computedStats.combatPower).toBeGreaterThan(pcStart)
    expect(world.lastPowerSurge).not.toBeNull()
    expect(world.lastPowerSurge!.delta).toBeGreaterThan(0)

    // Treinar +5 leva ataque de Nv. 1 -> Nv. 6 (desbloqueando o Marco Nv. 5: Faísca Afiada +5 Ataque & +35 PC)
    const cost5 = calculateAttributeStepsCost(1, 5)
    const coinsBefore5 = world.wallet.coins
    const pcBefore5 = world.wizard.computedStats.combatPower
    const r5 = world.trainAttribute('attack', 5)
    expect(r5.ok).toBe(true)
    if (!r5.ok) return
    expect(r5.levelsGained).toBe(5)
    expect(r5.newLevel).toBe(6)
    expect(r5.spentCoins).toBe(cost5)
    expect(world.wallet.coins).toBe(coinsBefore5 - cost5)
    expect(r5.unlockedMilestones.map(m => m.level)).toEqual([5])
    // Ataque inclui 6 níveis * 3 + 5 do marco Faísca Afiada
    expect(world.wizard.computedStats.attack).toBe(atkStart + 6 * TRAINING_GAIN_PER_LEVEL.attack + 5)
    expect(world.wizard.computedStats.combatPower).toBeGreaterThan(pcBefore5)
  })

  it('atingir Nv. 10 em Vida ativa os marcos Pele de Ferro (Nv.5) e Vigor da Fênix (Nv.10) refletindo em maxHp e combatPower', () => {
    const world = new WorldManager('central_courtyard')
    world.wallet.coins = 100_000

    const hpStart = world.wizard.computedStats.maxHp
    const pcStart = world.wizard.computedStats.combatPower

    const step1 = world.trainAttribute('hp', 5)
    expect(step1.ok).toBe(true)
    if (!step1.ok) return
    expect(step1.newLevel).toBe(5)
    expect(step1.unlockedMilestones.map(m => m.title)).toEqual(['Pele de Ferro'])
    expect(world.wizard.computedStats.maxHp).toBe(hpStart + 5 * TRAINING_GAIN_PER_LEVEL.hp + 40)

    const step2 = world.trainAttribute('hp', 5)
    expect(step2.ok).toBe(true)
    if (!step2.ok) return
    expect(step2.newLevel).toBe(10)
    expect(step2.unlockedMilestones.map(m => m.title)).toEqual(['Vigor da Fênix'])
    // maxHp = base + 10*18 + 40 (Nv.5) + 95 (Nv.10)
    expect(world.wizard.computedStats.maxHp).toBe(hpStart + 10 * TRAINING_GAIN_PER_LEVEL.hp + 40 + 95)
    expect(world.wizard.computedStats.combatPower).toBeGreaterThan(pcStart + 180)
    expect(world.getCombatPowerBreakdown().totalPc).toBe(world.wizard.computedStats.combatPower)
    expect(evaluateWizardBuildArchetype(world.wizard.statSources.trainingLevels).id).toBe('bastion')
  })

  it('resetAttributeTraining reembolsa moedas investidas e zera os níveis com segurança (Moedas e Patronos)', () => {
    const world = new WorldManager('central_courtyard')
    world.wallet.coins = 20_000
    world.wallet.patronos = 120

    expect(world.trainAttribute('magic', 5).ok).toBe(true)
    const invested = calculateTotalInvestedCoins(world.wizard.statSources.trainingLevels)
    expect(invested).toBeGreaterThan(0)
    expect(evaluateWizardBuildArchetype(world.wizard.statSources.trainingLevels).id).toBe('archmage')

    // Redistribuir usando Patronos devolve 100% das moedas investidas e debita 15 Patronos
    const coinsBeforeReset = world.wallet.coins
    const resetPatronos = world.resetAttributes('patronos')
    expect(resetPatronos.ok).toBe(true)
    if (!resetPatronos.ok) return
    expect(resetPatronos.refundedCoins).toBe(invested)
    expect(world.wallet.patronos).toBe(120 - RESET_ATTRIBUTES_PATRONOS_COST)
    expect(world.wallet.coins).toBe(coinsBeforeReset + invested)
    expect(world.wizard.statSources.trainingLevels.magic).toBe(0)

    // Treinar novamente e redistribuir com taxa em Moedas (10%, mín 50)
    expect(world.trainAttribute('critDamage', 5).ok).toBe(true)
    const invested2 = calculateTotalInvestedCoins(world.wizard.statSources.trainingLevels)
    const coinsBefore2 = world.wallet.coins
    const resetCoins = world.resetAttributes('coins')
    expect(resetCoins.ok).toBe(true)
    if (!resetCoins.ok) return
    expect(resetCoins.refundedCoins).toBe(invested2)
    expect(world.wallet.coins).toBe(coinsBefore2 + invested2 - resetCoins.feePaid)
    expect(world.wizard.statSources.trainingLevels.critDamage).toBe(0)

    // Redistribuir sem nada investido retorna falha amigável
    expect(world.resetAttributes('coins').ok).toBe(false)
  })
})
