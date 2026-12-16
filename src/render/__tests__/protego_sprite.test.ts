import { describe, expect, it } from 'vitest'
import {
  createWizard,
  resolveWizardVisualActionState,
  type Facing8Dir,
} from '../../core/entities/Wizard'
import { resolveProtegoSpriteCoord } from '../characters/WizardSpriteRenderer'
import { WIZARD_ANIM_CONFIG, WizardAnimatorController } from '../sprites/WizardAnimator'

describe('Protego sprite sheet integration', () => {
  it('mapeia todas as 8 direções nas linhas 0..7 na ordem exata da sprite sheet', () => {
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
      expect(resolveProtegoSpriteCoord(dir, 0)).toEqual({ row: expectedRow, col: 0 })
      expect(resolveProtegoSpriteCoord(dir, 1)).toEqual({ row: expectedRow, col: 1 })
      expect(resolveProtegoSpriteCoord(dir, 2)).toEqual({ row: expectedRow, col: 0 })
      expect(resolveProtegoSpriteCoord(dir, 3)).toEqual({ row: expectedRow, col: 1 })
    })
  })

  it('anima os 2 frames do escudo em loop a 4 FPS e retorna imediatamente ao estado anterior ao desativar', () => {
    expect(WIZARD_ANIM_CONFIG.shield).toEqual({ frameCount: 2, fps: 4 })

    const wizard = createWizard(100, 100)
    const animator = new WizardAnimatorController()

    // Ativa Protego
    wizard.shieldActive = true
    const s0 = animator.update(wizard, false, 0.01)
    expect(s0.state).toBe('shield')
    expect(s0.frameIndex).toBe(0)
    expect(resolveWizardVisualActionState(wizard, false, false)).toBe('shielding')

    // Após 0.26s (1/4s = 0.25s a 4 FPS) avança para frame 1
    const s1 = animator.update(wizard, false, 0.26)
    expect(s1.state).toBe('shield')
    expect(s1.frameIndex).toBe(1)

    // Após mais 0.25s volta em loop para frame 0
    const s2 = animator.update(wizard, false, 0.25)
    expect(s2.state).toBe('shield')
    expect(s2.frameIndex).toBe(0)

    // Desativa Protego -> retorno imediato para idle
    wizard.shieldActive = false
    const afterIdle = animator.update(wizard, false, 0.016)
    expect(afterIdle.state).toBe('idle')
    expect(resolveWizardVisualActionState(wizard, false, false)).toBe('idle')

    // Desativar Protego em movimento -> retorno imediato para walking/run
    wizard.velocity = { x: 120, y: 0 }
    const afterWalk = animator.update(wizard, false, 0.016)
    expect(afterWalk.state).toBe('run')
    expect(resolveWizardVisualActionState(wizard, false, false)).toBe('walking')
  })
})
