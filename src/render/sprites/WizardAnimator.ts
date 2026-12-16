import type { WizardState } from '../../core/entities/Wizard'

export type WizardAnimState = 'idle' | 'run' | 'cast' | 'shield' | 'dash'

export interface WizardAnimationSnapshot {
  state: WizardAnimState
  frameIndex: number
  flipX: boolean
  castFlashRemaining: number
}

export const CAST_FLASH_DURATION_SEC = 0.22

export const WIZARD_ANIM_CONFIG: Record<WizardAnimState, { frameCount: number; fps: number }> = {
  idle: { frameCount: 2, fps: 2.8 },
  run: { frameCount: 4, fps: 8 },
  cast: { frameCount: 2, fps: 10 },
  shield: { frameCount: 2, fps: 4 },
  dash: { frameCount: 1, fps: 1 },
}

export function resolveWizardAnimState(
  wizard: Pick<WizardState, 'dashTimer' | 'shieldActive' | 'velocity'>,
  recentCastTimer: number,
): WizardAnimState {
  if (wizard.dashTimer > 0) return 'dash'
  if (wizard.shieldActive) return 'shield'
  if (recentCastTimer > 0) return 'cast'
  if (Math.hypot(wizard.velocity.x, wizard.velocity.y) > 18) return 'run'
  return 'idle'
}

export class WizardAnimatorController {
  private state: WizardAnimState = 'idle'
  private elapsed = 0
  private castFlashRemaining = 0

  reset(): void {
    this.state = 'idle'
    this.elapsed = 0
    this.castFlashRemaining = 0
  }

  update(
    wizard: Pick<WizardState, 'dashTimer' | 'shieldActive' | 'velocity' | 'facingAngle'>,
    justCastSpellOrSpark: boolean,
    dt: number,
  ): WizardAnimationSnapshot {
    const step = Number.isFinite(dt) && dt > 0 ? dt : 0
    if (justCastSpellOrSpark) {
      this.castFlashRemaining = CAST_FLASH_DURATION_SEC
    } else {
      this.castFlashRemaining = Math.max(0, this.castFlashRemaining - step)
    }

    const nextState = resolveWizardAnimState(wizard, this.castFlashRemaining)
    if (nextState !== this.state || (justCastSpellOrSpark && nextState === 'cast')) {
      this.state = nextState
      this.elapsed = 0
    } else {
      this.elapsed += step
    }

    const { frameCount, fps } = WIZARD_ANIM_CONFIG[this.state]
    const rawFrame = Math.floor(this.elapsed * fps)
    const frameIndex =
      frameCount <= 1
        ? 0
        : this.state === 'cast'
          ? Math.min(frameCount - 1, rawFrame)
          : rawFrame % frameCount
    const flipX = Math.cos(wizard.facingAngle) < -0.15

    return {
      state: this.state,
      frameIndex,
      flipX,
      castFlashRemaining: this.castFlashRemaining,
    }
  }
}
