import { describe, expect, it } from 'vitest'
import {
  TEMPORARY_QUEST_REROLL_COST,
  advanceInteractiveQuestStep,
  createInitialExpandedQuestState,
  rerollTemporaryQuest,
  resolveInteractiveQuestChoice,
  tickQuests,
} from '../quests/QuestEngine'
import { WorldManager } from '../world/WorldManager'

describe('Sistema Expandido de Missões (Temporárias, Interativas, Sidequests e Rastreamento)', () => {
  it('decrementa cronômetros e renova automaticamente missões temporárias expiradas sem repetir ativas', () => {
    const state = createInitialExpandedQuestState()
    expect(state.temporaryQuests).toHaveLength(3)
    const firstBefore = state.temporaryQuests[0]
    const initialRemaining = firstBefore.remainingSec

    tickQuests(state, 120)
    expect(state.temporaryQuests[0].remainingSec).toBe(initialRemaining - 120)

    const { rotatedInstanceIds } = tickQuests(state, initialRemaining)
    expect(rotatedInstanceIds.length).toBeGreaterThanOrEqual(1)
    expect(state.temporaryQuests[0].instanceId).not.toBe(firstBefore.instanceId)

    const uniqueTemplates = new Set(state.temporaryQuests.map(q => q.templateId))
    expect(uniqueTemplates.size).toBe(3)
  })

  it('permite trocar contrato temporário (reroll) cobrando moedas corretamente', () => {
    const world = new WorldManager()
    world.wallet.coins = 10
    const failed = rerollTemporaryQuest(world.expandedQuests, world.wallet, 0)
    expect(failed.ok).toBe(false)

    world.wallet.coins = 100
    const oldId = world.expandedQuests.temporaryQuests[0].instanceId
    const res = world.rerollTemporaryQuestSlot(0)
    expect(res.ok).toBe(true)
    expect(world.wallet.coins).toBe(100 - TEMPORARY_QUEST_REROLL_COST)
    expect(world.expandedQuests.temporaryQuests[0].instanceId).not.toBe(oldId)
  })

  it('avança etapas e resolve ramificação de escolha em missões interativas com resgate manual', () => {
    const world = new WorldManager()
    const state = world.expandedQuests
    const initialMagic = world.wizard.statSources.questBonuses.magic
    const initialCoins = world.wallet.coins

    const step1 = advanceInteractiveQuestStep(state, 'interactive_observatory_mystery')
    expect(step1.ok).toBe(true)
    expect(step1.awaitingChoice).toBe(false)
    expect(state.interactiveQuests.interactive_observatory_mystery.currentStepIndex).toBe(1)

    const step2 = advanceInteractiveQuestStep(state, 'interactive_observatory_mystery')
    expect(step2.ok).toBe(true)
    expect(step2.awaitingChoice).toBe(true)
    expect(step2.modal?.isChoice).toBe(true)

    const chosen = resolveInteractiveQuestChoice(state, 'interactive_observatory_mystery', 'decipher_runes')
    expect(chosen.ok).toBe(true)
    expect(state.interactiveQuests.interactive_observatory_mystery.status).toBe('ready_to_claim')

    const claim = world.claimAnyQuest('interactive_observatory_mystery')
    expect(claim.ok).toBe(true)
    expect(world.wizard.statSources.questBonuses.magic).toBe(initialMagic + 15)
    expect(world.wallet.coins).toBe(initialCoins + 140)
    expect(state.interactiveQuests.interactive_observatory_mystery.status).toBe('claimed')
  })

  it('integra rastreamento (setTrackedQuest) e traçador de rota do Mapa (routeToQuestRoom)', () => {
    const world = new WorldManager('central_courtyard')
    world.setTrackedQuest('quest_mansion_survivor')
    expect(world.expandedQuests.trackedQuestId).toBe('quest_mansion_survivor')

    const routed = world.routeToQuestRoom('interactive_observatory_mystery')
    expect(routed.ok).toBe(true)
    expect(routed.targetRoomId).toBe('dormitory_aethelgard')
    expect(world.trackedDestinationRoomId).toBe('dormitory_aethelgard')
    expect(world.expandedQuests.trackedQuestId).toBe('interactive_observatory_mystery')
  })
})
