import { describe, expect, it } from 'vitest'
import { CombatTelemetryTracker } from '../combat/CombatTelemetry'
import {
  createInitialComboTrialState,
  recordComboTrialEvent,
  startComboTrial,
  updateComboTrialTimer,
} from '../combat/ComboTrialSystem'
import { WorldManager } from '../world/WorldManager'

describe('Desafios de Combo da Academia', () => {
  it('conclui trial_shatter com recompensa escalonada por goldMultiplier e não duplica na repetição', () => {
    const world = new WorldManager('dueling_club')
    const state = createInitialComboTrialState()
    world.wizard.computedStats.goldMultiplier = 1.25

    startComboTrial(state, 'trial_shatter')
    expect(state.activeTrialId).toBe('trial_shatter')

    const first = recordComboTrialEvent(
      state,
      { type: 'elemental_reaction', reaction: 'shatter' },
      world.wizard,
      world.wallet,
    )
    expect(first.completedTrial?.id).toBe('trial_shatter')
    expect(first.firstTimeReward).toBe(true)
    expect(world.wallet.coins).toBe(Math.round(120 * 1.25))
    expect(world.wallet.runes).toBe(2)
    expect(state.activeTrialId).toBeNull()
    expect(state.completedTrialIds).toContain('trial_shatter')

    // Repetir o desafio não concede recompensa duplicada
    startComboTrial(state, 'trial_shatter')
    const repeat = recordComboTrialEvent(
      state,
      { type: 'elemental_reaction', reaction: 'shatter' },
      world.wizard,
      world.wallet,
    )
    expect(repeat.completedTrial?.id).toBe('trial_shatter')
    expect(repeat.firstTimeReward).toBe(false)
    expect(world.wallet.coins).toBe(Math.round(120 * 1.25))
    expect(world.wallet.runes).toBe(2)
  })

  it('respeita a janela de 12s em trial_ultimate_mastery, resetando se expirar e premiando se concluir', () => {
    const world = new WorldManager('dueling_club')
    world.wizard.computedStats.goldMultiplier = 1
    const state = createInitialComboTrialState()

    startComboTrial(state, 'trial_ultimate_mastery')
    // Antes do primeiro passo, o relógio ainda não expira
    expect(updateComboTrialTimer(state, 15)).toBe(false)

    // Inicia o desafio com Supremo + 1 reação, depois estoura 12s
    recordComboTrialEvent(state, { type: 'ultimate_cast' }, world.wizard, world.wallet)
    recordComboTrialEvent(state, { type: 'elemental_reaction', reaction: 'shatter' }, world.wizard, world.wallet)
    expect(state.completedStepKeys).toHaveLength(2)

    expect(updateComboTrialTimer(state, 6)).toBe(false)
    expect(updateComboTrialTimer(state, 6.5)).toBe(true)
    expect(state.completedStepKeys).toEqual([])
    expect(state.distinctReactionsInRun).toEqual([])
    expect(state.elapsedSec).toBe(0)

    // Executa tudo dentro dos 12s com 2 reações distintas
    recordComboTrialEvent(state, { type: 'ultimate_cast' }, world.wizard, world.wallet)
    expect(updateComboTrialTimer(state, 4)).toBe(false)
    recordComboTrialEvent(state, { type: 'elemental_reaction', reaction: 'shatter' }, world.wizard, world.wallet)
    // Mesma reação repetida não conta como 2ª distinta
    const dup = recordComboTrialEvent(
      state,
      { type: 'elemental_reaction', reaction: 'shatter' },
      world.wizard,
      world.wallet,
    )
    expect(dup.completedTrial).toBeNull()

    const done = recordComboTrialEvent(
      state,
      { type: 'elemental_reaction', reaction: 'overload' },
      world.wizard,
      world.wallet,
    )
    expect(done.completedTrial?.id).toBe('trial_ultimate_mastery')
    expect(done.firstTimeReward).toBe(true)
    expect(world.wallet.coins).toBe(450)
    expect(world.wallet.runes).toBe(8)
    expect(world.wallet.rarePieceShards).toBe(5)
  })
})

describe('CombatTelemetryTracker', () => {
  it('calcula rollingDps === 60 para 300 de dano em janela de 5s e limpa no reset', () => {
    const tracker = new CombatTelemetryTracker()

    tracker.recordDamageDealt(100, undefined, 1.0)
    tracker.recordDamageDealt(80, 'shatter', 2.5)
    tracker.recordDamageDealt(120, 'scalding_steam', 4.5)

    expect(tracker.rollingDps).toBe(60)
    expect(tracker.maxSingleHit).toBe(120)
    expect(tracker.lastReactionId).toBe('scalding_steam')

    // Ao avançar para t = 7.0s, o golpe de t = 1.0s (100) sai da janela de 5s (restam 200 -> 40 DPS)
    expect(tracker.getSnapshot(7.0).rollingDps).toBe(40)

    tracker.reset()
    expect(tracker.rollingDps).toBe(0)
    expect(tracker.maxSingleHit).toBe(0)
    expect(tracker.lastReactionId).toBeNull()
  })
})
