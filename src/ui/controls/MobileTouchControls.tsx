import { useEffect, useRef, useState, type PointerEvent } from 'react'
import type { InputAccumulator } from '../../core/input/InputAccumulator'
import { spellActions, type InputAction } from '../../core/input/InputState'
import type { Vector2D } from '../../shared/types'
import type { LocationInfo } from '../../render/EngineRunner'
import { SpellLabel } from '../hud/SpellLabel'
import { SPELLS, type SpellId } from '../../core/combat/Spells'
import { ULTIMATE_CATALOG, type UltimateId } from '../../core/combat/UltimateSystem'

const RADIUS = 56
const DEADZONE = 0.12
const DRAG_THRESHOLD = 14
const buttons: { action: InputAction; label: string; text: string }[] = [
  { action: 'primary', label: 'Faísca Arcana', text: 'Faísca' },
  { action: 'shield', label: 'Escudo / Parry', text: 'Escudo' },
  ...spellActions.map((action, i) => ({ action, label: `Feitiço ${i + 1}`, text: ['Q', 'E', 'R', 'F'][i] })),
  { action: 'dash', label: 'Esquiva', text: 'Esquiva' },
  { action: 'ultimate', label: 'Especial', text: 'Especial' },
]

type Control = InputAction | 'stick'
interface Gesture {
  control: Control
  origin: Vector2D
  element: HTMLElement
  aim: Vector2D | null
  immediateSpell: boolean
}
const isSpell = (control: Control) => control.startsWith('spell')
const aims = (control: Control) => control === 'primary' || isSpell(control)

