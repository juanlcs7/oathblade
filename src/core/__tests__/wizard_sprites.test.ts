import { describe, expect, it } from 'vitest'
import { createWizard } from '../entities/Wizard'
import {
  getSpriteMatrixDimensions,
  getWizardSpriteFrame,
  WIZARD_SPRITE_HEIGHT,
  WIZARD_SPRITE_MATRICES,
  WIZARD_SPRITE_WIDTH,
} from '../../render/sprites/PixelSpriteAtlas'
import {
  CAST_FLASH_DURATION_SEC,
  resolveWizardAnimState,
  WIZARD_ANIM_CONFIG,
  WizardAnimatorController,
  type WizardAnimState,
} from '../../render/sprites/WizardAnimator'

describe('WizardAnimator', () => {
  it('resolve corretamente a prioridade de estados: idle, run, cast, shield e dash', () => {
    const wizard = createWizard(0, 0)

    // Parado -> idle
    expect(resolveWizardAnimState(wizard, 0)).toBe('idle')

    // Movendo acima do limiar -> run
    wizard.velocity = { x: 120, y: 0 }
    expect(resolveWizardAnimState(wizard, 0)).toBe('run')

    // Após disparo -> cast (prioridade sobre run)
    expect(resolveWizardAnimState(wizard, 0.15)).toBe('cast')

    // Com escudo ativo -> shield (prioridade sobre cast e run)
    wizard.shieldActive = true
    expect(resolveWizardAnimState(wizard, 0.15)).toBe('shield')

    // Durante dash -> dash (maior prioridade)
    wizard.dashTimer = 0.12
    expect(resolveWizardAnimState(wizard, 0.15)).toBe('dash')
  })

  it('cicla frameIndex em run entre 0, 1, 2, 3 e volta para 0, além de controlar castFlash e flipX', () => {
    const wizard = createWizard(0, 0)
    const animator = new WizardAnimatorController()

    // Disparo ativa cast por 0.22s e retorna a idle após expirar
    const castSnap = animator.update(wizard, true, 0.01)
    expect(castSnap.state).toBe('cast')
    expect(castSnap.castFlashRemaining).toBeCloseTo(CAST_FLASH_DURATION_SEC)

    const backToIdle = animator.update(wizard, false, 0.25)
    expect(backToIdle.state).toBe('idle')
    expect(backToIdle.castFlashRemaining).toBe(0)

    // Caminhada (8 fps -> 0.125s por quadro)
    wizard.velocity = { x: 200, y: 0 }
    wizard.facingAngle = 0
    const f0 = animator.update(wizard, false, 0.01)
    expect(f0).toMatchObject({ state: 'run', frameIndex: 0, flipX: false })

    const f1 = animator.update(wizard, false, 0.125)
    expect(f1).toMatchObject({ state: 'run', frameIndex: 1, flipX: false })

    const f2 = animator.update(wizard, false, 0.125)
    expect(f2).toMatchObject({ state: 'run', frameIndex: 2, flipX: false })

    const f3 = animator.update(wizard, false, 0.125)
    expect(f3).toMatchObject({ state: 'run', frameIndex: 3, flipX: false })

    // Volta para o frame 0 e valida flipX ao olhar para a esquerda
    wizard.facingAngle = Math.PI
    const fWrap = animator.update(wizard, false, 0.125)
    expect(fWrap).toMatchObject({ state: 'run', frameIndex: 0, flipX: true })
  })
})

describe('PixelSpriteAtlas', () => {
  it('mantém todas as matrizes com 20x24 pixels exatos e mais de 80 pixels visíveis', () => {
    const states = Object.keys(WIZARD_ANIM_CONFIG) as WizardAnimState[]
    for (const state of states) {
      const matrices = WIZARD_SPRITE_MATRICES[state]
      expect(matrices).toHaveLength(WIZARD_ANIM_CONFIG[state].frameCount)
      for (let i = 0; i < matrices.length; i++) {
        const matrix = matrices[i]
        expect(matrix).toHaveLength(WIZARD_SPRITE_HEIGHT)
        for (const row of matrix) {
          expect(row).toHaveLength(WIZARD_SPRITE_WIDTH)
        }
        const dims = getSpriteMatrixDimensions(state, i)
        expect(dims.width).toBe(20)
        expect(dims.height).toBe(24)
        expect(dims.nonEmptyPixels).toBeGreaterThan(80)
      }
    }
  })

  it('retorna null de forma segura sem document no ambiente Node/Vitest', () => {
    expect(() => getWizardSpriteFrame('idle', 0, '#38bdf8')).not.toThrow()
    expect(getWizardSpriteFrame('idle', 0, '#38bdf8')).toBeNull()
  })
})
