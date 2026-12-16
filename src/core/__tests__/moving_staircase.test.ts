import { describe, expect, it } from 'vitest'
import { GAME_CONFIG } from '../../shared/types'
import { createWizard } from '../entities/Wizard'
import {
  createInitialMovingStaircaseState,
  isPointSupportedByStaircase,
  STAIR_CYCLE_INTERVAL_SEC,
  STAIR_SHIFT_DURATION_SEC,
  STAIR_WARNING_DURATION_SEC,
  triggerManualStairShift,
  updateMovingStaircase,
} from '../world/MovingStaircaseSystem'
import { WorldManager } from '../world/WorldManager'

const dt = GAME_CONFIG.FIXED_DT

describe('Escadaria Monumental Móvel (MovingStaircaseSystem)', () => {
  it('avança pelo ciclo completo (16s + 2.5s + 1.6s) alterando configurationIndex, ângulos e conexões', () => {
    expect(STAIR_CYCLE_INTERVAL_SEC).toBe(16.0)
    expect(STAIR_WARNING_DURATION_SEC).toBe(2.5)
    expect(STAIR_SHIFT_DURATION_SEC).toBe(1.6)
    const state = createInitialMovingStaircaseState()
    const wizard = createWizard(0, 0)
    const initialAngles = state.flights.map(f => f.currentAngleRad)
    const initialConnections = state.flights.map(f => f.connectedLandingIds[1])
    expect(state.configurationIndex).toBe(0)
    expect(state.phase).toBe('locked')

    // Avançar até entrar em warning (18s)
    for (let i = 0; i < Math.ceil(STAIR_CYCLE_INTERVAL_SEC / dt); i++) {
      updateMovingStaircase(state, dt, wizard)
    }
    expect(state.phase).toBe('warning')

    // Avançar 2.5s -> começa shifting
    let sawShiftStart = false
    for (let i = 0; i < Math.ceil(STAIR_WARNING_DURATION_SEC / dt) + 2; i++) {
      const res = updateMovingStaircase(state, dt, wizard)
      if (res.didStartShift) sawShiftStart = true
    }
    expect(sawShiftStart).toBe(true)
    expect(state.phase).toBe('shifting')
    expect(state.configurationIndex).toBe(1)

    // Avançar 1.5s -> finaliza shifting
    let sawShiftFinish = false
    for (let i = 0; i < Math.ceil(STAIR_SHIFT_DURATION_SEC / dt) + 2; i++) {
      const res = updateMovingStaircase(state, dt, wizard)
      if (res.didFinishShift) sawShiftFinish = true
    }
    expect(sawShiftFinish).toBe(true)
    expect(state.phase).toBe('locked')
    expect(state.flights.map(f => f.currentAngleRad)).not.toEqual(initialAngles)
    expect(state.flights.map(f => f.connectedLandingIds[1])).not.toEqual(initialConnections)
  })

  it('transporta o bruxo suavemente quando está sobre um lance de escada durante shifting', () => {
    const state = createInitialMovingStaircaseState()
    // Na config 0, o lance 2 está conectado a Leste (angle = 0, x in [135, 375], y = 0)
    const wizard = createWizard(250, 0)
    expect(triggerManualStairShift(state)).toBe(true)
    expect(state.phase).toBe('shifting')

    for (let i = 0; i < Math.ceil(STAIR_SHIFT_DURATION_SEC / dt) + 2; i++) {
      updateMovingStaircase(state, dt, wizard)
    }

    // O lance 2 girou de Leste (0) para Sul (+PI/2), levando (250, 0) para próximo de (0, 250)
    expect(wizard.position.x).toBeCloseTo(0, 0)
    expect(wizard.position.y).toBeCloseTo(250, 0)
    expect(isPointSupportedByStaircase(state, wizard.position.x, wizard.position.y)).toBe(true)
  })

  it('triggerManualStairShift inicia rotação imediatamente e interação com o pedestal funciona no WorldManager', () => {
    const world = new WorldManager('grand_staircase')
    const pedestal = world.currentRoom.props.find(p => p.kind === 'stair_control_pedestal')!
    world.wizard.position = {
      x: pedestal.bounds.x + pedestal.bounds.width / 2,
      y: pedestal.bounds.y + pedestal.bounds.height + 20,
    }
    expect(world.movingStaircase.phase).toBe('locked')
    const interaction = world.interactWithNearby()
    expect(interaction?.type).toBe('dialogue')
    expect(world.movingStaircase.phase).toBe('shifting')
    expect(world.movingStaircase.configurationIndex).toBe(1)
  })

  it('isPointSupportedByStaircase retorna true no patamar central e em escada conectada, e false no abismo', () => {
    const state = createInitialMovingStaircaseState()
    // Patamar central
    expect(isPointSupportedByStaircase(state, 0, 0)).toBe(true)
    // Sobre o lance Leste conectado na config 0
    expect(isPointSupportedByStaircase(state, 250, 0)).toBe(true)
    // No vazio do abismo (entre patamares a Oeste na config 0 e cantos)
    expect(isPointSupportedByStaircase(state, -250, 0)).toBe(false)
    expect(isPointSupportedByStaircase(state, -260, -260)).toBe(false)
  })
})
