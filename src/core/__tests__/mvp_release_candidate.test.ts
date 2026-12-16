import { describe, expect, it } from 'vitest'
import { GAME_CONFIG } from '../../shared/types'
import { InputAccumulator } from '../input/InputAccumulator'
import {
  hydrateWorldFromSaveData,
  parseAndMigrateSaveData,
  serializeWorldToSaveData,
} from '../persistence/SaveSystem'
import { computeWizardStats, createInitialStatSources } from '../progression/StatsCalculator'
import { computeWandResonance } from '../wand/WandResonance'
import { WAND_SLOTS } from '../wand/WandTypes'
import { CASTLE_ROOMS } from '../world/CastleRooms'
import { WorldManager } from '../world/WorldManager'

const dt = GAME_CONFIG.FIXED_DT
const idle = new InputAccumulator().consumeTickFrame()

describe('MVP Release Candidate (v1.0.0-rc1) — Integração Ponta a Ponta', () => {
  it('executa o ciclo completo de exploração, quest, varinha, ranking, boss, provação secreta e save/load', () => {
    const world = new WorldManager('central_courtyard', () => 0.99)

    // 1. Exploração & Segredos
    expect(computeWizardStats(createInitialStatSources()).combatPower).toBe(540)
    expect(world.wizard.computedStats.combatPower).toBe(593)
    expect(world.unlockSecretPassage('fire_spell')).toBe(true)
    world.closeInteraction()

    const secretPortal = CASTLE_ROOMS.central_courtyard.portals.find(p => p.targetRoomId === 'secret_chamber')!
    world.wizard.position = {
      x: secretPortal.bounds.x + secretPortal.bounds.width / 2,
      y: secretPortal.bounds.y - world.wizard.radius + 1,
    }
    world.update(dt, idle)
    expect(world.currentRoomId).toBe('secret_chamber')
    expect(world.discoveredRooms).toContain('secret_chamber')

    const chest = world.currentRoom.props.find(p => p.kind === 'secret_chest')!
    world.wizard.position = { x: chest.bounds.x - 20, y: chest.bounds.y + chest.bounds.height / 2 }
    expect(world.interactWithNearby()?.type).toBe('chest_opened')
    expect(world.wallet.coins).toBe(150)
    expect(world.wallet.mysteriousShards).toBe(1)
    world.closeInteraction()

    // 2. Sidequests Permanentes
    const magicBeforeQuest = world.wizard.computedStats.maxMagic
    const goldBeforeQuest = world.wizard.computedStats.goldMultiplier
    const pcBeforeQuest = world.wizard.computedStats.combatPower
    const questClaim = world.claimSidequest('quest_castle_explorer')
    expect(questClaim.success).toBe(true)
    expect(world.wizard.computedStats.maxMagic).toBe(magicBeforeQuest + 20)
    expect(world.wizard.computedStats.maxMagic).toBe(126)
    expect(world.wizard.computedStats.goldMultiplier).toBeCloseTo(goldBeforeQuest + 0.05, 4)
    expect(world.wizard.computedStats.combatPower).toBeGreaterThan(pcBeforeQuest)

    // 3. Treino & Varinha (Ressonância Grau 1 em +3)
    expect(world.upgradeWizardAttribute('attack')).toBe(true)
    // Recursos extras simulando sessões de treino na academia antes de refinar todas as peças para +3.
    world.wallet.coins += 700
    world.wallet.refineMaterials += 40
    for (const slot of WAND_SLOTS) {
      expect(world.refineEquippedWandPart(slot)).toBe(true)
      expect(world.refineEquippedWandPart(slot)).toBe(true)
      expect(world.wizard.equippedWand[slot].level).toBe(3)
    }
    const resonance = computeWandResonance(world.wizard.equippedWand)
    expect(resonance.tier).toBe(1)
    expect(resonance.activeMilestone).toBe(3)
    const pcAfterTrainingAndWand = world.wizard.computedStats.combatPower
    expect(pcAfterTrainingAndWand).toBeGreaterThan(pcBeforeQuest)

    // 4. Duelo Ranqueado (Lyra Flint - Rank #1)
    const workshopHearth = world.currentRoom.props.find(p => p.kind === 'fast_travel_hearth')!
    world.wizard.position = {
      x: workshopHearth.bounds.x + workshopHearth.bounds.width / 2,
      y: workshopHearth.bounds.y + workshopHearth.bounds.height + 16,
    }
    expect(world.fastTravelToRoom('central_courtyard')).toBe(true)
    world.portalCooldown = 0
    const northPortal = CASTLE_ROOMS.central_courtyard.portals.find(p => p.id === 'north')!
    world.wizard.position = {
      x: northPortal.bounds.x + northPortal.bounds.width / 2,
      y: northPortal.bounds.y + northPortal.bounds.height + world.wizard.radius - 1,
    }
    world.update(dt, idle)
    expect(world.currentRoomId).toBe('dueling_club')
    expect(world.discoveredRooms).toContain('dueling_club')

    const coinsBeforeLyra = world.wallet.coins
    const runesBeforeLyra = world.wallet.runes
    expect(world.startRankedDuel(1)).toBe(true)
    expect(world.rival?.profile.name).toBe('Lyra Flint')
    world.wizard.position = { x: 0, y: 80 }
    world.wizard.specialCharge = 100
    world.rival!.hp = 1
    world.update(dt, { ...idle, ultimateJustPressed: true, aimDirection: { x: 0, y: -1 } })
    expect(world.rival!.hp).toBe(0)
    expect(world.wallet.coins - coinsBeforeLyra).toBe(Math.round(180 * world.wizard.computedStats.goldMultiplier))
    expect(world.wallet.runes - runesBeforeLyra).toBe(3)
    expect(world.rankedLadder.highestUnlockedRank).toBe(2)
    world.dismissRankedVictory()

    // Retorna ao Pátio Central e entra no Santuário do Boss pelo portal sudoeste
    const duelingExit = CASTLE_ROOMS.dueling_club.portals[0]
    world.wizard.position = {
      x: duelingExit.bounds.x + duelingExit.bounds.width / 2,
      y: duelingExit.bounds.y - world.wizard.radius + 1,
    }
    world.portalCooldown = 0
    world.update(dt, idle)
    expect(world.currentRoomId).toBe('central_courtyard')

    const bossPortal = CASTLE_ROOMS.central_courtyard.portals.find(p => p.targetRoomId === 'boss_sanctum')!
    world.wizard.position = {
      x: bossPortal.bounds.x + bossPortal.bounds.width / 2,
      y: bossPortal.bounds.y - world.wizard.radius + 1,
    }
    world.portalCooldown = 0
    world.update(dt, idle)
    expect(world.currentRoomId).toBe('boss_sanctum')
    expect(world.discoveredRooms).toContain('boss_sanctum')

    // 5. Encontro de Boss (Archon Vael)
    const fragmentsBeforeBoss = world.wallet.bossFragments
    const materialsBeforeBoss = world.wallet.refineMaterials
    const epicBeforeBoss = world.wallet.epicPieceShards
    expect(world.startBossEncounter()).toBe(true)
    expect(world.boss?.name).toBe('Archon Vael')

    world.boss!.hp = Math.floor(world.boss!.maxHp * 0.35)
    world.update(dt, idle)
    expect(world.boss!.enraged).toBe(true)

    world.wizard.position = { x: world.boss!.position.x, y: world.boss!.position.y + 120 }
    world.wizard.specialCharge = 100
    world.boss!.hp = 1
    world.update(dt, { ...idle, ultimateJustPressed: true, aimDirection: { x: 0, y: -1 } })
    expect(world.boss!.hp).toBe(0)
    expect(world.lastBossVictory).not.toBeNull()
    expect(world.bossKillCount).toBe(1)
    expect(world.wallet.bossFragments - fragmentsBeforeBoss).toBe(3)
    expect(world.wallet.refineMaterials - materialsBeforeBoss).toBe(12)
    expect(world.wallet.epicPieceShards - epicBeforeBoss).toBe(8)
    world.returnFromBoss()
    expect(world.currentRoomId).toBe('central_courtyard')

    // 6. Provação Secreta (Vesper com Parry + Reação Elemental)
    const courtyardHearth = world.currentRoom.props.find(p => p.kind === 'fast_travel_hearth')!
    world.wizard.position = {
      x: courtyardHearth.bounds.x + courtyardHearth.bounds.width / 2,
      y: courtyardHearth.bounds.y + courtyardHearth.bounds.height + 16,
    }
    expect(world.fastTravelToRoom('secret_chamber')).toBe(true)
    expect(world.startSecretTrial()).toBe(true)
    const vesper = world.rival!
    expect(vesper.name).toBe('Vesper')
    expect(vesper.isMirrorOathTrial).toBe(true)

    world.wizard.position = { x: 0, y: 90 }
    vesper.position = { x: 100, y: 90 }
    vesper.shieldActive = false
    vesper.shieldLockoutTimer = 10

    // Parry real em projétil de Vesper (120 de dano)
    world.projectiles.push({
      id: 'vesper-shot-1',
      ownerId: vesper.id,
      kind: 'arcane_spark',
      position: { x: 42, y: 90 },
      velocity: { x: -640, y: 0 },
      radius: 6,
      damage: 14,
      stabilityDamage: 20,
      magicGainOnHit: 0,
      remainingLife: 1,
    })
    world.update(dt, { ...idle, shieldHeld: true, shieldJustPressed: true, aimDirection: { x: 1, y: 0 } })
    for (let i = 0; i < 30 && vesper.hp === 420; i++) {
      world.update(dt, { ...idle, aimDirection: { x: 1, y: 0 } })
    }
    expect(world.secretTrial.parryHitsLanded).toBeGreaterThanOrEqual(1)
    expect(vesper.hp).toBeLessThan(420)

    // Reações elementais (Estilhaçar = 140 cada) para concluir o duelo
    for (let combo = 0; combo < 3 && vesper.hp > 0; combo++) {
      world.wizard.magic = world.wizard.maxMagic
      world.wizard.spellCooldowns = [0, 0, 0, 0]
      vesper.shieldActive = false
      vesper.position = { x: 100, y: 90 }
      world.wizard.position = { x: 0, y: 90 }
      world.update(dt, { ...idle, spellJustPressed: [false, true, false, false], aimDirection: { x: 1, y: 0 } })
      world.update(dt, { ...idle, spellJustPressed: [false, false, true, false], aimDirection: { x: 1, y: 0 } })
    }

    expect(vesper.hp).toBe(0)
    expect(world.secretTrial.reactionHitsLanded).toBeGreaterThanOrEqual(1)
    expect(world.secretTrial.status).toBe('completed')
    expect(world.secretTrial.rewardClaimed).toBe(true)
    expect(world.lastSecretTrialVictory?.exclusivePartName).toBe('Ponta Rúnica Lendária do Juramento Oculto')
    expect(
      world.wandInventory.some(part => part.name === 'Ponta Rúnica Lendária do Juramento Oculto'),
    ).toBe(true)
    world.dismissSecretTrialVictory()

    // Garante invariantes finitos nos vitais após todo o ciclo
    expect(Number.isFinite(world.wizard.hp)).toBe(true)
    expect(Number.isFinite(world.wizard.magic)).toBe(true)
    expect(Number.isFinite(world.wizard.stability)).toBe(true)
    expect(Number.isFinite(world.wizard.specialCharge)).toBe(true)

    // 7. Save / Load Versionado
    const saved = serializeWorldToSaveData(world, '2026-12-10T15:00:00.000Z')
    const parsed = parseAndMigrateSaveData(JSON.stringify(saved))
    expect(parsed.ok).toBe(true)
    if (!parsed.ok) return

    const restored = new WorldManager('central_courtyard', () => 0.99)
    hydrateWorldFromSaveData(restored, parsed.data)

    expect(restored.currentRoomId).toBe(world.currentRoomId)
    expect(restored.wizard.computedStats.combatPower).toBe(world.wizard.computedStats.combatPower)
    expect(restored.wallet).toEqual(world.wallet)
    expect(restored.wizard.equippedWand).toEqual(world.wizard.equippedWand)
    expect(restored.wandInventory).toEqual(world.wandInventory)
    expect(restored.rankedLadder.highestUnlockedRank).toBe(2)
    expect(restored.rankedLadder.defeatedRanks[1]).toBe(1)
    expect(restored.bossKillCount).toBe(1)
    expect(restored.secretTrial.status).toBe('completed')
    expect(restored.secretTrial.rewardClaimed).toBe(true)
    expect(restored.questLog.quest_castle_explorer.status).toBe('claimed')
    expect(restored.secretWallUnlocked).toBe(true)
    expect(restored.secretChestOpened).toBe(true)
    expect(restored.discoveredRooms).toEqual(world.discoveredRooms)
  })
})
