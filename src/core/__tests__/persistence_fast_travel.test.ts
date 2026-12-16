import { describe, expect, it } from 'vitest'
import { GAME_CONFIG } from '../../shared/types'
import { InputAccumulator } from '../input/InputAccumulator'
import {
  hydrateWorldFromSaveData,
  parseAndMigrateSaveData,
  SAVE_SCHEMA_VERSION,
  serializeWorldToSaveData,
} from '../persistence/SaveSystem'
import { CASTLE_ROOMS } from '../world/CastleRooms'
import {
  canFastTravelTo,
  FAST_TRAVEL_DESTINATIONS,
  getFastTravelSpawnPosition,
} from '../world/FastTravelSystem'
import type { RoomId } from '../world/RoomTypes'
import { WorldManager } from '../world/WorldManager'

const dt = GAME_CONFIG.FIXED_DT
const idle = new InputAccumulator().consumeTickFrame()

describe('Sistema de Save/Load versionado', () => {
  it('realiza round-trip completo restaurando PC, carteira, varinha, ranking, quests e salas descobertas', () => {
    const source = new WorldManager('central_courtyard')
    source.wallet.coins = 500
    source.wallet.runes = 15
    source.wallet.refineMaterials = 60
    source.wallet.bossFragments = 6
    source.wallet.mysteriousShards = 3

    expect(source.upgradeWizardAttribute('attack')).toBe(true)
    expect(source.upgradeWizardAttribute('hp')).toBe(true)
    expect(source.refineEquippedWandPart('core')).toBe(true)

    for (let i = 0; i < 5; i++) {
      source.recordQuestEvent({ type: 'parry_landed' })
    }
    expect(source.claimSidequest('quest_parry_initiate').success).toBe(true)

    // Avança para o Clube de Duelos pelo portal norte para descobrir a sala e vencer o Rank 1.
    const northPortal = CASTLE_ROOMS.central_courtyard.portals.find(p => p.id === 'north')!
    source.wizard.position = {
      x: northPortal.bounds.x + northPortal.bounds.width / 2,
      y: northPortal.bounds.y + northPortal.bounds.height + source.wizard.radius - 1,
    }
    source.update(dt, idle)
    expect(source.currentRoomId).toBe('dueling_club')
    expect(source.discoveredRooms).toContain('dueling_club')

    expect(source.startRankedDuel(1)).toBe(true)
    expect(source.rival).not.toBeNull()
    source.rival!.hp = 0
    const coinsFromDuel = source.awardRivalReward()
    expect(coinsFromDuel).toBeGreaterThan(0)
    expect(source.rankedLadder.highestUnlockedRank).toBe(2)

    // Simula que havia uma provação ativa antes de salvar para testar limpeza na hidratação.
    source.secretTrial.status = 'active'
    source.wizard.hp = 12
    source.wizard.magic = 5
    source.wizard.stability = 10

    const saved = serializeWorldToSaveData(source, '2026-12-10T12:00:00.000Z')
    expect(saved.schemaVersion).toBe(SAVE_SCHEMA_VERSION)

    const rawJson = JSON.stringify(saved)
    const parsed = parseAndMigrateSaveData(rawJson)
    expect(parsed.ok).toBe(true)
    if (!parsed.ok) return

    const target = new WorldManager('central_courtyard')
    hydrateWorldFromSaveData(target, parsed.data)

    expect(target.currentRoomId).toBe('dueling_club')
    expect(target.wizard.computedStats.combatPower).toBe(source.wizard.computedStats.combatPower)
    expect(target.wallet).toEqual(source.wallet)
    expect(target.wizard.equippedWand).toEqual(source.wizard.equippedWand)
    expect(target.rankedLadder.highestUnlockedRank).toBe(2)
    expect(target.rankedLadder.defeatedRanks[1]).toBe(1)
    expect(target.rankedLadder.activeRank).toBeNull()
    expect(target.secretTrial.status).toBe('not_started')
    expect(target.questLog.quest_parry_initiate.status).toBe('claimed')
    expect(target.discoveredRooms).toEqual(['central_courtyard', 'dueling_club'])
    expect(target.wizard.hp).toBe(target.wizard.maxHp)
    expect(target.wizard.magic).toBe(target.wizard.maxMagic)
    expect(target.wizard.stability).toBe(target.wizard.maxStability)
    expect(target.camera.position).toEqual(target.wizard.position)
  })

  it('retorna erro amigável sem lançar exceção para JSON corrompido ou versão inválida', () => {
    const corrupted = parseAndMigrateSaveData('{corrompido')
    expect(corrupted.ok).toBe(false)
    if (!corrupted.ok) expect(corrupted.error.length).toBeGreaterThan(0)

    const wrongVersion = parseAndMigrateSaveData('{"schemaVersion":999}')
    expect(wrongVersion.ok).toBe(false)
    if (!wrongVersion.ok) expect(wrongVersion.error).toContain('999')

    const missingFields = parseAndMigrateSaveData(JSON.stringify({ schemaVersion: 1, currentRoomId: 'central_courtyard' }))
    expect(missingFields.ok).toBe(false)
  })
})

