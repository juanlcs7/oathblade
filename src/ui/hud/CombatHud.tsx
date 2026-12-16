import { useEffect, useRef, useState, type ReactNode } from 'react'
import { ACADEMY_HOUSES, type AcademyHouseId } from '../../core/character/HouseSystem'
import type { CombatTelemetrySnapshot } from '../../core/combat/CombatTelemetry'
import { getComboTrialById, type ComboTrialProgressState } from '../../core/combat/ComboTrialSystem'
import { SPELLS, type SpellId } from '../../core/combat/Spells'
import { ULTIMATE_CATALOG, type UltimateId } from '../../core/combat/UltimateSystem'
import type { HudModalId, HudPresentationMode } from '../../core/input/KeybindingsConfig'
import type { DayNightSnapshot } from '../../core/world/DayNightCycleSystem'
import type { RoomId } from '../../core/world/RoomTypes'
import type { LocationInfo } from '../../render/EngineRunner'
import {
  ActionMedallionIcon,
  IconAudioToggle,
  IconCastleMap,
  IconDayPhaseSunMoon,
  IconGrimoire,
  IconPowerBag,
  IconQuestsScroll,
  IconSaveQuill,
  IconShortcutsKey,
  IconWandDynamic,
  IconWizardStats,
  SpellMedallionIcon,
} from '../icons/HudArtworkAtlas'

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
  return (
    <section className="boss-hud secret-trial-hud" aria-label="Provação Secreta">
      <strong>PROVAÇÃO SECRETA: Use Parry ou Combos Elementais!</strong>
      <TacticalBar label="Vesper" value={hp} max={420} variant="hp" />
      <div className="boss-hud-foot">
        <span>Parries: {trial.parryHitsLanded} · Reações: {trial.reactionHitsLanded}</span>
        <button type="button" className="mode-toggle" onClick={onAbandon}>Abandonar</button>
      </div>
    </section>
  )
}

