import { describe, expect, it } from 'vitest'
import { ProceduralAudioEngine } from '../../audio/ProceduralAudioEngine'
import { projectPointToMinimap } from '../../render/MinimapRenderer'

describe('ProceduralAudioEngine (fallback sem AudioContext)', () => {
  it('executa playCombatEvent, playUiCue e toggleMute sem lançar exceções', () => {
    const audio = new ProceduralAudioEngine()
    expect(audio.isMuted()).toBe(false)
    expect(audio.unlockAudio()).toBe(false)

    expect(() => {
      audio.playCombatEvent({ type: 'arcane_spark', position: { x: 0, y: 0 } })
      audio.playCombatEvent({ type: 'spell_cast', spell: 'ignis', position: { x: 0, y: 0 } })
      audio.playCombatEvent({ type: 'cone_wave', spell: 'glacius', position: { x: 0, y: 0 } })
      audio.playCombatEvent({ type: 'beam_fire', spell: 'fulmen', position: { x: 0, y: 0 } })
      audio.playCombatEvent({ type: 'hit', amount: 25, isCritical: false, position: { x: 0, y: 0 } })
      audio.playCombatEvent({ type: 'hit', amount: 52, isCritical: true, position: { x: 0, y: 0 } })
      audio.playCombatEvent({ type: 'parry', position: { x: 0, y: 0 } })
      audio.playCombatEvent({ type: 'guard_break', position: { x: 0, y: 0 } })
      audio.playCombatEvent({ type: 'shield_shatter', position: { x: 0, y: 0 } })
      audio.playCombatEvent({ type: 'elemental_reaction', reaction: 'shatter', position: { x: 0, y: 0 } })
      audio.playCombatEvent({ type: 'ultimate_beam', position: { x: 0, y: 0 } })
      audio.playCombatEvent({ type: 'boss_enrage', position: { x: 0, y: 0 } })
      audio.playCombatEvent({ type: 'fast_travel', position: { x: 0, y: 0 } })
      audio.playUiCue('upgrade')
      audio.playUiCue('quest_claim')
      audio.playUiCue('fast_travel')
      audio.playUiCue('button')
    }).not.toThrow()

    expect(audio.toggleMute()).toBe(true)
    expect(audio.isMuted()).toBe(true)
    expect(audio.toggleMute()).toBe(false)
    expect(audio.isMuted()).toBe(false)

    audio.setMuted(true)
    expect(audio.isMuted()).toBe(true)
  })
})

describe('MinimapRenderer - projectPointToMinimap', () => {
  it.each([
    { minimapSize: { width: 96, height: 72 }, padding: 4 },
    { minimapSize: { width: 124, height: 92 }, padding: 4 },
  ])('mapeia (0, 0) e (roomWidth, roomHeight) para as bordas internas exatas de $minimapSize.width x $minimapSize.height', ({ minimapSize, padding }) => {
    const roomSize = { width: 1600, height: 1200 }

    const topLeft = projectPointToMinimap({ x: 0, y: 0 }, roomSize, minimapSize, padding)
    expect(topLeft).toEqual({ x: padding, y: padding })

    const bottomRight = projectPointToMinimap({ x: roomSize.width, y: roomSize.height }, roomSize, minimapSize, padding)
    expect(bottomRight).toEqual({
      x: minimapSize.width - padding,
      y: minimapSize.height - padding,
    })

    // Pontos fora da sala são limitados às bordas internas sem estourar o minimapa.
    const clampedMin = projectPointToMinimap({ x: -300, y: -150 }, roomSize, minimapSize, padding)
    expect(clampedMin).toEqual({ x: padding, y: padding })

    const clampedMax = projectPointToMinimap({ x: 2500, y: 1900 }, roomSize, minimapSize, padding)
    expect(clampedMax).toEqual({
      x: minimapSize.width - padding,
      y: minimapSize.height - padding,
    })
  })

  it('projeta o centro (0, 0) de salas centradas exatamente no centro do minimapa', () => {
    const roomSize = { width: 1600, height: 1200 }
    const minimapSize = { width: 124, height: 92 }
    const center = projectPointToMinimap(
      { x: 0, y: 0 },
      roomSize,
      minimapSize,
      4,
      { x: -roomSize.width / 2, y: -roomSize.height / 2 },
    )
    expect(center).toEqual({ x: 62, y: 46 })
  })
})
