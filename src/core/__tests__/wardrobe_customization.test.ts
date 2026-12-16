import { describe, expect, it } from 'vitest'
import {
  STARTER_WARDROBE_IDS,
  createInitialWardrobeState,
  equipWardrobeItem,
  updateBaseAppearance,
} from '../appearance/WardrobeSystem'
import {
  advanceInteractiveQuestStep,
  resolveInteractiveQuestChoice,
} from '../quests/QuestEngine'
import {
  hydrateWorldFromSaveData,
  parseAndMigrateSaveData,
  serializeWorldToSaveData,
} from '../persistence/SaveSystem'
import { VILLAGE_SHOPS } from '../economy/VillageShopsSystem'
import { WorldManager } from '../world/WorldManager'

describe('Sistema de Personalização & Guarda-Roupa Desbloqueável', () => {
  it('inicia com itens starter disponíveis e bloqueia roupas ainda não conquistadas', () => {
    const wardrobe = createInitialWardrobeState()
    for (const id of STARTER_WARDROBE_IDS) {
      expect(wardrobe.unlockedItemIds).toContain(id)
    }

    // Equipar item inicial funciona
    expect(equipWardrobeItem(wardrobe, 'hat', 'apprentice_hat').ok).toBe(true)
    expect(wardrobe.equipped.hat).toBe('apprentice_hat')

    // Equipar item bloqueado falha com dica
    const blocked = equipWardrobeItem(wardrobe, 'hat', 'hat_astral_tiara')
    expect(blocked.ok).toBe(false)
    expect(blocked.reason).toContain('Bloqueado')

    // Acessório facial bloqueado (monóculo) não pode ser equipado antes da compra
    const blockedMonocle = updateBaseAppearance(wardrobe, { faceAccessory: 'brass_monocle' })
    expect(blockedMonocle.ok).toBe(false)

    // Customização livre funciona imediatamente (incluindo bodyType, trimMetal, expression e half_moon_glasses)
    expect(
      updateBaseAppearance(wardrobe, {
        bodyType: 'female',
        hairStyle: 'curly_volume',
        eyeColor: 'violet',
        faceAccessory: 'half_moon_glasses',
        trimMetal: 'arcane',
        expression: 'mysterious',
      }).ok,
    ).toBe(true)
    expect(wardrobe.base.bodyType).toBe('female')
    expect(wardrobe.base.hairStyle).toBe('curly_volume')
    expect(wardrobe.base.eyeColor).toBe('violet')
    expect(wardrobe.base.trimMetal).toBe('arcane')
    expect(wardrobe.base.expression).toBe('mysterious')
    expect(updateBaseAppearance(wardrobe, { faceAccessory: 'duelist_eyepatch' }).ok).toBe(false)
  })

  it('desbloqueia roupas automaticamente via missões, compras em Bruma-Alta e Varinha das Varinhas', () => {
    const world = new WorldManager()
    world.wallet.coins = 500

    // 1. Missão Interativa: O Mistério do Observatório -> Tiara Estelar de Aethelgard
    advanceInteractiveQuestStep(world.expandedQuests, 'interactive_observatory_mystery')
    advanceInteractiveQuestStep(world.expandedQuests, 'interactive_observatory_mystery')
    resolveInteractiveQuestChoice(world.expandedQuests, 'interactive_observatory_mystery', 'decipher_runes')
    expect(world.claimAnyQuest('interactive_observatory_mystery').ok).toBe(true)
    expect(world.wizard.wardrobe.unlockedItemIds).toContain('hat_astral_tiara')
    expect(world.equipWardrobePiece('hat', 'hat_astral_tiara').ok).toBe(true)

    // 2. Compra na Confeitaria Lua de Mel -> Gorro de Inverno & Cachecol Festivo
    const firstSweetId = VILLAGE_SHOPS.confeitaria_lua_de_mel.items[0].id
    const bought = world.buyFromVillageShop('confeitaria_lua_de_mel', firstSweetId)
    expect(bought.ok).toBe(true)
    expect(world.wizard.wardrobe.unlockedItemIds).toContain('hat_winter_beanie')
    expect(world.wizard.wardrobe.unlockedItemIds).toContain('scarf_honeymoon_festive')
    expect(world.lastUnlockedWardrobeItem).not.toBeNull()

    // 3. Varinha das Varinhas -> Aura Soberana Esmeralda & Ouro + Veste Suprema da Relíquia
    world.wizard.wand.hasWandOfWands = true
    world.syncWardrobeUnlocks()
    expect(world.wizard.wardrobe.unlockedItemIds).toContain('aura_ancestral_emerald_gold')
    expect(world.wizard.wardrobe.unlockedItemIds).toContain('robe_ancestral_relic')
  })

  it('persiste WardrobeState no SaveSystem e migra saves antigos sem quebrar', () => {
    const world = new WorldManager()
    world.updateWizardBaseAppearance({ skinTone: 'tan', hairStyle: 'side_braid', hairColor: 'midnight_blue', eyeColor: 'sapphire' })
    world.equipWardrobePiece('robe', 'casual_tunic')
    const serialized = serializeWorldToSaveData(world, '2026-12-12T22:00:00.000Z')

    // 1. Roundtrip completo
    const parsed = parseAndMigrateSaveData(JSON.stringify(serialized))
    expect(parsed.ok).toBe(true)
    if (!parsed.ok) return
    const hydrated = new WorldManager()
    hydrateWorldFromSaveData(hydrated, parsed.data)
    expect(hydrated.wizard.wardrobe.base.hairStyle).toBe('side_braid')
    expect(hydrated.wizard.wardrobe.base.eyeColor).toBe('sapphire')
    expect(hydrated.wizard.wardrobe.equipped.robe).toBe('casual_tunic')

    // 2. Save antigo sem campo wardrobe
    const legacy = { ...serialized }
    delete legacy.wardrobe
    const parsedLegacy = parseAndMigrateSaveData(JSON.stringify(legacy))
    expect(parsedLegacy.ok).toBe(true)
    if (!parsedLegacy.ok) return
    const hydratedLegacy = new WorldManager()
    hydrateWorldFromSaveData(hydratedLegacy, parsedLegacy.data)
    expect(hydratedLegacy.wizard.wardrobe.equipped.robe).toBe('house_uniform')
    expect(hydratedLegacy.wizard.wardrobe.unlockedItemIds.length).toBeGreaterThanOrEqual(STARTER_WARDROBE_IDS.length)
  })
})
