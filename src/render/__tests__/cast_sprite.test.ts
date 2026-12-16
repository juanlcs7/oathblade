import { describe, expect, it } from 'vitest'
import {
  createWizard,
  resolveWizardVisualActionState,
  type Facing8Dir,
} from '../../core/entities/Wizard'
import { resolveCastSpriteCoord } from '../characters/WizardSpriteRenderer'
import {
  CAST_FLASH_DURATION_SEC,
  WIZARD_ANIM_CONFIG,
  WizardAnimatorController,
} from '../sprites/WizardAnimator'

describe('Cast sprite sheet integration', () => {
  it('mapeia todas as 8 direções nas linhas 0..7 e mantém o último frame (sem loop)', () => {
    const expectedOrder: Facing8Dir[] = [
      'down',
      'down_left',
      'left',
      'up_left',
      'up',
      'up_right',
      'right',
      'down_right',
    ]

    expectedOrder.forEach((dir, expectedRow) => {
      expect(resolveCastSpriteCoord(dir, 0)).toEqual({ row: expectedRow, col: 0 })
      expect(resolveCastSpriteCoord(dir, 1)).toEqual({ row: expectedRow, col: 1 })
      // Sem repetição: frameIndex >= 2 permanece travado na coluna 1 (liberação)
      expect(resolveCastSpriteCoord(dir, 2)).toEqual({ row: expectedRow, col: 1 })
      expect(resolveCastSpriteCoord(dir, 5)).toEqual({ row: expectedRow, col: 1 })
    })
  })

  it('preserva WIZARD_ANIM_CONFIG.cast (10 FPS, 2 frames) e CAST_FLASH_DURATION_SEC = 0.22 sem loop', () => {
    expect(WIZARD_ANIM_CONFIG.cast).toEqual({ frameCount: 2, fps: 10 })
    expect(CAST_FLASH_DURATION_SEC).toBe(0.22)

    const wizard = createWizard(100, 100)
    const animator = new WizardAnimatorController()

    // Início da conjuração -> coluna 0 (preparação)
    const s0 = animator.update(wizard, true, 0.016)
    expect(s0.state).toBe('cast')
    expect(s0.frameIndex).toBe(0)
    expect(resolveWizardVisualActionState(wizard, s0.state === 'cast', false)).toBe('attacking')

    // Em 0.11s (>= 0.10s a 10 FPS) -> coluna 1 (liberação)
    const s1 = animator.update(wizard, false, 0.11)
    expect(s1.state).toBe('cast')
    expect(s1.frameIndex).toBe(1)

    // Em 0.21s (antes de encerrar 0.22s) -> mantém coluna 1, NÃO retorna para coluna 0
    const s2 = animator.update(wizard, false, 0.1)
    expect(s2.state).toBe('cast')
    expect(s2.frameIndex).toBe(1)

    // Ao concluir os 0.22s -> retorna imediatamente para idle
    const afterIdle = animator.update(wizard, false, 0.03)
    expect(afterIdle.state).toBe('idle')
    expect(resolveWizardVisualActionState(wizard, afterIdle.state === 'cast', false)).toBe('idle')

    // Novo disparo enquanto se move -> retorna para run ao concluir
    wizard.velocity = { x: 140, y: 0 }
    const recast = animator.update(wizard, true, 0.016)
    expect(recast.state).toBe('cast')
    expect(recast.frameIndex).toBe(0)
    const afterWalk = animator.update(wizard, false, 0.25)
    expect(afterWalk.state).toBe('run')
    expect(resolveWizardVisualActionState(wizard, afterWalk.state === 'cast', false)).toBe('walking')
  })
})
