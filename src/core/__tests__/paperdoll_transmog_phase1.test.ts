import { describe, expect, it } from 'vitest'
import {
  DYE_MASK_CHANNEL_MAP,
  getHouseDefaultDyeChannels,
  resolveSlotDyeRamps,
} from '../appearance/DyeCatalog'
import {
  applyCosmeticOverride,
  createInitialTransmogState,
  deleteOutfitPreset,
  hideVisualEquipment,
  isAppearanceUnlocked,
  loadOutfitPreset,
  MANDATORY_BASE_CLOTHING_BY_SLOT,
  MAX_OUTFIT_PRESETS,
  removeCosmeticOverride,
  resolveFinalSlotAppearance,
  restoreDefaultAppearance,
  saveOutfitPreset,
  setSlotDyeChannel,
  showVisualEquipment,
  unlockAppearance,
  VISUAL_SLOT_IDS,
} from '../appearance/TransmogSystem'
import {
  computeVisualDescriptorId,
  resolveCharacterVisualDescriptor,
  serializeVisualDescriptorCanonical,
  type CharacterVisualDescriptor,
} from '../appearance/VisualDescriptor'
import {
  createInitialWardrobeState,
  mergeWizardAppearanceIntoBase,
  toWizardAppearanceFromWardrobe,
} from '../appearance/WardrobeSystem'
import { ACADEMY_HOUSE_IDS, type AcademyHouseId } from '../character/HouseSystem'
import {
  CURRENT_SAVE_SCHEMA_VERSION,
  hydrateWorldFromSaveData,
  parseAndMigrateSaveData,
  serializeWorldToSaveData,
} from '../persistence/SaveSystem'
import { createEquipmentInstance, EQUIPMENT_TEMPLATES } from '../progression/RelicAndPowerSystem'
import { WorldManager } from '../world/WorldManager'

