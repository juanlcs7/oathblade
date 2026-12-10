import { useEffect, useState } from 'react'
import { ACADEMY_HOUSES, type AcademyHouseId } from '../../core/character/HouseSystem'
import type { LocationInfo } from '../../render/EngineRunner'
import { ActionPixelIcon, HouseCrestIcon } from '../icons/PixelHudIcons'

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
      className={`tactical-bar tactical-bar-${variant}${pulsing ? ' is-pulsing' : ''}`}
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={Math.ceil(value)}
    >
      <div className="tactical-bar-track">
        <div className="tactical-bar-ghost" style={{ width: `${ghostPct.toFixed(1)}%` }} />
        <div className="tactical-bar-fill" style={{ width: `${pct.toFixed(1)}%` }} />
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
  studentName,
  houseId,
  combatPower,
  coins,
  runes,
  vitals,
  activeBuffs,
  comboTrialActive,
}: {
  studentName: string
  houseId: AcademyHouseId
  combatPower: number
  coins: number
  runes: number
  vitals: LocationInfo['vitals']
  activeBuffs: LocationInfo['activeBuffs']
  comboTrialActive: boolean
}) {
  const house = ACADEMY_HOUSES[houseId]
  const magicBoost = activeBuffs.studyFocusSec > 0 || comboTrialActive

  return (
    <section
      className="hud-obsidian-card hud-chamfered hud-vitals-card"
      style={{ borderColor: `${house.primaryColor}99` }}
      aria-label="Status do Bruxo"
    >
      <div className="hud-vitals-identity">
        <div
          className="hud-medallion-frame"
          style={{ borderColor: house.secondaryColor, boxShadow: `0 0 10px ${house.primaryColor}66` }}
          title={`${house.name} • ${house.emblem}`}
        >
          <HouseCrestIcon houseId={houseId} size={26} />
        </div>
        <div className="hud-identity-text">
          <strong className="hud-student-name">{studentName}</strong>
          <small className="hud-house-sub">{house.name}</small>
        </div>
        <span className="hud-pc-badge" title="Poder de Combate">PC {combatPower}</span>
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
