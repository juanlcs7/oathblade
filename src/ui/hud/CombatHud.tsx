import { useEffect, useRef, useState } from 'react'
import { ACADEMY_HOUSES, type AcademyHouseId } from '../../core/character/HouseSystem'
import type { RoomId } from '../../core/world/RoomTypes'
import type { LocationInfo } from '../../render/EngineRunner'
import { ULTIMATE_CATALOG, type UltimateId } from '../../core/combat/UltimateSystem'
import { getComboTrialById, type ComboTrialProgressState } from '../../core/combat/ComboTrialSystem'
import type { CombatTelemetrySnapshot } from '../../core/combat/CombatTelemetry'
import type { ElementalReactionId } from '../../core/combat/ElementalReactions'
import { SpellLabel } from './SpellLabel'

const REACTION_NAMES: Record<ElementalReactionId, string> = {
  shatter: 'Estilhaçar',
  ballistic_impact: 'Impacto Balístico',
  blazing_pyre: 'Pira Ardente',
  overload: 'Sobrecarga',
  scalding_steam: 'Vapor Escaldante',
  crystalline_prison: 'Prisão Cristalina',
}

export function ActiveComboTrialBanner({
  progress,
  onCancel,
}: {
  progress: ComboTrialProgressState
  onCancel: () => void
}) {
  if (!progress.activeTrialId) return null
  const trial = getComboTrialById(progress.activeTrialId)
  if (!trial) return null
  const remaining = trial.timeLimitSec
    ? Math.max(0, trial.timeLimitSec - progress.elapsedSec)
    : null

  return (
    <section className="combo-trial-banner" aria-label="Desafio de Combo Ativo" aria-live="polite">
      <div className="combo-trial-banner-head">
        <strong>{trial.title}</strong>
        {remaining !== null && (
          <span className="combo-trial-clock">{remaining.toFixed(1)}s</span>
        )}
        <button type="button" className="mode-toggle combo-exit-btn" onClick={onCancel}>
          Sair
        </button>
      </div>
      <ul className="combo-trial-steps">
        {trial.steps.map(step => {
          const done = progress.completedStepKeys.includes(step.key)
          return (
            <li key={step.key} data-done={done}>
              <span>{done ? '✓' : '○'}</span> {step.label}
            </li>
          )
        })}
      </ul>
    </section>
  )
}

export function SecretTrialHud({ trial, hp, onAbandon }: {
  trial: LocationInfo['secretTrial']; hp: number; onAbandon: () => void
}) {
  return <section className="boss-hud secret-trial-hud" aria-label="Provação Secreta">
    <strong>PROVAÇÃO SECRETA: Use Parry ou Combos Elementais!</strong>
    <ResourceBar label="Vesper" value={hp} max={420} />
    <div><span>Parries: {trial.parryHitsLanded} · Reações: {trial.reactionHitsLanded}</span>
      <button className="mode-toggle" onClick={onAbandon}>Abandonar</button></div>
  </section>
}

export function BossEncounterHud({ boss, defeated, onStart, onReturn }: {
  boss: LocationInfo['boss']; defeated: boolean; onStart: () => void; onReturn: () => void
}) {
  return <section className="boss-hud" aria-label="Guardião das Runas Antigas">
    {boss && boss.hp > 0 && <>
      <header><strong>{boss.name}</strong>{boss.enraged && <b className="enrage-label">FASE DE FÚRIA</b>}</header>
      <ResourceBar label="Vida" value={boss.hp} max={boss.maxHp} />
      <div className="stability-meter"><ResourceBar label="Estabilidade" value={boss.stability} max={boss.maxStability} /></div>
    </>}
    {(!boss || defeated || boss.hp <= 0) && <div className="boss-actions">
      <button className="mode-toggle" onClick={onStart}>{defeated ? 'Tentar Novamente' : 'Invocar Guardião'}</button>
      <button className="mode-toggle" onClick={onReturn}>Voltar ao Pátio</button>
    </div>}
  </section>
}

