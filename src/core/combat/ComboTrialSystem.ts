import type { WizardState } from '../entities/Wizard'
import type { ResourceWallet } from '../inventory/ResourceTypes'
import type { ElementalReactionId } from './ElementalReactions'

export type ComboTrialId =
  | 'trial_shatter'
  | 'trial_steam_crystal'
  | 'trial_pyre_overload'
  | 'trial_guard_ballistic'
  | 'trial_ultimate_mastery'

export interface ComboTrialStep {
  key: string
  label: string
}

export interface ComboTrialDefinition {
  id: ComboTrialId
  title: string
  subtitle: string
  recommendedDeckHint: string
  steps: ComboTrialStep[]
  timeLimitSec?: number
  rewards: {
    coins: number
    runes: number
    rarePieceShards?: number
  }
}

export const COMBO_TRIALS: ComboTrialDefinition[] = [
  {
    id: 'trial_shatter',
    title: 'Estilhaço Glacial',
    subtitle: 'Domine o combo clássico de gelo e cinética.',
    recommendedDeckHint: 'Glacius + Depulso',
    steps: [{ key: 'reaction:shatter', label: 'Detonar Estilhaçar (Glacius + Depulso)' }],
    rewards: { coins: 120, runes: 2 },
  },
  {
    id: 'trial_steam_crystal',
    title: 'Vapor & Prisão',
    subtitle: 'Combine fogo, gelo e raio para selar e cristalizar.',
    recommendedDeckHint: 'Ignis + Glacius + Fulmen',
    steps: [
      { key: 'reaction:scalding_steam', label: 'Detonar Vapor Escaldante (Ignis + Glacius)' },
      { key: 'reaction:crystalline_prison', label: 'Detonar Prisão Cristalina (Glacius + Fulmen)' },
    ],
    rewards: { coins: 200, runes: 4 },
  },
  {
    id: 'trial_pyre_overload',
    title: 'Vendaval Ígneo',
    subtitle: 'Amplifique chamas e descargas com Ventus.',
    recommendedDeckHint: 'Ignis + Fulmen + Ventus',
    steps: [
      { key: 'reaction:blazing_pyre', label: 'Detonar Pira Ardente (Ignis + Ventus)' },
      { key: 'reaction:overload', label: 'Detonar Sobrecarga (Fulmen + Ventus)' },
    ],
    rewards: { coins: 200, runes: 4 },
  },
  {
    id: 'trial_guard_ballistic',
    title: 'Ruptura & Impacto',
    subtitle: 'Quebre a postura do alvo e arremesse com força balística.',
    recommendedDeckHint: 'Accio + Depulso + Fulmen',
    steps: [
      { key: 'guard_break', label: 'Quebrar Guarda do alvo' },
      { key: 'reaction:ballistic_impact', label: 'Detonar Impacto Balístico (Accio + Depulso)' },
    ],
    rewards: { coins: 280, runes: 5 },
  },
  {
    id: 'trial_ultimate_mastery',
    title: 'Mestre do Grimório',
    subtitle: 'Encadeie um Supremo e duas reações distintas contra o relógio.',
    recommendedDeckHint: 'Qualquer Supremo + 2 pares elementais',
    steps: [
      { key: 'ultimate_cast', label: 'Disparar 1 Supremo' },
      { key: 'distinct_reaction_1', label: 'Detonar 1ª Reação Elemental' },
      { key: 'distinct_reaction_2', label: 'Detonar 2ª Reação Elemental distinta' },
    ],
    timeLimitSec: 12,
    rewards: { coins: 450, runes: 8, rarePieceShards: 5 },
  },
]

export interface ComboTrialProgressState {
  activeTrialId: ComboTrialId | null
  completedTrialIds: ComboTrialId[]
  completedStepKeys: string[]
  distinctReactionsInRun: ElementalReactionId[]
  elapsedSec: number
}

export type ComboTrialEvent =
  | { type: 'elemental_reaction'; reaction: ElementalReactionId }
  | { type: 'guard_break' }
  | { type: 'ultimate_cast' }

export function getComboTrialById(trialId: ComboTrialId): ComboTrialDefinition | undefined {
  return COMBO_TRIALS.find(t => t.id === trialId)
}

export function createInitialComboTrialState(): ComboTrialProgressState {
  return {
    activeTrialId: null,
    completedTrialIds: [],
    completedStepKeys: [],
    distinctReactionsInRun: [],
    elapsedSec: 0,
  }
}

export function startComboTrial(state: ComboTrialProgressState, trialId: ComboTrialId): void {
  state.activeTrialId = trialId
  state.completedStepKeys = []
  state.distinctReactionsInRun = []
  state.elapsedSec = 0
}

export function updateComboTrialTimer(state: ComboTrialProgressState, dt: number): boolean {
  if (!state.activeTrialId || !Number.isFinite(dt) || dt <= 0) return false
  const trial = getComboTrialById(state.activeTrialId)
  if (!trial?.timeLimitSec) return false
  if (state.completedStepKeys.length === 0) return false

  state.elapsedSec += dt
  if (state.elapsedSec > trial.timeLimitSec) {
    state.completedStepKeys = []
    state.distinctReactionsInRun = []
    state.elapsedSec = 0
    return true
  }
  return false
}

export function recordComboTrialEvent(
  state: ComboTrialProgressState,
  event: ComboTrialEvent,
  wizard: Pick<WizardState, 'computedStats'>,
  wallet: ResourceWallet,
): { completedTrial: ComboTrialDefinition | null; firstTimeReward: boolean } {
  if (!state.activeTrialId) return { completedTrial: null, firstTimeReward: false }
  const trial = getComboTrialById(state.activeTrialId)
  if (!trial) return { completedTrial: null, firstTimeReward: false }

  const markStep = (key: string) => {
    if (trial.steps.some(s => s.key === key) && !state.completedStepKeys.includes(key)) {
      state.completedStepKeys.push(key)
    }
  }

  if (event.type === 'guard_break') {
    markStep('guard_break')
  } else if (event.type === 'ultimate_cast') {
    markStep('ultimate_cast')
  } else if (event.type === 'elemental_reaction') {
    markStep(`reaction:${event.reaction}`)
    if (!state.distinctReactionsInRun.includes(event.reaction)) {
      state.distinctReactionsInRun.push(event.reaction)
      if (state.distinctReactionsInRun.length >= 1) markStep('distinct_reaction_1')
      if (state.distinctReactionsInRun.length >= 2) markStep('distinct_reaction_2')
    }
  }

  const allCompleted = trial.steps.every(step => state.completedStepKeys.includes(step.key))
  if (!allCompleted) return { completedTrial: null, firstTimeReward: false }

  const firstTimeReward = !state.completedTrialIds.includes(trial.id)
  if (firstTimeReward) {
    state.completedTrialIds.push(trial.id)
    wallet.coins += Math.round(trial.rewards.coins * wizard.computedStats.goldMultiplier)
    wallet.runes += trial.rewards.runes
    if (trial.rewards.rarePieceShards) {
      wallet.rarePieceShards += trial.rewards.rarePieceShards
    }
  }

  state.activeTrialId = null
  state.completedStepKeys = []
  state.distinctReactionsInRun = []
  state.elapsedSec = 0
  return { completedTrial: trial, firstTimeReward }
}
