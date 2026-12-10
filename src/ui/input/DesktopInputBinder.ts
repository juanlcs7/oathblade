import type { Camera2D } from '../../core/engine/Camera2D'
import type { InputAccumulator } from '../../core/input/InputAccumulator'
import type { InputAction } from '../../core/input/InputState'
import type { Vector2D } from '../../shared/types'

const movement = new Set(['KeyA', 'KeyD', 'KeyW', 'KeyS', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'])
const actions = new Map<string, InputAction>([
  ['Space', 'dash'],
  ['KeyJ', 'primary'],
  ['ShiftLeft', 'shield'],
  ['KeyK', 'shield'],
  ['KeyQ', 'spell1'], ['Digit1', 'spell1'],
  ['KeyE', 'spell2'], ['Digit2', 'spell2'],
  ['KeyR', 'spell3'], ['Digit3', 'spell3'],
  ['KeyF', 'spell4'], ['Digit4', 'spell4'],
  ['KeyX', 'ultimate'],
  ['Enter', 'interact'],
])

function isEditableElement(target: EventTarget | null): boolean {
  if (!(target instanceof Element)) return false
  const tag = target.tagName
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (target as HTMLElement).isContentEditable
}

export class DesktopInputBinder {
  private readonly keys = new Set<string>()
  private pointer: Vector2D | null = null
  private mouseButtons = 0

  constructor(private readonly canvas: HTMLCanvasElement, private readonly input: InputAccumulator) {}

  private keyboard = (event: KeyboardEvent) => {
    const down = event.type === 'keydown'
    if (isEditableElement(event.target)) return
    const action = actions.get(event.code)
    if (!action && !movement.has(event.code)) return
    if (down && (event.metaKey || event.ctrlKey || event.altKey || event.repeat)) return
    const inDialog = event.target instanceof Element && !!event.target.closest('dialog[open]')
    const buttonActivation = event.target instanceof HTMLButtonElement && ['Enter', 'Space'].includes(event.code)
    if (down && (inDialog || buttonActivation)) return
    if (!inDialog && !buttonActivation) event.preventDefault()
    if (action) {
      this.input.setAction(action, down)
      return
    }
    if (down) this.keys.add(event.code)
    else this.keys.delete(event.code)
    const active = (a: string, b: string) => Number(this.keys.has(a) || this.keys.has(b))
    this.input.setMove({
      x: active('KeyD', 'ArrowRight') - active('KeyA', 'ArrowLeft'),
      y: active('KeyS', 'ArrowDown') - active('KeyW', 'ArrowUp'),
    })
  }

  private pointerEvent = (event: PointerEvent) => {
    const onCanvas = event.target === this.canvas && event.pointerType === 'mouse'
    if (onCanvas) {
      const rect = this.canvas.getBoundingClientRect()
      this.pointer = { x: event.clientX - rect.left, y: event.clientY - rect.top }
    } else if (event.type === 'pointerdown') {
      this.clearPointer()
    }
    if (event.pointerType !== 'mouse') return
    // Inclui mudanças de botão durante acordes esquerdo + direito (pointermove).
    this.mouseButtons &= event.buttons
    if (onCanvas && event.button >= 0) this.mouseButtons |= event.buttons
    this.input.setAction('primary', Boolean(this.mouseButtons & 1))
    this.input.setAction('shield', Boolean(this.mouseButtons & 2))
  }

  private clearPointer = () => {
    this.pointer = null
    this.input.setAim(null)
  }

  reset = (): void => {
    this.keys.clear()
    this.pointer = null
    this.mouseButtons = 0
    this.input.reset('desktop')
  }

  private contextMenu = (event: MouseEvent) => event.preventDefault()

  attach(): void {
    window.addEventListener('keydown', this.keyboard)
    window.addEventListener('keyup', this.keyboard)
    for (const event of ['pointerdown', 'pointerup', 'pointermove'] as const) {
      window.addEventListener(event, this.pointerEvent, true)
    }
    window.addEventListener('blur', this.reset)
    document.addEventListener('visibilitychange', this.reset)
    this.canvas.addEventListener('pointercancel', this.reset)
    this.canvas.addEventListener('pointerleave', this.clearPointer)
    this.canvas.addEventListener('contextmenu', this.contextMenu)
  }

  detach(): void {
    window.removeEventListener('keydown', this.keyboard)
    window.removeEventListener('keyup', this.keyboard)
    for (const event of ['pointerdown', 'pointerup', 'pointermove'] as const) {
      window.removeEventListener(event, this.pointerEvent, true)
    }
    window.removeEventListener('blur', this.reset)
    document.removeEventListener('visibilitychange', this.reset)
    this.canvas.removeEventListener('pointercancel', this.reset)
    this.canvas.removeEventListener('pointerleave', this.clearPointer)
    this.canvas.removeEventListener('contextmenu', this.contextMenu)
    this.reset()
  }

  consumeTick = (camera: Camera2D, position: Vector2D) => {
    const world = this.pointer && camera.screenToWorld(this.pointer)
    this.input.setAim(world && { x: world.x - position.x, y: world.y - position.y })
    return this.input.consumeTickFrame()
  }
}