export function MobileTouchControls({ input, slots, comboReadySpells = [], magic, specialCharge, equippedUltimate, clashActive }: {
  input: InputAccumulator; slots: LocationInfo['spellSlots']; comboReadySpells?: readonly SpellId[]; magic: number; specialCharge: number; equippedUltimate: UltimateId; clashActive: boolean
}) {
  const gestures = useRef(new Map<number, Gesture>())
  const [stick, setStick] = useState<{ origin: Vector2D; offset: Vector2D } | null>(null)
  const [buttonAngles, setButtonAngles] = useState(new Map<Control, number | null>())

  useEffect(() => {
    const active = gestures.current
    function reset() {
      for (const [id, gesture] of active) {
        if (gesture.element.hasPointerCapture(id)) gesture.element.releasePointerCapture(id)
      }
      active.clear()
      input.reset('touch')
      setStick(null)
      setButtonAngles(new Map())
    }
    window.addEventListener('blur', reset)
    window.addEventListener('resize', reset)
    document.addEventListener('visibilitychange', reset)
    return () => {
      window.removeEventListener('blur', reset)
      window.removeEventListener('resize', reset)
      document.removeEventListener('visibilitychange', reset)
      reset()
    }
  }, [input])

  function refreshButtons() {
    const angles = new Map<Control, number | null>()
    for (const { control, aim } of gestures.current.values()) {
      if (control !== 'stick') angles.set(control, aim ? Math.atan2(aim.y, aim.x) : null)
    }
    setButtonAngles(angles)
  }

  function start(event: PointerEvent<HTMLElement>, control: Control) {
    if (event.button !== 0) return
    for (const gesture of gestures.current.values()) if (gesture.control === control) return
    event.preventDefault()
    event.currentTarget.setPointerCapture(event.pointerId)
    const origin = { x: event.clientX, y: event.clientY }
    const immediateSpell = clashActive && isSpell(control)
    gestures.current.set(event.pointerId, { control, origin, aim: null, element: event.currentTarget, immediateSpell })
    if (control === 'stick') {
      const zone = event.currentTarget.getBoundingClientRect()
      setStick({ origin: { x: origin.x - zone.left, y: origin.y - zone.top }, offset: { x: 0, y: 0 } })
    } else {
      if (aims(control)) input.setAim(null, 'touch')
      if (!isSpell(control) || immediateSpell) input.setAction(control, true, 'touch')
      refreshButtons()
    }
  }

  function move(event: PointerEvent<HTMLElement>) {
    const gesture = gestures.current.get(event.pointerId)
    if (!gesture) return
    const x = event.clientX - gesture.origin.x
    const y = event.clientY - gesture.origin.y
    const distance = Math.hypot(x, y)
    if (gesture.control === 'stick') {
      const scale = Math.min(1, distance / RADIUS)
      const strength = Math.max(0, (scale - DEADZONE) / (1 - DEADZONE))
      const nx = distance ? x / distance : 0
      const ny = distance ? y / distance : 0
      input.setMove({ x: nx * strength, y: ny * strength }, 'touch')
      const offset = { x: nx * scale * RADIUS, y: ny * scale * RADIUS }
      setStick(previous => previous && { ...previous, offset })
    } else if (aims(gesture.control)) {
      gesture.aim = distance > DRAG_THRESHOLD ? { x: x / distance, y: y / distance } : null
      input.setAim(gesture.aim, 'touch')
      refreshButtons()
    }
  }

  function end(event: PointerEvent<HTMLElement>) {
    const gesture = gestures.current.get(event.pointerId)
    if (!gesture) return
    const { control } = gesture
    const completed = event.type === 'pointerup'
    if (completed && aims(control)) move(event)
    gestures.current.delete(event.pointerId)
    if (control === 'stick') {
      input.setMove({ x: 0, y: 0 }, 'touch')
      setStick(null)
    } else {
      // Confirma feitiços na soltura para distinguir toque de arraste.
      if (completed && isSpell(control) && !gesture.immediateSpell) input.setAction(control, true, 'touch')
      if (completed && aims(control)) input.finishTouchAim(control)
      input.setAction(control, false, 'touch')
      if (aims(control)) {
        let remainingAim: Vector2D | null = null
        for (const other of gestures.current.values()) if (aims(other.control)) remainingAim = other.aim
        input.setAim(remainingAim, 'touch')
      }
    }
    if (gesture.element.hasPointerCapture(event.pointerId)) gesture.element.releasePointerCapture(event.pointerId)
    if (control !== 'stick') refreshButtons()
  }

  const handlers = { onPointerMove: move, onPointerUp: end, onPointerCancel: end, onLostPointerCapture: end }
  return (
    <div className="touch-controls" onContextMenu={event => event.preventDefault()}>
      <div className="joystick-zone" aria-label="Joystick de movimento" role="region"
        onPointerDown={event => start(event, 'stick')} {...handlers}>
        {stick && <div className="joystick-base" style={{ left: stick.origin.x, top: stick.origin.y }}>
          <span style={{ translate: `${stick.offset.x}px ${stick.offset.y}px` }} />
        </div>}
      </div>
      <div className="action-arc" role="group" aria-label="Ações do bruxo">
        {buttons.map(({ action, label, text }) => {
          const slot = isSpell(action) ? slots[Number(action.slice(-1)) - 1] : undefined
          const ultDef = ULTIMATE_CATALOG[equippedUltimate]
          const name = slot
            ? `${SPELLS[slot.id].name} · ${SPELLS[slot.id].magicCost} de magia`
            : action === 'ultimate'
              ? `${ultDef.name} (${specialCharge >= 100 ? 'Pronto' : Math.floor(specialCharge) + '%'})`
              : label
          const displayText =
            action === 'ultimate' && specialCharge >= 100 ? ultDef.shortName : text
          const isCombo = Boolean(slot && comboReadySpells.includes(slot.id))
          return (
          <button type="button" key={action} className={`action-button action-${action}${isCombo ? ' combo-ready' : ''}`}
            style={slot ? { borderColor: SPELLS[slot.id].color } : undefined}
            data-ready={action === 'ultimate' && specialCharge >= 100} data-held={buttonAngles.has(action)} aria-label={name} title={name}
            onPointerDown={event => start(event, action)} {...handlers}
            onClick={event => {
              if (event.detail !== 0) return
              input.setAction(action, true, 'touch')
              input.setAction(action, false, 'touch')
            }}>
            {isCombo && <span className="combo-badge">COMBO!</span>}
            {action === 'primary' && <span aria-hidden="true">✧</span>}
            {slot ? <SpellLabel {...slot} magic={magic} /> : displayText}
            {buttonAngles.get(action) != null && <i aria-hidden="true" className="touch-aim"
              style={{ transform: `rotate(${buttonAngles.get(action)}rad)` }} />}
          </button>
        )})}
      </div>
    </div>
  )
}
