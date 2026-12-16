import { useEffect, useRef, useState } from 'react'
import { ACADEMY_HOUSES, type WizardAppearance } from '../../core/character/HouseSystem'
import type { CombatPowerBreakdown } from '../../core/progression/RelicAndPowerSystem'
import type { LocationInfo } from '../../render/EngineRunner'
import { PatronosPixelIcon, PowerTierCrestIcon } from '../icons/HudArtworkAtlas'
import { ActionPixelIcon } from '../icons/PixelHudIcons'
import { WizardPortraitCanvas } from './WizardPortraitCanvas'

export function useGhostTrail(value: number, max: number): number {
  const pct = max > 0 ? Math.max(0, Math.min(100, (value / max) * 100)) : 0
  const [ghostPct, setGhostPct] = useState(pct)

  useEffect(() => {
    if (pct >= ghostPct) {
      setGhostPct(pct)
      return
    }
    const timer = window.setTimeout(() => {
      setGhostPct(pct)
    }, 340)
    return () => window.clearTimeout(timer)
  }, [pct, ghostPct])

  return Math.max(pct, ghostPct)
}

function useAnimatedNumber(target: number): { value: number; surging: boolean } {
  const [display, setDisplay] = useState(target)
  const [surging, setSurging] = useState(false)
  const prevRef = useRef(target)

  useEffect(() => {
    const startVal = prevRef.current
    if (startVal === target) return
    prevRef.current = target
    const isIncrease = target > startVal
    if (isIncrease) setSurging(true)

    const startTime = performance.now()
    const duration = 480
    let raf = 0

    const tick = (now: number) => {
      const t = Math.min(1, (now - startTime) / duration)
      const eased = 1 - Math.pow(1 - t, 3)
      setDisplay(Math.round(startVal + (target - startVal) * eased))
      if (t < 1) {
        raf = window.requestAnimationFrame(tick)
      }
    }
    raf = window.requestAnimationFrame(tick)

    const timer = window.setTimeout(() => setSurging(false), 760)
    return () => {
      window.cancelAnimationFrame(raf)
      window.clearTimeout(timer)
    }
  }, [target])

  return { value: display, surging }
}

export function GhostTacticalBar({
  label,
  value,
  max,
  variant,
  pulsing = false,
}: {
  label: string
  value: number
  max: number
  variant: 'hp' | 'mp'
  pulsing?: boolean
}) {
  const pct = max > 0 ? Math.max(0, Math.min(100, (value / max) * 100)) : 0
  const ghostPct = useGhostTrail(value, max)

  return (
    <div
      className={`tactical-bar tactical-bar-ornate tactical-bar-${variant}${pulsing ? ' is-pulsing' : ''}`}
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={Math.ceil(value)}
    >
      <div className="tactical-bar-track">
        <div className="tactical-bar-ghost" style={{ width: `${ghostPct.toFixed(1)}%` }} />
        <div className="tactical-bar-fill" style={{ width: `${pct.toFixed(1)}%` }}>
          <span className="tactical-bar-sheen" aria-hidden="true" />
        </div>
        <span className="tactical-bar-label">{label}</span>
        <span className="tactical-bar-value">{Math.ceil(value)} / {max}</span>
      </div>
    </div>
  )
}

export function SegmentedStabilityBar({
  value,
  max,
  guardBroken = false,
  compact = false,
}: {
  value: number
  max: number
  guardBroken?: boolean
  compact?: boolean
}) {
  const ratio = max > 0 ? Math.max(0, Math.min(1, value / max)) : 0
  const danger = guardBroken || ratio < 0.3
  const warn = !danger && ratio < 0.6

  return (
    <div
      className={`segmented-stability${danger ? ' is-danger' : warn ? ' is-warn' : ''}${compact ? ' is-compact' : ''}`}
      role="progressbar"
      aria-label="Estabilidade"
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={Math.ceil(value)}
    >
      <div className="segmented-stability-blocks">
        {[0, 1, 2, 3].map(idx => {
          const segStart = idx * 0.25
          const fill = Math.max(0, Math.min(1, (ratio - segStart) / 0.25)) * 100
          return (
            <div key={idx} className="stability-segment">
              <div className="stability-segment-fill" style={{ width: `${fill.toFixed(1)}%` }} />
            </div>
          )
        })}
      </div>
      <span className="segmented-stability-meta">
        {guardBroken ? 'QUEBRA' : `${Math.ceil(value)}/${max}`}
      </span>
    </div>
  )
}