export function RoomEntryBanner({
  roomId,
  roomName,
  roomZoneLabel,
}: {
  roomId: RoomId
  roomName: string
  roomZoneLabel: string
}) {
  const [visible, setVisible] = useState(false)
  const prevRoomRef = useRef<RoomId | null>(null)

  useEffect(() => {
    if (prevRoomRef.current === null) {
      prevRoomRef.current = roomId
      return
    }
    if (prevRoomRef.current === roomId) return
    prevRoomRef.current = roomId
    setVisible(true)
    const timer = window.setTimeout(() => setVisible(false), 1800)
    return () => window.clearTimeout(timer)
  }, [roomId])

  if (!visible) return null
  return (
    <div className="room-entry-banner" role="status" aria-live="polite">
      <strong>{roomName}</strong>
      <span aria-hidden="true">•</span>
      <span>{roomZoneLabel}</span>
    </div>
  )
}

export function CombatPowerBadge({ power }: { power: number }) {
  return <strong className="power-badge" title="Poder de Combate">PC {power}</strong>
}

export function HudHeader({
  roomName,
  roomZoneLabel,
  houseId = 'ignisval',
  combatPower,
  coins,
  runes,
  readyQuestCount,
  muted,
  forceTouch,
  onToggleMute,
  onToggleTouch,
  onOpenAttributes,
  onOpenWand,
  onOpenGrimoire,
  onOpenQuests,
  onOpenMap,
  onOpenSave,
  statusMeta,
}: {
  roomName: string
  roomZoneLabel?: string
  houseId?: AcademyHouseId
  combatPower: number
  coins: number
  runes: number
  readyQuestCount: number
  muted: boolean
  forceTouch: boolean
  onToggleMute: () => void
  onToggleTouch: () => void
  onOpenAttributes: () => void
  onOpenWand: () => void
  onOpenGrimoire: () => void
  onOpenQuests: () => void
  onOpenMap: () => void
  onOpenSave: () => void
  statusMeta?: string
}) {
  const house = ACADEMY_HOUSES[houseId]
  return (
    <header className="hud-header">
      <div className="hud-header-row1">
        <div className="hud-room-meta">
          <div className="hud-room-title-line">
            <span
              className="hud-house-crest"
              style={{ backgroundColor: house.primaryColor, borderColor: house.secondaryColor }}
              title={`${house.name} • ${house.emblem}`}
              aria-label={house.name}
            />
            <h1 className="room-name" aria-live="polite">{roomName}</h1>
            {roomZoneLabel && <span className="hud-floor-tag">{roomZoneLabel}</span>}
          </div>
          {statusMeta && <span className="version-indicator">{statusMeta}</span>}
        </div>
        <div className="hud-badges-group">
          <div className="hud-resources" aria-live="polite">
            <CombatPowerBadge power={combatPower} />
            <span className="resource-chip">Moedas <b>{coins}</b></span>
            <span className="resource-chip">Runas <b>{runes}</b></span>
          </div>
          <button
            type="button"
            className="mode-toggle sound-toggle"
            aria-pressed={muted}
            aria-label={muted ? 'Ativar áudio' : 'Silenciar áudio'}
            title={muted ? 'Ativar áudio' : 'Silenciar áudio'}
            onClick={onToggleMute}
          >
            <span aria-hidden="true">{muted ? '🔇' : '🔊'}</span>
          </button>
        </div>
      </div>
      <nav className="hud-actions hud-header-row2" aria-label="Acesso rápido">
        <button type="button" className="mode-toggle" onClick={onOpenAttributes}>Atributos</button>
        <button type="button" className="mode-toggle" onClick={onOpenWand}>Varinha</button>
        <button type="button" className="mode-toggle" onClick={onOpenGrimoire}>Grimório</button>
        <button type="button" className="mode-toggle" onClick={onOpenQuests}>
          Quests
          {!!readyQuestCount && (
            <b className="quest-badge" aria-label={readyQuestCount + ' para resgatar'}>
              {readyQuestCount}
            </b>
          )}
        </button>
        <button type="button" className="mode-toggle" onClick={onOpenMap}>Mapa</button>
        <button type="button" className="mode-toggle" onClick={onOpenSave}>Save</button>
        <button
          type="button"
          className="mode-toggle"
          aria-pressed={forceTouch}
          onPointerDown={event => event.preventDefault()}
          onClick={onToggleTouch}
        >
          {forceTouch ? 'Touch' : 'Auto'}
        </button>
      </nav>
    </header>
  )
}

