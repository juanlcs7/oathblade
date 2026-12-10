import { describe, expect, it } from 'vitest'
import { canChallengeRank, createRankedLadder, resolveRankedDuelVictory } from '../ai/RankedLadderSystem'
import { RANKED_DUELISTS } from '../ai/RankedDuelistCatalog'
import { WorldManager } from '../world/WorldManager'
import { InputAccumulator } from '../input/InputAccumulator'

const idle = new InputAccumulator().consumeTickFrame()
const dt = 1 / 60
describe('Clube ranqueado', () => {
  it('desbloqueia sequencialmente e rejeita ranks inválidos', () => {
    const world = new WorldManager('dueling_club')
    const ladder = world.rankedLadder
    expect(ladder).toEqual(createRankedLadder())
    expect(canChallengeRank(ladder, 1)).toBe(true)
    for (const rank of [0, 1.5, 2, 6, 7, NaN]) expect(canChallengeRank(ladder, rank)).toBe(false)
    resolveRankedDuelVictory(ladder, 1, world.wizard, world.wallet)
    expect(canChallengeRank(ladder, 2)).toBe(true)
    expect(canChallengeRank(ladder, 3)).toBe(false)
    expect(ladder.lastVictorySummary?.unlockedNextRank).toBe(2)
  })
  it('paga primeira vitória, repetição e multiplicador de ouro', () => {
    const world = new WorldManager()
    const { rankedLadder: ladder, wizard, wallet } = world
    wizard.computedStats.goldMultiplier = 1
    resolveRankedDuelVictory(ladder, 1, wizard, wallet)
    expect(wallet).toMatchObject({ coins: 180, runes: 3 })
    resolveRankedDuelVictory(ladder, 1, wizard, wallet)
    expect(wallet).toMatchObject({ coins: 255, runes: 4 })
    expect(ladder.lastVictorySummary).toMatchObject({ isFirstWin: false, unlockedNextRank: null })
    wizard.computedStats.goldMultiplier = 1.2
    resolveRankedDuelVictory(ladder, 2, wizard, wallet)
    expect(ladder.lastVictorySummary?.coinsEarned).toBe(384)
  })
  it('concede estilhaços apenas na primeira vitória e termina no rank 6', () => {
    const world = new WorldManager()
    for (const entry of RANKED_DUELISTS) {
      resolveRankedDuelVictory(world.rankedLadder, entry.rank, world.wizard, world.wallet)
      expect(world.rankedLadder.lastVictorySummary?.shardsEarned).toBe(entry.firstWinRareShards ?? 0)
      resolveRankedDuelVictory(world.rankedLadder, entry.rank, world.wizard, world.wallet)
      expect(world.rankedLadder.lastVictorySummary?.shardsEarned).toBe(0)
    }
    expect(world.wallet.rarePieceShards).toBe(45)
    expect(world.rankedLadder.highestUnlockedRank).toBe(6)
    expect(world.rankedLadder.lastVictorySummary?.unlockedNextRank).toBeNull()
  })
  it('troca runas nas duas receitas sem permitir saldo insuficiente', () => {
    const world = new WorldManager()
    expect(world.craftRecipe('rune_refine_bundle')).toBe(false)
    world.wallet.runes = 9
    const materials = world.wallet.refineMaterials
    expect(world.craftRecipe('rune_refine_bundle')).toBe(true)
    expect(world.wallet.refineMaterials).toBe(materials + 18)
    expect(world.wallet.runes).toBe(6)
    expect(world.craftRecipe('rune_rare_shards')).toBe(true)
    expect(world.wallet).toMatchObject({ runes: 0, rarePieceShards: 10 })
  })
  it('restaura o bruxo e integra vitória real, pagamento único e revanche', () => {
    const world = new WorldManager('dueling_club')
    expect(world.startRankedDuel(2)).toBe(false)
    world.wizard.computedStats.goldMultiplier = 1
    Object.assign(world.wizard, { hp: 1, magic: 0, stability: 0, guardBrokenTimer: 2, shieldActive: true, dashTimer: 1 })
    world.openRankedLadder()
    expect(world.startRankedDuel(1)).toBe(true)
    expect(world.activeInteraction).toBeNull()
    expect(world.wizard).toMatchObject({ hp: world.wizard.maxHp, magic: world.wizard.maxMagic,
      stability: 100, guardBrokenTimer: 0, shieldActive: false, dashTimer: 0 })
    expect(world.rival?.profile.id).toBe('rank_1_lyra')
    world.fillTrainingSpecial()
    expect(world.wizard.specialCharge).toBe(0)
    world.wizard.spellCooldowns[0] = 3
    world.setWizardLoadout([...world.wizard.equippedSpells])
    expect(world.wizard.spellCooldowns[0]).toBe(3)
    world.wizard.position = { x: 0, y: 100 }
    world.wizard.specialCharge = 100
    world.rival!.hp = 1
    world.update(dt, { ...idle, ultimateJustPressed: true, aimDirection: { x: 0, y: -1 } })
    expect(world.rival!.hp).toBe(0)
    expect(world.wallet).toMatchObject({ coins: 180, runes: 3, refineMaterials: 45 })
    expect(world.consumeCombatEvents()).toContainEqual({ type: 'coins_earned', amount: 180, position: world.rival!.position })
    world.dismissRankedVictory()
    for (let i = 0; i < 130; i++) world.update(dt, idle)
    expect(world.awardRivalReward()).toBe(0)
    expect(world.wallet.coins).toBe(180)
    expect(world.startRankedDuel(2)).toBe(true)
    expect(world.rival!.maxHp).toBe(320)
    expect(world.rankedLadder.lastVictorySummary).toBeNull()
    world.setDuelingMode('dummies')
    expect(world.rankedLadder.activeRank).toBeNull()
  })
  it('o placar abre o painel e derrota do jogador não paga recompensa', () => {
    const world = new WorldManager('dueling_club')
    world.wizard.position = { x: -128, y: 350 }
    expect(world.interactWithNearby()).toMatchObject({ panelKind: 'duel_ladder' })
    world.startRankedDuel(1)
    world.wizard.hp = 0
    world.rival!.hp = 0
    expect(world.awardRivalReward()).toBe(0)
    expect(world.wallet.runes).toBe(0)
    expect(new WorldManager().startRankedDuel(1)).toBe(false)
  })
})

