import type { WizardState } from '../entities/Wizard'
import type { ResourceWallet } from '../inventory/ResourceTypes'
import { RANKED_DUELISTS } from './RankedDuelistCatalog'

export interface RankedLadderState {
  highestUnlockedRank: number
  defeatedRanks: Record<number, number>
  activeRank: number | null
  lastVictorySummary: {
    rank: number; opponentName: string; isFirstWin: boolean
    coinsEarned: number; runesEarned: number; shardsEarned: number
    unlockedNextRank: number | null
  } | null
}

export function createRankedLadder(): RankedLadderState {
  return { highestUnlockedRank: 1, defeatedRanks: {}, activeRank: null, lastVictorySummary: null }
}

export function canChallengeRank(ladder: RankedLadderState, rank: number): boolean {
  return Number.isInteger(rank) && rank >= 1 && rank <= 6 && rank <= ladder.highestUnlockedRank
}

export function resolveRankedDuelVictory(ladder: RankedLadderState, rank: number, wizard: WizardState, wallet: ResourceWallet): void {
  const entry = RANKED_DUELISTS.find(e => e.rank === rank)
  if (!entry || !canChallengeRank(ladder, rank)) return
  const isFirstWin = (ladder.defeatedRanks[rank] ?? 0) === 0
  const coinsEarned = Math.round((isFirstWin ? entry.firstWinCoins : entry.repeatWinCoins) * wizard.computedStats.goldMultiplier)
  const runesEarned = isFirstWin ? entry.firstWinRunes : entry.repeatWinRunes
  const shardsEarned = isFirstWin ? (entry.firstWinRareShards ?? 0) : 0
  const unlockedNextRank = rank < 6 && ladder.highestUnlockedRank === rank ? rank + 1 : null
  wallet.coins += coinsEarned
  wallet.runes += runesEarned
  wallet.rarePieceShards += shardsEarned
  ladder.defeatedRanks[rank] = (ladder.defeatedRanks[rank] ?? 0) + 1
  if (unlockedNextRank) ladder.highestUnlockedRank = unlockedNextRank
  ladder.lastVictorySummary = { rank, opponentName: entry.name, isFirstWin, coinsEarned, runesEarned, shardsEarned, unlockedNextRank }
}

