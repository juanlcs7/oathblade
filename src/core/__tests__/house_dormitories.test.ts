import { describe, expect, it } from 'vitest'
import { ACADEMY_HOUSES } from '../character/HouseSystem'
import { CASTLE_ROOMS } from '../world/CastleRooms'
import {
  FAST_TRAVEL_DESTINATIONS,
  groupFastTravelDestinationsByFloor,
} from '../world/FastTravelSystem'
import { WorldManager } from '../world/WorldManager'
import { getRoomVisualTheme } from '../../render/tiles/RoomThemeConfig'
import { resolveRoomAtmosphereProfile } from '../../render/atmosphere/AmbientParticleSystem'
import { collectRoomLightSources } from '../../render/atmosphere/DynamicLightingRenderer'

describe('Os 4 Dormitórios das Casas & Mapa por Andares (Dia 40)', () => {
  it('permite viagem direta à Sala Comunal da Casa, concede bônus único no Baú Pessoal e ativa Bênção da Casa', () => {
    const world = new WorldManager('central_courtyard')
    world.applyCharacterProfile({
      studentName: 'Alaric',
      skinToneId: 'warm',
      hairStyleId: 'short_messy',
      hairColorId: 'chestnut',
      houseId: 'ignisval',
    })

    // Viagem rápida direta para o dormitório da própria Casa a partir da Lareira Arcana
    const courtyardHearth = CASTLE_ROOMS.central_courtyard.props.find(p => p.kind === 'fast_travel_hearth')!
    world.wizard.position = {
      x: courtyardHearth.bounds.x + courtyardHearth.bounds.width / 2,
      y: courtyardHearth.bounds.y + courtyardHearth.bounds.height + 16,
    }
    expect(world.fastTravelToRoom('dormitory_ignisval')).toBe(true)
    expect(world.currentRoomId).toBe('dormitory_ignisval')
    expect(world.currentRoom.floorId).toBe('second_floor')

    // Reduzir HP e Magia antes de abrir o baú pessoal
    world.wizard.hp = 30
    world.wizard.magic = 15
    const chest = CASTLE_ROOMS.dormitory_ignisval.props.find(p => p.kind === 'house_personal_chest')!
    world.wizard.position = {
      x: chest.bounds.x + chest.bounds.width / 2,
      y: chest.bounds.y + chest.bounds.height + 20,
    }

    const initialCoins = world.wallet.coins
    const initialRunes = world.wallet.runes

    const first = world.interactWithNearby()
    expect(first?.type).toBe('chest_opened')
    expect(world.claimedHouseWelcomeChest).toBe(true)
    expect(world.wallet.coins).toBe(initialCoins + 100)
    expect(world.wallet.runes).toBe(initialRunes + 2)
    expect(world.wizard.hp).toBe(world.wizard.maxHp)
    expect(world.wizard.magic).toBe(world.wizard.maxMagic)
    expect(world.houseBlessingRemaining).toBe(120)
    world.closeInteraction()

    // Bênção da Casa aumenta moedas em +8%
    expect(world.awardCoins(100)).toBe(Math.round(100 * world.wizard.computedStats.goldMultiplier * 1.08))

    // Segunda abertura não duplica o bônus único de boas-vindas
    const coinsBeforeSecond = world.wallet.coins
    const runesBeforeSecond = world.wallet.runes
    const second = world.interactWithNearby()
    expect(second?.type).toBe('dialogue')
    expect(world.wallet.coins).toBe(coinsBeforeSecond)
    expect(world.wallet.runes).toBe(runesBeforeSecond)
  })

  it('permite explorar o dormitório de outra Casa mas bloqueia a recompensa pessoal do baú', () => {
    const world = new WorldManager('dormitory_viperion')
    world.applyCharacterProfile({
      studentName: 'Alaric',
      skinToneId: 'warm',
      hairStyleId: 'short_messy',
      hairColorId: 'chestnut',
      houseId: 'ignisval',
    })

    const viperionChest = CASTLE_ROOMS.dormitory_viperion.props.find(p => p.kind === 'house_personal_chest')!
    world.wizard.position = {
      x: viperionChest.bounds.x + viperionChest.bounds.width / 2,
      y: viperionChest.bounds.y + viperionChest.bounds.height + 20,
    }

    const initialCoins = world.wallet.coins
    const initialRunes = world.wallet.runes
    const interaction = world.interactWithNearby()

    expect(interaction?.type).toBe('dialogue')
    if (interaction?.type === 'dialogue') {
      expect(interaction.lines[0]).toContain(ACADEMY_HOUSES.viperion.name)
    }
    expect(world.claimedHouseWelcomeChest).toBe(false)
    expect(world.wallet.coins).toBe(initialCoins)
    expect(world.wallet.runes).toBe(initialRunes)
    expect(world.houseBlessingRemaining).toBe(0)
  })

  it('groupFastTravelDestinationsByFloor agrupa todos os destinos na ordem correta dos 5 andares', () => {
    const groups = groupFastTravelDestinationsByFloor(FAST_TRAVEL_DESTINATIONS, 'aethelgard')
    expect(groups.map(g => g.floorId)).toEqual([
      'second_floor',
      'first_floor',
      'ground_floor',
      'dungeons',
      'grounds',
    ])
    expect(groups.map(g => g.floorLabel)).toEqual([
      '2º Andar',
      '1º Andar',
      'Térreo',
      'Masmorras',
      'Área Externa',
    ])

    const secondFloor = groups[0]
    expect(secondFloor.destinations.map(d => d.roomId)).toContain('dormitory_ignisval')
    expect(secondFloor.destinations.map(d => d.roomId)).toContain('dormitory_aethelgard')

    const playerDorm = secondFloor.destinations.find(d => d.roomId === 'dormitory_aethelgard')
    const otherDorm = secondFloor.destinations.find(d => d.roomId === 'dormitory_ignisval')
    expect(playerDorm?.isPlayerHouseDormitory).toBe(true)
    expect(otherDorm?.isPlayerHouseDormitory).toBe(false)

    // Confirma que todas as 4 salas comunais têm temas, partículas e iluminação válidos
    const dormIds = [
      'dormitory_ignisval',
      'dormitory_aethelgard',
      'dormitory_viperion',
      'dormitory_terravale',
    ] as const
    for (const id of dormIds) {
      expect(getRoomVisualTheme(id).roomId).toBe(id)
      expect(resolveRoomAtmosphereProfile(id).roomId).toBe(id)
    }

    const viperionWorld = new WorldManager('dormitory_viperion')
    const viperionLights = collectRoomLightSources({
      roomId: 'dormitory_viperion',
      wizard: viperionWorld.wizard,
      props: CASTLE_ROOMS.dormitory_viperion.props,
      exits: CASTLE_ROOMS.dormitory_viperion.portals,
      projectiles: [],
      boss: null,
      timeSec: 1.0,
    })
    // Inclui janelas submersas esmeralda + lareira + baú + portal + varinha
    expect(viperionLights.length).toBeGreaterThanOrEqual(6)
  })
})
