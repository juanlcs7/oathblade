import { describe, expect, it } from 'vitest'
import { GAME_CONFIG } from '../../shared/types'
import { InputAccumulator } from '../input/InputAccumulator'
import { CASTLE_ROOMS } from '../world/CastleRooms'
import { FAST_TRAVEL_DESTINATIONS } from '../world/FastTravelSystem'
import { WorldManager } from '../world/WorldManager'
import { getRoomVisualTheme } from '../../render/tiles/RoomThemeConfig'
import { getAnimatedWaterTile } from '../../render/tiles/RoomTileAtlas'
import { resolveRoomAtmosphereProfile } from '../../render/atmosphere/AmbientParticleSystem'
import { collectRoomLightSources } from '../../render/atmosphere/DynamicLightingRenderer'

const dt = GAME_CONFIG.FIXED_DT
const idle = new InputAccumulator().consumeTickFrame()

describe('Área Externa do Castelo (Dia 38)', () => {
  it('navega do Pátio Central para os Jardins, Ponte do Lago Negro e Estufas registrando discoveredRooms', () => {
    const world = new WorldManager('central_courtyard')
    expect(world.discoveredRooms).toEqual(['central_courtyard'])

    // Sair pelo portal sul do Pátio Central -> Jardins da Academia
    const southPortal = CASTLE_ROOMS.central_courtyard.portals.find(p => p.id === 'south')!
    world.wizard.position = { x: southPortal.bounds.x + southPortal.bounds.width / 2, y: southPortal.bounds.y - 40 }
    for (let tick = 0; tick < 60 && world.currentRoomId === 'central_courtyard'; tick++) {
      world.update(dt, { ...idle, move: { x: 0, y: 1 } })
    }
    expect(world.currentRoomId).toBe('castle_grounds')
    expect(world.discoveredRooms).toContain('castle_grounds')

    // Esperar cooldown do portal e seguir para leste -> Ponte & Lago Negro
    for (let tick = 0; tick < 45; tick++) world.update(dt, idle)
    const eastPortal = CASTLE_ROOMS.castle_grounds.portals.find(p => p.id === 'east')!
    world.wizard.position = { x: eastPortal.bounds.x - 40, y: eastPortal.bounds.y + eastPortal.bounds.height / 2 }
    for (let tick = 0; tick < 60 && world.currentRoomId === 'castle_grounds'; tick++) {
      world.update(dt, { ...idle, move: { x: 1, y: 0 } })
    }
    expect(world.currentRoomId).toBe('black_lake_bridge')
    expect(world.discoveredRooms).toContain('black_lake_bridge')

    // Retornar aos Jardins e seguir para oeste -> Estufas de Herbologia
    for (let tick = 0; tick < 45; tick++) world.update(dt, idle)
    const westBack = CASTLE_ROOMS.black_lake_bridge.portals.find(p => p.id === 'west')!
    world.wizard.position = { x: westBack.bounds.x + westBack.bounds.width + 40, y: westBack.bounds.y + westBack.bounds.height / 2 }
    for (let tick = 0; tick < 60 && world.currentRoomId === 'black_lake_bridge'; tick++) {
      world.update(dt, { ...idle, move: { x: -1, y: 0 } })
    }
    expect(world.currentRoomId).toBe('castle_grounds')

    for (let tick = 0; tick < 45; tick++) world.update(dt, idle)
    const westPortal = CASTLE_ROOMS.castle_grounds.portals.find(p => p.id === 'west')!
    world.wizard.position = { x: westPortal.bounds.x + westPortal.bounds.width + 40, y: westPortal.bounds.y + westPortal.bounds.height / 2 }
    for (let tick = 0; tick < 60 && world.currentRoomId === 'castle_grounds'; tick++) {
      world.update(dt, { ...idle, move: { x: -1, y: 0 } })
    }
    expect(world.currentRoomId).toBe('herbology_greenhouse')
    expect(world.discoveredRooms).toContain('herbology_greenhouse')

    // Confirma presença na viagem rápida com zoneLabel 'Área Externa'
    const outdoorDestinations = FAST_TRAVEL_DESTINATIONS.filter(d => d.zoneLabel === 'Área Externa')
    expect(outdoorDestinations.map(d => d.roomId)).toEqual([
      'castle_grounds',
      'black_lake_bridge',
      'herbology_greenhouse',
    ])
  })

  it('coleta insumos na Bancada de Herbologia (+2 materiais e +35 moedas) respeitando recarga de 60s', () => {
    const world = new WorldManager('herbology_greenhouse')
    const table = CASTLE_ROOMS.herbology_greenhouse.props.find(p => p.kind === 'herbology_table')!
    world.wizard.position = {
      x: table.bounds.x + table.bounds.width / 2,
      y: table.bounds.y + table.bounds.height + 24,
    }

    const initialMaterials = world.wallet.refineMaterials
    const initialCoins = world.wallet.coins

    const first = world.interactWithNearby()
    expect(first?.type).toBe('chest_opened')
    expect(world.wallet.refineMaterials).toBe(initialMaterials + 2)
    expect(world.wallet.coins).toBe(initialCoins + 35)
    expect(world.herbologyHarvestCooldownRemaining).toBe(60)
    world.closeInteraction()

    // Tentativa imediata bloqueada pelo cooldown
    const second = world.interactWithNearby()
    expect(second?.type).toBe('dialogue')
    expect(world.wallet.refineMaterials).toBe(initialMaterials + 2)
    expect(world.wallet.coins).toBe(initialCoins + 35)
    world.closeInteraction()

    // Avançar 60s de tempo de jogo libera nova coleta
    for (let tick = 0; tick < 3601; tick++) {
      world.update(dt, idle)
    }
    expect(world.herbologyHarvestCooldownRemaining).toBe(0)

    const third = world.interactWithNearby()
    expect(third?.type).toBe('chest_opened')
    expect(world.wallet.refineMaterials).toBe(initialMaterials + 4)
    expect(world.wallet.coins).toBe(initialCoins + 70)
  })

  it('fornece temas, água animada, perfis atmosféricos e luzes dinâmicas válidos para as 3 salas externas', () => {
    const outdoorRooms = ['castle_grounds', 'black_lake_bridge', 'herbology_greenhouse'] as const

    expect(getRoomVisualTheme('castle_grounds').floorStyle).toBe('meadow_grass')
    expect(getRoomVisualTheme('black_lake_bridge').floorStyle).toBe('lake_bridge')
    expect(getRoomVisualTheme('herbology_greenhouse').floorStyle).toBe('greenhouse_soil')

    expect(getAnimatedWaterTile(0)).toBeNull()
    expect(getAnimatedWaterTile(1)).toBeNull()
    expect(getAnimatedWaterTile(2)).toBeNull()

    expect(resolveRoomAtmosphereProfile('castle_grounds')).toMatchObject({
      roomId: 'castle_grounds',
      primaryColor: '#fde047',
      secondaryColor: '#86efac',
      vignetteAlpha: 0.12,
    })
    expect(resolveRoomAtmosphereProfile('black_lake_bridge')).toMatchObject({
      roomId: 'black_lake_bridge',
      primaryColor: '#7dd3fc',
      secondaryColor: '#cbd5e1',
      vignetteAlpha: 0.14,
    })
    expect(resolveRoomAtmosphereProfile('herbology_greenhouse')).toMatchObject({
      roomId: 'herbology_greenhouse',
      primaryColor: '#34d399',
      secondaryColor: '#fbbf24',
      vignetteAlpha: 0.14,
    })

    for (const roomId of outdoorRooms) {
      const world = new WorldManager(roomId)
      const room = CASTLE_ROOMS[roomId]
      const lights = collectRoomLightSources({
        roomId,
        wizard: world.wizard,
        props: room.props,
        exits: room.portals,
        projectiles: [],
        boss: null,
        timeSec: 2.0,
      })
      // Varinha + lampiões/plantas bioluminescentes + lareira + portais
      expect(lights.length).toBeGreaterThanOrEqual(6)
    }
  })
})
