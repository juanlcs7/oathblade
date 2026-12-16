import type { Rect } from '../../shared/types'
import type { WizardState } from '../entities/Wizard'

export const STAIR_CYCLE_INTERVAL_SEC = 16.0
export const STAIR_WARNING_DURATION_SEC = 2.5
export const STAIR_SHIFT_DURATION_SEC = 1.6

export type StairFlightState = 'locked' | 'warning' | 'shifting'

export interface StairLanding {
  id: 'center_hub' | 'north_landing' | 'east_landing' | 'south_landing' | 'west_landing'
  label: string
  bounds: Rect
}

export interface MovingStairFlight {
  id: string
  pivotX: number
  pivotY: number
  innerRadius: number
  length: number
  width: number
  currentAngleRad: number
  fromAngleRad: number
  targetAngleRad: number
  connectedLandingIds: [StairLanding['id'], StairLanding['id']]
  state: StairFlightState
  shiftProgress: number
}

export interface MovingStaircaseState {
  configurationIndex: 0 | 1 | 2
  phase: StairFlightState
  phaseTimerSec: number
  landings: StairLanding[]
  flights: MovingStairFlight[]
}

const CARDINAL_ANGLES: Record<Exclude<StairLanding['id'], 'center_hub'>, number> = {
  north_landing: -Math.PI / 2,
  east_landing: 0,
  south_landing: Math.PI / 2,
  west_landing: Math.PI,
}

const CONFIG_TARGETS: readonly [
  Exclude<StairLanding['id'], 'center_hub'>,
  Exclude<StairLanding['id'], 'center_hub'>,
  Exclude<StairLanding['id'], 'center_hub'>,
][] = [
  ['north_landing', 'east_landing', 'south_landing'],
  ['east_landing', 'south_landing', 'west_landing'],
  ['south_landing', 'west_landing', 'north_landing'],
]

function shortestAngleDelta(from: number, to: number): number {
  let diff = ((to - from + Math.PI) % (Math.PI * 2)) - Math.PI
  if (diff < -Math.PI) diff += Math.PI * 2
  return diff
}

function createLandings(): StairLanding[] {
  return [
    { id: 'center_hub', label: 'Patamar Central', bounds: { x: -160, y: -160, width: 320, height: 320 } },
    { id: 'north_landing', label: 'Patamar Norte', bounds: { x: -160, y: -560, width: 320, height: 210 } },
    { id: 'south_landing', label: 'Patamar Sul', bounds: { x: -160, y: 350, width: 580, height: 210 } },
    { id: 'east_landing', label: 'Patamar Leste', bounds: { x: 350, y: -450, width: 210, height: 610 } },
    { id: 'west_landing', label: 'Patamar Oeste', bounds: { x: -560, y: -450, width: 210, height: 610 } },
  ]
}

export function createInitialMovingStaircaseState(): MovingStaircaseState {
  const targets = CONFIG_TARGETS[0]
  return {
    configurationIndex: 0,
    phase: 'locked',
    phaseTimerSec: 0,
    landings: createLandings(),
    flights: targets.map((landingId, idx) => {
      const angle = CARDINAL_ANGLES[landingId]
      return {
        id: `stair_flight_${idx + 1}`,
        pivotX: 0,
        pivotY: 0,
        innerRadius: 135,
        length: 240,
        width: 104,
        currentAngleRad: angle,
        fromAngleRad: angle,
        targetAngleRad: angle,
        connectedLandingIds: ['center_hub', landingId],
        state: 'locked',
        shiftProgress: 0,
      }
    }),
  }
}

export function getConnectedPeripheralLandings(
  state: MovingStaircaseState,
): Set<Exclude<StairLanding['id'], 'center_hub'>> {
  const connected = new Set<Exclude<StairLanding['id'], 'center_hub'>>()
  if (state.phase === 'shifting') return connected
  for (const flight of state.flights) {
    const target = flight.connectedLandingIds[1]
    if (target !== 'center_hub') {
      connected.add(target)
    }
  }
  return connected
}

export function isPointOnFlight(flight: MovingStairFlight, x: number, y: number, pad = 0): boolean {
  const dx = x - flight.pivotX
  const dy = y - flight.pivotY
  const cos = Math.cos(-flight.currentAngleRad)
  const sin = Math.sin(-flight.currentAngleRad)
  const localX = dx * cos - dy * sin
  const localY = dx * sin + dy * cos
  const minX = flight.innerRadius - pad
  const maxX = flight.innerRadius + flight.length + pad
  const halfW = flight.width / 2 + pad
  return localX >= minX && localX <= maxX && Math.abs(localY) <= halfW
}