export function VitalBarsWidget({
  appearance,
  combatPower,
  powerBreakdown,
  coins,
  runes,
  patronos,
  vitals,
  activeBuffs,
  comboTrialActive,
  onOpenPowerModal,
}: {
  appearance: WizardAppearance
  combatPower: number
  powerBreakdown: CombatPowerBreakdown
  coins: number
  runes: number
  patronos: number
  vitals: LocationInfo['vitals']
  activeBuffs: LocationInfo['activeBuffs']
  comboTrialActive: boolean
  onOpenPowerModal?: () => void
}) {
  const house = ACADEMY_HOUSES[appearance.houseId]
  const magicBoost = activeBuffs.studyFocusSec > 0 || comboTrialActive
  const animatedPc = useAnimatedNumber(combatPower)
  const tier = powerBreakdown.tier

  return (
    <section
      className="hud-obsidian-card hud-chamfered hud-vitals-card hud-vitals-illustrated"
      style={{ borderColor: `${house.primaryColor}aa` }}
      aria-label="Status do Bruxo"
    >
      <div className="hud-vitals-hero-row">
        <div
          className="hud-portrait-frame"
          style={{
            borderColor: house.secondaryColor,
            boxShadow: `0 0 12px ${house.primaryColor}77, inset 0 0 0 1px rgba(254, 243, 199, 0.35)`,
          }}
          title={`${appearance.studentName} • ${house.name}`}
        >
          <WizardPortraitCanvas appearance={appearance} size={56} />
        </div>

        <div className="hud-hero-meta">
          <div className="hud-identity-row">
            <div className="hud-identity-text">
              <strong className="hud-student-name">{appearance.studentName}</strong>
              <small className="hud-house-sub" style={{ color: house.secondaryColor }}>
                {house.name} · {tier.title}
              </small>
            </div>
          </div>

          <div className="hud-power-plaque-row">
            <div
              className={`hud-pc-plaque${animatedPc.surging ? ' is-surging' : ''}`}
              style={{ borderColor: `${tier.color}cc` }}
              title={`Patente: ${tier.title} · Poder de Combate ${combatPower}`}
            >
              <PowerTierCrestIcon tierId={tier.id} size={20} />
              <span className="hud-pc-label">PC</span>
              <strong className="hud-pc-value">{animatedPc.value}</strong>
            </div>

            {onOpenPowerModal && (
              <button
                type="button"
                className="hud-power-open-btn"
                onClick={onOpenPowerModal}
                title="Abrir Equipamentos, Gemas & Raio-X de Poder (Tecla V)"
              >
                <kbd className="keycap-mini">V</kbd>
                <span>Poder</span>
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="hud-resource-row" aria-live="polite">
        <span className="hud-res-pill" title="Moedas">
          <ActionPixelIcon kind="coin" size={13} />
          <b>{coins}</b>
        </span>
        <span className="hud-res-pill" title="Runas de Duelo">
          <ActionPixelIcon kind="rune" size={13} />
          <b>{runes}</b>
        </span>
        <span className="hud-res-pill hud-res-patronos" title="Patronos (Moeda Astral)">
          <PatronosPixelIcon size={14} />
          <b>{patronos}</b>
        </span>
      </div>

      <div className="hud-tactical-bars">
        <GhostTacticalBar label="HP" value={vitals.hp} max={vitals.maxHp} variant="hp" />
        <GhostTacticalBar label="MP" value={vitals.magic} max={vitals.maxMagic} variant="mp" pulsing={magicBoost} />
        <SegmentedStabilityBar
          value={vitals.stability}
          max={vitals.maxStability}
          guardBroken={vitals.guardBroken}
        />
      </div>

      {(activeBuffs.phoenixAegisSec > 0 || activeBuffs.houseBlessingSec > 0 || activeBuffs.studyFocusSec > 0) && (
        <div className="hud-buff-pills" aria-label="Buffs ativos">
          {activeBuffs.phoenixAegisSec > 0 && (
            <span className="hud-buff-pill buff-phoenix">Égide da Fênix {activeBuffs.phoenixAegisSec}s</span>
          )}
          {activeBuffs.houseBlessingSec > 0 && (
            <span className="hud-buff-pill buff-house">Bênção +8% {activeBuffs.houseBlessingSec}s</span>
          )}
          {activeBuffs.studyFocusSec > 0 && (
            <span className="hud-buff-pill buff-study">Foco +12% MP {activeBuffs.studyFocusSec}s</span>
          )}
        </div>
      )}
    </section>
  )
}