describe('Lareiras do Castelo e Viagem Rápida', () => {
  it('adiciona uma lareira interativa em todas as salas e oculta a Câmara Oculta até ser visitada', () => {
    const roomIds = Object.keys(CASTLE_ROOMS) as RoomId[]
    for (const id of roomIds) {
      const hearth = CASTLE_ROOMS[id].props.find(prop => prop.kind === 'fast_travel_hearth')
      expect(hearth).toBeDefined()
      expect(hearth?.label).toBe('Lareira de Viagem Rápida')
    }
    const secretDest = FAST_TRAVEL_DESTINATIONS.find(d => d.roomId === 'secret_chamber')
    expect(secretDest?.secretOnly).toBe(true)
  })

  it('bloqueia secret_chamber antes da descoberta e libera após visita', () => {
    const world = new WorldManager('central_courtyard')
    expect(world.discoveredRooms).toEqual(['central_courtyard'])
    expect(
      canFastTravelTo('secret_chamber', {
        currentRoomId: world.currentRoomId,
        discoveredRooms: world.discoveredRooms,
        hasActiveEncounter: world.hasActiveEncounter,
      }).allowed,
    ).toBe(false)
    expect(world.fastTravelToRoom('secret_chamber')).toBe(false)

    // Desbloqueia a passagem secreta e atravessa o portal para descobrir a Câmara Oculta.
    expect(world.unlockSecretPassage('interact')).toBe(true)
    world.closeInteraction()
    const secretPortal = CASTLE_ROOMS.central_courtyard.portals.find(p => p.targetRoomId === 'secret_chamber')!
    world.wizard.position = {
      x: secretPortal.bounds.x + secretPortal.bounds.width / 2,
      y: secretPortal.bounds.y - world.wizard.radius + 1,
    }
    world.update(dt, idle)
    expect(world.currentRoomId).toBe('secret_chamber')
    expect(world.discoveredRooms).toContain('secret_chamber')

    // Viaja para o pátio e depois retorna à Câmara Oculta usando a Lareira Arcana.
    const secretHearth = CASTLE_ROOMS.secret_chamber.props.find(p => p.kind === 'fast_travel_hearth')!
    world.wizard.position = {
      x: secretHearth.bounds.x + secretHearth.bounds.width / 2,
      y: secretHearth.bounds.y + secretHearth.bounds.height + 16,
    }
    expect(world.fastTravelToRoom('central_courtyard')).toBe(true)
    expect(world.currentRoomId).toBe('central_courtyard')
    expect(world.fastTravelToRoom('secret_chamber')).toBe(true)
    expect(world.currentRoomId).toBe('secret_chamber')
    expect(world.wizard.position).toEqual(getFastTravelSpawnPosition('secret_chamber'))
    expect(world.camera.position).toEqual(world.wizard.position)
    expect(world.consumeCombatEvents().some(e => e.type === 'fast_travel')).toBe(true)
  })

  it('bloqueia viagem rápida durante Boss ou Duelista Ranqueado ativo', () => {
    const bossWorld = new WorldManager('boss_sanctum')
    expect(bossWorld.startBossEncounter()).toBe(true)
    expect(bossWorld.hasActiveEncounter).toBe(true)
    expect(bossWorld.fastTravelToRoom('central_courtyard')).toBe(false)
    expect(bossWorld.currentRoomId).toBe('boss_sanctum')

    const duelWorld = new WorldManager('dueling_club')
    expect(duelWorld.startRankedDuel(1)).toBe(true)
    expect(duelWorld.hasActiveEncounter).toBe(true)
    expect(duelWorld.fastTravelToRoom('central_courtyard')).toBe(false)
    expect(duelWorld.currentRoomId).toBe('dueling_club')
  })
})
