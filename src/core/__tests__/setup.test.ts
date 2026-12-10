import { describe, expect, it } from 'vitest'
import { GAME_CONFIG } from '../../shared/types'
import { classifyViewport } from '../version'

describe('Configuração da engine', () => {
  it('usa um passo fixo de 1/60 de segundo', () => {
    expect(GAME_CONFIG.TARGET_FPS).toBe(60)
    expect(GAME_CONFIG.FIXED_DT).toBe(1 / 60)
  })

  it.each([
    [390, 'mobile'],
    [767, 'mobile'],
    [768, 'tablet'],
    [800, 'tablet'],
    [1023, 'tablet'],
    [1024, 'desktop'],
    [1280, 'desktop'],
  ] as const)('classifica a largura %i como %s', (width, profile) => {
    expect(classifyViewport(width)).toBe(profile)
  })
})
