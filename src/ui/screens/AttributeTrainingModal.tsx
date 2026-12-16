import { useEffect, useRef, useState } from 'react'
import { ACADEMY_HOUSES, type WizardAppearance } from '../../core/character/HouseSystem'
import {
  ATTRIBUTE_MILESTONE_LEVELS,
  ATTRIBUTE_THEME_META,
  RESET_ATTRIBUTES_PATRONOS_COST,
  type AttributeMilestone,
  type AttributeStepPreview,
  type WizardBuildArchetype,
} from '../../core/progression/AttributeTrainingSystem'
import type { AttributeKey } from '../../core/progression/StatsTypes'
import { WizardPortraitCanvas } from '../hud/WizardPortraitCanvas'
import { AttributePixelIcon, PatronosPixelIcon } from '../icons/HudArtworkAtlas'
import type { WardrobeBaseAppearance, WardrobeSlot, WardrobeState } from '../../core/appearance/WardrobeSystem'
import type { TransmogState, VisualSlotId } from '../../core/appearance/TransmogSystem'
import type { WandState } from '../../core/progression/WandSystem'
import { WardrobeStudioPanel } from './WardrobeStudioPanel'

export interface AttributeTrainingSummaryView {
  archetype: WizardBuildArchetype
  unlockedMilestonesCount: number
  totalInvestedCoins: number
  resetCoinsFee: number
  previews1: AttributeStepPreview[]
  previews5: AttributeStepPreview[]
}

