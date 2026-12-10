import type { LocationInfo } from '../../render/EngineRunner'
import { SpellLabel } from './SpellLabel'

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

export function CombatPowerBadge({ power }: { power: number }) {
  return <strong className="power-badge" title="Poder de Combate">PC {power}</strong>
}

export function HudHeader({
  roomName,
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
  onOpenQuests,
  onOpenMap,
  onOpenSave,
  statusMeta,
}: {
  roomName: string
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
  onOpenQuests: () => void
  onOpenMap: () => void
  onOpenSave: () => void
  statusMeta?: string
}) {
  return (
    <header className="hud-header">
      <div className="hud-header-row1">
        <div className="hud-room-meta">
          <h1 className="room-name" aria-live="polite">{roomName}</h1>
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

export function CombatHud({ hp, maxHp, magic, maxMagic, stability, maxStability, guardBroken, specialCharge, clashProgress, slots, deck, onSwitchDeck, onTrain, duelingMode, duelFinished, onMode, rivalName, onRanking, rankedActive }: LocationInfo['vitals'] & {
  rankedActive: boolean
  rivalName?: string; onRanking: () => void
  duelingMode: LocationInfo['duelingMode']; duelFinished: boolean; onMode: (mode: LocationInfo['duelingMode']) => void
  clashProgress: number | null; onTrain: () => void
  slots?: LocationInfo['spellSlots']; deck?: string; onSwitchDeck: () => void
}) {
  return (
    <div className="combat-hud">
      <ResourceBar label="Vida" value={hp} max={maxHp} />
      <ResourceBar label="Magia" value={magic} max={maxMagic} />
      <div className="stability-meter" data-broken={guardBroken}>
        <ResourceBar label={guardBroken ? 'GUARDA QUEBRADA!' : 'Estabilidade'} value={stability} max={maxStability} />
      </div>
      <div className="resource-bar special-meter" data-ready={specialCharge >= 100}>
        <span>Especial</span><meter aria-label="Especial" min={0} max={100} value={specialCharge} />
        <span>{specialCharge >= 100 ? 'PRONTO [X]' : Math.floor(specialCharge) + '%'}</span>
      </div>
      {deck && (
        <div className="dueling-controls">
          <button type="button" disabled={rankedActive && !duelFinished} className="mode-toggle" onClick={onSwitchDeck}>Deck: {deck}</button>
          {!rankedActive && <button type="button" className="mode-toggle" onClick={onTrain}>Carregar especial</button>}
          <button type="button" className="mode-toggle" aria-pressed={duelingMode === 'rival'}
            onClick={() => onMode(duelingMode === 'rival' ? 'dummies' : 'rival')}>Arena: {duelingMode === 'rival' ? 'Duelista Rival' : 'Bonecos'}</button>
          <button type="button" className="mode-toggle" onClick={onRanking}>Ranking</button>
        </div>
      )}
      {deck && duelingMode === 'rival' && <div className="rival-caption">{rivalName}
        {duelFinished && <button type="button" className="mode-toggle" onClick={() => onMode('rival')}>Duelar Novamente</button>}</div>}
      {clashProgress !== null && <div className="clash-banner">
        <strong>Choque de feixes</strong><meter aria-label="Vantagem na disputa" min={0} max={1} value={clashProgress} />
        <span>APERTE ATAQUE/FEITIÇOS RÁPIDO! (OU [X] ESPECIAL PARA VENCER)</span>
      </div>}
      {slots && <div className="desktop-spells">{slots.map((slot, i) =>
        <SpellLabel key={i} {...slot} magic={magic} />)}</div>}
    </div>
  )
}
