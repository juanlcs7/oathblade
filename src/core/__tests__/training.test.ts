import { describe, expect, it } from 'vitest'
import { createWizard } from '../entities/Wizard'
import { calculateAttributeUpgradeCost, previewAttributeUpgrade, purchaseAttributeUpgrade } from '../progression/TrainingSystem'
import { WorldManager } from '../world/WorldManager'
import { InputAccumulator } from '../input/InputAccumulator'

describe('Treinamento com moedas', () => {
  it.each([[0, 100], [1, 124], [9, 693], [19, 5956]])('calcula o custo a partir do nível %i', (level, cost) => {
    expect(calculateAttributeUpgradeCost(level)).toBe(cost)
  })

  it('a prévia de ataque coincide com a compra e não altera o estado', () => {
    const wizard = createWizard(0, 0)
    const wallet = { coins: 250 }
    expect(previewAttributeUpgrade(wizard, 'attack', wallet.coins)).toEqual({ attr: 'attack', currentLevel: 0, nextLevel: 1,
      coinCost: 100, currentDisplayValue: '12', nextDisplayValue: '15', currentPc: 593, nextPc: 635, pcDelta: 42, canAfford: true })
    expect(purchaseAttributeUpgrade(wizard, wallet, 'attack')).toEqual({ success: true, spentCoins: 100, newLevel: 1, pcDelta: 42 })
    expect(wallet.coins).toBe(150)
    expect(wizard.statSources.trainingLevels.attack).toBe(1)
    expect(wizard.computedStats).toMatchObject({ attack: 15, combatPower: 635 })
  })

  it('recusa saldo insuficiente sem mutar moedas ou atributos', () => {
    const wizard = createWizard(0, 0)
    const before = structuredClone(wizard)
    const wallet = { coins: 99 }
    expect(purchaseAttributeUpgrade(wizard, wallet, 'hp')).toEqual({ success: false, reason: 'insufficient_coins', spentCoins: 0, newLevel: 0, pcDelta: 0 })
    expect(wallet.coins).toBe(99)
    expect(wizard).toEqual(before)
  })

  it('adiciona exatamente os ganhos marginais de vida e magia', () => {
    const wizard = createWizard(0, 0)
    const wallet = { coins: 200 }
    wizard.hp = 40
    purchaseAttributeUpgrade(wizard, wallet, 'hp')
    purchaseAttributeUpgrade(wizard, wallet, 'magic')
    expect(wizard).toMatchObject({ hp: 58, maxHp: 128, magic: 62, maxMagic: 118 })
  })

  it('aplica dois níveis de ganho de ouro na carteira compartilhada', () => {
    const world = new WorldManager()
    world.wallet.coins = 224
    expect(world.upgradeWizardAttribute('goldGain')).toBe(true)
    expect(world.upgradeWizardAttribute('goldGain')).toBe(true)
    expect(world.awardCoins(100)).toBe(111)
    expect(world.wallet.coins).toBe(111)
  })

  it('usa moedas do baú no treino e bloqueia movimento durante o painel', () => {
    const world = new WorldManager('secret_chamber')
    const chest = world.currentRoom.props.find(p => p.kind === 'secret_chest')!
    world.wizard.position = { x: chest.bounds.x - 20, y: chest.bounds.y }
    world.interactWithNearby()
    world.closeInteraction()
    world.openAttributeTraining()
    const position = { ...world.wizard.position }
    world.update(1 / 60, { ...new InputAccumulator().consumeTickFrame(), move: { x: 1, y: 0 } })
    expect(world.wizard.position).toEqual(position)
    expect(world.getAttributeUpgradePreviews()).toHaveLength(6)
    expect(world.upgradeWizardAttribute('attack')).toBe(true)
    expect(world.wallet).toEqual({ runes: 0, coins: 50, mysteriousShards: 1, refineMaterials: 45, bossFragments: 4, rarePieceShards: 0, epicPieceShards: 0, patronos: 120 })
    expect(world.getAttributeUpgradePreviews().every(p => !p.canAfford)).toBe(true)
  })

  it('premia cada derrota causada pelo jogador uma vez, inclusive após o renascimento', () => {
    const world = new WorldManager('dueling_club')
    const target = world.combatTargets[0]
    const idle = new InputAccumulator().consumeTickFrame()
    for (let life = 1; life <= 2; life++) {
      target.hp = 0.05
      target.statuses.burning = 1
      world.update(1 / 60, idle)
      expect(world.wallet.coins).toBe(25 * life)
      expect(world.wallet.refineMaterials).toBe(45 + 3 * life)
      expect(world.consumeCombatEvents()).toContainEqual({ type: 'coins_earned', amount: 25, position: target.position })
      for (let i = 0; i < 121; i++) world.update(1 / 60, idle)
      expect(target.hp).toBe(target.maxHp)
      expect(world.wallet.coins).toBe(25 * life)
      expect(world.wallet.refineMaterials).toBe(45 + 3 * life)
    }
  })
})
