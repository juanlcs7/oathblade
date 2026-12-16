import { describe, expect, it } from 'vitest'
import type { PlayerInputFrame } from '../input/InputState'
import { SpatialColliderGrid } from '../physics/SpatialColliderGrid'
import {
  BRUMA_ALTA_WALK_IN_BUILDINGS,
  getActiveWalkInBuildingIds,
  getBrumaAltaSubRegionAt,
} from '../world/BrumaAltaWorld'
import { findShortestRoomPath } from '../world/CastleNavigationSystem'
import { CASTLE_ROOMS } from '../world/CastleRooms'
import { circleIntersectsRect } from '../world/WalkabilityValidator'
import { WorldManager } from '../world/WorldManager'

const idle: PlayerInputFrame = {
  move: { x: 0, y: 0 },
  aimDirection: null,
  primaryAttackHeld: false,
  shieldHeld: false,
  shieldJustPressed: false,
  dashJustPressed: false,
  interactJustPressed: false,
  spellJustPressed: [false, false, false, false],
  ultimateJustPressed: false,
}

describe('Vila de Bruma-Alta Contínua, Sub-Regiões, Walk-In & SpatialColliderGrid', () => {
  it('conecta os Jardins do Castelo diretamente à Vila de Bruma-Alta e detecta sub-regiões e edifícios walk-in', () => {
    const world = new WorldManager('castle_grounds')
    const southGate = CASTLE_ROOMS.castle_grounds.portals.find(p => p.targetRoomId === 'bruma_alta_valley')!
    expect(southGate).toBeDefined()

    // Caminha pelo portão sul dos Jardins entrando continuamente na Estrada do Vale
    world.wizard.position = {
      x: southGate.bounds.x + southGate.bounds.width / 2,
      y: southGate.bounds.y - world.wizard.radius + 1,
    }
    world.portalCooldown = 0
    world.update(1 / 60, idle)

    expect(world.currentRoomId).toBe('bruma_alta_valley')
    expect(world.currentSubRegion?.id).toBe('pine_hills_trail')
    expect(world.activeBuildingIds).toEqual([])

    // Avança para a Praça Central de Bruma-Alta
    expect(getBrumaAltaSubRegionAt(0, 0).id).toBe('bruma_alta_square')
    // Avança para a Viela do Javali & Trilha da Mansão Uivante
    expect(getBrumaAltaSubRegionAt(1400, 120).id).toBe('boar_alley_mansion_trail')

    // Entra pela porta da Taverna dos Três Caldeirões (walk-in sem tela preta)
    const tavern = BRUMA_ALTA_WALK_IN_BUILDINGS.find(b => b.id === 'three_cauldrons')!
    const insideX = tavern.bounds.x + tavern.bounds.width / 2
    const insideY = tavern.bounds.y + tavern.bounds.height / 2
    expect(getActiveWalkInBuildingIds(insideX, insideY)).toContain('three_cauldrons')

    world.wizard.position = { x: insideX, y: insideY }
    world.update(1 / 60, idle)
    expect(world.activeBuildingIds).toContain('three_cauldrons')
    expect(world.currentSubRegion?.id).toBe('bruma_alta_square')

    // Confirma existência da Lareira Arcana dentro da Taverna
    const hearth = CASTLE_ROOMS.bruma_alta_valley.props.find(p => p.kind === 'fast_travel_hearth')
    expect(hearth).toBeDefined()
  })

  it('SpatialColliderGrid.queryNearbyColliders retorna 100% dos colisores que intersectam o raio sem perdas', () => {
    const walls = CASTLE_ROOMS.bruma_alta_valley.walls
    const grid = new SpatialColliderGrid(256)
    grid.buildFromColliders(walls)
    expect(grid.size).toBe(walls.length)

    const samplePoints = [
      { x: -2060, y: 0 },
      { x: -300, y: -380 },
      { x: 260, y: -36 },
      { x: 1350, y: 280 },
      { x: 1750, y: -500 },
    ]
    const radius = 64

    for (const pt of samplePoints) {
      const nearby = grid.queryNearbyColliders(pt.x, pt.y, radius)
      // Garante redução real do conjunto consultado em mapa grande
      expect(nearby.length).toBeLessThan(walls.length)

      const bruteIntersections = walls.filter(w => circleIntersectsRect(pt.x, pt.y, radius, w.bounds))
      for (const hit of bruteIntersections) {
        expect(nearby).toContain(hit)
      }
    }
  })

  it('Mapa Cartográfico calcula rota válida do Pátio Central até a Vila de Bruma-Alta', () => {
    const path = findShortestRoomPath('central_courtyard', 'bruma_alta_valley')
    expect(path).toEqual(['central_courtyard', 'castle_grounds', 'bruma_alta_valley'])
  })
})
