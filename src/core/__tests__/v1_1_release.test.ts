import { describe, expect, it } from 'vitest'
import { GAME_CONFIG } from '../../shared/types'
import { ACADEMY_HOUSES, createDefaultWizardAppearance, evaluateSortingHatAnswers } from '../character/HouseSystem'
import { InputAccumulator } from '../input/InputAccumulator'
import {
  CURRENT_SAVE_SCHEMA_VERSION,
  hydrateWorldFromSaveData,
  parseAndMigrateSaveData,
  serializeWorldToSaveData,
} from '../persistence/SaveSystem'
import { createDefaultGrimoireState } from '../spells/GrimoireSystem'
import { createInitialSpellMasteryMap } from '../spells/SpellMasterySystem'
import { ENGINE_VERSION } from '../version'
import { CASTLE_ROOMS } from '../world/CastleRooms'
import type { RoomId } from '../world/RoomTypes'
import { WorldManager } from '../world/WorldManager'

const dt = GAME_CONFIG.FIXED_DT
const idle = new InputAccumulator().consumeTickFrame()

function walkThroughPortal(world: WorldManager, portalId: string) {
  for (let tick = 0; tick < 45; tick++) world.update(dt, idle)
  const portal = world.currentRoom.portals.find(p => p.id === portalId)!
  const { x, y, width, height } = portal.bounds
  const move = width > height ? { x: 0, y: Math.sign(y) } : { x: Math.sign(x), y: 0 }
  world.wizard.position = {
    x: x + width / 2 - 48 * move.x,
    y: y + height / 2 - 48 * move.y,
  }
  const startRoom = world.currentRoomId
  for (let tick = 0; tick < 60 && world.currentRoomId === startRoom; tick++) {
    world.update(dt, { ...idle, move })
  }
}

