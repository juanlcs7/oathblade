import { describe, expect, it } from 'vitest'
import { GAME_CONFIG } from '../../shared/types'
import { InputAccumulator } from '../input/InputAccumulator'
import { CASTLE_ROOMS } from '../world/CastleRooms'
import { WorldManager } from '../world/WorldManager'
import type { InteractiveProp, RoomId } from '../world/RoomTypes'

const dt = GAME_CONFIG.FIXED_DT
const idle = new InputAccumulator().consumeTickFrame()
const south = { ...idle, move: { x: 0, y: 1 } }

function approach(world: WorldManager, kind: InteractiveProp['kind']) {
  const { bounds } = world.currentRoom.props.find(p => p.kind === kind)!
  world.wizard.position = { x: bounds.x + bounds.width / 2, y: bounds.y - world.wizard.radius - 1 }
}

describe('Interações da academia', () => {
  it('consome cliques e teclas uma vez, inclusive quando coincidem', () => {
    const input = new InputAccumulator()
    input.setAction('interact', true)
    input.triggerInteract()
    expect(input.consumeTickFrame().interactJustPressed).toBe(true)
    input.setAction('interact', true)
    expect(input.consumeTickFrame().interactJustPressed).toBe(false)
    input.triggerInteract()
    expect(input.consumeTickFrame().interactJustPressed).toBe(true)
    expect(input.consumeTickFrame().interactJustPressed).toBe(false)
  })

  it('abre o diálogo por tick e mantém o bruxo no lugar durante a leitura', () => {
    const world = new WorldManager()
    approach(world, 'npc')
    world.update(dt, { ...idle, interactJustPressed: true })
    expect(world.activeInteraction).toMatchObject({ type: 'dialogue', title: 'Monitor da Academia' })
    const position = { ...world.wizard.position }
    world.update(dt, south)
    expect(world.wizard.position).toEqual(position)
    world.closeInteraction()
    expect(world.activeInteraction).toBeNull()
  })

  it.each([
    ['central_courtyard', 'quest_board'], ['wand_workshop', 'wand_bench'], ['library', 'grimoire_lectern'],
  ] as const)('abre o painel contextual de %s', (room: RoomId, kind) => {
    const world = new WorldManager(room)
    approach(world, kind)
    expect(world.interactWithNearby()).toMatchObject({ type: 'panel', panelKind: kind })
  })

  it('bloqueia o corredor e mantém o gatilho oculto inativo antes de acender a tocha', () => {
    const world = new WorldManager()
    const wall = world.currentRoom.props.find(p => p.id === 'courtyard_secret_wall')!
    expect(world.secretWallUnlocked).toBe(false)
    expect(wall.solid).toBe(true)
    approach(world, 'secret_wall')
    for (let i = 0; i < 120; i++) world.update(dt, south)
    expect(world.wizard.position.y).toBe(wall.bounds.y - world.wizard.radius)
    const portal = CASTLE_ROOMS.central_courtyard.portals.find(p => p.targetRoomId === 'secret_chamber')!
    world.wizard.position = { x: portal.bounds.x + portal.bounds.width / 2, y: portal.bounds.y }
    world.update(dt, idle)
    expect(world.currentRoomId).toBe('central_courtyard')
  })

  it('acende a tocha, atravessa a parede recolhida e mantém a passagem aberta ao voltar', () => {
    const world = new WorldManager()
    approach(world, 'ancient_torch')
    expect(world.interactWithNearby()?.type).toBe('secret_unlocked')
    expect(world.secretWallUnlocked).toBe(true)
    expect(world.currentRoom.props.find(p => p.kind === 'secret_wall')?.solid).toBe(false)
    expect(world.unlockSecretPassage('fire_spell')).toBe(false)
    expect(new WorldManager().currentRoom.props.find(p => p.kind === 'secret_wall')?.solid).toBe(true)
    world.closeInteraction()
    approach(world, 'secret_wall')
    for (let i = 0; i < 120 && world.currentRoomId === 'central_courtyard'; i++) world.update(dt, south)
    expect(world.currentRoomId).toBe('secret_chamber')
    for (let i = 0; i < 120 && world.currentRoomId === 'secret_chamber'; i++) world.update(dt, { ...idle, move: { x: 0, y: -1 } })
    expect(world.currentRoomId).toBe('central_courtyard')
    expect(world.currentRoom.portals.some(p => p.targetRoomId === 'secret_chamber')).toBe(true)
  })

  it('concede o tesouro uma única vez por sessão', () => {
    const world = new WorldManager('secret_chamber')
    approach(world, 'secret_chest')
    expect(world.sessionRewards).toMatchObject({ coins: 0, mysteriousShards: 0 })
    expect(world.interactWithNearby()?.type).toBe('chest_opened')
    expect(world.secretChestOpened).toBe(true)
    world.closeInteraction()
    expect(world.interactWithNearby()).toMatchObject({ type: 'dialogue', lines: [expect.stringMatching(/saqueado/)] })
    expect(world.sessionRewards).toMatchObject({ coins: 150, mysteriousShards: 1 })
    expect(new WorldManager().secretChestOpened).toBe(false)
  })
})
