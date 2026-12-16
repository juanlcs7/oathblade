import type { CombatTelemetrySnapshot } from '../../core/combat/CombatTelemetry'
import type { ElementalReactionId } from '../../core/combat/ElementalReactions'
import type { RoomId } from '../../core/world/RoomTypes'
import type { FocusedTargetInfo } from '../../render/EngineRunner'
import { GhostTacticalBar, SegmentedStabilityBar } from './VitalBarsWidget'

const REACTION_LABELS: Record<ElementalReactionId, string> = {
  shatter: 'Estilhaço',
  ballistic_impact: 'Impacto Balístico',
  blazing_pyre: 'Pira Ardente',
  overload: 'Sobrecarga',
  scalding_steam: 'Vapor Escaldante',
  crystalline_prison: 'Prisão Cristalina',
}

function TargetPortraitIcon({ kind }: { kind: FocusedTargetInfo['kind'] }) {
  return (
    <svg
      width={38}
      height={38}
      viewBox="0 0 24 24"
      shapeRendering="crispEdges"
      aria-hidden="true"
      className="pixel-hud-icon"
    >
      <rect x="0" y="0" width="24" height="24" fill="#0f172a" />
      {kind === 'dummy' && (
        <>
          {/* Boneco de Treino Arcano */}
          <rect x="10" y="18" width="4" height="5" fill="#78350f" />
          <rect x="6" y="10" width="12" height="8" fill="#b45309" />
          <rect x="7" y="11" width="10" height="6" fill="#d97706" />
          <rect x="3" y="11" width="18" height="2" fill="#92400e" />
          {/* Alvo rúnico no peito */}
          <rect x="9" y="12" width="6" height="4" fill="#fef3c7" />
          <rect x="10" y="13" width="4" height="2" fill="#dc2626" />
          <rect x="11" y="13" width="2" height="2" fill="#fde047" />
          {/* Cabeça de saco/palha com chapéu pontudo */}
          <rect x="8" y="4" width="8" height="6" fill="#e5d5b5" />
          <rect x="9" y="6" width="2" height="2" fill="#1e293b" />
          <rect x="13" y="6" width="2" height="2" fill="#1e293b" />
          <rect x="7" y="3" width="10" height="2" fill="#475569" />
          <rect x="9" y="1" width="6" height="2" fill="#64748b" />
        </>
      )}
      {kind === 'rival' && (
        <>
          {/* Busto Pixel-Art do Duelista Rival */}
          <rect x="4" y="15" width="16" height="9" fill="#7f1d1d" />
          <rect x="6" y="15" width="12" height="9" fill="#991b1b" />
          <rect x="10" y="15" width="4" height="9" fill="#fbbf24" />
          <rect x="8" y="6" width="8" height="8" fill="#f1c27d" />
          <rect x="7" y="4" width="10" height="4" fill="#1e293b" />
          <rect x="7" y="7" width="2" height="3" fill="#1e293b" />
          <rect x="15" y="7" width="2" height="3" fill="#1e293b" />
          <rect x="9" y="9" width="2" height="2" fill="#0f172a" />
          <rect x="13" y="9" width="2" height="2" fill="#0f172a" />
          <rect x="18" y="10" width="2" height="8" fill="#92400e" />
          <rect x="18" y="8" width="2" height="2" fill="#38bdf8" />
        </>
      )}
      {kind === 'boss' && (
        <>
          {/* Brasão do Chefe da Arena */}
          <rect x="5" y="4" width="14" height="15" fill="#4c1d95" />
          <rect x="7" y="6" width="10" height="11" fill="#7c3aed" />
          <rect x="8" y="9" width="3" height="2" fill="#fde047" />
          <rect x="13" y="9" width="3" height="2" fill="#fde047" />
          <rect x="4" y="2" width="3" height="5" fill="#f59e0b" />
          <rect x="17" y="2" width="3" height="5" fill="#f59e0b" />
          <rect x="10" y="14" width="4" height="3" fill="#ef4444" />
        </>
      )}
    </svg>
  )
}

const KIND_BADGE_META: Record<FocusedTargetInfo['kind'], { label: string; color: string }> = {
  dummy: { label: 'Alvo de Treino', color: '#38bdf8' },
  rival: { label: 'Duelista Ranqueado', color: '#f59e0b' },
  boss: { label: 'Chefe da Arena', color: '#c084fc' },
}

export function TargetFocusFrame({
  target,
  currentRoomId,
  duelingMode,
  rankedActive,
  rivalPc,
  telemetry,
}: {
  target: FocusedTargetInfo | null
  currentRoomId?: RoomId
  duelingMode?: 'dummies' | 'rival'
  rankedActive?: boolean
  rivalPc?: number
  telemetry?: CombatTelemetrySnapshot
}) {
  if (!target) return null
  const badge = KIND_BADGE_META[target.kind]
  const showTrainingStrip =
    currentRoomId === 'dueling_club' &&
    duelingMode === 'dummies' &&
    !rankedActive &&
    !!telemetry

  return (
    <section
      className={`hud-obsidian-card hud-chamfered target-focus-frame target-focus-ornate target-kind-${target.kind}${target.enraged ? ' is-enraged' : ''}`}
      aria-label={`Alvo em foco: ${target.name}`}
      aria-live="polite"
    >
      <div className="target-focus-layout">
        <div className="target-portrait-frame" style={{ borderColor: badge.color }}>
          <TargetPortraitIcon kind={target.kind} />
        </div>
        <div className="target-focus-main">
          <header className="target-focus-head">
            <div className="target-title-wrap">
              <strong>{target.name}</strong>
              <span className="target-kind-badge" style={{ borderColor: badge.color, color: badge.color }}>
                {badge.label}
              </span>
            </div>
            {target.kind === 'rival' && rivalPc ? (
              <span className="target-pc-pill">PC {rivalPc}</span>
            ) : (
              <small>{target.subtitle}</small>
            )}
          </header>
          <GhostTacticalBar label="HP" value={target.hp} max={target.maxHp} variant="hp" />
          <SegmentedStabilityBar value={target.stability} max={target.maxStability} compact />
        </div>
      </div>

      {target.statusBadges.length > 0 && (
        <div className="target-status-row" aria-label="Status elementais ativos">
          {target.statusBadges.map(status => (
            <span
              key={status.id}
              className="target-status-badge"
              style={{ borderColor: status.color, color: status.color }}
            >
              {status.label} {status.remainingSec.toFixed(1)}s
            </span>
          ))}
        </div>
      )}

      {showTrainingStrip && telemetry && (
        <div className="target-training-strip" aria-label="Medidor de Treino">
          <span>DPS (5s): <b>{telemetry.rollingDps}</b></span>
          <span>Melhor Hit: <b>{Math.round(telemetry.maxSingleHit)}</b></span>
          {telemetry.lastReactionId && (
            <span>Combo: <b>{REACTION_LABELS[telemetry.lastReactionId]}</b></span>
          )}
        </div>
      )}
    </section>
  )
}
