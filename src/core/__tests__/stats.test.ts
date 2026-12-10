import { describe, expect, it } from 'vitest'
import { createWizard, recalculateWizardStats } from '../entities/Wizard'
import { computeWizardStats, createInitialStatSources, toCombatModifiers } from '../progression/StatsCalculator'
import { InputAccumulator } from '../input/InputAccumulator'
import { WorldManager } from '../world/WorldManager'

describe('Atributos e Poder de Combate', () => {
  it('inicia com PC 540 e fontes independentes', () => {
    const sources = createInitialStatSources()
    expect(computeWizardStats(sources)).toEqual({ maxHp: 100, attack: 10, defense: 5, defenseMitigation: 5 / 85,
      maxMagic: 100, magicRegenPerSec: 3, critMultiplier: 1.5, goldMultiplier: 1, combatPower: 540 })
    sources.trainingLevels.magic = 1
    expect(sources.questBonuses.magic).toBe(0)
    expect(sources.wandBonuses.magic).toBe(0)
    expect(createInitialStatSources().trainingLevels.magic).toBe(0)
  })

  it('recalcula treino, varinha e quests preservando a proporção de vida', () => {
    const wizard = createWizard(0, 0)
    wizard.hp = 55
    wizard.statSources.trainingLevels.attack = 1
    recalculateWizardStats(wizard)
    expect(wizard.computedStats).toMatchObject({ attack: 15, combatPower: 635 })
    wizard.statSources.questBonuses.hp = 20
    recalculateWizardStats(wizard)
    expect(wizard).toMatchObject({ hp: 65, maxHp: 130, computedStats: { combatPower: 647 } })
    wizard.equippedWand.wood.level = 2
    recalculateWizardStats(wizard)
    expect(wizard.computedStats).toMatchObject({ critMultiplier: 1.508, combatPower: 663 })
    wizard.statSources.trainingLevels.magic = 2
    wizard.statSources.trainingLevels.goldGain = 1
    recalculateWizardStats(wizard)
    expect(wizard).toMatchObject({ maxMagic: 130, magic: 50, magicRegenPerSec: 3.65, computedStats: { goldMultiplier: 1.055 } })
    wizard.magic = 130
    wizard.statSources.trainingLevels.magic = 0
    recalculateWizardStats(wizard)
    expect(wizard.magic).toBe(106)
  })

  it('limita mitigação a 75% e converte os atributos em modificadores', () => {
    const sources = createInitialStatSources()
    sources.questBonuses.defense = 9995
    sources.trainingLevels.attack = 2
    const stats = computeWizardStats(sources)
    expect(stats.defense).toBe(10000)
    expect(toCombatModifiers(stats)).toEqual({ attackBonus: 6, defenseReduction: 0.75, critDamageMultiplier: 1.5 })
  })

  it.each([0, 2])('aplica %i níveis de ataque à Faísca e ao Glacius no mesmo duelo', levels => {
    const world = new WorldManager('dueling_club')
    const wizard = world.wizard
    wizard.position = { x: 0, y: 0 }
    const target = world.combatTargets[0]
    target.position = { x: 80, y: 0 }
    wizard.statSources.trainingLevels.attack = levels
    wizard.statSources.questBonuses.defense = 9995
    recalculateWizardStats(wizard)
    const idle = { ...new InputAccumulator().consumeTickFrame(), aimDirection: { x: 1, y: 0 } }
    world.update(1 / 60, { ...idle, primaryAttackHeld: true })
    for (let i = 0; i < 8; i++) world.update(1 / 60, idle)
    expect(target.hp).toBe(250 - (16 + levels * 3))
    const hp = target.hp
    world.update(1 / 60, { ...idle, spellJustPressed: [false, true, false, false] })
    expect(hp - target.hp).toBe(20 + levels * 3)
    world.projectiles.push({ id: 'incoming', ownerId: target.id, kind: 'arcane_spark', damage: 12, stabilityDamage: 24,
      position: { x: 25, y: 0 }, velocity: { x: -360, y: 0 }, radius: 6, remainingLife: 1, magicGainOnHit: 0 })
    world.update(1 / 60, idle)
    expect(wizard.hp).toBe(107)
  })

  it('o Mural da Academia abre a ficha atualizada', () => {
    const world = new WorldManager()
    world.wizard.position = { x: -100, y: -110 }
    world.wizard.statSources.trainingLevels.attack = 1
    recalculateWizardStats(world.wizard)
    expect(world.interactWithNearby()).toMatchObject({ panelKind: 'quest_board', stats: { combatPower: 635, attack: 15 } })
  })
})