describe('Paper-Doll Phase 1 — Aparência Canônica, Tinturas, Transmog, Descritor e Persistência v3', () => {
  it('unifica SkinToneId, HairStyleId e HairColorId sem descartar nenhuma opção na conversão', () => {
    const wardrobe = createInitialWardrobeState()
    wardrobe.base = {
      bodyType: 'female',
      skinTone: 'tan',
      hairStyle: 'curly_volume',
      hairColor: 'midnight_blue',
      eyeColor: 'violet',
      faceAccessory: 'round_glasses',
      trimMetal: 'arcane',
      expression: 'mysterious',
    }

    const legacy = toWizardAppearanceFromWardrobe(wardrobe.base, {
      studentName: 'Lyra',
      houseId: 'aethelgard',
    })
    expect(legacy).toEqual({
      studentName: 'Lyra',
      houseId: 'aethelgard',
      skinToneId: 'tan',
      hairStyleId: 'curly_volume',
      hairColorId: 'midnight_blue',
    })

    const roundTrip = mergeWizardAppearanceIntoBase(createInitialWardrobeState().base, legacy)
    expect(roundTrip.skinTone).toBe('tan')
    expect(roundTrip.hairStyle).toBe('curly_volume')
    expect(roundTrip.hairColor).toBe('midnight_blue')
  })

  it('cadastra as paletas exatas das 4 Casas com canais R/G/B e rampas de 4 tons', () => {
    expect(DYE_MASK_CHANNEL_MAP).toEqual({ primary: 'R', secondary: 'G', detail: 'B' })

    const expected: Record<AcademyHouseId, { primary: string; secondary: string }> = {
      ignisval: { primary: '#9e1c28', secondary: '#eab308' },
      aethelgard: { primary: '#1d4ed8', secondary: '#cbd5e1' },
      viperion: { primary: '#059669', secondary: '#cbd5e1' },
      terravale: { primary: '#d97706', secondary: '#27272a' },
    }

    for (const houseId of ACADEMY_HOUSE_IDS) {
      const defaults = getHouseDefaultDyeChannels(houseId)
      expect(defaults.primary).toBeTruthy()
      expect(defaults.secondary).toBeTruthy()
      const ramps = resolveSlotDyeRamps(null, houseId, { fallbackToHousePalette: true })
      expect(ramps.primary?.base).toBe(expected[houseId].primary)
      expect(ramps.secondary?.base).toBe(expected[houseId].secondary)
      expect(ramps.primary?.deep).toBeTruthy()
      expect(ramps.primary?.shadow).toBeTruthy()
      expect(ramps.primary?.highlight).toBeTruthy()
    }
  })

  it('respeita a prioridade visual (oculto > cosmético > funcional > padrão) e preserva roupas básicas obrigatórias', () => {
    const transmog = createInitialTransmogState()

    // 4. Padrão
    expect(resolveFinalSlotAppearance('cloak_scarf', transmog)).toBe('house_scarf')
    expect(resolveFinalSlotAppearance('shirt', transmog)).toBe('basic_academy_shirt')

    // 3. Funcional compatível
    expect(resolveFinalSlotAppearance('cloak_scarf', transmog, 'cloak_visual_moonwoven')).toBe(
      'cloak_visual_moonwoven',
    )

    // 2. Cosmético sobrescreve funcional
    unlockAppearance(transmog, 'cloak_crimson_gold')
    expect(applyCosmeticOverride(transmog, 'cloak_scarf', 'cloak_crimson_gold').ok).toBe(true)
    expect(resolveFinalSlotAppearance('cloak_scarf', transmog, 'cloak_visual_moonwoven')).toBe(
      'cloak_crimson_gold',
    )

    // 1. Oculto sobrescreve cosmético e funcional
    hideVisualEquipment(transmog, 'cloak_scarf')
    expect(resolveFinalSlotAppearance('cloak_scarf', transmog, 'cloak_visual_moonwoven')).toBeNull()

    // Reexibir volta ao cosmético
    showVisualEquipment(transmog, 'cloak_scarf')
    expect(resolveFinalSlotAppearance('cloak_scarf', transmog, 'cloak_visual_moonwoven')).toBe(
      'cloak_crimson_gold',
    )

    // Ocultar roupas básicas obrigatórias (shirt / legs / boots) preserva base obrigatória
    for (const mandatorySlot of ['shirt', 'legs', 'boots'] as const) {
      hideVisualEquipment(transmog, mandatorySlot)
      expect(resolveFinalSlotAppearance(mandatorySlot, transmog)).toBe(
        MANDATORY_BASE_CLOTHING_BY_SLOT[mandatorySlot],
      )
    }

    // Remover override e restaurar padrão
    removeCosmeticOverride(transmog, 'cloak_scarf')
    expect(resolveFinalSlotAppearance('cloak_scarf', transmog)).toBe('house_scarf')
    restoreDefaultAppearance(transmog)
    expect(transmog.hiddenSlots).toHaveLength(0)
    expect(Object.keys(transmog.overridesBySlot)).toHaveLength(0)
  })

  it('bloqueia itens trancados, slots incompatíveis, IDs inexistentes e tinturas inválidas', () => {
    const transmog = createInitialTransmogState()

    expect(isAppearanceUnlocked(transmog, 'hat_champion_crown')).toBe(false)
    expect(applyCosmeticOverride(transmog, 'hat', 'hat_champion_crown').ok).toBe(false)
    expect(applyCosmeticOverride(transmog, 'robe', 'apprentice_hat').ok).toBe(false)
    expect(applyCosmeticOverride(transmog, 'hat', 'id_que_nao_existe').ok).toBe(false)
    expect(unlockAppearance(transmog, 'id_que_nao_existe').ok).toBe(false)
    expect(setSlotDyeChannel(transmog, 'robe', 'primary', 'dye_inexistente').ok).toBe(false)
  })

  it('garante que Transmog e Tinturas jamais alteram atributos funcionais ou Poder de Combate', () => {
    const world = new WorldManager()
    const statsBefore = { ...world.wizard.computedStats }
    const pcBefore = world.getCombatPowerBreakdown().totalPc

    // Aplica transmog, oculta chapéu, aplica tinturas e altera base
    expect(world.applyTransmogOverride('hat', 'apprentice_hat').ok).toBe(true)
    expect(world.applyTransmogOverride('robe', 'casual_tunic').ok).toBe(true)
    expect(world.setTransmogSlotDye('robe', 'primary', 'dye_viperion_primary').ok).toBe(true)
    expect(world.setTransmogSlotDye('cloak_scarf', 'secondary', 'dye_ignisval_secondary').ok).toBe(true)
    world.hideTransmogSlot('cloak_scarf')

    expect(world.wizard.computedStats).toEqual(statsBefore)
    expect(world.getCombatPowerBreakdown().totalPc).toBe(pcBefore)

    // Equipa um equipamento funcional de manto e verifica que o visual compatível resolve sem alterar cosmético
    const cloakTpl = EQUIPMENT_TEMPLATES.find(t => t.templateId === 'cloak_moonwoven')!
    const cloakInst = createEquipmentInstance(cloakTpl, 'eq_test_999')
    world.relicGear.equippedItems.house_cloak = cloakInst
    world.showTransmogSlot('cloak_scarf')
    world.clearTransmogOverride('cloak_scarf')
    const desc = world.getCharacterVisualDescriptor()
    expect(desc.visualSlots.cloak_scarf).toBe('cloak_visual_moonwoven')
  })

  it('gerencia até 5 presets com fallback seguro para itens bloqueados ou inválidos ao carregar', () => {
    const transmog = createInitialTransmogState()
    unlockAppearance(transmog, 'hat_champion_crown')
    applyCosmeticOverride(transmog, 'hat', 'hat_champion_crown')
    setSlotDyeChannel(transmog, 'robe', 'primary', 'dye_aethelgard_primary')
    hideVisualEquipment(transmog, 'cloak_scarf')

    for (let i = 1; i <= MAX_OUTFIT_PRESETS; i++) {
      expect(saveOutfitPreset(transmog, `Traje ${i}`, `p_${i}`).ok).toBe(true)
    }
    // 6º preset bloqueado pelo limite
    expect(saveOutfitPreset(transmog, 'Excedente', 'p_6').ok).toBe(false)

    // Simula item bloqueado/removido da coleção após o preset ter sido salvo
    transmog.unlockedAppearanceIds = transmog.unlockedAppearanceIds.filter(id => id !== 'hat_champion_crown')
    restoreDefaultAppearance(transmog)

    const loaded = loadOutfitPreset(transmog, 'p_1')
    expect(loaded.ok).toBe(true)
    expect(loaded.skippedSlots).toContain('hat')
    expect(transmog.overridesBySlot.hat).toBeUndefined()
    expect(transmog.hiddenSlots).toContain('cloak_scarf')
    expect(transmog.dyesBySlot.robe?.primary).toBe('dye_aethelgard_primary')

    expect(deleteOutfitPreset(transmog, 'p_1').ok).toBe(true)
    expect(transmog.outfitPresets).toHaveLength(MAX_OUTFIT_PRESETS - 1)
  })

  it('gera identificador determinístico independente da ordem das propriedades dos objetos', () => {
    const world = new WorldManager()
    world.setTransmogSlotDye('robe', 'primary', 'dye_ignisval_primary')
    const descA = world.getCharacterVisualDescriptor()

    // Reconstrói o mesmo descritor com propriedades e chaves inseridas em ordem reversa
    const reversedSlots = {} as CharacterVisualDescriptor['visualSlots']
    const reversedDyes = {} as CharacterVisualDescriptor['dyes']
    for (const slot of [...VISUAL_SLOT_IDS].reverse()) {
      reversedSlots[slot] = descA.visualSlots[slot]
      reversedDyes[slot] = {
        detail: descA.dyes[slot].detail,
        secondary: descA.dyes[slot].secondary,
        primary: descA.dyes[slot].primary,
      }
    }
    const descB: CharacterVisualDescriptor = {
      hiddenSlots: [...descA.hiddenSlots].reverse(),
      dyes: reversedDyes,
      visualSlots: reversedSlots,
      trimMetal: descA.trimMetal,
      faceAccessory: descA.faceAccessory,
      houseId: descA.houseId,
      expression: descA.expression,
      eyeColor: descA.eyeColor,
      hairColor: descA.hairColor,
      hairStyle: descA.hairStyle,
      skinTone: descA.skinTone,
      bodyType: descA.bodyType,
    }

    expect(serializeVisualDescriptorCanonical(descA)).toBe(serializeVisualDescriptorCanonical(descB))
    expect(computeVisualDescriptorId(descA)).toBe(computeVisualDescriptorId(descB))

    // Alterar uma tintura muda o identificador
    world.setTransmogSlotDye('robe', 'primary', 'dye_viperion_primary')
    const descC = world.getCharacterVisualDescriptor()
    expect(computeVisualDescriptorId(descC)).not.toBe(computeVisualDescriptorId(descA))
  })

  it('migra saves v1 e v2 para v3, preserva compatibilidade com o guarda-roupa e persiste ao recarregar', () => {
    const sourceWorld = new WorldManager()
    sourceWorld.applyCharacterProfile({
      studentName: 'Alaric',
      houseId: 'viperion',
      skinToneId: 'tan',
      hairStyleId: 'curly_volume',
      hairColorId: 'emerald_green',
    })
    sourceWorld.wallet.coins = 777
    sourceWorld.equipWardrobePiece('hat', 'apprentice_hat')
    sourceWorld.equipWardrobePiece('robe', 'casual_tunic')

    // Simula um save legado v2 (sem campo transmog)
    const serialized = serializeWorldToSaveData(sourceWorld, '2026-12-15T12:00:00.000Z')
    const legacyV2Payload = { ...serialized, schemaVersion: 2 }
    delete (legacyV2Payload as { transmog?: unknown }).transmog

    const migratedV2 = parseAndMigrateSaveData(JSON.stringify(legacyV2Payload))
    expect(migratedV2.ok).toBe(true)
    if (!migratedV2.ok) return

    expect(migratedV2.data.schemaVersion).toBe(CURRENT_SAVE_SCHEMA_VERSION)
    expect(migratedV2.data.appearance.studentName).toBe('Alaric')
    expect(migratedV2.data.appearance.houseId).toBe('viperion')
    expect(migratedV2.data.appearance.skinToneId).toBe('tan')
    expect(migratedV2.data.appearance.hairStyleId).toBe('curly_volume')
    expect(migratedV2.data.appearance.hairColorId).toBe('emerald_green')
    expect(migratedV2.data.wallet.coins).toBe(777)
    expect(migratedV2.data.transmog?.overridesBySlot.hat).toBe('apprentice_hat')
    expect(migratedV2.data.transmog?.overridesBySlot.robe).toBe('casual_tunic')

    // Hidrata, aplica tintura + preset + novo item no guarda-roupa e faz round-trip v3 completo
    const hydratedWorld = new WorldManager()
    hydrateWorldFromSaveData(hydratedWorld, migratedV2.data)
    expect(hydratedWorld.equipWardrobePiece('hat', 'none').ok).toBe(true)
    expect(hydratedWorld.wizard.transmog.hiddenSlots).toContain('hat')
    expect(hydratedWorld.setTransmogSlotDye('robe', 'primary', 'dye_terravale_primary').ok).toBe(true)
    expect(hydratedWorld.saveTransmogPreset('Duelo Viperion', 'preset_viperion').ok).toBe(true)

    const savedV3Json = JSON.stringify(
      serializeWorldToSaveData(hydratedWorld, '2026-12-15T12:05:00.000Z'),
    )
    const reloaded = parseAndMigrateSaveData(savedV3Json)
    expect(reloaded.ok).toBe(true)
    if (!reloaded.ok) return

    const finalWorld = new WorldManager()
    hydrateWorldFromSaveData(finalWorld, reloaded.data)
    const finalDesc = resolveCharacterVisualDescriptor({
      appearance: finalWorld.wizard.appearance,
      wardrobe: finalWorld.wizard.wardrobe,
      transmog: finalWorld.wizard.transmog,
      relicGear: finalWorld.relicGear,
      wand: finalWorld.wizard.wand,
    })

    expect(finalDesc.houseId).toBe('viperion')
    expect(finalDesc.skinTone).toBe('tan')
    expect(finalDesc.visualSlots.hat).toBeNull()
    expect(finalDesc.visualSlots.robe).toBe('casual_tunic')
    expect(finalDesc.dyes.robe.primary?.base).toBe('#d97706')
    expect(finalWorld.wizard.transmog.outfitPresets).toHaveLength(1)
    expect(finalWorld.wizard.transmog.outfitPresets[0].name).toBe('Duelo Viperion')
  })
})