function pointInRect(x: number, y: number, rect: Rect): boolean {
  return x >= rect.x && x <= rect.x + rect.width && y >= rect.y && y <= rect.y + rect.height
}

export function isPointSupportedByStaircase(
  state: MovingStaircaseState,
  x: number,
  y: number,
  roomWidth = 1120,
  roomHeight = 1120,
): boolean {
  const halfW = roomWidth / 2
  const halfH = roomHeight / 2
  if (x < -halfW || x > halfW || y < -halfH || y > halfH) return false

  for (const landing of state.landings) {
    if (pointInRect(x, y, landing.bounds)) return true
  }
  for (const flight of state.flights) {
    if (flight.state === 'locked' || flight.state === 'warning') {
      if (isPointOnFlight(flight, x, y, 4)) return true
    }
  }
  return false
}

function beginShiftingToNextConfig(state: MovingStaircaseState): void {
  const nextIndex = ((state.configurationIndex + 1) % CONFIG_TARGETS.length) as 0 | 1 | 2
  const nextTargets = CONFIG_TARGETS[nextIndex]
  state.configurationIndex = nextIndex
  state.phase = 'shifting'
  state.phaseTimerSec = 0
  for (let i = 0; i < state.flights.length; i++) {
    const flight = state.flights[i]
    const targetLanding = nextTargets[i]
    flight.fromAngleRad = flight.currentAngleRad
    flight.targetAngleRad = CARDINAL_ANGLES[targetLanding]
    flight.connectedLandingIds = ['center_hub', targetLanding]
    flight.state = 'shifting'
    flight.shiftProgress = 0
  }
}

export function triggerManualStairShift(state: MovingStaircaseState): boolean {
  if (state.phase === 'shifting') return false
  beginShiftingToNextConfig(state)
  return true
}

export function updateMovingStaircase(
  state: MovingStaircaseState,
  dt: number,
  wizard: Pick<WizardState, 'position'>,
): { didStartShift: boolean; didFinishShift: boolean } {
  if (!Number.isFinite(dt) || dt <= 0) return { didStartShift: false, didFinishShift: false }
  let didStartShift = false
  let didFinishShift = false

  state.phaseTimerSec += dt

  if (state.phase === 'locked') {
    if (state.phaseTimerSec >= STAIR_CYCLE_INTERVAL_SEC) {
      state.phase = 'warning'
      state.phaseTimerSec = 0
      for (const flight of state.flights) flight.state = 'warning'
    }
    return { didStartShift, didFinishShift }
  }

  if (state.phase === 'warning') {
    if (state.phaseTimerSec >= STAIR_WARNING_DURATION_SEC) {
      beginShiftingToNextConfig(state)
      didStartShift = true
    }
    return { didStartShift, didFinishShift }
  }

  // state.phase === 'shifting'
  const t = Math.min(1, state.phaseTimerSec / STAIR_SHIFT_DURATION_SEC)
  // Smoothstep easing para movimento arquitetônico suave
  const eased = t * t * (3 - 2 * t)

  // Verifica se o bruxo está sendo transportado sobre um lance antes de avançar o ângulo
  const carriedFlight = state.flights.find(f => isPointOnFlight(f, wizard.position.x, wizard.position.y, 10))
  const prevCarriedAngle = carriedFlight ? carriedFlight.currentAngleRad : 0

  for (const flight of state.flights) {
    const delta = shortestAngleDelta(flight.fromAngleRad, flight.targetAngleRad)
    flight.currentAngleRad = flight.fromAngleRad + delta * eased
    flight.shiftProgress = t
  }

  if (carriedFlight) {
    const stepAngle = carriedFlight.currentAngleRad - prevCarriedAngle
    const dx = wizard.position.x - carriedFlight.pivotX
    const dy = wizard.position.y - carriedFlight.pivotY
    const cos = Math.cos(stepAngle)
    const sin = Math.sin(stepAngle)
    wizard.position.x = carriedFlight.pivotX + dx * cos - dy * sin
    wizard.position.y = carriedFlight.pivotY + dx * sin + dy * cos
  }

  if (t >= 1) {
    state.phase = 'locked'
    state.phaseTimerSec = 0
    for (const flight of state.flights) {
      flight.currentAngleRad = flight.targetAngleRad
      flight.fromAngleRad = flight.targetAngleRad
      flight.state = 'locked'
      flight.shiftProgress = 0
    }
    didFinishShift = true
  }

  return { didStartShift, didFinishShift }
}
