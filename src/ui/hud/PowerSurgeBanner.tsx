import { useEffect, useRef, useState } from 'react'
import type { PowerSurgeEvent } from '../../core/progression/RelicAndPowerSystem'

const SURGE_DISPLAY_DURATION_MS = 4000
const SURGE_EXIT_TRANSITION_MS = 400
const SURGE_MAX_AGE_MS = 4200

export function PowerSurgeBanner({ surge }: { surge: PowerSurgeEvent | null }) {
  const [displayedSurge, setDisplayedSurge] = useState<PowerSurgeEvent | null>(null)
  const [isExiting, setIsExiting] = useState(false)
  const [displayPc, setDisplayPc] = useState(0)
  const latestSurgeRef = useRef<PowerSurgeEvent | null>(surge)
  latestSurgeRef.current = surge

  const surgeId = surge?.id ?? null

  useEffect(() => {
    const current = latestSurgeRef.current
    if (surgeId === null || !current || current.delta <= 0) return
    if (Date.now() - current.timestampMs > SURGE_MAX_AGE_MS) return

    setDisplayedSurge(current)
    setIsExiting(false)
    setDisplayPc(current.previousPc)

    const rollDurationMs = 680
    const startMs = performance.now()
    let rafId = 0

    const step = (now: number) => {
      const progress = Math.min(1, (now - startMs) / rollDurationMs)
      const eased = 1 - Math.pow(1 - progress, 3)
      setDisplayPc(Math.round(current.previousPc + current.delta * eased))
      if (progress < 1) {
        rafId = window.requestAnimationFrame(step)
      }
    }
    rafId = window.requestAnimationFrame(step)

    const exitTimerId = window.setTimeout(() => {
      setIsExiting(true)
    }, SURGE_DISPLAY_DURATION_MS - SURGE_EXIT_TRANSITION_MS)

    const hideTimerId = window.setTimeout(() => {
      setDisplayedSurge(null)
      setIsExiting(false)
    }, SURGE_DISPLAY_DURATION_MS)

    return () => {
      window.cancelAnimationFrame(rafId)
      window.clearTimeout(exitTimerId)
      window.clearTimeout(hideTimerId)
    }
  }, [surgeId])

  if (!displayedSurge) return null

  return (
    <div
      key={displayedSurge.id}
      className={`power-surge-banner${isExiting ? ' is-exiting' : ''}`}
      role="status"
      aria-live="polite"
      aria-label={`Poder de Combate aumentou em ${displayedSurge.delta}`}
    >
      <div className="power-surge-wing power-surge-wing-left" aria-hidden="true" />
      <div className="power-surge-core">
        <span className="power-surge-sparks" aria-hidden="true">
          <i className="surge-spark s1" />
          <i className="surge-spark s2" />
          <i className="surge-spark s3" />
          <i className="surge-spark s4" />
          <i className="surge-spark s5" />
          <i className="surge-spark s6" />
        </span>
        <span className="power-surge-reason">{displayedSurge.reason}</span>
        <div className="power-surge-headline">
          <strong className="power-surge-delta">+{displayedSurge.delta} PODER DE COMBATE!</strong>
        </div>
        <div className="power-surge-numbers">
          <span className="power-surge-prev">{displayedSurge.previousPc}</span>
          <span className="power-surge-arrow" aria-hidden="true">→</span>
          <strong className="power-surge-next">{displayPc}</strong>
        </div>
      </div>
      <div className="power-surge-wing power-surge-wing-right" aria-hidden="true" />
    </div>
  )
}
