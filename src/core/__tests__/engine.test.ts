import { describe, expect, it, vi } from 'vitest'
import { Camera2D, computeAdaptiveZoom } from '../engine/Camera2D'
import { SimulationClock } from '../engine/SimulationClock'
import { GAME_CONFIG } from '../../shared/types'

const { FIXED_DT } = GAME_CONFIG

describe('SimulationClock', () => {
  it('executa dois ticks numerados em 1/30 s', () => {
    const clock = new SimulationClock()
    const onTick = vi.fn()
    expect(clock.advance(1 / 30, onTick)).toBeCloseTo(0)
    expect(onTick.mock.calls).toEqual([[FIXED_DT, 1], [FIXED_DT, 2]])
    expect(clock.tickCount).toBe(2)
    expect(clock.elapsedTime).toBe(2 * FIXED_DT)
  })

  it('limita um pico de 5 s a seis ticks e descarta o excedente', () => {
    const clock = new SimulationClock()
    const onTick = vi.fn()
    expect(clock.advance(5, onTick)).toBeCloseTo(0)
    clock.advance(0, onTick)
    expect(onTick).toHaveBeenCalledTimes(6)
    expect(clock.tickCount).toBe(6)
    expect(clock.elapsedTime).toBeCloseTo(0.1)
  })

  it('preserva a fração entre frames, inclusive durante um pico', () => {
    const clock = new SimulationClock()
    const onTick = vi.fn()
    expect(clock.advance(FIXED_DT / 2, onTick)).toBeCloseTo(0.5)
    expect(onTick).not.toHaveBeenCalled()
    expect(clock.advance(5, onTick)).toBeCloseTo(0.5)
    expect(clock.advance(FIXED_DT / 2, onTick)).toBeCloseTo(0)
    expect(clock.tickCount).toBe(7)
  })
})

describe('Camera2D', () => {
  it.each([
    [390, 844, 0.82], [768, 1024, 0.92], [1280, 720, 1],
  ])('define o zoom de %i × %i como %f', (width, height, expected) => {
    expect(computeAdaptiveZoom({ width, height })).toBe(expected)
  })

  it('centraliza a câmera e inverte a projeção com posição e zoom não triviais', () => {
    const camera = new Camera2D({ width: 390, height: 844 })
    camera.position = { x: -83, y: 47.5 }
    expect(camera.worldToScreen(camera.position)).toEqual({ x: 195, y: 422 })
    const point = { x: 81.25, y: -57 }
    const result = camera.screenToWorld(camera.worldToScreen(point))
    expect(result.x).toBeCloseTo(point.x, 10)
    expect(result.y).toBeCloseTo(point.y, 10)
  })

  it('amortece posição e zoom pelo tempo transcorrido após redimensionar', () => {
    const whole = new Camera2D({ width: 390, height: 844 })
    const split = new Camera2D(whole.viewport)
    for (const camera of [whole, split]) {
      camera.setViewport({ width: 1280, height: 720 })
      camera.target = { x: 18, y: -32 }
      expect(camera.zoom).toBe(0.82)
      expect(camera.targetZoom).toBe(1)
    }
    whole.update(2 * FIXED_DT)
    split.update(FIXED_DT)
    split.update(FIXED_DT)
    expect(whole.zoom).toBeGreaterThan(0.82)
    expect(whole.zoom).toBeLessThan(1)
    expect(whole.position.x).toBeGreaterThan(0)
    expect(whole.position.x).toBeLessThan(18)
    expect(split.position.x).toBeCloseTo(whole.position.x, 12)
    expect(split.position.y).toBeCloseTo(whole.position.y, 12)
    expect(split.zoom).toBeCloseTo(whole.zoom, 12)
  })
})
