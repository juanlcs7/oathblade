import { describe, expect, it } from 'vitest'
import { hydrateWorldFromSaveData, parseAndMigrateSaveData, serializeWorldToSaveData } from '../persistence/SaveSystem'
import {
  computeWandStats,
  evaluateWandCeremony,
  MAX_WAND_LEVEL,
  normalizeWandState,
  WAND_CORE_CATALOG,
  WAND_RARITY_TIER_META,
  WAND_WOOD_CATALOG,
} from '../progression/WandSystem'
import { WorldManager } from '../world/WorldManager'

describe('Sistema Completo de Varinhas (Madeiras, Núcleos, Nv. 1-99 e Cerimônia)', () => {
  it('evaluateWandCeremony retorna varinha válida com afinidade perfeita e aumenta PC do bruxo', () => {
    const bp = evaluateWandCeremony([0, 0, 1])
    expect(bp.ceremonyCompleted).toBe(true)
    expect(bp.perfectAffinity).toBe(true)
    expect(WAND_WOOD_CATALOG[bp.woodId]).toBeDefined()
    expect(WAND_CORE_CATALOG[bp.coreId]).toBeDefined()
    expect(bp.lengthInches.length).toBeGreaterThan(0)
    expect(bp.flexibility.length).toBeGreaterThan(0)

    const world = new WorldManager('central_courtyard')
    const pcBefore = world.wizard.computedStats.combatPower
    const res = world.completeWandCeremony([2, 3, 1])
    expect(world.wizard.wand.ceremonyCompleted).toBe(true)
    expect(world.wizard.wand.perfectAffinity).toBe(true)
    expect(world.wizard.wand.woodId).toBe(res.blueprint.woodId)
    expect(world.wizard.wand.coreId).toBe(res.blueprint.coreId)
    expect(computeWandStats(world.wizard.wand).perfectAffinityBonusPc).toBeGreaterThan(0)
    expect(world.wizard.computedStats.combatPower).toBeGreaterThan(pcBefore)
    expect(world.lastPowerSurge).not.toBeNull()
    expect(world.lastPowerSurge!.delta).toBeGreaterThan(0)
  })

  it('refineWandLevels evolui até o teto 15, bloqueia até o Despertar e progride até Nv. 99 (Mítica)', () => {
    const world = new WorldManager('central_courtyard')
    world.wallet.coins = 500_000
    world.wallet.refineMaterials = 5_000
    world.wallet.patronos = 500

    const pcStart = world.wizard.computedStats.combatPower
    const wandPcStart = world.getWandStats().wandCombatPower

    // Refina do Nv. 1 até o teto 15 (Aprendiz)
    for (let i = 0; i < 4; i++) {
      const r = world.refineWand(5)
      if (!r.ok) break
    }
    expect(world.wizard.wand.upgradeLevel).toBe(15)
    expect(world.wizard.wand.rarityTier).toBe('apprentice')

    // Tentar refinar além do teto 15 antes do Despertar deve falhar pedindo Despertar
    const blocked = world.refineWand(1)
    expect(blocked.ok).toBe(false)
    if (!blocked.ok) {
      expect(blocked.needsAwaken).toBe(true)
    }

    // Despertar para Iniciada (16..30) usando materiais
    const awaken1 = world.awakenWand(false)
    expect(awaken1.ok).toBe(true)
    expect(world.wizard.wand.rarityTier).toBe('initiated')
    expect(world.wizard.wand.upgradeLevel).toBe(16)

    // Avança por todas as raridades até Nv. 99 (Relíquia Ancestral Mítica)
    const expectedTiers = ['rare', 'epic', 'legendary', 'mythic'] as const
    for (const nextTier of expectedTiers) {
      const cap = WAND_RARITY_TIER_META[world.wizard.wand.rarityTier].maxLevel
      while (world.wizard.wand.upgradeLevel < cap) {
        const step = world.refineWand(5)
        expect(step.ok).toBe(true)
      }
      expect(world.wizard.wand.upgradeLevel).toBe(cap)
      // Testa despertar com Patronos em uma das transições e com materiais nas demais
      const usePatronos = nextTier === 'rare'
      const awk = world.awakenWand(usePatronos)
      expect(awk.ok).toBe(true)
      expect(world.wizard.wand.rarityTier).toBe(nextTier)
    }

    // Completa os níveis da raridade Mítica até Nv. 99
    while (world.wizard.wand.upgradeLevel < MAX_WAND_LEVEL) {
      const step = world.refineWand(5)
      expect(step.ok).toBe(true)
    }
    expect(world.wizard.wand.upgradeLevel).toBe(99)
    expect(world.wizard.wand.rarityTier).toBe('mythic')

    // Não permite refinar nem despertar além do Nv. 99
    expect(world.refineWand(1).ok).toBe(false)
    expect(world.awakenWand(false).ok).toBe(false)

    // PC da Varinha e PC Total cresceram drasticamente e batem com o breakdown
    expect(world.getWandStats().wandCombatPower).toBeGreaterThan(wandPcStart + 1500)
    expect(world.wizard.computedStats.combatPower).toBeGreaterThan(pcStart + 1500)
    expect(world.getCombatPowerBreakdown().totalPc).toBe(world.wizard.computedStats.combatPower)
  })

  it('forgeWandBlueprint forja nova combinação madeira+núcleo, atualiza tema visual e permite re-equipar de graça', () => {
    const world = new WorldManager('central_courtyard')
    world.wallet.coins = 1000

    const forged = world.forgeWandBlueprint('ebony', 'thestral_hair', 'coins')
    expect(forged.ok).toBe(true)
    expect(world.wizard.wand.woodId).toBe('ebony')
    expect(world.wizard.wand.coreId).toBe('thestral_hair')
    expect(world.wizard.wandVisualTheme.primaryColor).toBe(WAND_CORE_CATALOG.thestral_hair.auraColor)

    const coinsAfterForge = world.wallet.coins
    // Trocar para inicial (holly + phoenix_feather) que já estava desbloqueada não custa nada
    const switchBack = world.forgeWandBlueprint('holly', 'phoenix_feather', 'coins')
    expect(switchBack.ok).toBe(true)
    expect(world.wallet.coins).toBe(coinsAfterForge)
  })

  it('migra saves legados com varinha básica { woodId, coreId, upgradeLevel } preservando o nível', () => {
    const world = new WorldManager('central_courtyard')
    const raw = serializeWorldToSaveData(world, '2026-12-11T01:00:00.000Z')
    const legacy = JSON.parse(JSON.stringify(raw))
    // Simula save antigo que tinha apenas os 3 campos básicos da varinha
    legacy.wand = { woodId: 'ebony', coreId: 'dragon_heartstring', upgradeLevel: 24 }

    const parsed = parseAndMigrateSaveData(JSON.stringify(legacy))
    expect(parsed.ok).toBe(true)
    if (!parsed.ok) return

    expect(parsed.data.wand?.woodId).toBe('ebony')
    expect(parsed.data.wand?.coreId).toBe('dragon_heartstring')
    expect(parsed.data.wand?.upgradeLevel).toBe(24)
    expect(parsed.data.wand?.rarityTier).toBe('initiated')
    expect(parsed.data.wand?.unlockedWands.length).toBeGreaterThanOrEqual(1)

    const restored = new WorldManager('central_courtyard')
    hydrateWorldFromSaveData(restored, parsed.data)
    expect(restored.wizard.wand.woodId).toBe('ebony')
    expect(restored.wizard.wand.upgradeLevel).toBe(24)
    expect(restored.wizard.wand.rarityTier).toBe('initiated')
    expect(restored.wizard.wandVisualTheme.primaryColor).toBe(WAND_CORE_CATALOG.dragon_heartstring.auraColor)

    // normalizeWandState lida com null, undefined e objetos parciais sem quebrar
    const fromNull = normalizeWandState(null)
    expect(fromNull.woodId).toBe('holly')
    expect(fromNull.coreId).toBe('phoenix_feather')
    expect(fromNull.upgradeLevel).toBe(1)
    expect(fromNull.rarityTier).toBe('apprentice')

    const fromPartial = normalizeWandState({ woodId: 'yew', upgradeLevel: 35 })
    expect(fromPartial.woodId).toBe('yew')
    expect(fromPartial.coreId).toBe('phoenix_feather')
    expect(fromPartial.upgradeLevel).toBe(35)
    expect(fromPartial.rarityTier).toBe('rare')
    expect(fromPartial.lengthInches).toBe('11½"')
    expect(fromPartial.flexibility).toBe('Flexível')
  })
})
