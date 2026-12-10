export type DayPhaseId = 'dawn' | 'day' | 'dusk' | 'night'

export const DEFAULT_DAY_CYCLE_DURATION_SEC = 360
export const INITIAL_WORLD_TIME_NORMALIZED = 0.395 // 09:30

export interface DayNightSnapshot {
  normalizedTime: number
  clockLabel: string
  phase: DayPhaseId
  phaseLabel: string
  skyTopColor: string
  skyHorizonColor: string
  ambientOverlayColor: string
  ambientOverlayAlpha: number
  windowLightColor: string
  windowLightAlpha: number
  starAlpha: number
  sunProgress: number
  moonProgress: number
  artificialLightBoost: number
}

interface Rgb {
  r: number
  g: number
  b: number
}

interface SkyKeyframe {
  t: number
  top: Rgb
  horizon: Rgb
}

const SKY_KEYFRAMES: readonly SkyKeyframe[] = [
  { t: 0.0, top: { r: 6, g: 11, b: 28 }, horizon: { r: 17, g: 27, b: 56 } },       // 00:00 Meia-noite
  { t: 0.21, top: { r: 14, g: 22, b: 52 }, horizon: { r: 58, g: 45, b: 84 } },     // 05:00 Pré-amanhecer
  { t: 0.27, top: { r: 44, g: 68, b: 122 }, horizon: { r: 235, g: 146, b: 92 } },  // 06:30 Amanhecer
  { t: 0.36, top: { r: 42, g: 112, b: 196 }, horizon: { r: 142, g: 204, b: 242 } },// 08:40 Manhã
  { t: 0.5, top: { r: 32, g: 102, b: 198 }, horizon: { r: 130, g: 198, b: 244 } }, // 12:00 Meio-dia
  { t: 0.67, top: { r: 46, g: 98, b: 174 }, horizon: { r: 175, g: 196, b: 222 } }, // 16:00 Tarde
  { t: 0.75, top: { r: 52, g: 42, b: 94 }, horizon: { r: 236, g: 120, b: 74 } },   // 18:00 Entardecer
  { t: 0.83, top: { r: 16, g: 22, b: 52 }, horizon: { r: 56, g: 38, b: 74 } },     // 20:00 Crepúsculo
  { t: 1.0, top: { r: 6, g: 11, b: 28 }, horizon: { r: 17, g: 27, b: 56 } },       // 24:00 Meia-noite
]

function wrapNormalizedTime(value: number): number {
  if (!Number.isFinite(value)) return INITIAL_WORLD_TIME_NORMALIZED
  return ((value % 1) + 1) % 1
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t
}

function toHex(rgb: Rgb): string {
  const clamp = (v: number) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')
  return `#${clamp(rgb.r)}${clamp(rgb.g)}${clamp(rgb.b)}`
}

function sampleSkyColors(t: number): { top: string; horizon: string } {
  for (let i = 0; i < SKY_KEYFRAMES.length - 1; i++) {
    const a = SKY_KEYFRAMES[i]
    const b = SKY_KEYFRAMES[i + 1]
    if (t >= a.t && t <= b.t) {
      const span = Math.max(1e-6, b.t - a.t)
      const ratio = (t - a.t) / span
      return {
        top: toHex({
          r: lerp(a.top.r, b.top.r, ratio),
          g: lerp(a.top.g, b.top.g, ratio),
          b: lerp(a.top.b, b.top.b, ratio),
        }),
        horizon: toHex({
          r: lerp(a.horizon.r, b.horizon.r, ratio),
          g: lerp(a.horizon.g, b.horizon.g, ratio),
          b: lerp(a.horizon.b, b.horizon.b, ratio),
        }),
      }
    }
  }
  return { top: toHex(SKY_KEYFRAMES[0].top), horizon: toHex(SKY_KEYFRAMES[0].horizon) }
}

