import { useEffect, useMemo, useRef, useState } from 'react'
import {
  ASTRAL_CHEST_COST_1X,
  ASTRAL_CHEST_COST_5X,
  canRefineWand,
  computeWandStats,
  formatWandDisplayName,
  getNextWandRarityTier,
  getWandAwakenCost,
  getWandComboKey,
  getWandRefineCost,
  isWandAtRarityCap,
  MAX_WAND_LEVEL,
  normalizeWandState,
  WAND_CEREMONY_QUESTIONS,
  WAND_CORE_CATALOG,
  WAND_CORE_IDS,
  WAND_FORGE_COINS_COST,
  WAND_FORGE_PATRONOS_COST,
  WAND_OF_WANDS_FRAGMENTS_REQUIRED,
  WAND_RARITY_TIER_META,
  WAND_RARITY_TIERS,
  WAND_WOOD_CATALOG,
  WAND_WOOD_IDS,
  type AstralChestRollEntry,
  type WandBlueprint,
  type WandCoreId,
  type WandState,
  type WandWoodId,
} from '../../core/progression/WandSystem'
import wandOfWandsUrl from '../../assets/wands/wand_of_wands.png'
import {
  drawWandMiniatureCanvas,
  drawWandOfWandsShowcaseCanvas,
  drawWandShowcaseCanvas,
} from '../../render/weapons/WandVisualRenderer'
import { PatronosPixelIcon } from '../icons/HudArtworkAtlas'

function WandSilhouetteThumb({
  woodId,
  coreId,
  rarityTier,
}: {
  woodId: WandWoodId
  coreId: WandCoreId
  rarityTier: WandState['rarityTier']
}) {
  const ref = useRef<HTMLCanvasElement | null>(null)
  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return
    drawWandMiniatureCanvas(ctx, woodId, coreId, rarityTier, 128, 28)
  }, [woodId, coreId, rarityTier])
  return (
    <canvas
      ref={ref}
      width={128}
      height={28}
      style={{ width: 128, height: 28, imageRendering: 'pixelated', display: 'block', margin: '4px 0 2px' }}
      aria-hidden="true"
    />
  )
}

function WandShowcaseStage({
  wand,
  width = 360,
  height = 148,
}: {
  wand: WandState
  width?: number
  height?: number
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const reducedMotion =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches

    let rafId = 0
    const startMs = performance.now()
    const render = (now: number) => {
      const timeSec = reducedMotion ? 0 : (now - startMs) / 1000
      drawWandShowcaseCanvas(ctx, wand, width, height, timeSec)
      if (!reducedMotion) {
        rafId = window.requestAnimationFrame(render)
      }
    }
    rafId = window.requestAnimationFrame(render)
    return () => window.cancelAnimationFrame(rafId)
  }, [wand, width, height])

  return (
    <canvas
      ref={canvasRef}
      width={width}
      height={height}
      style={{ width: '100%', maxWidth: width, height: 'auto', aspectRatio: `${width} / ${height}`, imageRendering: 'pixelated' }}
      className="wand-showcase-canvas"
      aria-label={formatWandDisplayName(wand)}
    />
  )
}

function WandOfWandsAltarStage({
  fragments,
  hasWand,
  width = 360,
  height = 152,
}: {
  fragments: number
  hasWand: boolean
  width?: number
  height?: number
}) {
  const ref = useRef<HTMLCanvasElement | null>(null)
  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return
    let rafId = 0
    const startMs = performance.now()
    const render = (now: number) => {
      drawWandOfWandsShowcaseCanvas(ctx, width, height, (now - startMs) / 1000, fragments, hasWand)
      rafId = window.requestAnimationFrame(render)
    }
    rafId = window.requestAnimationFrame(render)
    return () => window.cancelAnimationFrame(rafId)
  }, [fragments, hasWand, width, height])
  return (
    <canvas
      ref={ref}
      width={width}
      height={height}
      data-wand-asset={wandOfWandsUrl}
      style={{ width: '100%', maxWidth: width, height: 'auto', aspectRatio: `${width} / ${height}` }}
      className="wand-showcase-canvas"
      aria-label="Altar da Varinha das Varinhas"
    />
  )
}