describe('Release v1.1.0 — Teste End-to-End Completo (Dia 42)', () => {
  it('valida migração v1 -> v2, Chapéu Seletor, Dormitório, Multi-Andar, Grimório/Maestria/Desafios e Round-Trip v2', () => {
    expect(ENGINE_VERSION).toBe('1.1.0')
    expect(CURRENT_SAVE_SCHEMA_VERSION).toBe(3)

    // 1. Migração segura de um payload legado schemaVersion: 1 -> schemaVersion: 2
    const legacySource = new WorldManager('central_courtyard')
    legacySource.wallet.coins = 420
    legacySource.wallet.runes = 9
    expect(legacySource.upgradeWizardAttribute('attack')).toBe(true)
    expect(legacySource.refineEquippedWandPart('wood')).toBe(true)
    const legacyPc = legacySource.wizard.computedStats.combatPower
    const legacyFull = serializeWorldToSaveData(legacySource, '2026-12-01T10:00:00.000Z')
    // Constrói payload estritamente no formato v1 (sem os campos novos da v1.1)
    const v1Payload = {
      schemaVersion: 1,
      savedAtIso: legacyFull.savedAtIso,
      currentRoomId: legacyFull.currentRoomId,
      wizardPosition: legacyFull.wizardPosition,
      statSources: legacyFull.statSources,
      equippedSpells: legacyFull.equippedSpells,
      equippedUltimate: 'judgment_beam', // legado v1.0 normalizado para astral_beam
      equippedWand: legacyFull.equippedWand,
      wandInventory: legacyFull.wandInventory,
      wallet: legacyFull.wallet,
      questLog: legacyFull.questLog,
      rankedLadder: legacyFull.rankedLadder,
      secretTrial: legacyFull.secretTrial,
      bossStats: legacyFull.bossStats,
      worldFlags: legacyFull.worldFlags,
    }

    const migrated = parseAndMigrateSaveData(JSON.stringify(v1Payload))
    expect(migrated.ok).toBe(true)
    if (!migrated.ok) return
    expect(migrated.data.schemaVersion).toBe(CURRENT_SAVE_SCHEMA_VERSION)
    expect(migrated.data.equippedUltimate).toBe('astral_beam')
    expect(migrated.data.appearance).toEqual(createDefaultWizardAppearance())
    expect(migrated.data.grimoire.activeDeckId).toBe('deck_1')
    expect(migrated.data.grimoire.decks.deck_2).toEqual(createDefaultGrimoireState().decks.deck_2)
    expect(migrated.data.spellMastery).toEqual(createInitialSpellMasteryMap())
    expect(migrated.data.completedComboTrialIds).toEqual([])
    expect(migrated.data.claimedHouseWelcomeChest).toBe(false)

    const world = new WorldManager('central_courtyard')
    hydrateWorldFromSaveData(world, migrated.data)
    expect(world.wizard.computedStats.combatPower).toBe(legacyPc)
    expect(world.wallet.coins).toBe(legacySource.wallet.coins)
    expect(world.wizard.equippedWand.wood.level).toBe(legacySource.wizard.equippedWand.wood.level)

    // 2. Chapéu Seletor & Dormitório da Casa
    const verdict = evaluateSortingHatAnswers([1, 1, 1, 1, 1])
    expect(verdict.houseId).toBe('aethelgard')
    world.applyCharacterProfile({
      studentName: 'Celeste Vance',
      skinToneId: 'olive',
      hairStyleId: 'long_flowing',
      hairColorId: 'silver',
      houseId: verdict.houseId,
    })

    const dormRoomId = ACADEMY_HOUSES[verdict.houseId].dormitoryRoomId as RoomId
    const startHearth = world.currentRoom.props.find(p => p.kind === 'fast_travel_hearth')!
    world.wizard.position = {
      x: startHearth.bounds.x + startHearth.bounds.width / 2,
      y: startHearth.bounds.y + startHearth.bounds.height + 16,
    }
    expect(world.fastTravelToRoom(dormRoomId)).toBe(true)
    expect(world.currentRoomId).toBe('dormitory_aethelgard')

    const chest = CASTLE_ROOMS.dormitory_aethelgard.props.find(p => p.kind === 'house_personal_chest')!
    world.wizard.position = {
      x: chest.bounds.x + chest.bounds.width / 2,
      y: chest.bounds.y + chest.bounds.height + 20,
    }
    const coinsBeforeChest = world.wallet.coins
    const runesBeforeChest = world.wallet.runes
    expect(world.interactWithNearby()?.type).toBe('chest_opened')
    expect(world.claimedHouseWelcomeChest).toBe(true)
    expect(world.wallet.coins).toBe(coinsBeforeChest + 100)
    expect(world.wallet.runes).toBe(runesBeforeChest + 2)
    world.closeInteraction()

    // 3. Exploração Multi-Andar & Área Externa
    const dormHearth = world.currentRoom.props.find(p => p.kind === 'fast_travel_hearth')!
    world.wizard.position = {
      x: dormHearth.bounds.x + dormHearth.bounds.width / 2,
      y: dormHearth.bounds.y + dormHearth.bounds.height + 16,
    }
    expect(world.fastTravelToRoom('central_courtyard')).toBe(true)
    walkThroughPortal(world, 'south')
    expect(world.currentRoomId).toBe('castle_grounds')
    walkThroughPortal(world, 'east')
    expect(world.currentRoomId).toBe('black_lake_bridge')
    walkThroughPortal(world, 'west')
    walkThroughPortal(world, 'west')
    expect(world.currentRoomId).toBe('herbology_greenhouse')

    // Coleta na Estufa de Herbologia
    const herbTable = CASTLE_ROOMS.herbology_greenhouse.props.find(p => p.kind === 'herbology_table')!
    world.wizard.position = {
      x: herbTable.bounds.x + herbTable.bounds.width / 2,
      y: herbTable.bounds.y + herbTable.bounds.height + 20,
    }
    const matsBeforeHerb = world.wallet.refineMaterials
    expect(world.interactWithNearby()?.type).toBe('chest_opened')
    expect(world.wallet.refineMaterials).toBe(matsBeforeHerb + 2)
    world.closeInteraction()

    // Navegação pelos andares internos do Castelo
    const greenhouseHearth = world.currentRoom.props.find(p => p.kind === 'fast_travel_hearth')!
    world.wizard.position = {
      x: greenhouseHearth.bounds.x + greenhouseHearth.bounds.width / 2,
      y: greenhouseHearth.bounds.y + greenhouseHearth.bounds.height + 16,
    }
    expect(world.fastTravelToRoom('central_courtyard')).toBe(true)
    walkThroughPortal(world, 'northeast')
    expect(world.currentRoomId).toBe('great_hall')
    walkThroughPortal(world, 'west')
    expect(world.currentRoomId).toBe('grand_staircase')
    walkThroughPortal(world, 'north')
    expect(world.currentRoomId).toBe('charms_classroom')
    const podium = CASTLE_ROOMS.charms_classroom.props.find(p => p.kind === 'charms_podium')!
    world.wizard.position = {
      x: podium.bounds.x + podium.bounds.width / 2,
      y: podium.bounds.y + podium.bounds.height + 20,
    }
    world.interactWithNearby()
    expect(world.studyFocusRemaining).toBe(90)
    world.closeInteraction()

    walkThroughPortal(world, 'south')
    walkThroughPortal(world, 'southeast')
    expect(world.currentRoomId).toBe('potions_dungeon')

    for (const expectedRoom of [
      'castle_grounds',
      'black_lake_bridge',
      'herbology_greenhouse',
      'great_hall',
      'grand_staircase',
      'charms_classroom',
      'potions_dungeon',
      'dormitory_aethelgard',
    ] as const) {
      expect(world.discoveredRooms).toContain(expectedRoom)
    }

    // 4. Grimório, Supremos, Maestria & Desafios de Combo
    world.selectSpellDeck('deck_2')
    world.equipSpellInGrimoireSlot(0, 'ignis')
    expect(world.wizard.equippedSpells[0]).toBe('ignis')

    world.selectUltimate('meteor_shower')
    expect(world.wizard.equippedUltimate).toBe('meteor_shower')

    expect(world.upgradeSpellMasteryLevel('ignis')).toBe(true)
    expect(world.spellMastery.ignis).toBe(2)

    expect(world.beginComboTrial('trial_shatter')).toBe(true)
    const coinsBeforeTrial = world.wallet.coins
    const runesBeforeTrial = world.wallet.runes
    world.recordComboTrialEvent({ type: 'elemental_reaction', reaction: 'shatter' })
    expect(world.comboTrials.completedTrialIds).toContain('trial_shatter')
    expect(world.wallet.coins).toBeGreaterThan(coinsBeforeTrial)
    expect(world.wallet.runes).toBe(runesBeforeTrial + 2)

    // 5. Round-Trip Save/Load v2 completo
    const savedV2 = serializeWorldToSaveData(world, '2026-12-10T15:00:00.000Z')
    expect(savedV2.schemaVersion).toBe(CURRENT_SAVE_SCHEMA_VERSION)

    const reparsed = parseAndMigrateSaveData(JSON.stringify(savedV2))
    expect(reparsed.ok).toBe(true)
    if (!reparsed.ok) return

    const restored = new WorldManager('central_courtyard')
    hydrateWorldFromSaveData(restored, reparsed.data)

    expect(restored.wizard.appearance).toEqual(world.wizard.appearance)
    expect(restored.claimedHouseWelcomeChest).toBe(true)
    expect(restored.grimoire).toEqual(world.grimoire)
    expect(restored.wizard.equippedSpells).toEqual(world.wizard.equippedSpells)
    expect(restored.wizard.equippedUltimate).toBe('meteor_shower')
    expect(restored.spellMastery).toEqual(world.spellMastery)
    expect(restored.comboTrials.completedTrialIds).toEqual(['trial_shatter'])
    expect(restored.wizard.computedStats.combatPower).toBe(world.wizard.computedStats.combatPower)
    expect(restored.discoveredRooms).toEqual(world.discoveredRooms)
  })
})
