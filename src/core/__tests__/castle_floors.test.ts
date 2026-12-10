import { describe, expect, it } from 'vitest'
import { GAME_CONFIG } from '../../shared/types'
import { InputAccumulator } from '../input/InputAccumulator'
import { CASTLE_ROOMS } from '../world/CastleRooms'
import { FAST_TRAVEL_DESTINATIONS } from '../world/FastTravelSystem'
import { WorldManager } from '../world/WorldManager'
import { getRoomVisualTheme } from '../../render/tiles/RoomThemeConfig'
import { resolveRoomAtmosphereProfile } from '../../render/atmosphere/AmbientParticleSystem'
import { collectRoomLightSources } from '../../render/atmosphere/DynamicLightingRenderer'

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

describe('Castelo Multi-Andar (Dia 39)', () => {
  it('navega por múltiplos andares: Pátio -> Salão Principal -> Escadaria -> Feitiços -> Masmorra de Poções', () => {
    const world = new WorldManager('central_courtyard')
    expect(world.currentRoom.floorId).toBe('ground_floor')

    // 1. Pátio Central -> Salão Principal (Térreo)
    walkThroughPortal(world, 'northeast')
    expect(world.currentRoomId).toBe('great_hall')
    expect(world.currentRoom.floorId).toBe('ground_floor')
    expect(world.currentRoom.zoneLabel).toBe('Térreo')

    // 2. Salão Principal -> Escadaria Monumental (1º Andar)
    walkThroughPortal(world, 'west')
    expect(world.currentRoomId).toBe('grand_staircase')
    expect(world.currentRoom.floorId).toBe('first_floor')
    expect(world.currentRoom.zoneLabel).toBe('1º Andar')

    // 3. Escadaria Monumental -> Sala de Feitiços (1º Andar)
    walkThroughPortal(world, 'north')
    expect(world.currentRoomId).toBe('charms_classroom')
    expect(world.currentRoom.floorId).toBe('first_floor')
    expect(world.currentRoom.zoneLabel).toBe('1º Andar')

    // 4. Retornar à Escadaria e descer para a Masmorra de Poções (Masmorras)
    walkThroughPortal(world, 'south')
    expect(world.currentRoomId).toBe('grand_staircase')
    walkThroughPortal(world, 'southeast')
    expect(world.currentRoomId).toBe('potions_dungeon')
    expect(world.currentRoom.floorId).toBe('dungeons')
    expect(world.currentRoom.zoneLabel).toBe('Masmorras')

    // Confirma registro na viagem rápida
    const registeredIds = FAST_TRAVEL_DESTINATIONS.map(d => d.roomId)
    expect(registeredIds).toContain('great_hall')
    expect(registeredIds).toContain('grand_staircase')
    expect(registeredIds).toContain('potions_dungeon')
  })

  it('Ampulhetas das Casas concedem moedas e restauram magia com cooldown de 60s', () => {
    const world = new WorldManager('great_hall')
    const hourglasses = CASTLE_ROOMS.great_hall.props.find(p => p.kind === 'house_hourglasses')!
    world.wizard.position = {
      x: hourglasses.bounds.x + hourglasses.bounds.width / 2,
      y: hourglasses.bounds.y + hourglasses.bounds.height + 20,
    }
    world.wizard.magic = 40
    const initialCoins = world.wallet.coins

    const first = world.interactWithNearby()
    expect(first?.type).toBe('chest_opened')
    expect(world.wallet.coins).toBe(initialCoins + 20)
    expect(world.wizard.magic).toBe(65)
    expect(world.houseHourglassesCooldownRemaining).toBe(60)
    world.closeInteraction()

    // Tentativa imediata bloqueada pelo cooldown
    const second = world.interactWithNearby()
    expect(second?.type).toBe('dialogue')
    expect(world.wallet.coins).toBe(initialCoins + 20)
  })

  it('Caldeirão de Poções restaura 100% de HP e Magia com cooldown de 45s e Púlpito ativa foco de estudo', () => {
    const dungeonWorld = new WorldManager('potions_dungeon')
    const cauldron = CASTLE_ROOMS.potions_dungeon.props.find(p => p.kind === 'potions_cauldron')!
    dungeonWorld.wizard.position = {
      x: cauldron.bounds.x + cauldron.bounds.width / 2,
      y: cauldron.bounds.y + cauldron.bounds.height + 20,
    }
    dungeonWorld.wizard.hp = 25
    dungeonWorld.wizard.magic = 10

    const first = dungeonWorld.interactWithNearby()
    expect(first?.type).toBe('chest_opened')
    expect(dungeonWorld.wizard.hp).toBe(dungeonWorld.wizard.maxHp)
    expect(dungeonWorld.wizard.magic).toBe(dungeonWorld.wizard.maxMagic)
    expect(dungeonWorld.potionsCauldronCooldownRemaining).toBe(45)
    dungeonWorld.closeInteraction()

    // Em cooldown não restaura novamente
    dungeonWorld.wizard.hp = 40
    const second = dungeonWorld.interactWithNearby()
    expect(second?.type).toBe('dialogue')
    expect(dungeonWorld.wizard.hp).toBe(40)

    // Púlpito de Feitiços ativa bônus studyFocusRemaining = 90s (+12% regen de magia)
    const charmsWorld = new WorldManager('charms_classroom')
    const podium = CASTLE_ROOMS.charms_classroom.props.find(p => p.kind === 'charms_podium')!
    charmsWorld.wizard.position = {
      x: podium.bounds.x + podium.bounds.width / 2,
      y: podium.bounds.y + podium.bounds.height + 20,
    }
    charmsWorld.interactWithNearby()
    expect(charmsWorld.studyFocusRemaining).toBe(90)
    charmsWorld.closeInteraction()

    charmsWorld.wizard.magic = 20
    const expectedGain = charmsWorld.wizard.magicRegenPerSec * 1.12 * dt
    charmsWorld.update(dt, idle)
    expect(charmsWorld.wizard.magic).toBeCloseTo(20 + expectedGain, 5)
  })

  it('fornece temas, partículas atmosféricas e velas flutuantes / luzes de caldeirão para as 4 novas salas', () => {
    expect(getRoomVisualTheme('great_hall').floorStyle).toBe('great_hall_flagstone')
    expect(getRoomVisualTheme('grand_staircase').floorStyle).toBe('staircase_marble')
    expect(getRoomVisualTheme('charms_classroom').floorStyle).toBe('classroom_parquet')
    expect(getRoomVisualTheme('potions_dungeon').floorStyle).toBe('dungeon_cobble')

    for (const roomId of ['great_hall', 'grand_staircase', 'charms_classroom', 'potions_dungeon'] as const) {
      const profile = resolveRoomAtmosphereProfile(roomId)
      expect(profile.roomId).toBe(roomId)
      expect(profile.particleCount).toBeGreaterThanOrEqual(28)
    }

    const hallWorld = new WorldManager('great_hall')
    const hallLights = collectRoomLightSources({
      roomId: 'great_hall',
      wizard: hallWorld.wizard,
      props: CASTLE_ROOMS.great_hall.props,
      exits: CASTLE_ROOMS.great_hall.portals,
      projectiles: [],
      boss: null,
      timeSec: 1.5,
    })
    // Inclui as 8 velas flutuantes além da varinha, props e portais
    expect(hallLights.length).toBeGreaterThanOrEqual(12)

    const dungeonWorld = new WorldManager('potions_dungeon')
    const dungeonLights = collectRoomLightSources({
      roomId: 'potions_dungeon',
      wizard: dungeonWorld.wizard,
      props: CASTLE_ROOMS.potions_dungeon.props,
      exits: CASTLE_ROOMS.potions_dungeon.portals,
      projectiles: [],
      boss: null,
      timeSec: 1.5,
    })
    expect(dungeonLights.some(l => l.color === '#10b981' || l.color === '#a855f7')).toBe(true)
  })
})
