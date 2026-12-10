import type { Vector2D } from '../../shared/types'
import type { InputAction, PlayerInputFrame } from './InputState'

type Source = 'desktop' | 'touch'

function deviceState() {
  return {
    move: { x: 0, y: 0 },
    aim: null as Vector2D | null,
    held: new Set<InputAction>(),
    pending: new Set<InputAction>(),
    presses: 0,
  }
}

export class InputAccumulator {
  private devices = { desktop: deviceState(), touch: deviceState() }
  // Um gesto pode terminar entre ticks. Preserva a mira do disparo até o consumo.
  private releasedAim: Vector2D | null | undefined

  setMove(move: Vector2D, source: Source = 'desktop'): void {
    this.devices[source].move = { ...move }
  }

  setAim(direction: Vector2D | null, source: Source = 'desktop'): void {
    const length = direction && Math.hypot(direction.x, direction.y)
    this.devices[source].aim = direction && length
      ? { x: direction.x / length, y: direction.y / length } : null
  }

  setAction(action: InputAction, pressed: boolean, source: Source = 'desktop'): void {
    const device = this.devices[source]
    if (pressed) {
      if (!this.devices.desktop.held.has(action) && !this.devices.touch.held.has(action)) {
        device.pending.add(action)
        if (action === 'primary' || action.startsWith('spell')) device.presses++
      }
      device.held.add(action)
    } else {
      device.held.delete(action)
    }
  }

  finishTouchAim(action: InputAction): void {
    if (this.devices.touch.pending.has(action)) this.releasedAim = this.devices.touch.aim
  }

  triggerInteract(): void {
    this.devices.touch.pending.add('interact')
  }

  reset(source: Source): void {
    this.devices[source] = deviceState()
    if (source === 'touch') this.releasedAim = undefined
  }

  consumeTickFrame(): PlayerInputFrame {
    const { desktop, touch } = this.devices
    const pressed = (action: InputAction) => desktop.pending.has(action) || touch.pending.has(action)
    const held = (action: InputAction) => desktop.held.has(action) || touch.held.has(action)
    const x = desktop.move.x + touch.move.x
    const y = desktop.move.y + touch.move.y
    const scale = Math.max(1, Math.hypot(x, y))
    const aim = this.releasedAim === undefined ? touch.aim ?? desktop.aim : this.releasedAim
    const frame: PlayerInputFrame = {
      move: { x: x / scale, y: y / scale },
      aimDirection: aim && { ...aim },
      primaryAttackHeld: held('primary') || pressed('primary'),
      shieldHeld: held('shield'),
      shieldJustPressed: pressed('shield'),
      dashJustPressed: pressed('dash'),
      interactJustPressed: pressed('interact'),
      spellJustPressed: [pressed('spell1'), pressed('spell2'), pressed('spell3'), pressed('spell4')],
      ultimateJustPressed: pressed('ultimate'),
      strugglePresses: desktop.presses + touch.presses,
    }
    desktop.pending.clear()
    desktop.presses = touch.presses = 0
    touch.pending.clear()
    this.releasedAim = undefined
    return frame
  }
}
