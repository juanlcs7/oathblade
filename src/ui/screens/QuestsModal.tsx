import { useState } from 'react'
import { CASTLE_ROOMS } from '../../core/world/CastleRooms'
import type { RoomId } from '../../core/world/RoomTypes'
import type { AttributeValues } from '../../core/progression/StatsTypes'
import { SIDEQUEST_LIST } from '../../core/quests/QuestCatalog'
import type { QuestId, QuestLog } from '../../core/quests/QuestTypes'
import type { SecretTrialState } from '../../core/quests/SecretTrialSystem'
import type { HighRiskContract } from '../../core/economy/VillageShopsSystem'
import {
  EXTRA_SIDEQUEST_CATALOG,
  INTERACTIVE_QUEST_CATALOG,
  ORIGINAL_SIDEQUEST_TARGET_ROOMS,
  TEMPORARY_QUEST_REROLL_COST,
  formatQuestCountdown,
  getInteractiveQuestReward,
  type ExpandedQuestState,
  type QuestCategory,
} from '../../core/quests/QuestEngine'
import {
  IconQuestHourglass,
  IconQuestQuillScroll,
  IconQuestRunicKey,
  IconQuestSwordShield,
} from '../icons/HudArtworkAtlas'

type FilterTab = 'all' | QuestCategory

