import type { BossEntityState } from './BossTypes'
import type { WizardState } from '../entities/Wizard'
import type { ResourceWallet } from '../inventory/ResourceTypes'
import type { WandPartInstance } from '../wand/WandTypes'

export interface BossVictorySummary {
  bossName: string
  isFirstKill: boolean
  coinsEarned: number
  bossFragments: number
  refineMaterials: number
  epicPieceShards: number
  droppedPart: WandPartInstance | null
}

export function rollBossVictoryRewards({ boss, isFirstKill, wizard, wallet, wandInventory, rng }: {
  boss: BossEntityState; isFirstKill: boolean; wizard: WizardState; wallet: ResourceWallet
  wandInventory: WandPartInstance[]; rng?: () => number
}): BossVictorySummary {
  const coinsEarned = Math.round((isFirstKill ? 650 : 450) * wizard.computedStats.goldMultiplier)
  const epicPieceShards = isFirstKill ? 8 : 5
  wallet.coins += coinsEarned
  wallet.bossFragments += 3
  wallet.refineMaterials += 12
  wallet.epicPieceShards += epicPieceShards
  let droppedPart: WandPartInstance | null = null
  const roll = (rng ?? Math.random)()
  if (roll < 0.05) {
    const ids = new Set([...wandInventory, ...Object.values(wizard.equippedWand)].map(p => p.instanceId))
    let serial = 1
    while (ids.has('phoenix-heart-' + serial)) serial++
    droppedPart = {
      instanceId: 'phoenix-heart-' + serial, templateId: 'phoenix-heart',
      name: 'Núcleo Épico do Coração de Fênix', slot: 'core', rarity: 'epic',
      level: 1, awakeningTier: 0, passives: ['pyre_catalyst'],
      visualTheme: { primaryColor: '#fbbf24', trailColor: '#dc264f', shieldColor: '#f6b85d' },
    }
    wandInventory.push(droppedPart)
  }
  return { bossName: boss.name, isFirstKill, coinsEarned, bossFragments: 3, refineMaterials: 12, epicPieceShards, droppedPart }
}

