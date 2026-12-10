import { describe, expect, it } from 'vitest'
import {
  advanceDayNightTime,
  DEFAULT_DAY_CYCLE_DURATION_SEC,
  evaluateDayNightSnapshot,
  INITIAL_WORLD_TIME_NORMALIZED,
} from '../world/DayNightCycleSystem'
import { WorldManager } from '../world/WorldManager'
import { getRoomVisualTheme } from '../../render/tiles/RoomThemeConfig'

describe('Ciclo Rotacional Dia & Noite e Abertura Arquitetônica', () => {
  it('evaluateDayNightSnapshot classifica corretamente Amanhecer, Dia, Entardecer e Noite', () => {
    const dawn = evaluateDayNightSnapshot(0.26)
    expect(dawn.phase).toBe('dawn')
    expect(dawn.phaseLabel).toBe('Amanhecer')

    const day = evaluateDayNightSnapshot(0.50)
    expect(day.phase).toBe('day')
    expect(day.phaseLabel).toBe('Dia')
    expect(day.clockLabel).toBe('12:00')
    expect(day.starAlpha).toBe(0)
    expect(day.sunProgress).toBeGreaterThan(0)
    expect(day.moonProgress).toBe(-1)

    const dusk = evaluateDayNightSnapshot(0.75)
    expect(dusk.phase).toBe('dusk')
    expect(dusk.phaseLabel).toBe('Entardecer')
    expect(dusk.clockLabel).toBe('18:00')

    const night = evaluateDayNightSnapshot(0.95)
    expect(night.phase).toBe('night')
    expect(night.phaseLabel).toBe('Noite')
    expect(night.starAlpha).toBeGreaterThan(0.5)
    expect(night.artificialLightBoost).toBeGreaterThan(1.5)
    expect(night.sunProgress).toBe(-1)
    expect(night.moonProgress).toBeGreaterThanOrEqual(0)
  })

  it('advanceDayNightTime avança continuamente e faz wrap-around limpo ao ultrapassar 1.0', () => {
    const next = advanceDayNightTime(0.95, 36, DEFAULT_DAY_CYCLE_DURATION_SEC) // +0.1 -> 0.05
    expect(next).toBeCloseTo(0.05, 6)
    expect(next).toBeGreaterThanOrEqual(0)
    expect(next).toBeLessThan(1)
  })

  it('WorldManager.cycleNextDayPhase alterna pelos 4 períodos sem alterar posição ou atributos do bruxo', () => {
    const world = new WorldManager('central_courtyard')
    expect(world.worldTimeNormalized).toBe(INITIAL_WORLD_TIME_NORMALIZED)
    expect(world.dayNightSnapshot.phase).toBe('day')

    const startPos = { ...world.wizard.position }
    const startPc = world.wizard.computedStats.combatPower

    const p1 = world.cycleNextDayPhase()
    expect(p1.phase).toBe('dusk')
    const p2 = world.cycleNextDayPhase()
    expect(p2.phase).toBe('night')
    const p3 = world.cycleNextDayPhase()
    expect(p3.phase).toBe('dawn')
    const p4 = world.cycleNextDayPhase()
    expect(p4.phase).toBe('day')

    expect(world.wizard.position).toEqual(startPos)
    expect(world.wizard.computedStats.combatPower).toBe(startPc)

    // Confirma classificação de abertura arquitetônica nas salas representativas
    expect(getRoomVisualTheme('castle_grounds').enclosureKind).toBe('open_exterior')
    expect(getRoomVisualTheme('central_courtyard').enclosureKind).toBe('open_courtyard')
    expect(getRoomVisualTheme('great_hall').enclosureKind).toBe('windowed_interior')
    expect(getRoomVisualTheme('dormitory_viperion').enclosureKind).toBe('subterranean_aquatic')
  })
})