function formatClockLabel(t: number): string {
  const totalMinutes = Math.floor(t * 24 * 60) % (24 * 60)
  const hours = Math.floor(totalMinutes / 60)
  const minutes = totalMinutes % 60
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`
}

function resolvePhase(t: number): { phase: DayPhaseId; phaseLabel: string } {
  if (t >= 0.22 && t < 0.34) return { phase: 'dawn', phaseLabel: 'Amanhecer' }
  if (t >= 0.34 && t < 0.70) return { phase: 'day', phaseLabel: 'Dia' }
  if (t >= 0.70 && t < 0.82) return { phase: 'dusk', phaseLabel: 'Entardecer' }
  return { phase: 'night', phaseLabel: 'Noite' }
}

export function advanceDayNightTime(
  normalizedTime: number,
  dt: number,
  cycleDurationSec = DEFAULT_DAY_CYCLE_DURATION_SEC,
): number {
  const safeBase = wrapNormalizedTime(normalizedTime)
  if (!Number.isFinite(dt) || dt <= 0 || !Number.isFinite(cycleDurationSec) || cycleDurationSec <= 0) {
    return safeBase
  }
  return wrapNormalizedTime(safeBase + dt / cycleDurationSec)
}

export function getNextDayPhaseTime(currentNormalizedTime: number): number {
  const t = wrapNormalizedTime(currentNormalizedTime)
  const { phase } = resolvePhase(t)
  switch (phase) {
    case 'dawn':
      return 0.42 // Dia
    case 'day':
      return 0.74 // Entardecer
    case 'dusk':
      return 0.88 // Noite
    case 'night':
      return 0.26 // Amanhecer
  }
}

export function evaluateDayNightSnapshot(normalizedTime: number): DayNightSnapshot {
  const t = wrapNormalizedTime(normalizedTime)
  const { phase, phaseLabel } = resolvePhase(t)
  const sky = sampleSkyColors(t)
  const clockLabel = formatClockLabel(t)

  // Sol visível de 0.22 (05:16) até 0.78 (18:43)
  const sunProgress = t >= 0.22 && t <= 0.78 ? (t - 0.22) / (0.78 - 0.22) : -1

  // Lua visível de 0.78 até 0.22 (passando pela meia-noite)
  let moonProgress = -1
  if (t > 0.78) {
    moonProgress = (t - 0.78) / 0.44
  } else if (t < 0.22) {
    moonProgress = (t + 0.22) / 0.44
  }

  // Estrelas: 0 de dia, transição suave no amanhecer/entardecer, até 0.95 à noite
  let starAlpha = 0
  if (t >= 0.84 || t <= 0.19) {
    starAlpha = 0.95
  } else if (t > 0.72 && t < 0.84) {
    starAlpha = lerp(0, 0.95, (t - 0.72) / 0.12)
  } else if (t > 0.19 && t < 0.29) {
    starAlpha = lerp(0.95, 0, (t - 0.19) / 0.10)
  }

  // Sobreposição atmosférica e luz natural de janelas
  let ambientOverlayColor = '#070b1a'
  let ambientOverlayAlpha = 0
  let windowLightColor = '#fef3c7'
  let windowLightAlpha = 0.16
  let artificialLightBoost = 1.0

  if (phase === 'day') {
    ambientOverlayColor = '#fff7ed'
    ambientOverlayAlpha = 0
    windowLightColor = '#fef3c7'
    windowLightAlpha = 0.18
    artificialLightBoost = 1.0
  } else if (phase === 'dawn') {
    const warmth = 1 - Math.abs((t - 0.27) / 0.07)
    ambientOverlayColor = '#f59e0b'
    ambientOverlayAlpha = Number((0.08 + Math.max(0, warmth) * 0.08).toFixed(3))
    windowLightColor = '#fdba74'
    windowLightAlpha = 0.2
    artificialLightBoost = Number(lerp(1.45, 1.05, (t - 0.22) / 0.12).toFixed(3))
  } else if (phase === 'dusk') {
    const warmth = 1 - Math.abs((t - 0.75) / 0.07)
    ambientOverlayColor = '#ea580c'
    ambientOverlayAlpha = Number((0.1 + Math.max(0, warmth) * 0.08).toFixed(3))
    windowLightColor = '#fb923c'
    windowLightAlpha = 0.2
    artificialLightBoost = Number(lerp(1.1, 1.65, (t - 0.70) / 0.12).toFixed(3))
  } else {
    ambientOverlayColor = '#070b1a'
    ambientOverlayAlpha = 0.42
    windowLightColor = '#93c5fd'
    windowLightAlpha = 0.14
    artificialLightBoost = 1.85
  }

  return {
    normalizedTime: t,
    clockLabel,
    phase,
    phaseLabel,
    skyTopColor: sky.top,
    skyHorizonColor: sky.horizon,
    ambientOverlayColor,
    ambientOverlayAlpha,
    windowLightColor,
    windowLightAlpha,
    starAlpha: Number(starAlpha.toFixed(3)),
    sunProgress: sunProgress < 0 ? -1 : Number(sunProgress.toFixed(4)),
    moonProgress: moonProgress < 0 ? -1 : Number(moonProgress.toFixed(4)),
    artificialLightBoost,
  }
}