export function QuestsModal({
  questLog,
  expandedQuests,
  bonuses,
  secretTrial,
  highRiskContracts,
  coins,
  onClaim,
  onRerollTemp,
  onTrack,
  onRoute,
  onClose,
}: {
  questLog: QuestLog
  expandedQuests: ExpandedQuestState
  bonuses: AttributeValues
  secretTrial: SecretTrialState
  highRiskContracts: readonly HighRiskContract[]
  coins: number
  onClaim: (questId: string) => void
  onRerollTemp: (slotIndex: number) => void
  onTrack: (questId: string | null) => void
  onRoute: (questId: string) => void
  onClose: () => void
}) {
  const [tab, setTab] = useState<FilterTab>('all')
  const [feedback, setFeedback] = useState<string | null>(null)

  const roomName = (roomId: RoomId) => CASTLE_ROOMS[roomId]?.name ?? roomId

  const readyCounts = {
    interactive: Object.values(expandedQuests.interactiveQuests).filter(q => q.status === 'ready_to_claim').length,
    temporary: expandedQuests.temporaryQuests.filter(q => q.status === 'ready_to_claim').length,
    sidequest:
      Object.values(questLog).filter(q => q.status === 'ready_to_claim').length +
      Object.values(expandedQuests.extraSidequests).filter(q => q.status === 'ready_to_claim').length,
    secret_contract: 0,
  }
  const totalReady = readyCounts.interactive + readyCounts.temporary + readyCounts.sidequest

  const completedTotal =
    Object.values(questLog).filter(q => q.status === 'claimed').length +
    Object.values(expandedQuests.extraSidequests).filter(q => q.status === 'claimed').length +
    Object.values(expandedQuests.interactiveQuests).filter(q => q.status === 'claimed').length +
    (secretTrial.status === 'completed' ? 1 : 0)

  const activeTotal =
    expandedQuests.temporaryQuests.length +
    Object.values(expandedQuests.interactiveQuests).filter(q => q.status !== 'claimed').length +
    Object.values(questLog).filter(q => q.status !== 'claimed').length +
    Object.values(expandedQuests.extraSidequests).filter(q => q.status !== 'claimed').length

  const tabs: Array<{ id: FilterTab; label: string; ready: number }> = [
    { id: 'all', label: 'Todas', ready: totalReady },
    { id: 'interactive', label: 'Interativas', ready: readyCounts.interactive },
    { id: 'temporary', label: 'Temporárias', ready: readyCounts.temporary },
    { id: 'sidequest', label: 'Sidequests', ready: readyCounts.sidequest },
    { id: 'secret_contract', label: 'Segredos & Contratos', ready: readyCounts.secret_contract },
  ]

  const handleRoute = (questId: string, label: string) => {
    onRoute(questId)
    setFeedback(`Rota traçada no Mapa para "${label}".`)
  }

  return (
    <div className="quests-modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="quests-grimoire-title">
      <div className="quests-grimoire-modal">
        <header className="quests-grimoire-header">
          <div className="quests-header-title-wrap">
            <IconQuestQuillScroll size={28} />
            <div>
              <h2 id="quests-grimoire-title">Grimório de Missões &amp; Contratos</h2>
              <p className="quests-subtitle">
                {completedTotal} Concluídas • {activeTotal} Ativas
                {totalReady > 0 ? ` • ${totalReady} pronta(s) para resgatar` : ''}
              </p>
            </div>
          </div>
          <button type="button" className="quests-close-btn" autoFocus onClick={onClose}>
            Fechar [L]
          </button>
        </header>

        <section className="quests-bonuses-strip" aria-label="Bônus Permanentes Acumulados">
          <span className="quests-bonus-pill">❤ Vida +{bonuses.hp}</span>
          <span className="quests-bonus-pill">⚔ Ataque +{bonuses.attack}</span>
          <span className="quests-bonus-pill">🛡 Defesa +{bonuses.defense}</span>
          <span className="quests-bonus-pill">✦ Magia +{bonuses.magic}</span>
          <span className="quests-bonus-pill">⚡ Crítico +{Math.round(bonuses.critDamage * 100)}%</span>
          <span className="quests-bonus-pill">◈ Ouro +{Math.round(bonuses.goldGain * 100)}%</span>
        </section>

        <nav className="quests-tabs-bar" aria-label="Categorias de Missões">
          {tabs.map(t => (
            <button
              key={t.id}
              type="button"
              className={tab === t.id ? 'quests-tab-btn active' : 'quests-tab-btn'}
              onClick={() => setTab(t.id)}
            >
              <span>{t.label}</span>
              {t.ready > 0 && (
                <span className="quests-tab-badge" title={`${t.ready} para resgatar`}>
                  {t.ready}
                </span>
              )}
            </button>
          ))}
        </nav>

        {feedback && <div className="quests-feedback-toast" role="status">{feedback}</div>}

        <div className="quests-cards-scroll">
          {/* 1. MISSÕES INTERATIVAS */}
          {(tab === 'all' || tab === 'interactive') &&
            INTERACTIVE_QUEST_CATALOG.map(def => {
              const prog = expandedQuests.interactiveQuests[def.id]
              const isTracked = expandedQuests.trackedQuestId === def.id
              const currentStepIdx = Math.min(def.steps.length - 1, prog.currentStepIndex)
              const targetRoom = def.steps[currentStepIdx]?.roomId ?? 'central_courtyard'
              const reward = getInteractiveQuestReward(def, prog)
              return (
                <article
                  key={def.id}
                  className={`quest-grimoire-card is-interactive ${prog.status === 'ready_to_claim' ? 'is-ready' : ''} ${prog.status === 'claimed' ? 'is-claimed' : ''}`}
                >
                  <div className="quest-card-top">
                    <div className="quest-card-icon"><IconQuestQuillScroll size={24} /></div>
                    <div className="quest-card-head-text">
                      <span className="quest-cat-badge cat-interactive">Missão Interativa</span>
                      <h3>{def.title}</h3>
                    </div>
                    <span className="quest-room-pill">📍 {roomName(targetRoom)}</span>
                  </div>
                  <p className="quest-card-desc">{def.description}</p>
                  <ul className="quest-steps-checklist">
                    {def.steps.map((st, i) => {
                      const done = prog.status !== 'in_progress' || i < prog.currentStepIndex
                      return (
                        <li key={st.stepId} className={done ? 'step-done' : i === prog.currentStepIndex ? 'step-current' : ''}>
                          <span>{done ? '✓' : '○'}</span> {i + 1}. {st.label}
                        </li>
                      )
                    })}
                    {prog.awaitingChoice && (
                      <li className="step-current">
                        <span>◆</span> Decisão pendente — interaja novamente com a pista em {roomName(targetRoom)}!
                      </li>
                    )}
                  </ul>
                  <div className="quest-reward-chips">
                    <span className="reward-chip">{reward.summaryText}</span>
                  </div>
                  <div className="quest-card-actions">
                    {prog.status === 'ready_to_claim' ? (
                      <button type="button" className="quest-btn-claim" onClick={() => onClaim(def.id)}>
                        ✦ Resgatar Recompensa
                      </button>
                    ) : prog.status === 'claimed' ? (
                      <span className="quest-claimed-tag">✓ Concluída • Bônus Ativo</span>
                    ) : (
                      <>
                        <button type="button" className="quest-btn-secondary" onClick={() => handleRoute(def.id, def.title)}>
                          Traçar Rota
                        </button>
                        <button
                          type="button"
                          className={isTracked ? 'quest-btn-track active' : 'quest-btn-track'}
                          onClick={() => onTrack(isTracked ? null : def.id)}
                        >
                          {isTracked ? '★ Rastreando' : 'Rastrear'}
                        </button>
                      </>
                    )}
                  </div>
                </article>
              )
            })}

          {/* 2. MISSÕES TEMPORÁRIAS */}
          {(tab === 'all' || tab === 'temporary') &&
            expandedQuests.temporaryQuests.map((q, slotIdx) => {
              const isTracked = expandedQuests.trackedQuestId === q.instanceId
              const urgency = q.remainingSec <= 120 ? 'urgent' : q.remainingSec <= 300 ? 'warn' : 'calm'
              return (
                <article
                  key={q.instanceId}
                  className={`quest-grimoire-card is-temporary ${q.status === 'ready_to_claim' ? 'is-ready' : ''}`}
                >
                  <div className="quest-card-top">
                    <div className="quest-card-icon"><IconQuestHourglass size={24} /></div>
                    <div className="quest-card-head-text">
                      <span className="quest-cat-badge cat-temporary">
                        {q.tier === 'flash' ? 'Contrato Relâmpago' : 'Desafio do Ciclo'}
                      </span>
                      <h3>{q.title}</h3>
                    </div>
                    <span className={`quest-timer-pill timer-${urgency}`}>⏱ {formatQuestCountdown(q.remainingSec)}</span>
                  </div>
                  <p className="quest-card-desc">{q.description}</p>
                  <div className="quest-bar-row">
                    <progress value={q.progress} max={q.target} aria-label={q.title} />
                    <span>{q.progress}/{q.target}</span>
                  </div>
                  <div className="quest-reward-chips">
                    <span className="reward-chip">{q.reward.summaryText}</span>
                    <span className="quest-room-pill">📍 {roomName(q.targetRoomId)}</span>
                  </div>
                  <div className="quest-card-actions">
                    {q.status === 'ready_to_claim' ? (
                      <button type="button" className="quest-btn-claim" onClick={() => onClaim(q.instanceId)}>
                        ✦ Resgatar Recompensa
                      </button>
                    ) : (
                      <>
                        <button type="button" className="quest-btn-secondary" onClick={() => handleRoute(q.instanceId, q.title)}>
                          Traçar Rota
                        </button>
                        <button
                          type="button"
                          className={isTracked ? 'quest-btn-track active' : 'quest-btn-track'}
                          onClick={() => onTrack(isTracked ? null : q.instanceId)}
                        >
                          {isTracked ? '★ Rastreando' : 'Rastrear'}
                        </button>
                        <button
                          type="button"
                          className="quest-btn-reroll"
                          disabled={coins < TEMPORARY_QUEST_REROLL_COST}
                          onClick={() => onRerollTemp(slotIdx)}
                          title={`Trocar contrato por ${TEMPORARY_QUEST_REROLL_COST} Moedas`}
                        >
                          Trocar ({TEMPORARY_QUEST_REROLL_COST} ◈)
                        </button>
                      </>
                    )}
                  </div>
                </article>
              )
            })}

          {/* 3. SIDEQUESTS PERMANENTES (4 ORIGINAIS + 4 NOVAS) */}
          {(tab === 'all' || tab === 'sidequest') && (
            <>
              {SIDEQUEST_LIST.map(quest => {
                const { currentCount, status } = questLog[quest.id as QuestId]
                const isTracked = expandedQuests.trackedQuestId === quest.id
                const targetRoom = ORIGINAL_SIDEQUEST_TARGET_ROOMS[quest.id as QuestId]
                return (
                  <article
                    key={quest.id}
                    className={`quest-grimoire-card is-sidequest ${status === 'ready_to_claim' ? 'is-ready' : ''} ${status === 'claimed' ? 'is-claimed' : ''}`}
                  >
                    <div className="quest-card-top">
                      <div className="quest-card-icon"><IconQuestSwordShield size={24} /></div>
                      <div className="quest-card-head-text">
                        <span className="quest-cat-badge cat-sidequest">Sidequest Permanente</span>
                        <h3>{quest.title}</h3>
                      </div>
                      <span className="quest-room-pill">📍 {roomName(targetRoom)}</span>
                    </div>
                    <p className="quest-card-desc">{quest.description}</p>
                    <div className="quest-bar-row">
                      <progress value={currentCount} max={quest.targetCount} aria-label={quest.title} />
                      <span>{currentCount}/{quest.targetCount}</span>
                    </div>
                    <div className="quest-reward-chips">
                      <span className="reward-chip">{quest.rewardSummaryText}</span>
                      {quest.coinReward && <span className="reward-chip chip-coin">+{quest.coinReward} Moedas</span>}
                    </div>
                    <div className="quest-card-actions">
                      {status === 'ready_to_claim' ? (
                        <button type="button" className="quest-btn-claim" onClick={() => onClaim(quest.id)}>
                          ✦ Resgatar Recompensa
                        </button>
                      ) : status === 'claimed' ? (
                        <span className="quest-claimed-tag">✓ Concluída • Bônus Ativo</span>
                      ) : (
                        <>
                          <button type="button" className="quest-btn-secondary" onClick={() => handleRoute(quest.id, quest.title)}>
                            Traçar Rota
                          </button>
                          <button
                            type="button"
                            className={isTracked ? 'quest-btn-track active' : 'quest-btn-track'}
                            onClick={() => onTrack(isTracked ? null : quest.id)}
                          >
                            {isTracked ? '★ Rastreando' : 'Rastrear'}
                          </button>
                        </>
                      )}
                    </div>
                  </article>
                )
              })}

              {EXTRA_SIDEQUEST_CATALOG.map(quest => {
                const prog = expandedQuests.extraSidequests[quest.id]
                const isTracked = expandedQuests.trackedQuestId === quest.id
                return (
                  <article
                    key={quest.id}
                    className={`quest-grimoire-card is-sidequest ${prog.status === 'ready_to_claim' ? 'is-ready' : ''} ${prog.status === 'claimed' ? 'is-claimed' : ''}`}
                  >
                    <div className="quest-card-top">
                      <div className="quest-card-icon"><IconQuestSwordShield size={24} /></div>
                      <div className="quest-card-head-text">
                        <span className="quest-cat-badge cat-sidequest">Sidequest Permanente</span>
                        <h3>{quest.title}</h3>
                      </div>
                      <span className="quest-room-pill">📍 {roomName(quest.targetRoomId)}</span>
                    </div>
                    <p className="quest-card-desc">{quest.description}</p>
                    <div className="quest-bar-row">
                      <progress value={prog.currentCount} max={quest.targetCount} aria-label={quest.title} />
                      <span>{prog.currentCount}/{quest.targetCount}</span>
                    </div>
                    <div className="quest-reward-chips">
                      <span className="reward-chip">{quest.reward.summaryText}</span>
                    </div>
                    <div className="quest-card-actions">
                      {prog.status === 'ready_to_claim' ? (
                        <button type="button" className="quest-btn-claim" onClick={() => onClaim(quest.id)}>
                          ✦ Resgatar Recompensa
                        </button>
                      ) : prog.status === 'claimed' ? (
                        <span className="quest-claimed-tag">✓ Concluída • Bônus Ativo</span>
                      ) : (
                        <>
                          <button type="button" className="quest-btn-secondary" onClick={() => handleRoute(quest.id, quest.title)}>
                            Traçar Rota
                          </button>
                          <button
                            type="button"
                            className={isTracked ? 'quest-btn-track active' : 'quest-btn-track'}
                            onClick={() => onTrack(isTracked ? null : quest.id)}
                          >
                            {isTracked ? '★ Rastreando' : 'Rastrear'}
                          </button>
                        </>
                      )}
                    </div>
                  </article>
                )
              })}
            </>
          )}

          {/* 4. SEGREDOS & CONTRATOS DE ALTO RISCO */}
          {(tab === 'all' || tab === 'secret_contract') && (
            <>
              <article className="quest-grimoire-card is-secret">
                <div className="quest-card-top">
                  <div className="quest-card-icon"><IconQuestRunicKey size={24} /></div>
                  <div className="quest-card-head-text">
                    <span className="quest-cat-badge cat-secret">Missão Secreta</span>
                    <h3>Juramento Oculto</h3>
                  </div>
                  <span className="quest-room-pill">📍 {roomName('secret_chamber')}</span>
                </div>
                <p className="quest-card-desc">
                  Encontre o altar na Câmara Oculta (além da passagem da tocha antiga no Pátio Central) e vença Vesper usando Parries e Reações Elementais.
                </p>
                <p className="quest-secret-meta">
                  Estado: <strong>{({ not_started: 'Não iniciada', active: 'Provação em andamento', completed: 'Concluída' })[secretTrial.status]}</strong> • Tentativas: {secretTrial.attempts} • Parries: {secretTrial.parryHitsLanded} • Reações: {secretTrial.reactionHitsLanded}
                </p>
                <div className="quest-reward-chips">
                  <span className="reward-chip">Ponta Rúnica Lendária do Juramento Oculto • Teto +75</span>
                </div>
                <div className="quest-card-actions">
                  {secretTrial.rewardClaimed ? (
                    <span className="quest-claimed-tag">✓ Recompensa Exclusiva Recebida</span>
                  ) : (
                    <button type="button" className="quest-btn-secondary" onClick={() => handleRoute('secret_trial_mirror_oath', 'Juramento Oculto')}>
                      Traçar Rota
                    </button>
                  )}
                </div>
              </article>

              {highRiskContracts.length > 0 ? (
                highRiskContracts.map(c => (
                  <article key={c.id} className="quest-grimoire-card is-secret">
                    <div className="quest-card-top">
                      <div className="quest-card-icon"><IconQuestRunicKey size={24} /></div>
                      <div className="quest-card-head-text">
                        <span className="quest-cat-badge cat-secret">Contrato do Javali Caolho</span>
                        <h3>{c.title}</h3>
                      </div>
                      <span className="quest-room-pill">📍 {roomName('bruma_alta_valley')}</span>
                    </div>
                    <p className="quest-card-desc">{c.description}</p>
                    <div className="quest-bar-row">
                      <progress value={c.progress} max={c.targetCount} aria-label={c.title} />
                      <span>{c.progress}/{c.targetCount}</span>
                    </div>
                    <div className="quest-reward-chips">
                      <span className="reward-chip">+{c.rewardCoins} Moedas • +{c.rewardElderFragments} Frag. Varinha</span>
                    </div>
                  </article>
                ))
              ) : (
                <article className="quest-grimoire-card is-secret">
                  <div className="quest-card-top">
                    <div className="quest-card-icon"><IconQuestRunicKey size={24} /></div>
                    <div className="quest-card-head-text">
                      <span className="quest-cat-badge cat-secret">Contrato Clandestino</span>
                      <h3>Estalagem do Javali Caolho</h3>
                    </div>
                    <span className="quest-room-pill">📍 {roomName('bruma_alta_valley')}</span>
                  </div>
                  <p className="quest-card-desc">
                    Visite o Velho Gorin na Estalagem do Javali Caolho (Vila de Bruma-Alta) para aceitar contratos de alto risco com recompensas raras.
                  </p>
                  <div className="quest-card-actions">
                    <button type="button" className="quest-btn-secondary" onClick={() => handleRoute('boar_contract_active', 'Estalagem do Javali Caolho')}>
                      Traçar Rota
                    </button>
                  </div>
                </article>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  )
}
