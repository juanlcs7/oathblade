import { describe, expect, it } from 'vitest'
import { GAME_CONFIG } from '../../shared/types'
import { InputAccumulator } from '../input/InputAccumulator'
import { CASTLE_ROOMS } from '../world/CastleRooms'
import { WorldManager } from '../world/WorldManager'

const dt = GAME_CONFIG.FIXED_DT
const idle = new InputAccumulator().consumeTickFrame()
const rooms = Object.values(CASTLE_ROOMS)

describe('Alas do castelo', () => {
  it('liga o pátio às três alas com destinos válidos e portas de retorno', () => {
    const courtyard = CASTLE_ROOMS.central_courtyard
    const exits = courtyard.portals.map(portal => [portal.id, portal.targetRoomId])
    expect(Object.fromEntries(exits)).toEqual({
      north: 'dueling_club', northeast: 'great_hall', northwest: 'grand_staircase',
      east: 'wand_workshop', west: 'library', south: 'castle_grounds', southeast: 'secret_chamber', southwest: 'boss_sanctum',
    })
    const outdoorSubRooms = new Set(['black_lake_bridge', 'herbology_greenhouse', 'bruma_alta_valley'])
    const staircaseSubRooms = new Set(['charms_classroom', 'potions_dungeon', 'dormitory_ignisval', 'dormitory_aethelgard'])
    for (const room of rooms) {
      for (const portal of room.portals) expect(CASTLE_ROOMS[portal.targetRoomId]?.name).toBe(portal.label)
      if (room !== courtyard) {
        const expectedReturn = outdoorSubRooms.has(room.id)
          ? 'castle_grounds'
          : staircaseSubRooms.has(room.id)
            ? 'grand_staircase'
            : room.id === 'dormitory_viperion'
              ? 'potions_dungeon'
              : room.id === 'dormitory_terravale'
                ? 'great_hall'
                : room.id === 'bruma_alta_tavern_2f'
                  ? 'bruma_alta_valley'
                  : courtyard.id
        expect(room.portals.some(portal => portal.targetRoomId === expectedReturn)).toBe(true)
      }
    }
  })

  for (const room of rooms) {
    for (const portal of room.portals) {
      it(`permite caminhar pelo portal ${room.id}/${portal.id} e chegar em segurança`, () => {
        const world = new WorldManager(room.id)
        if (portal.targetRoomId === 'secret_chamber') {
          world.unlockSecretPassage('interact')
          world.closeInteraction()
        }
        const { x, y, width, height } = portal.bounds
        const move = width > height ? { x: 0, y: Math.sign(y) } : { x: Math.sign(x), y: 0 }
        world.wizard.position = { x: x + width / 2 - 100 * move.x, y: y + height / 2 - 100 * move.y }
        for (let tick = 0; tick < 90 && !world.lastTransitionEvent; tick++) world.update(dt, { ...idle, move })
        expect(world.currentRoomId).toBe(portal.targetRoomId)
        expect(world.wizard.position).toEqual(portal.targetSpawn)
        expect(world.wizard.velocity).toEqual({ x: 0, y: 0 })
        expect(world.lastTransitionEvent).toEqual({ from: room.id, to: portal.targetRoomId, roomName: portal.label })
        expect(world.portalCooldown).toBe(0.6)
        for (let tick = 0; tick < 90; tick++) world.update(dt, idle)
        expect(world.portalCooldown).toBe(0)
        expect(world.currentRoomId).toBe(portal.targetRoomId)
        expect(world.wizard.position).toEqual(portal.targetSpawn)
      })
    }
  }
})

describe('WorldManager', () => {
  it('interrompe a inércia e ignora movimento e ações até fechar o modal', () => {
    const world = new WorldManager()
    const input = new InputAccumulator()
    input.setMove({ x: 1, y: 0 })
    world.update(dt, input.consumeTickFrame())
    expect(world.wizard.velocity.x).toBeGreaterThan(0)
    expect(world.interactWithNearby()?.type).toBe('dialogue')
    const position = { ...world.wizard.position }
    const angle = world.wizard.facingAngle
    const interaction = world.activeInteraction
    input.setAim({ x: 0, y: 1 })
    input.setAction('primary', true)
    input.setAction('spell1', true)
    input.triggerInteract()
    for (let tick = 0; tick < 10; tick++) {
      world.update(dt, input.consumeTickFrame())
      expect(world.wizard.position).toEqual(position)
      expect(world.wizard.velocity).toEqual({ x: 0, y: 0 })
      expect(world.wizard.facingAngle).toBe(angle)
      expect(world.activeInteraction).toBe(interaction)
    }
    world.closeInteraction()
    world.update(dt, idle)
    expect(world.wizard.position).toEqual(position)
    world.update(dt, input.consumeTickFrame())
    expect(world.wizard.position.x).toBeGreaterThan(position.x)
  })

  it('detecta a borda do círculo e bloqueia a porta reversa até terminar o cooldown', () => {
    const world = new WorldManager()
    const north = world.currentRoom.portals.find(p => p.id === 'north')!
    world.wizard.position = { x: 0, y: north.bounds.y + north.bounds.height + world.wizard.radius - 1 }
    world.update(dt, idle)
    expect(world.currentRoomId).toBe('dueling_club')
    const south = world.currentRoom.portals[0]
    world.wizard.position = { x: 0, y: south.bounds.y + south.bounds.height / 2 }
    for (let tick = 0; tick < 35; tick++) {
      world.update(dt, idle)
      expect(world.currentRoomId).toBe('dueling_club')
    }
    world.update(dt, idle)
    expect(world.currentRoomId).toBe('central_courtyard')
    expect(world.wizard.position).toEqual(south.targetSpawn)
  })

  it.each(rooms)('detecta e colide com o objeto interativo de $name', room => {
    const world = new WorldManager(room.id)
    const prop = room.props[0]
    const { x, y, height } = prop.bounds
    world.wizard.position = { x: x - prop.interactRadius - 1, y: y + height / 2 }
    expect(world.getNearbyInteractable()).toBeNull()
    world.wizard.position.x += 2
    expect(world.getNearbyInteractable()).toBe(prop)
    expect(world.getNearbyInteractable(10)).toBeNull()
    for (let tick = 0; tick < 90; tick++) world.update(dt, { ...idle, move: { x: 1, y: 0 } })
    expect(world.wizard.position.x).toBe(x - world.wizard.radius)
    expect(world.getNearbyInteractable()).toBe(prop)
  })
})