export function AttributeTrainingModal({
  revision,
  appearance,
  combatPower,
  coins,
  patronos,
  summary,
  wardrobe,
  transmog,
  wand,
  onUpdateWardrobeBase,
  onEquipWardrobeItem,
  onToggleTransmogHidden,
  onTrain,
  onReset,
  onClose,
}: {
  revision: number
  appearance: WizardAppearance
  combatPower: number
  coins: number
  patronos: number
  summary: AttributeTrainingSummaryView
  wardrobe: WardrobeState
  transmog: TransmogState
  wand?: WandState
  onUpdateWardrobeBase: (partial: Partial<WardrobeBaseAppearance>) => { ok: boolean; reason?: string }
  onEquipWardrobeItem: (slot: WardrobeSlot, itemId: string) => { ok: boolean; reason?: string }
  onToggleTransmogHidden: (slot: VisualSlotId, hidden: boolean) => void
  onTrain: (attr: AttributeKey, steps: 1 | 5) => {
    ok: boolean
    pcDelta?: number
    message?: string
    unlockedMilestoneTitle?: string
  }
  onReset: (currency: 'coins' | 'patronos') => { ok: boolean; message?: string }
  onClose: () => void
}) {
  const [activeTab, setActiveTab] = useState<'attributes' | 'wardrobe'>('attributes')
  const [hoveredStep5Attr, setHoveredStep5Attr] = useState<AttributeKey | null>(null)
  const [inspectedMilestone, setInspectedMilestone] = useState<{ attr: AttributeKey; milestone: AttributeMilestone } | null>(null)
  const [showResetConfirm, setShowResetConfirm] = useState(false)
  const [pulsedCard, setPulsedCard] = useState<{ attr: AttributeKey; id: number } | null>(null)
  const [pcFloat, setPcFloat] = useState<{ delta: number; id: number } | null>(null)
  const [feedback, setFeedback] = useState<{ kind: 'ok' | 'error'; text: string } | null>(null)
  const [displayedPc, setDisplayedPc] = useState(combatPower)
  const pcAnimRef = useRef<number | null>(null)
  const displayedPcRef = useRef(combatPower)
  const pulseCounterRef = useRef(1)

  // Animação numérica rolante (odometer roll-up) do PC Total
  useEffect(() => {
    const startVal = displayedPcRef.current
    const endVal = combatPower
    if (startVal === endVal) return
    const startMs = performance.now()
    const duration = 340

    const step = (now: number) => {
      const t = Math.min(1, (now - startMs) / duration)
      const eased = 1 - Math.pow(1 - t, 3)
      const val = Math.round(startVal + (endVal - startVal) * eased)
      displayedPcRef.current = val
      setDisplayedPc(val)
      if (t < 1) {
        pcAnimRef.current = window.requestAnimationFrame(step)
      }
    }
    pcAnimRef.current = window.requestAnimationFrame(step)
    return () => {
      if (pcAnimRef.current !== null) window.cancelAnimationFrame(pcAnimRef.current)
    }
  }, [combatPower, revision])

  // Limpa pulso flutuante após 1.3s
  useEffect(() => {
    if (!pcFloat) return
    const id = window.setTimeout(() => setPcFloat(null), 1300)
    return () => window.clearTimeout(id)
  }, [pcFloat?.id])

  // Limpa onda de energia do cartão após 650ms
  useEffect(() => {
    if (!pulsedCard) return
    const id = window.setTimeout(() => setPulsedCard(null), 650)
    return () => window.clearTimeout(id)
  }, [pulsedCard?.id])

  const house = ACADEMY_HOUSES[appearance.houseId]
  const preview5Map = new Map(summary.previews5.map(p => [p.attr, p]))

  const triggerTrain = (attr: AttributeKey, steps: 1 | 5) => {
    const res = onTrain(attr, steps)
    if (res.message) {
      setFeedback({ kind: res.ok ? 'ok' : 'error', text: res.message })
    }
    if (res.ok) {
      const nextId = pulseCounterRef.current++
      setPulsedCard({ attr, id: nextId })
      if (res.pcDelta && res.pcDelta > 0) {
        setPcFloat({ delta: res.pcDelta, id: nextId })
      }
    }
  }

  return (
    <div
      className="wand-modal-backdrop"
      onClick={e => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="attr-training-title"
        className="interaction-dialog training-dialog attr-chamber-modal"
      >
        {/* Cabeçalho & Perfil da Build */}
        <header className="attr-chamber-header">
          <div className="attr-profile-cluster">
            <div className="attr-portrait-frame" style={{ borderColor: house.secondaryColor }}>
              <WizardPortraitCanvas appearance={appearance} size={52} />
            </div>
            <div className="attr-profile-meta">
              <div className="attr-title-line">
                <h2 id="attr-training-title">Câmara de Treinamento & Maestria</h2>
                <span
                  className="attr-archetype-badge"
                  style={{ borderColor: summary.archetype.color, color: summary.archetype.color }}
                  title={summary.archetype.summary}
                >
                  ✦ {summary.archetype.title}
                </span>
              </div>
              <small className="attr-archetype-sub">
                {appearance.studentName} · {house.name} · {summary.unlockedMilestonesCount} Marcos Ativos · {summary.archetype.summary}
              </small>
            </div>
          </div>

          <div className="attr-header-controls">
            <div className="attr-pc-live-box">
              <small>Poder de Combate</small>
              <strong>{displayedPc} PC</strong>
              {pcFloat && (
                <span key={pcFloat.id} className="attr-pc-float-pulse" aria-live="polite">
                  +{pcFloat.delta} PC!
                </span>
              )}
            </div>
            <div className="attr-wallet-pills">
              <span className="relic-pill-res">Moedas: <b>{coins}</b></span>
              <span className="patronos-header-pill">
                <PatronosPixelIcon size={14} />
                <b>{patronos}</b>
              </span>
            </div>
            <div className="attr-header-buttons">
              <button
                type="button"
                className="relic-mini-btn attr-reset-toggle-btn"
                disabled={summary.totalInvestedCoins <= 0}
                onClick={() => setShowResetConfirm(v => !v)}
                title="Redistribuir todos os níveis de atributos e recuperar moedas investidas"
              >
                Redistribuir Build
              </button>
              <button type="button" className="relic-close-btn" onClick={onClose}>
                Fechar <kbd className="keycap-mini">Esc</kbd>
              </button>
            </div>
          </div>
        </header>

        <nav className="attr-top-tabs" aria-label="Abas do Perfil do Bruxo">
          <button
            type="button"
            className={activeTab === 'attributes' ? 'attr-top-tab active' : 'attr-top-tab'}
            onClick={() => setActiveTab('attributes')}
          >
            ⚔ Atributos &amp; Maestria
          </button>
          <button
            type="button"
            className={activeTab === 'wardrobe' ? 'attr-top-tab active' : 'attr-top-tab'}
            onClick={() => setActiveTab('wardrobe')}
          >
            ✦ Guarda-Roupa &amp; Aparência
          </button>
        </nav>

        <div className="attr-modal-scroll-body">
        {activeTab === 'wardrobe' ? (
          <WardrobeStudioPanel
            houseId={appearance.houseId}
            wardrobe={wardrobe}
            transmog={transmog}
            wand={wand}
            onUpdateBase={onUpdateWardrobeBase}
            onEquipItem={onEquipWardrobeItem}
            onToggleSlotHidden={onToggleTransmogHidden}
          />
        ) : (
          <>

        {/* Confirmação inline de Redistribuição de Build */}
        {showResetConfirm && (
          <section className="attr-reset-drawer" aria-label="Confirmar redistribuição de atributos">
            <div>
              <strong>Redistribuir Build Arcana</strong>
              <p>
                Zera todos os 6 atributos para Nv. 0 e devolve <strong>{summary.totalInvestedCoins} Moedas</strong>{' '}
                (100% do valor investido) para testar novas combinações.
              </p>
            </div>
            <div className="attr-reset-actions">
              <button
                type="button"
                className="relic-mini-btn slot-enhance-btn"
                onClick={() => {
                  const res = onReset('coins')
                  if (res.message) setFeedback({ kind: res.ok ? 'ok' : 'error', text: res.message })
                  if (res.ok) setShowResetConfirm(false)
                }}
              >
                Redistribuir (Taxa: {summary.resetCoinsFee} Moedas)
              </button>
              <button
                type="button"
                className="relic-mini-btn inv-summon-patronos-btn"
                disabled={patronos < RESET_ATTRIBUTES_PATRONOS_COST}
                onClick={() => {
                  const res = onReset('patronos')
                  if (res.message) setFeedback({ kind: res.ok ? 'ok' : 'error', text: res.message })
                  if (res.ok) setShowResetConfirm(false)
                }}
              >
                <PatronosPixelIcon size={14} />
                Usar {RESET_ATTRIBUTES_PATRONOS_COST} Patronos (Reembolso Total)
              </button>
              <button type="button" className="relic-mini-btn" onClick={() => setShowResetConfirm(false)}>
                Cancelar
              </button>
            </div>
          </section>
        )}

        {feedback && (
          <div
            className={`relic-feedback-banner ${feedback.kind === 'ok' ? 'is-ok' : 'is-error'}`}
            role="status"
            aria-live="polite"
          >
            {feedback.text}
          </div>
        )}

        {/* Grade 2x3 de Cartões Ricos e Interativos */}
        <div className="attr-cards-grid">
          {summary.previews1.map(p1 => {
            const p5 = preview5Map.get(p1.attr) ?? p1
            const theme = ATTRIBUTE_THEME_META[p1.attr]
            const showing5 = hoveredStep5Attr === p1.attr
            const activePreview = showing5 ? p5 : p1
            const isPulsing = pulsedCard?.attr === p1.attr
            const maxMilestoneLevel = ATTRIBUTE_MILESTONE_LEVELS[ATTRIBUTE_MILESTONE_LEVELS.length - 1]
            const progressPct = Math.min(100, Math.round((p1.currentLevel / maxMilestoneLevel) * 100))
            const inspectedHere =
              inspectedMilestone && inspectedMilestone.attr === p1.attr
                ? inspectedMilestone.milestone
                : null

            return (
              <article
                key={p1.attr}
                className={`attr-mastery-card${isPulsing ? ' is-energy-pulse' : ''}`}
                style={
                  {
                    '--attr-color': theme.color,
                    '--attr-glow': theme.glowColor,
                  } as React.CSSProperties
                }
              >
                <div className="attr-card-head">
                  <div className="attr-icon-box" style={{ borderColor: `${theme.color}88`, background: theme.glowColor }}>
                    <AttributePixelIcon attr={p1.attr} size={30} />
                  </div>
                  <div className="attr-card-titles">
                    <div className="attr-card-title-row">
                      <h3>{theme.label}</h3>
                      <span className="attr-level-pill" style={{ borderColor: theme.color, color: theme.color }}>
                        Nv. {p1.currentLevel}
                      </span>
                    </div>
                    <small>{theme.subtitle}</small>
                  </div>
                </div>

                {/* Barra de Marcos de Maestria (5, 10, 15, 20, 25, 30) */}
                <div className="attr-milestone-section">
                  <div className="attr-milestone-head">
                    <span>
                      {p1.currentMilestone
                        ? `Marco Ativo: ${p1.currentMilestone.title}`
                        : 'Sem marco ativo ainda'}
                    </span>
                    <small>
                      {p1.nextMilestone
                        ? `Próximo: Nv. ${p1.nextMilestone.level}`
                        : 'Maestria Máxima ✦'}
                    </small>
                  </div>
                  <div className="attr-milestone-track">
                    <div
                      className="attr-milestone-fill"
                      style={{ width: `${progressPct}%`, backgroundColor: theme.color }}
                    />
                    <div className="attr-milestone-nodes">
                      {p1.milestones.map(m => {
                        const unlocked = p1.currentLevel >= m.level
                        const isInspected = inspectedHere?.level === m.level
                        return (
                          <button
                            key={m.level}
                            type="button"
                            className={`attr-milestone-dot${unlocked ? ' is-unlocked' : ''}${isInspected ? ' is-inspected' : ''}`}
                            style={{
                              borderColor: unlocked || isInspected ? theme.color : '#475569',
                              backgroundColor: unlocked ? theme.color : '#0f172a',
                            }}
                            title={`Nv. ${m.level} — ${m.title}: ${m.description}`}
                            onMouseEnter={() => setInspectedMilestone({ attr: p1.attr, milestone: m })}
                            onMouseLeave={() => setInspectedMilestone(null)}
                            onClick={() =>
                              setInspectedMilestone(prev =>
                                prev && prev.attr === p1.attr && prev.milestone.level === m.level
                                  ? null
                                  : { attr: p1.attr, milestone: m },
                              )
                            }
                          >
                            {m.level}
                          </button>
                        )
                      })}
                    </div>
                  </div>
                  <div className="attr-milestone-detail">
                    {inspectedHere ? (
                      <span>
                        <strong style={{ color: theme.color }}>
                          Nv. {inspectedHere.level} · {inspectedHere.title}:
                        </strong>{' '}
                        {inspectedHere.description}
                      </span>
                    ) : p1.nextMilestone ? (
                      <span>
                        Próx. Marco (Nv. {p1.nextMilestone.level} — {p1.nextMilestone.title}):{' '}
                        <b>{p1.nextMilestone.description}</b>
                      </span>
                    ) : (
                      <span>Todos os 6 Marcos de Maestria desbloqueados!</span>
                    )}
                  </div>
                </div>

                {/* Comparador Numérico Dinâmico (+1 ou +5 ao passar o mouse) */}
                <div className="attr-evolution-bar">
                  <div className="attr-evo-values">
                    <span>{activePreview.beforeValue}</span>
                    <span className="attr-evo-arrow" style={{ color: theme.color }}>→</span>
                    <strong style={{ color: theme.color }}>{activePreview.afterValue}</strong>
                    {showing5 && <em className="attr-step-tag">(+5 Nvs)</em>}
                  </div>
                  <span className="attr-evo-pc">+{activePreview.deltaPc} PC</span>
                </div>

                {activePreview.willUnlockMilestone && (
                  <div className="attr-unlock-callout" style={{ borderColor: `${theme.color}88` }}>
                    ✦ Desbloqueia Marco: <b>{activePreview.willUnlockMilestone.title}</b> ({activePreview.willUnlockMilestone.description})
                  </div>
                )}

                {/* Botões Duplos de Ação: Treinar +1 e +5 */}
                <div className="attr-action-row">
                  <button
                    type="button"
                    className="relic-mini-btn attr-train-one-btn"
                    disabled={!p1.canAffordAll}
                    onClick={() => triggerTrain(p1.attr, 1)}
                    aria-label={`Treinar ${theme.label} +1 por ${p1.totalCost} moedas`}
                  >
                    Treinar +1 • {p1.totalCost} Moedas
                  </button>
                  <button
                    type="button"
                    className="relic-mini-btn attr-train-five-btn"
                    disabled={p5.affordableSteps === 0}
                    title={
                      p5.canAffordAll
                        ? `Treinar +5 níveis de ${theme.label} por ${p5.totalCost} Moedas (+${p5.deltaPc} PC)`
                        : p5.affordableSteps > 0
                          ? `Saldo atual permite +${p5.affordableSteps} níveis (custo para +5: ${p5.totalCost} Moedas)`
                          : `Necessário ${p5.totalCost} Moedas para +5 níveis`
                    }
                    onMouseEnter={() => setHoveredStep5Attr(p1.attr)}
                    onMouseLeave={() => setHoveredStep5Attr(null)}
                    onFocus={() => setHoveredStep5Attr(p1.attr)}
                    onBlur={() => setHoveredStep5Attr(null)}
                    onClick={() => triggerTrain(p1.attr, 5)}
                  >
                    +5 {p5.canAffordAll ? `(${p5.totalCost}m)` : p5.affordableSteps > 0 ? `(+${p5.affordableSteps})` : `(${p5.totalCost}m)`}
                  </button>
                </div>
              </article>
            )
          })}
        </div>
          </>
        )}
        </div>
      </div>
    </div>
  )
}
