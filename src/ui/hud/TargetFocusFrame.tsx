import type { FocusedTargetInfo } from '../../render/EngineRunner'
import { GhostTacticalBar, SegmentedStabilityBar } from './VitalBarsWidget'

export function TargetFocusFrame({ target }: { target: FocusedTargetInfo | null }) {
  if (!target) return null
  return (
    <section
      className={`hud-obsidian-card hud-chamfered target-focus-frame target-kind-${target.kind}${target.enraged ? ' is-enraged' : ''}`}
      aria-label={`Alvo em foco: ${target.name}`}
      aria-live="polite"
    >
      <header className="target-focus-head">
        <strong>{target.name}</strong>
        <small>{target.subtitle}</small>
      </header>
      <GhostTacticalBar label="HP" value={target.hp} max={target.maxHp} variant="hp" />
      <SegmentedStabilityBar value={target.stability} max={target.maxStability} compact />
      {target.statusBadges.length > 0 && (
        <div className="target-status-row" aria-label="Status elementais ativos">
          {target.statusBadges.map(badge => (
            <span
              key={badge.id}
              className="target-status-badge"
              style={{ borderColor: badge.color, color: badge.color }}
            >
              {badge.label} {badge.remainingSec.toFixed(1)}s
            </span>
          ))}
        </div>
      )}
    </section>
  )
}