export function WandWorkshopModal({
  revision,
  wand,
  totalCombatPower,
  coins,
  refineMaterials,
  patronos,
  highestUnlockedDuelRank = 1,
  onRefine,
  onAwaken,
  onForgeBlueprint,
  onCompleteCeremony,
  onSummonAstralChest,
  onForgeWandOfWands,
  onToggleWandOfWandsEquip,
  onClose,
}: {
  revision: number
  wand: WandState
  totalCombatPower: number
  coins: number
  refineMaterials: number
  patronos: number
  highestUnlockedDuelRank?: number
  onRefine: (steps: 1 | 5) => { ok: boolean; message?: string }
  onAwaken: (usePatronos: boolean) => { ok: boolean; message?: string }
  onForgeBlueprint: (woodId: WandWoodId, coreId: WandCoreId, currency: 'coins' | 'patronos') => { ok: boolean; message?: string }
  onCompleteCeremony: (answers: [number, number, number]) => { blueprint: WandBlueprint; message: string }
  onSummonAstralChest?: (count: 1 | 5) => { ok: boolean; message?: string; rolls?: AstralChestRollEntry[] }
  onForgeWandOfWands?: () => { ok: boolean; message?: string }
  onToggleWandOfWandsEquip?: () => { ok: boolean; message?: string }
  onClose: () => void
}) {
  const safeWand = useMemo(() => normalizeWandState(wand), [wand, revision])
  const [activeTab, setActiveTab] = useState<'refine' | 'craft' | 'ceremony' | 'wand_of_wands'>('refine')
  const [chestRolls, setChestRolls] = useState<AstralChestRollEntry[]>([])
  const [selectedWood, setSelectedWood] = useState<WandWoodId>(safeWand.woodId)
  const [selectedCore, setSelectedCore] = useState<WandCoreId>(safeWand.coreId)
  const [ceremonyAnswers, setCeremonyAnswers] = useState<[number | null, number | null, number | null]>(() =>
    safeWand.ceremonyAnswers ? [...safeWand.ceremonyAnswers] : [null, null, null],
  )
  const [ceremonyReveal, setCeremonyReveal] = useState<WandBlueprint | null>(null)
  const [feedback, setFeedback] = useState<{ kind: 'ok' | 'error'; text: string } | null>(null)

  const stats = useMemo(() => computeWandStats(safeWand), [safeWand, revision])
  const woodMeta = WAND_WOOD_CATALOG[safeWand.woodId]
  const coreMeta = WAND_CORE_CATALOG[safeWand.coreId]
  const rarityMeta = WAND_RARITY_TIER_META[safeWand.rarityTier]
  const nextTier = getNextWandRarityTier(safeWand.rarityTier)
  const nextTierMeta = nextTier ? WAND_RARITY_TIER_META[nextTier] : null
  const atCap = isWandAtRarityCap(safeWand)
  const refineCost = getWandRefineCost(safeWand.upgradeLevel)
  const awakenCost = getWandAwakenCost(safeWand.rarityTier)
  const refineCheck = canRefineWand(safeWand, { coins, refineMaterials })

  // Prévia do próximo nível (ou despertar se estiver no teto)
  const nextPreviewStats = useMemo(() => {
    if (safeWand.upgradeLevel >= MAX_WAND_LEVEL) return null
    const nextWand: WandState = atCap && nextTierMeta
      ? { ...safeWand, rarityTier: nextTierMeta.tier, upgradeLevel: nextTierMeta.minLevel }
      : { ...safeWand, upgradeLevel: Math.min(MAX_WAND_LEVEL, safeWand.upgradeLevel + 1) }
    return computeWandStats(nextWand)
  }, [safeWand, atCap, nextTierMeta, revision])

  // Prévia da combinação Madeira + Núcleo na Aba 2
  const craftPreviewWand: WandState = useMemo(
    () => ({ ...safeWand, woodId: selectedWood, coreId: selectedCore }),
    [safeWand, selectedWood, selectedCore],
  )
  const craftPreviewStats = useMemo(() => computeWandStats(craftPreviewWand), [craftPreviewWand])
  const isSelectedComboUnlocked = safeWand.unlockedWands.some(
    entry => entry.key === getWandComboKey(selectedWood, selectedCore),
  )
  const isSelectedComboEquipped = safeWand.woodId === selectedWood && safeWand.coreId === selectedCore

  const tierRangeSpan = Math.max(1, rarityMeta.maxLevel - rarityMeta.minLevel)
  const tierProgressPct = Math.min(
    100,
    Math.max(0, Math.round(((safeWand.upgradeLevel - rarityMeta.minLevel) / tierRangeSpan) * 100)),
  )

  const handleFeedback = (res: { ok: boolean; message?: string }) => {
    if (res.message) {
      setFeedback({ kind: res.ok ? 'ok' : 'error', text: res.message })
    }
  }

  const allCeremonyAnswered =
    ceremonyAnswers[0] !== null && ceremonyAnswers[1] !== null && ceremonyAnswers[2] !== null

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
        aria-labelledby="wand-modal-title"
        className="interaction-dialog training-dialog wand-workshop-modal"
      >
      <div className="training-header relic-power-header">
        <div className="relic-header-meta">
          <div className="relic-title-row">
            <h2 id="wand-modal-title">Oficina & Sintonização da Varinha</h2>
          </div>
          <div className="training-balance relic-balance-bar">
            <span className="relic-pill-pc">PC Total <b>{totalCombatPower}</b></span>
            <span className="relic-pill-res">Moedas: <b>{coins}</b></span>
            <span className="relic-pill-res">Refino: <b>{refineMaterials}</b></span>
            <span className="patronos-header-pill">
              <PatronosPixelIcon size={15} />
              <b>{patronos}</b> Patronos
            </span>
          </div>
        </div>
        <button type="button" className="relic-close-btn" onClick={onClose}>
          Fechar <kbd className="keycap-mini">Esc</kbd>
        </button>
      </div>

      {/* Palco Visual da Varinha */}
      <section className="wand-hero-banner" style={{ borderColor: `${rarityMeta.color}88` }}>
        <div className="wand-showcase-box">
          <WandShowcaseStage wand={activeTab === 'craft' ? craftPreviewWand : safeWand} />
        </div>
        <div className="wand-hero-details">
          <div className="wand-hero-badges">
            <span
              className="wand-rarity-badge"
              style={{ borderColor: rarityMeta.color, color: rarityMeta.color, background: rarityMeta.bgTint }}
            >
              {rarityMeta.name}
            </span>
            <span className="wand-spec-chip">Nv. {safeWand.upgradeLevel} / {MAX_WAND_LEVEL}</span>
            <span className="wand-spec-chip">{safeWand.lengthInches} · {safeWand.flexibility}</span>
            {safeWand.perfectAffinity && (
              <span className="wand-affinity-badge">✦ Afinidade Perfeita (+15% PC)</span>
            )}
          </div>
          <h3 className="wand-full-title" style={{ color: rarityMeta.color }}>
            {formatWandDisplayName(safeWand)}
          </h3>
          <div className="wand-passives-strip">
            <span><strong>Madeira ({woodMeta.name}):</strong> {stats.woodPassive}</span>
            <span><strong>Núcleo ({coreMeta.name}):</strong> {stats.corePassive}</span>
          </div>
          <div className="wand-pc-highlight">
            <span>Poder da Varinha: <strong style={{ color: '#fde047' }}>{stats.wandCombatPower} PC</strong></span>
            <span>ATQ Mágico: <b>+{stats.magicAttack}</b></span>
            <span>MP: <b>+{stats.bonusMp}</b></span>
            <span>Crítico: <b>{Math.round(stats.critChance * 100)}%</b> (+{Math.round(stats.critDamage * 100)}%)</span>
          </div>
        </div>
      </section>

      <div className="wand-modal-tabs" role="tablist" aria-label="Abas da Oficina da Varinha">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'refine'}
          className={activeTab === 'refine' ? 'relic-tab-btn active' : 'relic-tab-btn'}
          onClick={() => setActiveTab('refine')}
        >
          Refinamento & Despertar (Nv. 1–99)
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'craft'}
          className={activeTab === 'craft' ? 'relic-tab-btn active' : 'relic-tab-btn'}
          onClick={() => {
            setSelectedWood(safeWand.woodId)
            setSelectedCore(safeWand.coreId)
            setActiveTab('craft')
          }}
        >
          Madeira, Núcleo & Forja
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'ceremony'}
          className={activeTab === 'ceremony' ? 'relic-tab-btn active' : 'relic-tab-btn'}
          onClick={() => setActiveTab('ceremony')}
        >
          Cerimônia da Varinha {safeWand.ceremonyCompleted ? '✦' : ''}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'wand_of_wands'}
          className={activeTab === 'wand_of_wands' ? 'relic-tab-btn wand-supreme-tab active' : 'relic-tab-btn wand-supreme-tab'}
          onClick={() => setActiveTab('wand_of_wands')}
        >
          ✦ Varinha das Varinhas (1%)
        </button>
      </div>

      {feedback && (
        <div
          className={`relic-feedback-banner ${feedback.kind === 'ok' ? 'is-ok' : 'is-error'}`}
          role="status"
          aria-live="polite"
        >
          {feedback.text}
        </div>
      )}

      <div className="relic-modal-body">
        {activeTab === 'refine' && (
          <section className="wand-refine-panel">
            {/* Trilha dos 6 Graus de Raridade */}
            <div className="wand-tier-roadmap" aria-label="Graus de Raridade da Varinha">
              {WAND_RARITY_TIERS.map(tierId => {
                const meta = WAND_RARITY_TIER_META[tierId]
                const active = tierId === safeWand.rarityTier
                const reached = meta.index <= rarityMeta.index
                return (
                  <div
                    key={tierId}
                    className={`wand-roadmap-node${active ? ' is-current' : ''}${reached ? ' is-reached' : ''}`}
                    style={{ borderColor: active ? meta.color : reached ? `${meta.color}88` : '#334155' }}
                  >
                    <strong style={{ color: reached ? meta.color : '#64748b' }}>{meta.shortLabel}</strong>
                    <small>Nv. {meta.minLevel}–{meta.maxLevel}</small>
                  </div>
                )
              })}
            </div>

            {/* Barra de progresso até próximo marco de Despertar */}
            <div className="wand-progress-card">
              <div className="wand-progress-head">
                <strong>
                  {nextTierMeta
                    ? `Progresso em ${rarityMeta.shortLabel} (Despertar no Nv. ${rarityMeta.maxLevel} → ${nextTierMeta.shortLabel})`
                    : `Raridade Suprema Alcançada (${rarityMeta.name})`}
                </strong>
                <span>Nv. {safeWand.upgradeLevel} / {rarityMeta.maxLevel}</span>
              </div>
              <div className="wand-progress-track">
                <div
                  className="wand-progress-fill"
                  style={{ width: `${tierProgressPct}%`, backgroundColor: rarityMeta.color }}
                />
              </div>
            </div>

            {/* Comparação Atual vs Próximo Nível */}
            <div className="wand-stat-compare-grid">
              <div className="wand-stat-box">
                <small>Ataque Mágico</small>
                <strong>
                  +{stats.magicAttack}
                  {nextPreviewStats && nextPreviewStats.magicAttack > stats.magicAttack && (
                    <em className="wand-delta-pos"> → +{nextPreviewStats.magicAttack}</em>
                  )}
                </strong>
              </div>
              <div className="wand-stat-box">
                <small>Vida / Magia</small>
                <strong>
                  +{stats.bonusHp} HP · +{stats.bonusMp} MP
                  {nextPreviewStats && nextPreviewStats.bonusMp > stats.bonusMp && (
                    <em className="wand-delta-pos"> → +{nextPreviewStats.bonusMp} MP</em>
                  )}
                </strong>
              </div>
              <div className="wand-stat-box">
                <small>Crítico & Recarga</small>
                <strong>
                  {Math.round(stats.critChance * 100)}% Crit · -{Math.round(stats.cooldownReduction * 100)}% CD
                </strong>
              </div>
              <div className="wand-stat-box">
                <small>Poder da Varinha</small>
                <strong>
                  {stats.wandCombatPower} PC
                  {nextPreviewStats && nextPreviewStats.wandCombatPower > stats.wandCombatPower && (
                    <em className="wand-delta-pos">
                      {' '}(+{nextPreviewStats.wandCombatPower - stats.wandCombatPower})
                    </em>
                  )}
                </strong>
              </div>
            </div>

            {/* Ações de Refinamento ou Despertar */}
            {safeWand.upgradeLevel >= MAX_WAND_LEVEL ? (
              <div className="wand-max-banner">
                ✦ Sua varinha atingiu o ápice absoluto da magia (Nv. {MAX_WAND_LEVEL} · Relíquia Ancestral)!
              </div>
            ) : atCap && awakenCost && nextTierMeta ? (
              <div className="wand-awaken-card" style={{ borderColor: nextTierMeta.color }}>
                <div>
                  <strong style={{ color: nextTierMeta.color }}>
                    Selo de Despertar: {rarityMeta.shortLabel} → {nextTierMeta.name}
                  </strong>
                  <p>
                    Rompa o teto do Nv. {rarityMeta.maxLevel} para avançar imediatamente ao Nv. {nextTierMeta.minLevel} e
                    desbloquear novos ornamentos e poder massivo!
                  </p>
                </div>
                <div className="wand-action-buttons">
                  <button
                    type="button"
                    className="relic-mini-btn wand-awaken-btn"
                    disabled={coins < awakenCost.coins || refineMaterials < awakenCost.refineMaterials}
                    onClick={() => handleFeedback(onAwaken(false))}
                  >
                    Despertar ({awakenCost.coins} Moedas · {awakenCost.refineMaterials} Refino)
                  </button>
                  <button
                    type="button"
                    className="relic-mini-btn inv-summon-patronos-btn"
                    disabled={patronos < awakenCost.patronos}
                    onClick={() => handleFeedback(onAwaken(true))}
                  >
                    <PatronosPixelIcon size={14} />
                    Despertar com Patronos ({awakenCost.patronos})
                  </button>
                </div>
              </div>
            ) : (
              <div className="wand-refine-actions">
                <div className="wand-cost-summary">
                  Custo por nível: <strong>{refineCost.coins} Moedas</strong> · <strong>{refineCost.refineMaterials} Refino</strong>
                </div>
                <div className="wand-action-buttons">
                  <button
                    type="button"
                    className="relic-mini-btn slot-enhance-btn"
                    disabled={!refineCheck.ok}
                    onClick={() => handleFeedback(onRefine(1))}
                  >
                    Refinar +1
                  </button>
                  <button
                    type="button"
                    className="relic-mini-btn inv-equip-btn"
                    disabled={!refineCheck.ok}
                    onClick={() => handleFeedback(onRefine(5))}
                  >
                    Refinar +5
                  </button>
                </div>
              </div>
            )}
          </section>
        )}

        {activeTab === 'craft' && (
          <section className="wand-craft-panel">
            <div className="wand-craft-columns">
              <div>
                <h4 className="wand-section-heading">8 Madeiras Nobres</h4>
                <div className="wand-choice-grid">
                  {WAND_WOOD_IDS.map(woodId => {
                    const meta = WAND_WOOD_CATALOG[woodId]
                    const isSel = selectedWood === woodId
                    return (
                      <button
                        key={woodId}
                        type="button"
                        className={`wand-choice-card${isSel ? ' is-selected' : ''}`}
                        onClick={() => setSelectedWood(woodId)}
                      >
                        <div className="wand-choice-head">
                          <span className="wand-color-swatch" style={{ backgroundColor: meta.woodColor, borderColor: meta.highlightColor }} />
                          <strong>{meta.name}</strong>
                        </div>
                        <WandSilhouetteThumb
                          woodId={woodId}
                          coreId={selectedCore}
                          rarityTier={safeWand.rarityTier}
                        />
                        <small>{meta.passiveSummary}</small>
                      </button>
                    )
                  })}
                </div>
              </div>

              <div>
                <h4 className="wand-section-heading">5 Núcleos Mágicos</h4>
                <div className="wand-choice-grid">
                  {WAND_CORE_IDS.map(coreId => {
                    const meta = WAND_CORE_CATALOG[coreId]
                    const isSel = selectedCore === coreId
                    return (
                      <button
                        key={coreId}
                        type="button"
                        className={`wand-choice-card${isSel ? ' is-selected' : ''}`}
                        onClick={() => setSelectedCore(coreId)}
                      >
                        <div className="wand-choice-head">
                          <span
                            className="wand-color-swatch is-core"
                            style={{ backgroundColor: meta.auraColor, boxShadow: `0 0 8px ${meta.auraColor}` }}
                          />
                          <strong>{meta.name}</strong>
                        </div>
                        <small>{meta.passiveSummary}</small>
                      </button>
                    )
                  })}
                </div>
              </div>
            </div>

            <div className="wand-craft-footer">
              <div className="wand-craft-preview-summary">
                <strong>
                  Prévia: {WAND_WOOD_CATALOG[selectedWood].name} & {WAND_CORE_CATALOG[selectedCore].name}
                </strong>
                <span>
                  PC: <b>{craftPreviewStats.wandCombatPower}</b>
                  {craftPreviewStats.wandCombatPower !== stats.wandCombatPower && (
                    <em className={craftPreviewStats.wandCombatPower > stats.wandCombatPower ? 'wand-delta-pos' : 'wand-delta-neg'}>
                      {' '}({craftPreviewStats.wandCombatPower > stats.wandCombatPower ? '+' : ''}
                      {craftPreviewStats.wandCombatPower - stats.wandCombatPower} PC)
                    </em>
                  )}
                  {' '}· ATQ Mágico +{craftPreviewStats.magicAttack} · Crit {Math.round(craftPreviewStats.critChance * 100)}%
                </span>
              </div>

              <div className="wand-action-buttons">
                {isSelectedComboEquipped ? (
                  <span className="wand-equipped-tag">✓ Combinação Equipada</span>
                ) : isSelectedComboUnlocked ? (
                  <button
                    type="button"
                    className="relic-mini-btn inv-equip-btn"
                    onClick={() => handleFeedback(onForgeBlueprint(selectedWood, selectedCore, 'coins'))}
                  >
                    Equipar Combinação Desbloqueada (Grátis)
                  </button>
                ) : (
                  <>
                    <button
                      type="button"
                      className="relic-mini-btn slot-enhance-btn"
                      disabled={coins < WAND_FORGE_COINS_COST}
                      onClick={() => handleFeedback(onForgeBlueprint(selectedWood, selectedCore, 'coins'))}
                    >
                      Forjar ({WAND_FORGE_COINS_COST} Moedas)
                    </button>
                    <button
                      type="button"
                      className="relic-mini-btn inv-summon-patronos-btn"
                      disabled={patronos < WAND_FORGE_PATRONOS_COST}
                      onClick={() => handleFeedback(onForgeBlueprint(selectedWood, selectedCore, 'patronos'))}
                    >
                      <PatronosPixelIcon size={14} />
                      Forjar ({WAND_FORGE_PATRONOS_COST} Patronos)
                    </button>
                  </>
                )}
              </div>
            </div>
          </section>
        )}

        {activeTab === 'ceremony' && (
          <section className="wand-ceremony-panel">
            <div className="wand-ceremony-intro">
              <strong>“A Varinha Escolhe o Bruxo”</strong>
              <p>
                Responda às 3 perguntas da Oficina de Varinhas para sintonizar sua Madeira, Núcleo, Comprimento e
                Flexibilidade ideais e despertar o bônus permanente de <strong>Afinidade Perfeita (+15% PC da Varinha)</strong>.
              </p>
            </div>

            {ceremonyReveal && (
              <div className="wand-ceremony-reveal" role="status">
                <strong>✦ {ceremonyReveal.affinityTitle}</strong>
                <p>{ceremonyReveal.affinityQuote}</p>
              </div>
            )}

            <div className="wand-ceremony-questions">
              {WAND_CEREMONY_QUESTIONS.map((q, qIdx) => (
                <div key={q.id} className="wand-ceremony-q-card">
                  <strong>{q.prompt}</strong>
                  <div className="wand-ceremony-options">
                    {q.options.map((opt, optIdx) => {
                      const picked = ceremonyAnswers[qIdx] === optIdx
                      return (
                        <button
                          key={opt.label}
                          type="button"
                          className={`wand-ceremony-opt${picked ? ' is-selected' : ''}`}
                          onClick={() => {
                            setCeremonyAnswers(prev => {
                              const next: [number | null, number | null, number | null] = [...prev]
                              next[qIdx] = optIdx
                              return next
                            })
                          }}
                        >
                          <strong>{opt.label}</strong>
                          <small>{opt.subtitle}</small>
                        </button>
                      )
                    })}
                  </div>
                </div>
              ))}
            </div>

            <div className="wand-ceremony-footer">
              <button
                type="button"
                className="relic-mini-btn wand-awaken-btn"
                disabled={!allCeremonyAnswered}
                onClick={() => {
                  if (!allCeremonyAnswered) return
                  const answers: [number, number, number] = [
                    ceremonyAnswers[0]!,
                    ceremonyAnswers[1]!,
                    ceremonyAnswers[2]!,
                  ]
                  const res = onCompleteCeremony(answers)
                  setCeremonyReveal(res.blueprint)
                  setSelectedWood(res.blueprint.woodId)
                  setSelectedCore(res.blueprint.coreId)
                  setFeedback({ kind: 'ok', text: res.message })
                }}
              >
                {safeWand.ceremonyCompleted ? 'Refazer Cerimônia de Sintonização' : 'Concluir Cerimônia & Despertar Afinidade'}
              </button>
            </div>
          </section>
        )}

        {activeTab === 'wand_of_wands' && (
          <section className="wand-supreme-panel" aria-label="Varinha das Varinhas Top 1%">
            <div className="wand-supreme-hero">
              <WandOfWandsAltarStage
                fragments={safeWand.elderWandFragments}
                hasWand={safeWand.hasWandOfWands}
              />
              <div className="wand-supreme-hero-info">
                <span className="wand-supreme-pill">RELÍQUIA TOP 1% · ECO DO DESTINO</span>
                <h3>Varinha das Varinhas</h3>
                <p>
                  A relíquia ancestral suprema do Castelo. Concede <strong>+28% PC da Varinha</strong> acima do
                  grau Mítico Nv. 99 e ativa <strong>Eco do Destino</strong>: <strong>15%</strong> de chance de
                  disparar um Eco Arcano gratuito (0 MP, 65% dano) e <strong>+20%</strong> de carga do Supremo [X].
                </p>
                <div className="wand-supreme-progress-bar">
                  <div
                    className="wand-supreme-progress-fill"
                    style={{
                      width: `${safeWand.hasWandOfWands ? 100 : Math.min(100, (safeWand.elderWandFragments / WAND_OF_WANDS_FRAGMENTS_REQUIRED) * 100)}%`,
                    }}
                  />
                  <span>
                    {safeWand.hasWandOfWands
                      ? '✦ RELÍQUIA FORJADA'
                      : `${safeWand.elderWandFragments} / ${WAND_OF_WANDS_FRAGMENTS_REQUIRED} Fragmentos`}
                  </span>
                </div>
                <div className="wand-supreme-cta-row">
                  {!safeWand.hasWandOfWands ? (
                    <button
                      type="button"
                      className="wand-supreme-forge-btn"
                      disabled={safeWand.elderWandFragments < WAND_OF_WANDS_FRAGMENTS_REQUIRED}
                      onClick={() => {
                        const res = onForgeWandOfWands?.()
                        if (res) handleFeedback(res)
                      }}
                    >
                      ✦ Forjar Varinha das Varinhas ({WAND_OF_WANDS_FRAGMENTS_REQUIRED} Fragmentos)
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="wand-supreme-forge-btn is-owned"
                      onClick={() => {
                        const res = onToggleWandOfWandsEquip?.()
                        if (res) handleFeedback(res)
                      }}
                    >
                      {safeWand.wandOfWandsEquipped
                        ? 'Guardar Varinha das Varinhas (Equipada ✦)'
                        : 'Equipar Varinha das Varinhas ✦'}
                    </button>
                  )}
                </div>
              </div>
            </div>

            <div className="wand-supreme-sources-grid">
              {/* Pilar 1: Baú Astral de Patronos */}
              <article className="wand-supreme-source-card">
                <header>
                  <strong>1. Baú Astral de Patronos</strong>
                  <span className="source-tag">0,4% (5–10 Frag.) · 0,05% Completa</span>
                </header>
                <p>
                  Invoque relíquias astrais para buscar fragmentos da Varinha das Varinhas, gemas Nv. 2–3, moedas e
                  materiais de refino.
                </p>
                <div className="wand-supreme-chest-btns">
                  <button
                    type="button"
                    className="relic-mini-btn inv-summon-patronos-btn"
                    disabled={patronos < ASTRAL_CHEST_COST_1X}
                    onClick={() => {
                      const res = onSummonAstralChest?.(1)
                      if (res) {
                        if (res.rolls) setChestRolls(res.rolls)
                        handleFeedback(res)
                      }
                    }}
                  >
                    <PatronosPixelIcon size={14} /> Invocar 1x ({ASTRAL_CHEST_COST_1X})
                  </button>
                  <button
                    type="button"
                    className="relic-mini-btn wand-awaken-btn"
                    disabled={patronos < ASTRAL_CHEST_COST_5X}
                    onClick={() => {
                      const res = onSummonAstralChest?.(5)
                      if (res) {
                        if (res.rolls) setChestRolls(res.rolls)
                        handleFeedback(res)
                      }
                    }}
                  >
                    <PatronosPixelIcon size={14} /> Invocar 5x ({ASTRAL_CHEST_COST_5X})
                  </button>
                </div>
                {chestRolls.length > 0 && (
                  <ul className="wand-supreme-roll-log">
                    {chestRolls.map((roll, idx) => (
                      <li key={idx} className={roll.isJackpot ? 'is-jackpot' : ''}>
                        {roll.isJackpot ? '✦ ' : '• '}
                        {roll.label}
                      </li>
                    ))}
                  </ul>
                )}
              </article>

              {/* Pilar 2: Top 1% Clube de Duelos */}
              <article className="wand-supreme-source-card">
                <header>
                  <strong>2. Top 1% Clube de Duelos</strong>
                  <span className="source-tag">15–30 Fragmentos / Temporada</span>
                </header>
                <p>
                  Alcance o topo da Arena Ranqueada derrotando o Portador Supremo (Rank #6) para conquistar a
                  recompensa de temporada do Top 1%.
                </p>
                <div className="source-status-line">
                  Progresso na Arena: <strong>Rank #{Math.min(6, highestUnlockedDuelRank)} / 6</strong>
                </div>
                <div className="source-status-line">
                  Status:{' '}
                  <strong>
                    {safeWand.elderWandTop1SeasonClaimed
                      ? '✦ Recompensa da Temporada Resgatada'
                      : highestUnlockedDuelRank >= 6
                        ? 'Desafie o Rank #6 no Clube de Duelos!'
                        : `Faltam ${Math.max(0, 6 - highestUnlockedDuelRank)} posições para o Top 1%`}
                  </strong>
                </div>
              </article>

              {/* Pilar 3: Chefes Míticos (Grind F2P) */}
              <article className="wand-supreme-source-card">
                <header>
                  <strong>3. Chefes Míticos (Gratuito)</strong>
                  <span className="source-tag">1–2 Fragmentos / Chefe</span>
                </header>
                <p>
                  Com uma varinha evoluída ao grau <strong>Mítico (Nv. 86–99)</strong>, cada vitória contra Chefes de
                  Elite do Castelo concede 1 a 2 fragmentos.
                </p>
                <div className="source-status-line">
                  Requisito Mítico:{' '}
                  <strong style={{ color: safeWand.rarityTier === 'mythic' ? '#34d399' : '#fbbf24' }}>
                    {safeWand.rarityTier === 'mythic'
                      ? '✦ Liberado (Varinha Mítica)'
                      : `Bloqueado (Atual: ${rarityMeta.shortLabel} Nv. ${safeWand.upgradeLevel})`}
                  </strong>
                </div>
                <div className="source-status-line">
                  Obtidos em Chefes: <strong>{safeWand.elderWandMythicBossFragmentsTotal ?? 0} Fragmentos</strong>
                </div>
              </article>
            </div>
          </section>
        )}
      </div>
      </div>
    </div>
  )
}