export function BossEncounterHud({ boss, defeated, onStart, onReturn }: {
  boss: LocationInfo['boss']; defeated: boolean; onStart: () => void; onReturn: () => void
}) {
  if (boss && !defeated && boss.hp > 0) return null
  return (
    <section className="boss-hud hud-obsidian-card hud-chamfered" aria-label="Guardião das Runas Antigas">
      <div className="boss-actions">
        <button type="button" className="mode-toggle" onClick={onStart}>
          {defeated ? 'Tentar Novamente' : 'Invocar Guardião'}
        </button>
        <button type="button" className="mode-toggle" onClick={onReturn}>Voltar ao Pátio</button>
      </div>
    </section>
  )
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

function TacticalBar({
  label,
  value,
  max,
  variant,
  pulsing = false,
  danger = false,
}: {
  label: string
  value: number
  max: number
  variant: 'hp' | 'mp' | 'stability'
  pulsing?: boolean
  danger?: boolean
}) {
  const pct = max > 0 ? Math.max(0, Math.min(100, (value / max) * 100)) : 0
  return (
    <div
      className={`tactical-bar tactical-bar-${variant}${pulsing ? ' is-pulsing' : ''}${danger ? ' is-danger' : ''}`}
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={Math.ceil(value)}
    >
      <div className="tactical-bar-track">
        <div className="tactical-bar-fill" style={{ width: `${pct.toFixed(1)}%` }} />
        <span className="tactical-bar-label">{label}</span>
        <span className="tactical-bar-value">{Math.ceil(value)} / {max}</span>
      </div>
    </div>
  )
}

export function WizardVitalsCard({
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
  const lowStability = vitals.guardBroken || (vitals.maxStability > 0 && vitals.stability / vitals.maxStability < 0.3)
  const magicBoost = activeBuffs.studyFocusSec > 0 || comboTrialActive

  return (
    <section
      className="hud-obsidian-card hud-vitals-card"
      style={{ borderColor: `${house.primaryColor}88` }}
      aria-label="Status do Bruxo"
    >
      <div className="hud-vitals-identity">
        <span
          className="hud-house-emblem"
          style={{ backgroundColor: house.primaryColor, borderColor: house.secondaryColor }}
          title={`${house.name} • ${house.emblem}`}
        />
        <div className="hud-identity-text">
          <strong className="hud-student-name">{studentName}</strong>
          <small className="hud-house-sub">{house.name}</small>
        </div>
        <span className="hud-pc-badge" title="Poder de Combate">PC {combatPower}</span>
      </div>

      <div className="hud-resource-row" aria-live="polite">
        <span className="hud-res-pill" title="Moedas">
          <i className="res-dot res-dot-coin" aria-hidden="true" />
          <b>{coins}</b>
        </span>
        <span className="hud-res-pill" title="Runas de Duelo">
          <i className="res-dot res-dot-rune" aria-hidden="true" />
          <b>{runes}</b>
        </span>
      </div>

      <div className="hud-tactical-bars">
        <TacticalBar label="HP" value={vitals.hp} max={vitals.maxHp} variant="hp" />
        <TacticalBar label="MP" value={vitals.magic} max={vitals.maxMagic} variant="mp" pulsing={magicBoost} />
        <TacticalBar
          label={vitals.guardBroken ? 'QUEBRA' : 'ESTAB'}
          value={vitals.stability}
          max={vitals.maxStability}
          variant="stability"
          danger={lowStability}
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

export function CastleTopRightDock({
  roomName,
  roomZoneLabel,
  houseId,
  dayNight,
  readyQuestCount,
  canUpgradeAnyAttribute = false,
  wandWoodId = 'holly',
  wandCoreId = 'phoenix_feather',
  wandOfWandsEquipped = false,
  lastSavedAtIso,
  activeModal,
  muted,
  forceTouch,
  compactMobile,
  menuDrawerOpen,
  onToggleMenuDrawer,
  onToggleMute,
  onToggleTouch,
  onCycleDayPhase,
  onOpenModal,
  minimap,
  trackedQuest,
}: {
  roomName: string
  roomZoneLabel: string
  houseId: AcademyHouseId
  dayNight?: DayNightSnapshot
  readyQuestCount: number
  canUpgradeAnyAttribute?: boolean
  wandWoodId?: string
  wandCoreId?: string
  wandOfWandsEquipped?: boolean
  lastSavedAtIso?: string | null
  activeModal: HudModalId | null
  muted: boolean
  forceTouch: boolean
  compactMobile: boolean
  menuDrawerOpen: boolean
  onToggleMenuDrawer: () => void
  onToggleMute: () => void
  onToggleTouch: () => void
  onCycleDayPhase?: () => void
  onOpenModal: (modal: HudModalId) => void
  minimap: ReactNode
  trackedQuest?: {
    title: string
    objectiveText: string
    timerText?: string
    readyToClaim?: boolean
  } | null
}) {
  const house = ACADEMY_HOUSES[houseId]
  const [justSaved, setJustSaved] = useState(false)
  const prevSavedRef = useRef(lastSavedAtIso)

  useEffect(() => {
    if (!lastSavedAtIso || lastSavedAtIso === prevSavedRef.current) return
    prevSavedRef.current = lastSavedAtIso
    setJustSaved(true)
    const id = window.setTimeout(() => setJustSaved(false), 1800)
    return () => window.clearTimeout(id)
  }, [lastSavedAtIso])

  const dockButtons: Array<{
    id: HudModalId
    keycap: string
    label: string
    icon: ReactNode
    badge?: number
    plusBadge?: boolean
    savedFlash?: boolean
  }> = [
    { id: 'relic_power', keycap: 'V', label: 'Poder', icon: <IconPowerBag size={22} /> },
    {
      id: 'character',
      keycap: 'C',
      label: 'Bruxo',
      icon: <IconWizardStats size={22} />,
      plusBadge: canUpgradeAnyAttribute,
    },
    {
      id: 'wand',
      keycap: 'B',
      label: 'Varinha',
      icon: (
        <IconWandDynamic
          woodId={wandWoodId}
          coreId={wandCoreId}
          wandOfWandsEquipped={wandOfWandsEquipped}
          size={22}
        />
      ),
    },
    { id: 'grimoire', keycap: 'G', label: 'Grimório', icon: <IconGrimoire size={22} /> },
    { id: 'map', keycap: 'M', label: 'Mapa', icon: <IconCastleMap size={22} /> },
    {
      id: 'quests',
      keycap: 'L',
      label: 'Quests',
      icon: <IconQuestsScroll size={22} />,
      badge: readyQuestCount || undefined,
    },
    {
      id: 'save',
      keycap: 'P',
      label: justSaved ? 'Salvo!' : 'Save',
      icon: <IconSaveQuill size={22} />,
      savedFlash: justSaved,
    },
    { id: 'shortcuts_help', keycap: 'H', label: 'Teclas', icon: <IconShortcutsKey size={22} /> },
  ]

  return (
    <aside className="hud-top-right" aria-label="Navegação e Minimapa">
      <div className="hud-obsidian-card hud-minimap-card" style={{ borderColor: `${house.primaryColor}77` }}>
        <div className="hud-minimap-head">
          <div className="hud-minimap-titles">
            <strong className="hud-minimap-room">{roomName}</strong>
            <small className="hud-minimap-floor">{roomZoneLabel}</small>
          </div>
          <div className="hud-minimap-chips">
            {dayNight && (
              <button
                type="button"
                className="hud-daynight-chip"
                onClick={onCycleDayPhase}
                title="Avançar período do dia (Tecla T)"
              >
                <IconDayPhaseSunMoon phase={dayNight.phase} size={15} />
                <span>{dayNight.phaseLabel}</span>
                <small>{dayNight.clockLabel}</small>
              </button>
            )}
            <button
              type="button"
              className={activeModal === 'map' ? 'hud-map-icon-btn active' : 'hud-map-icon-btn'}
              onClick={() => onOpenModal('map')}
              title="Abrir Mapa Cartográfico [M]"
              aria-label="Abrir Mapa Cartográfico"
            >
              <IconCastleMap size={16} />
            </button>
          </div>
        </div>
        <div className="hud-minimap-body">{minimap}</div>
      </div>

      {!compactMobile ? (
        <div className="hud-obsidian-card hud-shortcut-dock-wrap">
          <nav className="hud-pixel-dock-grid" aria-label="Menu do Castelo">
            {dockButtons.map(btn => (
              <button
                key={btn.id}
                type="button"
                className={[
                  'hud-pixel-tile-btn',
                  activeModal === btn.id ? 'active' : '',
                  btn.savedFlash ? 'is-saved-flash' : '',
                ]
                  .filter(Boolean)
                  .join(' ')}
                onClick={() => onOpenModal(btn.id)}
                title={`${btn.label} [${btn.keycap}]`}
              >
                <kbd className="hud-tile-keycap">{btn.keycap}</kbd>
                <span className="hud-tile-icon">{btn.icon}</span>
                <span className="hud-tile-label">{btn.label}</span>
                {!!btn.badge && (
                  <b className="hud-tile-badge" aria-label={`${btn.badge} para resgatar`}>
                    {btn.badge}
                  </b>
                )}
                {!btn.badge && btn.plusBadge && (
                  <b className="hud-tile-plus" title="Atributo pronto para evoluir" aria-label="Atributo disponível">
                    +
                  </b>
                )}
              </button>
            ))}
          </nav>
          <div className="hud-dock-utility-bar">
            <button
              type="button"
              className={muted ? 'hud-audio-pill is-muted' : 'hud-audio-pill'}
              aria-pressed={muted}
              aria-label={muted ? 'Ativar áudio' : 'Silenciar áudio'}
              onClick={onToggleMute}
            >
              <IconAudioToggle muted={muted} size={16} />
              <span>{muted ? 'Áudio Silenciado' : 'Som Arcano Ativo'}</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="hud-mobile-quickbar">
          <button
            type="button"
            className={menuDrawerOpen ? 'hud-mobile-btn active' : 'hud-mobile-btn'}
            aria-expanded={menuDrawerOpen}
            onClick={onToggleMenuDrawer}
          >
            ☰ Menu
            {!!readyQuestCount && <b className="quest-badge">{readyQuestCount}</b>}
          </button>
          <button
            type="button"
            className="hud-mobile-btn hud-icon-only"
            aria-pressed={muted}
            aria-label={muted ? 'Ativar áudio' : 'Silenciar áudio'}
            onClick={onToggleMute}
          >
            <IconAudioToggle muted={muted} size={18} />
          </button>
        </div>
      )}

      {compactMobile && menuDrawerOpen && (
        <nav className="hud-obsidian-card hud-mobile-drawer hud-mobile-pixel-grid" aria-label="Menu completo">
          {dockButtons.map(btn => (
            <button
              key={btn.id}
              type="button"
              className={activeModal === btn.id ? 'hud-pixel-tile-btn active' : 'hud-pixel-tile-btn'}
              onClick={() => {
                onToggleMenuDrawer()
                onOpenModal(btn.id)
              }}
            >
              <span className="hud-tile-icon">{btn.icon}</span>
              <span className="hud-tile-label">{btn.label}</span>
              {!!btn.badge && <b className="hud-tile-badge">{btn.badge}</b>}
              {!btn.badge && btn.plusBadge && <b className="hud-tile-plus">+</b>}
            </button>
          ))}
          <button
            type="button"
            className="hud-drawer-btn hud-drawer-touch-btn"
            aria-pressed={forceTouch}
            onClick={() => {
              onToggleTouch()
              onToggleMenuDrawer()
            }}
          >
            <span>{forceTouch ? 'Touch: On' : 'Touch: Auto'}</span>
          </button>
        </nav>
      )}
      {trackedQuest && (
        <button
          type="button"
          className={trackedQuest.readyToClaim ? 'hud-obsidian-card hud-tracked-quest-card is-ready' : 'hud-obsidian-card hud-tracked-quest-card'}
          onClick={() => onOpenModal('quests')}
          title="Abrir Grimório de Missões [L]"
        >
          <div className="hud-tracked-head">
            <span className="hud-tracked-tag">★ Missão</span>
            {trackedQuest.timerText && <span className="hud-tracked-timer">⏱ {trackedQuest.timerText}</span>}
          </div>
          <strong className="hud-tracked-title">{trackedQuest.title}</strong>
          <small className="hud-tracked-obj">{trackedQuest.objectiveText}</small>
        </button>
      )}
    </aside>
  )
}

function ArenaMiniIcon({ kind }: { kind: 'duel' | 'ranking' | 'trials' | 'charge' }) {
  return (
    <svg width={14} height={14} viewBox="0 0 16 16" shapeRendering="crispEdges" aria-hidden="true">
      {kind === 'duel' && (
        <>
          <rect x="2" y="12" width="3" height="2" fill="#d97706" />
          <rect x="4" y="10" width="2" height="2" fill="#fbbf24" />
          <rect x="6" y="8" width="2" height="2" fill="#e2e8f0" />
          <rect x="8" y="6" width="2" height="2" fill="#f8fafc" />
          <rect x="10" y="3" width="3" height="3" fill="#ef4444" />
          <rect x="11" y="12" width="3" height="2" fill="#d97706" />
          <rect x="10" y="10" width="2" height="2" fill="#fbbf24" />
          <rect x="3" y="3" width="3" height="3" fill="#38bdf8" />
        </>
      )}
      {kind === 'ranking' && (
        <>
          <rect x="4" y="3" width="8" height="5" fill="#f59e0b" />
          <rect x="5" y="4" width="6" height="3" fill="#fde047" />
          <rect x="7" y="8" width="2" height="3" fill="#d97706" />
          <rect x="5" y="11" width="6" height="2" fill="#b45309" />
          <rect x="2" y="4" width="2" height="3" fill="#fbbf24" />
          <rect x="12" y="4" width="2" height="3" fill="#fbbf24" />
        </>
      )}
      {kind === 'trials' && (
        <>
          <rect x="7" y="2" width="2" height="12" fill="#a855f7" />
          <rect x="2" y="7" width="12" height="2" fill="#a855f7" />
          <rect x="5" y="5" width="6" height="6" fill="#c084fc" />
          <rect x="7" y="7" width="2" height="2" fill="#ffffff" />
        </>
      )}
      {kind === 'charge' && (
        <>
          <rect x="8" y="1" width="3" height="5" fill="#fde047" />
          <rect x="5" y="6" width="7" height="3" fill="#f59e0b" />
          <rect x="5" y="9" width="3" height="6" fill="#fde047" />
          <rect x="7" y="7" width="2" height="2" fill="#ffffff" />
        </>
      )}
    </svg>
  )
}

export function DuelingArenaBar({
  duelingMode,
  duelFinished,
  rankedActive,
  rivalName,
  specialCharge = 0,
  onMode,
  onRanking,
  onComboTrials,
  onTrain,
}: {
  duelingMode: 'dummies' | 'rival'
  duelFinished: boolean
  rankedActive: boolean
  rivalName?: string
  specialCharge?: number
  telemetry?: CombatTelemetrySnapshot
  onMode: (mode: 'dummies' | 'rival') => void
  onRanking: () => void
  onComboTrials: () => void
  onTrain: () => void
}) {
  const ultFull = specialCharge >= 100
  return (
    <aside
      className="hud-obsidian-card hud-chamfered arena-control-pill"
      aria-label="Controles do Clube de Duelos"
    >
      {rivalName && <span className="arena-pill-rival">{rivalName}</span>}
      <div className="arena-pill-actions">
        <button
          type="button"
          className="arena-pill-btn is-primary"
          onClick={() => onMode(duelingMode === 'rival' && !duelFinished ? 'dummies' : 'rival')}
        >
          <ArenaMiniIcon kind="duel" />
          <span>{duelFinished ? 'Revanche' : duelingMode === 'rival' ? 'Bonecos' : 'Duelar'}</span>
        </button>
        {!rankedActive && (
          <>
            <button type="button" className="arena-pill-btn" onClick={onRanking}>
              <ArenaMiniIcon kind="ranking" />
              <span>Ranking</span>
            </button>
            <button type="button" className="arena-pill-btn" onClick={onComboTrials}>
              <ArenaMiniIcon kind="trials" />
              <span>Desafios</span>
            </button>
            <button
              type="button"
              className="arena-pill-btn is-charge"
              disabled={ultFull}
              onClick={onTrain}
              title={ultFull ? 'Supremo [X] já está em 100%' : 'Encher energia do Supremo [X] para treino'}
            >
              <ArenaMiniIcon kind="charge" />
              <span>{ultFull ? '[X] 100%' : 'Carregar [X]'}</span>
            </button>
          </>
        )}
      </div>
    </aside>
  )
}

const DESKTOP_HOTKEYS = ['Q', 'E', 'R', 'F'] as const
const SLOT_KEY_CODES: readonly [string, string][] = [
  ['KeyQ', 'Digit1'],
  ['KeyE', 'Digit2'],
  ['KeyR', 'Digit3'],
  ['KeyF', 'Digit4'],
]

export function BottomCombatDock({
  slots,
  comboReadySpells,
  magic,
  specialCharge,
  dashCooldownRemaining,
  equippedUltimate,
  activeDeckLabel,
  clashProgress,
  hudMode = 'combat_active',
  onSwitchDeck,
}: {
  slots: LocationInfo['spellSlots']
  comboReadySpells: readonly SpellId[]
  magic: number
  specialCharge: number
  dashCooldownRemaining: number
  equippedUltimate: UltimateId
  activeDeckLabel: string
  clashProgress: number | null
  hudMode?: HudPresentationMode
  onSwitchDeck: () => void
}) {
  const [pressedCodes, setPressedCodes] = useState<ReadonlySet<string>>(() => new Set())

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      setPressedCodes(prev => {
        if (prev.has(e.code)) return prev
        const next = new Set(prev)
        next.add(e.code)
        return next
      })
    }
    const up = (e: KeyboardEvent) => {
      setPressedCodes(prev => {
        if (!prev.has(e.code)) return prev
        const next = new Set(prev)
        next.delete(e.code)
        return next
      })
    }
    const clear = () => setPressedCodes(new Set())
    window.addEventListener('keydown', down)
    window.addEventListener('keyup', up)
    window.addEventListener('blur', clear)
    return () => {
      window.removeEventListener('keydown', down)
      window.removeEventListener('keyup', up)
      window.removeEventListener('blur', clear)
    }
  }, [])

  const ultDef = ULTIMATE_CATALOG[equippedUltimate]
  const ultReady = specialCharge >= 100
  const relaxed = hudMode === 'exploration_relaxed' && clashProgress === null

  return (
    <section
      className={`bottom-combat-dock-wrap${relaxed ? ' is-relaxed' : ''}`}
      aria-label="Barra de Combate"
      data-hud-mode={hudMode}
    >
      {clashProgress !== null && (
        <div className="clash-meter" role="status" aria-live="polite">
          <span>CHOQUE DE FEIXES — Pressione feitiços!</span>
          <meter min={0} max={1} value={clashProgress} />
        </div>
      )}
      <div className="hud-obsidian-card hud-chamfered bottom-combat-dock">
        <button
          type="button"
          className={`dock-deck-btn${pressedCodes.has('Tab') ? ' is-pressed' : ''}`}
          onClick={onSwitchDeck}
          title="Alternar Deck I / Deck II (Tab)"
        >
          <kbd className="keycap-mini">Tab</kbd>
          <strong>{activeDeckLabel}</strong>
        </button>

        <div className="dock-spells-group" role="group" aria-label="Feitiços equipados">
          {slots.map((slot, i) => {
            const spec = SPELLS[slot.id]
            const noMagic = magic < spec.magicCost
            const onCd = slot.remaining > 0
            const cdDeg = onCd
              ? Math.min(360, Math.round((slot.remaining / Math.max(0.1, spec.cooldownSec)) * 360))
              : 0
            const isCombo = comboReadySpells.includes(slot.id)
            const [primaryCode, altCode] = SLOT_KEY_CODES[i]
            const isPressed = pressedCodes.has(primaryCode) || pressedCodes.has(altCode)
            return (
              <div
                key={`${slot.id}-${i}`}
                className={`dock-spell-card dock-spell-ornate${noMagic ? ' no-magic' : ''}${isCombo ? ' combo-ready' : ''}${isPressed ? ' is-pressed' : ''}`}
                style={{ borderColor: isCombo ? '#fbbf24' : spec.color }}
                title={`${spec.name} · ${spec.magicCost} MP`}
              >
                <span className="dock-corner tl" aria-hidden="true" />
                <span className="dock-corner tr" aria-hidden="true" />
                <span className="dock-corner bl" aria-hidden="true" />
                <span className="dock-corner br" aria-hidden="true" />
                {onCd && (
                  <div
                    className="dock-cd-radial"
                    style={{
                      background: `conic-gradient(rgba(2, 6, 23, 0.78) ${cdDeg}deg, transparent ${cdDeg}deg)`,
                    }}
                  />
                )}
                {isCombo && <span className="combo-badge">REAÇÃO!</span>}
                <div className="dock-spell-top">
                  <kbd className="keycap-mini">{DESKTOP_HOTKEYS[i]}/{i + 1}</kbd>
                  <span className="dock-spell-cost">{spec.magicCost}</span>
                </div>
                <div className="dock-spell-center">
                  <SpellMedallionIcon spellId={slot.id} size={26} />
                </div>
                <strong className="dock-spell-name">{spec.name}</strong>
                {onCd && <span className="dock-cd-text">{slot.remaining.toFixed(1)}s</span>}
              </div>
            )
          })}
        </div>

        <div className="dock-tactical-group" role="group" aria-label="Ações táticas">
          <div className={`dock-tactical-card${pressedCodes.has('ShiftLeft') || pressedCodes.has('KeyK') ? ' is-pressed' : ''}`}>
            <kbd className="keycap-mini">Shift</kbd>
            <ActionMedallionIcon kind="shield" size={22} />
            <span>Protego</span>
          </div>
          <div className={`dock-tactical-card${dashCooldownRemaining > 0 ? ' on-cd' : ''}${pressedCodes.has('Space') ? ' is-pressed' : ''}`}>
            <kbd className="keycap-mini">Espaço</kbd>
            <ActionMedallionIcon kind="dash" size={22} />
            <span>{dashCooldownRemaining > 0 ? `${dashCooldownRemaining.toFixed(1)}s` : 'Esquiva'}</span>
          </div>
          <div
            className={`dock-ultimate-orb${ultReady ? ' ult-ready' : ''}${pressedCodes.has('KeyX') ? ' is-pressed' : ''}`}
            title={`${ultDef.name} (${Math.floor(specialCharge)}%) — Pressione X`}
            aria-label={`Supremo ${ultDef.name}: ${Math.floor(specialCharge)}%`}
          >
            <div
              className="dock-ult-orb-fill"
              style={{ height: `${Math.max(0, Math.min(100, specialCharge))}%` }}
              aria-hidden="true"
            />
            <div className="dock-ult-orb-ring" aria-hidden="true" />
            <div className="dock-ult-orb-content">
              <kbd className="keycap-mini">X</kbd>
              <ActionMedallionIcon kind={equippedUltimate} size={22} />
              <strong>{ultReady ? 'PRONTO' : `${Math.floor(specialCharge)}%`}</strong>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
