import { describe, expect, it } from 'vitest'
import {
  findShortestRoomPath,
  getNavigationRoute,
} from '../world/CastleNavigationSystem'
import { CASTLE_ROOMS } from '../world/CastleRooms'
import { getFastTravelSpawnPosition } from '../world/FastTravelSystem'
import { WorldManager } from '../world/WorldManager'

function moveNearCurrentHearth(world: WorldManager): void {
  const hearth = world.currentRoom.props.find(p => p.kind === 'fast_travel_hearth')
  if (!hearth) {
    throw new Error(`Sala ${world.currentRoomId} não possui lareira arcana.`)
  }
  world.wizard.position = {
    x: hearth.bounds.x + hearth.bounds.width / 2,
    y: hearth.bounds.y + hearth.bounds.height + 16,
  }
}

describe('Mapa Cartográfico ([M]) & Restrição de Teletransporte às Lareiras Arcanas', () => {
  it('bloqueia viagem rápida quando o jogador não está próximo a uma Lareira Arcana', () => {
    const world = new WorldManager('central_courtyard')
    world.wizard.position = { x: 0, y: 0 } // Longe da lareira do Pátio Central

    expect(world.isPlayerNearFastTravelHearth()).toBe(false)
    const blocked = world.fastTravelViaHearth('dormitory_ignisval')
    expect(blocked.ok).toBe(false)
    expect(blocked.reason).toContain('Lareira Arcana')
    expect(world.fastTravelToRoom('dormitory_ignisval')).toBe(false)
    expect(world.currentRoomId).toBe('central_courtyard')
  })

  it('permite viajar pelas chamas ao interagir com uma Lareira Arcana e posiciona junto à lareira de destino', () => {
    const world = new WorldManager('central_courtyard')
    moveNearCurrentHearth(world)

    expect(world.isPlayerNearFastTravelHearth()).toBe(true)
    const interaction = world.interactWithNearby()
    expect(interaction?.type).toBe('panel')
    if (interaction?.type === 'panel') {
      expect(interaction.panelKind).toBe('fast_travel_hearth')
    }

    const res = world.fastTravelViaHearth('dormitory_ignisval')
    expect(res.ok).toBe(true)
    expect(world.currentRoomId).toBe('dormitory_ignisval')
    expect(world.wizard.position).toEqual(getFastTravelSpawnPosition('dormitory_ignisval'))
    expect(world.consumeCombatEvents().some(e => e.type === 'fast_travel')).toBe(true)
  })

  it('findShortestRoomPath encontra caminhos válidos entre salas de andares distintos e limpa destino ao chegar', () => {
    const path1 = findShortestRoomPath('central_courtyard', 'library')
    expect(path1[0]).toBe('central_courtyard')
    expect(path1[path1.length - 1]).toBe('library')
    expect(path1.length).toBeGreaterThanOrEqual(2)

    const path2 = findShortestRoomPath('herbology_greenhouse', 'dormitory_aethelgard')
    expect(path2[0]).toBe('herbology_greenhouse')
    expect(path2[path2.length - 1]).toBe('dormitory_aethelgard')
    for (let i = 0; i < path2.length - 1; i++) {
      const portals = CASTLE_ROOMS[path2[i]].portals
      expect(portals.some(p => p.targetRoomId === path2[i + 1])).toBe(true)
    }

    const world = new WorldManager('central_courtyard')
    world.setMapDestination('dormitory_ignisval')
    expect(world.trackedDestinationRoomId).toBe('dormitory_ignisval')

    const route = getNavigationRoute(world.currentRoomId, 'dormitory_ignisval')
    expect(route?.nextHopRoomId).not.toBeNull()
    expect(route?.nextPortal).not.toBeNull()

    // Ao chegar na sala marcada (via lareira), limpa automaticamente a marcação
    moveNearCurrentHearth(world)
    expect(world.fastTravelViaHearth('dormitory_ignisval').ok).toBe(true)
    expect(world.trackedDestinationRoomId).toBeNull()
    expect(world.getTrackedNavigationRoute()).toBeNull()
  })
})