function ResourceBar({ label, value, max }: { label: string; value: number; max: number }) {
  return (
    <div className="resource-bar">
      <span>{label}</span>
      <meter aria-label={label} min={0} max={max} value={value} />
      <span>{Math.ceil(value)}/{max}</span>
    </div>
  )
}

const DESKTOP_HOTKEYS = ['Q', 'E', 'R', 'F'] as const

export function CombatHud({ hp, maxHp, magic, maxMagic, stability, maxStability, guardBroken, specialCharge, equippedUltimate, clashProgress, slots, deck, activeDeckLabel, onSwitchDeck, onTrain, duelingMode, duelFinished, onMode, rivalName, onRanking, onComboTrials, telemetry, rankedActive }: LocationInfo['vitals'] & {
  equippedUltimate: UltimateId
  rankedActive: boolean
  rivalName?: string; onRanking: () => void; onComboTrials: () => void
  telemetry?: CombatTelemetrySnapshot
  duelingMode: LocationInfo['duelingMode']; duelFinished: boolean; onMode: (mode: LocationInfo['duelingMode']) => void
  clashProgress: number | null; onTrain: () => void
  slots?: LocationInfo['spellSlots']; deck?: string; activeDeckLabel: string; onSwitchDeck: () => void
}) {
  const ultimateShort = ULTIMATE_CATALOG[equippedUltimate].shortName
  return (
    <div className="combat-hud">
      <ResourceBar label="Vida" value={hp} max={maxHp} />
      <ResourceBar label="Magia" value={magic} max={maxMagic} />
      <div className="stability-meter" data-broken={guardBroken}>
        <ResourceBar label={guardBroken ? 'GUARDA QUEBRADA!' : 'Estabilidade'} value={stability} max={maxStability} />
      </div>
      <div className="resource-bar special-meter" data-ready={specialCharge >= 100}>
        <span>Especial</span><meter aria-label="Especial" min={0} max={100} value={specialCharge} />
        <span>{specialCharge >= 100 ? `${ultimateShort} [X]` : Math.floor(specialCharge) + '%'}</span>
      </div>
      <div className="dueling-controls">
        <button type="button" disabled={rankedActive && !duelFinished} className="mode-toggle" onClick={onSwitchDeck}>
          {activeDeckLabel} ⇄
        </button>
        {deck && !rankedActive && <button type="button" className="mode-toggle" onClick={onTrain}>Especial</button>}
        {deck && <button type="button" className="mode-toggle" onClick={onComboTrials}>Desafios</button>}
        {deck && <button type="button" className="mode-toggle" aria-pressed={duelingMode === 'rival'}
          onClick={() => onMode(duelingMode === 'rival' ? 'dummies' : 'rival')}>Arena: {duelingMode === 'rival' ? 'Rival' : 'Bonecos'}</button>}
        {deck && <button type="button" className="mode-toggle" onClick={onRanking}>Ranking</button>}
      </div>
      {deck && duelingMode === 'dummies' && telemetry && (
        <div className="telemetry-pill" aria-live="polite">
          <span>DPS (5s): <b>{telemetry.rollingDps}</b></span>
          {telemetry.lastReactionId && (
            <span>Última: <b>{REACTION_NAMES[telemetry.lastReactionId]}</b></span>
          )}
        </div>
      )}
      {deck && duelingMode === 'rival' && <div className="rival-caption">{rivalName}
        {duelFinished && <button type="button" className="mode-toggle" onClick={() => onMode('rival')}>Duelar Novamente</button>}</div>}
      {clashProgress !== null && <div className="clash-banner">
        <strong>Choque de feixes</strong><meter aria-label="Vantagem na disputa" min={0} max={1} value={clashProgress} />
        <span>APERTE ATAQUE/FEITIÇOS RÁPIDO! (OU [X] ESPECIAL PARA VENCER)</span>
      </div>}
      {slots && <div className="desktop-spells">{slots.map((slot, i) =>
        <SpellLabel key={i} {...slot} magic={magic} hotkey={DESKTOP_HOTKEYS[i]} />)}</div>}
    </div>
  )
}
