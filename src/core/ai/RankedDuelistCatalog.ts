import type { DuelistDifficultyProfile } from './DuelistTypes'

export interface RankedDuelistEntry extends DuelistDifficultyProfile {
  rank: number
  recommendedPc: number
  firstWinCoins: number
  repeatWinCoins: number
  firstWinRunes: number
  repeatWinRunes: number
  firstWinRareShards?: number
}

export const RANKED_DUELISTS: RankedDuelistEntry[] = [
  {
    id: 'rank_1_lyra', name: 'Lyra Flint', title: 'Novata da Torre Norte',
    recommendedPc: 550, maxHp: 220, attack: 11,
    defense: 6, maxMagic: 100, moveSpeed: 195,
    preferredRangeMin: 210, preferredRangeMax: 340, reactionCooldownSec: 3,
    parryChance: 0.25, firstWinCoins: 180, repeatWinCoins: 75,
    firstWinRunes: 3, repeatWinRunes: 1, firstWinRareShards: 0,
    rank: 1, coinReward: 75,
  },
  {
    id: 'rank_2_tobias', name: 'Tobias Rook', title: 'Duelista do Pátio',
    recommendedPc: 850, maxHp: 320, attack: 16,
    defense: 10, maxMagic: 115, moveSpeed: 205,
    preferredRangeMin: 205, preferredRangeMax: 335, reactionCooldownSec: 2.7,
    parryChance: 0.35, firstWinCoins: 320, repeatWinCoins: 130,
    firstWinRunes: 5, repeatWinRunes: 2, firstWinRareShards: 0,
    rank: 2, coinReward: 130,
  },
  {
    id: 'rank_3_cassian', name: 'Cassian Vance', title: 'Veterano da Casa Rubra',
    recommendedPc: 1350, maxHp: 460, attack: 24,
    defense: 15, maxMagic: 130, moveSpeed: 215,
    preferredRangeMin: 200, preferredRangeMax: 330, reactionCooldownSec: 2.4,
    parryChance: 0.45, firstWinCoins: 550, repeatWinCoins: 220,
    firstWinRunes: 8, repeatWinRunes: 3, firstWinRareShards: 5,
    rank: 3, coinReward: 220,
  },
  {
    id: 'rank_4_selene', name: 'Selene Vane', title: 'Estrategista Glacial',
    recommendedPc: 2100, maxHp: 650, attack: 35,
    defense: 22, maxMagic: 150, moveSpeed: 225,
    preferredRangeMin: 195, preferredRangeMax: 325, reactionCooldownSec: 2.1,
    parryChance: 0.55, firstWinCoins: 900, repeatWinCoins: 360,
    firstWinRunes: 12, repeatWinRunes: 4, firstWinRareShards: 8,
    rank: 4, coinReward: 360,
  },
  {
    id: 'rank_5_draven', name: 'Draven Thorne', title: 'Executor Cinético',
    recommendedPc: 3200, maxHp: 920, attack: 50,
    defense: 32, maxMagic: 170, moveSpeed: 235,
    preferredRangeMin: 190, preferredRangeMax: 320, reactionCooldownSec: 1.85,
    parryChance: 0.65, firstWinCoins: 1450, repeatWinCoins: 580,
    firstWinRunes: 18, repeatWinRunes: 6, firstWinRareShards: 12,
    rank: 5, coinReward: 580,
  },
  {
    id: 'rank_6_aurelia', name: 'Aurelia Sterling', title: 'Campeã da Academia',
    recommendedPc: 4800, maxHp: 1300, attack: 72,
    defense: 45, maxMagic: 200, moveSpeed: 245,
    preferredRangeMin: 185, preferredRangeMax: 315, reactionCooldownSec: 1.6,
    parryChance: 0.75, firstWinCoins: 2400, repeatWinCoins: 950,
    firstWinRunes: 25, repeatWinRunes: 8, firstWinRareShards: 20,
    rank: 6, coinReward: 950,
  },
]

