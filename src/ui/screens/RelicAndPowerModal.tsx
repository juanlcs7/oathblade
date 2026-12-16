import { useEffect, useMemo, useRef, useState } from 'react'
import { ACADEMY_HOUSES, type WizardAppearance } from '../../core/character/HouseSystem'
import type { HudModalId } from '../../core/input/KeybindingsConfig'
import {
  computeEquipmentItemPc,
  computeEquipmentItemStats,
  computeRelicAndGemBonuses,
  EQUIPMENT_RARITY_META,
  GEM_CATALOG,
  getEquipmentEnhanceCost,
  getNextInventoryPageUnlockCost,
  getOccupiedInventoryItems,
  getUnlockedInventoryCapacity,
  INVENTORY_PAGE_UNLOCK_COSTS,
  MAX_ENHANCE_LEVEL,
  MAX_GEM_TIER,
  parseGemBagKey,
  RELIC_SLOT_CATALOG,
  SLOTS_PER_INVENTORY_PAGE,
  SUMMON_COINS_COST,
  SUMMON_PATRONOS_COST,
  type CombatPowerBreakdown,
  type EquipmentItemInstance,
  type GemType,
  type RelicGearState,
  type RelicSlotId,
} from '../../core/progression/RelicAndPowerSystem'
import type { EquippedWandState } from '../../core/wand/WandTypes'
import { WizardFullBodyStage } from '../hud/WizardFullBodyStage'
import { FacetedGemIcon, PatronosPixelIcon, PowerTierCrestIcon, RelicSlotIcon } from '../icons/HudArtworkAtlas'

type DragPayload =
  | { source: 'inventory'; slotIndex: number; itemSlot: RelicSlotId }
  | { source: 'equipped'; relicSlot: RelicSlotId }

const DRAG_MIME = 'application/x-oathblade-drag'

function formatDelta(delta: number, label: string): { text: string; tone: 'pos' | 'neg' | 'neutral' } | null {
  if (delta === 0) return null
  return {
    text: `${delta > 0 ? '+' : ''}${delta} ${label}`,
    tone: delta > 0 ? 'pos' : 'neg',
  }
}

export function RelicAndPowerModal({
  revision,
  appearance,
  equippedWand,
  wandPrimaryColor,
  relicGear,
  breakdown,
  coins,
  refineMaterials,
  patronos,
  onEnhanceSlot,
  onEquipItem,
  onEquipFromSlot,
  onMoveInventorySlot,
  onUnequipSlot,
  onDismantleItem,
  onSummonEquipment,
  onUnlockNextPage,
  onAddPatronos,
  onSocketGem,
  onUnsocketGem,
  onFuseGems,
  onNavigateModal,
  onClose,
}: {
  revision: number
  appearance: WizardAppearance
  equippedWand: EquippedWandState
  wandPrimaryColor: string
  relicGear: RelicGearState
  breakdown: CombatPowerBreakdown
  coins: number
  refineMaterials: number
  patronos: number
  onEnhanceSlot: (slotId: RelicSlotId) => { ok: boolean; message?: string }
  onEquipItem: (itemUid: string) => { ok: boolean; slotIndex?: number; previousUid?: string | null; message?: string }
  onEquipFromSlot: (
    fromIndex: number,
    targetSlot?: RelicSlotId,
  ) => { ok: boolean; slotIndex?: number; previousUid?: string | null; equippedSlot?: RelicSlotId; message?: string }
  onMoveInventorySlot: (fromIndex: number, toIndex: number) => { ok: boolean; message?: string }
  onUnequipSlot: (slotId: RelicSlotId, targetIndex?: number) => { ok: boolean; slotIndex?: number; message?: string }
  onDismantleItem: (itemUid: string) => { ok: boolean; message?: string }
  onSummonEquipment: (currency: 'coins' | 'patronos') => { ok: boolean; message?: string; itemUid?: string; slotIndex?: number }
  onUnlockNextPage: () => { ok: boolean; message?: string }
  onAddPatronos: (amount: number, reason: string) => void
  onSocketGem: (slotId: RelicSlotId, type: GemType, tier: number) => void
  onUnsocketGem: (slotId: RelicSlotId) => void
  onFuseGems: (type: GemType, tier: number) => void
  onNavigateModal: (modal: HudModalId) => void
  onClose: () => void
}) {
  const [activeTab, setActiveTab] = useState<'gear' | 'xray'>('gear')
  const [selectedSlot, setSelectedSlot] = useState<RelicSlotId>('wand_focus')
  const [activePage, setActivePage] = useState<number>(1)
  const [selectedSlotIndex, setSelectedSlotIndex] = useState<number | null>(() => {
    const first = relicGear.inventory.slots.findIndex(it => it !== null)
    return first >= 0 ? first : null
  })
  const [showPatronosStore, setShowPatronosStore] = useState(false)
  const [feedback, setFeedback] = useState<{ kind: 'ok' | 'error'; text: string } | null>(null)
  const [dragPayload, setDragPayload] = useState<DragPayload | null>(null)
  const [hoverInvSlot, setHoverInvSlot] = useState<number | null>(null)
  const [hoverDropZone, setHoverDropZone] = useState<'wizard' | RelicSlotId | null>(null)
  const pageHoverTimerRef = useRef<number | null>(null)

  const clearPageHoverTimer = () => {
    if (pageHoverTimerRef.current !== null) {
      window.clearTimeout(pageHoverTimerRef.current)
      pageHoverTimerRef.current = null
    }
  }

  useEffect(() => {
    return () => clearPageHoverTimer()
  }, [])

  const house = ACADEMY_HOUSES[appearance.houseId]
  const bonuses = useMemo(() => computeRelicAndGemBonuses(relicGear), [relicGear, revision])
  const unlockedPages = relicGear.inventory.unlockedPages
  const totalCapacity = getUnlockedInventoryCapacity(relicGear.inventory)
  const occupiedItems = getOccupiedInventoryItems(relicGear)
  const occupiedCount = occupiedItems.length
  const nextUnlockCost = getNextInventoryPageUnlockCost(unlockedPages)
  const occupancyPct = Math.min(100, Math.round((occupiedCount / Math.max(1, totalCapacity)) * 100))

  const pageOffset = (activePage - 1) * SLOTS_PER_INVENTORY_PAGE
  const pageSlots: Array<EquipmentItemInstance | null> = relicGear.inventory.slots.slice(
    pageOffset,
    pageOffset + SLOTS_PER_INVENTORY_PAGE,
  )

  const selectedItem: EquipmentItemInstance | null =
    selectedSlotIndex !== null ? (relicGear.inventory.slots[selectedSlotIndex] ?? null) : null

  const comparison = useMemo(() => {
    if (!selectedItem) return null
    const candStats = computeEquipmentItemStats(selectedItem)
    const candPc = computeEquipmentItemPc(selectedItem)
    const currentEq = relicGear.equippedItems[selectedItem.slot]
    const curStats = currentEq
      ? computeEquipmentItemStats(currentEq)
      : { attack: 0, maxHp: 0, maxMagic: 0, defense: 0, stability: 0 }
    const curPc = currentEq ? computeEquipmentItemPc(currentEq) : 0
    const deltas = [
      formatDelta(candPc - curPc, 'PC'),
      formatDelta(candStats.attack - curStats.attack, 'Força'),
      formatDelta(candStats.maxHp - curStats.maxHp, 'HP'),
      formatDelta(candStats.maxMagic - curStats.maxMagic, 'MP'),
      formatDelta(candStats.defense - curStats.defense, 'DEF'),
      formatDelta(candStats.stability - curStats.stability, 'EST'),
    ].filter((d): d is NonNullable<typeof d> => d !== null)
    return { candStats, candPc, currentEq, deltas }
  }, [selectedItem, relicGear.equippedItems, revision])

  const bagEntries = useMemo(() => {
    const items: Array<{ key: string; type: GemType; tier: number; count: number }> = []
    for (const [key, count] of Object.entries(relicGear.gemBag)) {
      if (count <= 0) continue
      const parsed = parseGemBagKey(key)
      if (!parsed) continue
      items.push({ key, type: parsed.type, tier: parsed.tier, count })
    }
    items.sort((a, b) => (b.tier - a.tier) || a.type.localeCompare(b.type))
    return items
  }, [relicGear.gemBag, revision])

  const breakdownRows: Array<{
    id: string
    label: string
    pc: number
    color: string
    actionLabel: string
    onAction: () => void
  }> = [
    {
      id: 'attributes',
      label: 'Atributos & Treino',
      pc: breakdown.attributesPc,
      color: '#38bdf8',
      actionLabel: 'Evoluir',
      onAction: () => onNavigateModal('character'),
    },
    {
      id: 'wand_mastery',
      label: 'Varinha & Maestria',
      pc: breakdown.wandAndMasteryPc,
      color: '#a855f7',
      actionLabel: 'Evoluir',
      onAction: () => onNavigateModal('wand'),
    },
    {
      id: 'relic_gear',
      label: 'Equipamentos Arcanos',
      pc: breakdown.relicGearPc,
      color: '#f59e0b',
      actionLabel: 'Evoluir',
      onAction: () => setActiveTab('gear'),
    },
    {
      id: 'socketed_gems',
      label: 'Gemas Engastadas',
      pc: breakdown.socketedGemsPc,
      color: '#10b981',
      actionLabel: 'Evoluir',
      onAction: () => setActiveTab('gear'),
    },
    {
      id: 'academy_rank',
      label: 'Patente da Academia',
      pc: breakdown.academyRankPc,
      color: '#f43f5e',
      actionLabel: 'Evoluir',
      onAction: () => onNavigateModal('map'),
    },
  ]

  const totalForRatio = Math.max(1, breakdown.totalPc)
  const isPageLocked = activePage > unlockedPages
  const pageUnlockCost = INVENTORY_PAGE_UNLOCK_COSTS[activePage] ?? nextUnlockCost ?? 0
  const isNextSequentialPage = activePage === unlockedPages + 1

  const activeEquipped = relicGear.equippedItems[selectedSlot]
  const activeSlotMeta = RELIC_SLOT_CATALOG[selectedSlot]
  const activeRarityMeta = activeEquipped ? EQUIPMENT_RARITY_META[activeEquipped.rarity] : null
  const activeEnhanceCost = activeEquipped ? getEquipmentEnhanceCost(activeEquipped.enhanceLevel) : null
  const canEnhanceActive =
    !!activeEnhanceCost && coins >= activeEnhanceCost.coins && refineMaterials >= activeEnhanceCost.refineMaterials
  const activeGem = activeEquipped?.socketedGem ?? relicGear.slots[selectedSlot].socketedGem
  const activeGemMeta = activeGem ? GEM_CATALOG[activeGem.type] : null

  const handleFeedback = (res: { ok: boolean; message?: string }) => {
    if (res.message) {
      setFeedback({ kind: res.ok ? 'ok' : 'error', text: res.message })
    }
  }

  const readDragPayload = (dt: DataTransfer | null): DragPayload | null => {
    if (dragPayload) return dragPayload
    if (!dt) return null
    try {
      const raw = dt.getData(DRAG_MIME) || dt.getData('text/plain')
      if (!raw) return null
      const parsed = JSON.parse(raw) as DragPayload
      if (parsed && (parsed.source === 'inventory' || parsed.source === 'equipped')) return parsed
    } catch {
      return null
    }
    return null
  }

  const resetDragState = () => {
    clearPageHoverTimer()
    setDragPayload(null)
    setHoverInvSlot(null)
    setHoverDropZone(null)
  }

  const handleDropOnInventorySlot = (targetGlobalIndex: number, dt: DataTransfer | null) => {
    const payload = readDragPayload(dt)
    resetDragState()
    if (!payload) return
    if (payload.source === 'inventory') {
      if (payload.slotIndex === targetGlobalIndex) return
      const res = onMoveInventorySlot(payload.slotIndex, targetGlobalIndex)
      if (res.ok) {
        setSelectedSlotIndex(targetGlobalIndex)
      } else {
        handleFeedback(res)
      }
      return
    }
    if (payload.source === 'equipped') {
      const res = onUnequipSlot(payload.relicSlot, targetGlobalIndex)
      handleFeedback(res)
      if (res.ok && res.slotIndex !== undefined) {
        setSelectedSlotIndex(res.slotIndex)
      }
    }
  }

  const handleDropOnWizardOrSlot = (dt: DataTransfer | null, targetRelicSlot?: RelicSlotId) => {
    const payload = readDragPayload(dt)
    resetDragState()
    if (!payload || payload.source !== 'inventory') return
    const res = onEquipFromSlot(payload.slotIndex, targetRelicSlot)
    handleFeedback(res)
    if (res.ok) {
      if (res.equippedSlot) setSelectedSlot(res.equippedSlot)
      setSelectedSlotIndex(res.slotIndex ?? payload.slotIndex)
    }
  }

  const isDraggingInventory = dragPayload?.source === 'inventory'

  const renderPaperdollSlot = (slotId: RelicSlotId) => {
    const meta = RELIC_SLOT_CATALOG[slotId]
    const eq = relicGear.equippedItems[slotId]
    const rMeta = eq ? EQUIPMENT_RARITY_META[eq.rarity] : null
    const gem = eq?.socketedGem ?? relicGear.slots[slotId].socketedGem
    const gemMeta = gem ? GEM_CATALOG[gem.type] : null
    const selected = selectedSlot === slotId
    const isCompatibleTarget = isDraggingInventory && dragPayload.itemSlot === slotId
    const isDropHover = hoverDropZone === slotId
    const isSourceDragging = dragPayload?.source === 'equipped' && dragPayload.relicSlot === slotId

    return (
      <button
        key={slotId}
        type="button"
        draggable={eq !== null}
        className={`paperdoll-slot-tile${selected ? ' is-selected' : ''}${isCompatibleTarget ? ' is-compatible-target' : ''}${isDropHover ? ' is-drop-target' : ''}${isSourceDragging ? ' is-dragging' : ''}`}
        style={{
          borderColor: isDropHover || isCompatibleTarget ? '#fde047' : selected ? '#fde047' : (rMeta?.color ?? '#475569'),
          background: rMeta
            ? `radial-gradient(circle at 50% 35%, ${rMeta.bgTint}, rgba(10, 15, 28, 0.94))`
            : 'rgba(10, 15, 28, 0.88)',
        }}
        title={eq ? `${eq.name} (+${eq.enhanceLevel}) · Arraste para o inventário para desequipar` : `${meta.name} (Vazio)`}
        onClick={() => setSelectedSlot(slotId)}
        onDragStart={e => {
          if (!eq) {
            e.preventDefault()
            return
          }
          const payload: DragPayload = { source: 'equipped', relicSlot: slotId }
          setDragPayload(payload)
          e.dataTransfer.effectAllowed = 'move'
          e.dataTransfer.setData(DRAG_MIME, JSON.stringify(payload))
          e.dataTransfer.setData('text/plain', JSON.stringify(payload))
        }}
        onDragEnd={resetDragState}
        onDragOver={e => {
          if (dragPayload?.source === 'inventory') {
            e.preventDefault()
            e.dataTransfer.dropEffect = 'move'
            if (hoverDropZone !== slotId) setHoverDropZone(slotId)
          }
        }}
        onDragLeave={() => {
          if (hoverDropZone === slotId) setHoverDropZone(null)
        }}
        onDrop={e => {
          e.preventDefault()
          handleDropOnWizardOrSlot(e.dataTransfer, slotId)
        }}
      >
        <span className="paperdoll-slot-label">{meta.shortName}</span>
        <div className="paperdoll-slot-icon">
          <RelicSlotIcon slotId={slotId} size={30} />
        </div>
        {eq && <span className="paperdoll-slot-enh">+{eq.enhanceLevel}</span>}
        {gem && gemMeta && (
          <span
            className="paperdoll-slot-gem-dot"
            style={{ backgroundColor: gemMeta.color, boxShadow: `0 0 6px ${gemMeta.color}` }}
            title={`${gemMeta.name} Nv.${gem.tier}`}
          />
        )}
        <strong className="paperdoll-slot-name" style={{ color: rMeta?.color ?? '#94a3b8' }}>
          {eq ? eq.name : 'Vazio'}
        </strong>
      </button>
    )
  }

  return (
    <dialog
      open
      className="interaction-dialog training-dialog relic-power-dialog relic-power-v2"
      aria-modal="true"
      aria-labelledby="relic-power-title"
    >
      <div className="training-header relic-power-header">
        <div className="relic-header-meta">
          <div className="relic-title-row">
            <PowerTierCrestIcon tierId={breakdown.tier.id} size={22} />
            <h2 id="relic-power-title">Poder, Equipamentos & Inventário</h2>
          </div>
          <div className="training-balance relic-balance-bar">
            <span className="relic-pill-pc">PC <b>{breakdown.totalPc}</b></span>
            <span className="relic-pill-res">Moedas: <b>{coins}</b></span>
            <span className="relic-pill-res">Refino: <b>{refineMaterials}</b></span>
            <span className="patronos-header-pill">
              <PatronosPixelIcon size={15} />
              <b>{patronos}</b> Patronos
            </span>
            <button
              type="button"
              className="relic-mini-btn patronos-add-btn"
              onClick={() => setShowPatronosStore(v => !v)}
            >
              + Patronos
            </button>
          </div>
        </div>
        <button type="button" className="relic-close-btn" onClick={onClose}>
          Fechar <kbd className="keycap-mini">Esc</kbd>
        </button>
      </div>

      {showPatronosStore && (
        <section className="patronos-store-drawer" aria-label="Loja de Patronos">
          <div className="patronos-store-head">
            <div>
              <strong>Cofre Astral de Patronos</strong>
              <small>Use Patronos para desbloquear Páginas 2–4 do Inventário e abrir Baús Astrais.</small>
            </div>
            <button type="button" className="relic-mini-btn" onClick={() => setShowPatronosStore(false)}>
              Ocultar
            </button>
          </div>
          <div className="patronos-packs-grid">
            <div className="patronos-pack-card">
              <strong>Bolsa do Monitor</strong>
              <span>+60 Patronos</span>
              <small>Ideal para Página 2</small>
              <button
                type="button"
                className="relic-mini-btn patronos-claim-btn"
                onClick={() => {
                  onAddPatronos(60, 'Bolsa do Monitor')
                  setFeedback({ kind: 'ok', text: '+60 Patronos adicionados à sua carteira!' })
                }}
              >
                Resgatar (+60)
              </button>
            </div>
            <div className="patronos-pack-card is-featured">
              <strong>Pacote de Teste Astral</strong>
              <span>+100 Patronos</span>
              <small>Recarga instantânea p/ testes</small>
              <button
                type="button"
                className="relic-mini-btn patronos-claim-btn"
                onClick={() => {
                  onAddPatronos(100, 'Pacote de Teste')
                  setFeedback({ kind: 'ok', text: 'Pacote de Teste resgatado: +100 Patronos!' })
                }}
              >
                Resgatar Pacote de Teste (+100 Patronos)
              </button>
            </div>
            <div className="patronos-pack-card">
              <strong>Baú do Diretor</strong>
              <span>+250 Patronos</span>
              <small>Expansão completa + Baús</small>
              <button
                type="button"
                className="relic-mini-btn patronos-claim-btn"
                onClick={() => {
                  onAddPatronos(250, 'Baú do Diretor')
                  setFeedback({ kind: 'ok', text: '+250 Patronos adicionados à sua carteira!' })
                }}
              >
                Resgatar (+250)
              </button>
            </div>
          </div>
        </section>
      )}

      <div className="relic-modal-tabs" role="tablist" aria-label="Abas de Poder e Equipamentos">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'gear'}
          className={activeTab === 'gear' ? 'relic-tab-btn active' : 'relic-tab-btn'}
          onClick={() => setActiveTab('gear')}
        >
          Equipamentos & Inventário
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'xray'}
          className={activeTab === 'xray' ? 'relic-tab-btn active' : 'relic-tab-btn'}
          onClick={() => setActiveTab('xray')}
        >
          Raio-X do Poder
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
        {activeTab === 'gear' ? (
          <>
            <div className="equip-inventory-split">
              {/* Coluna Esquerda: Palco Paperdoll em 3 Colunas + Barra de Ações do Slot */}
              <div className="paperdoll-column">
                <div className="paperdoll-stage-panel" style={{ borderColor: `${house.primaryColor}88` }}>
                  <div className="paperdoll-three-col">
                    <div className="paperdoll-side-col">
                      {renderPaperdollSlot('wand_focus')}
                      {renderPaperdollSlot('house_cloak')}
                    </div>

                    <div
                      className={`paperdoll-center-stage${isDraggingInventory ? ' is-drop-ready' : ''}${hoverDropZone === 'wizard' ? ' is-drop-target' : ''}`}
                      onDragOver={e => {
                        if (dragPayload?.source === 'inventory') {
                          e.preventDefault()
                          e.dataTransfer.dropEffect = 'move'
                          if (hoverDropZone !== 'wizard') setHoverDropZone('wizard')
                        }
                      }}
                      onDragLeave={() => {
                        if (hoverDropZone === 'wizard') setHoverDropZone(null)
                      }}
                      onDrop={e => {
                        e.preventDefault()
                        handleDropOnWizardOrSlot(e.dataTransfer)
                      }}
                    >
                      <WizardFullBodyStage
                        appearance={appearance}
                        equippedWand={equippedWand}
                        wandPrimaryColor={wandPrimaryColor}
                        width={156}
                        height={168}
                      />
                      {isDraggingInventory && (
                        <span className="wizard-drop-hint" role="status">
                          Solte no bruxo para equipar
                        </span>
                      )}
                      <strong className="relic-hero-name">{appearance.studentName}</strong>
                      <small style={{ color: house.secondaryColor }}>{house.name}</small>
                      <div className="relic-tier-pill" style={{ borderColor: breakdown.tier.color }}>
                        <PowerTierCrestIcon tierId={breakdown.tier.id} size={16} />
                        <span style={{ color: breakdown.tier.color }}>{breakdown.tier.title}</span>
                      </div>
                    </div>

                    <div className="paperdoll-side-col">
                      {renderPaperdollSlot('runic_ring')}
                      {renderPaperdollSlot('astral_amulet')}
                    </div>
                  </div>

                  <div className="relic-bonus-chips">
                    <span>+{bonuses.attributes.attack} Força</span>
                    <span>+{bonuses.attributes.hp} HP</span>
                    <span>+{bonuses.attributes.magic} MP</span>
                    <span>+{bonuses.attributes.defense} DEF</span>
                    <span>+{bonuses.stabilityBonus} EST</span>
                    {bonuses.cooldownReduction > 0 && (
                      <span>-{Math.round(bonuses.cooldownReduction * 100)}% CD</span>
                    )}
                  </div>
                </div>

                {/* Barra compacta de ações do slot equipado selecionado */}
                <div className="selected-slot-action-bar">
                  <div className="selected-slot-summary">
                    <div className="selected-slot-head">
                      <strong style={{ color: activeRarityMeta?.color ?? '#94a3b8' }}>
                        {activeEquipped
                          ? `${activeEquipped.name} (+${activeEquipped.enhanceLevel})`
                          : `${activeSlotMeta.name} (Vazio)`}
                      </strong>
                      {activeEquipped && (
                        <span className="selected-slot-pc">
                          {activeRarityMeta!.label} · {computeEquipmentItemPc(activeEquipped)} PC
                        </span>
                      )}
                    </div>
                    {activeGem && activeGemMeta ? (
                      <span className="socketed-gem-chip" style={{ borderColor: activeGemMeta.color }}>
                        <FacetedGemIcon type={activeGem.type} tier={activeGem.tier} size={14} />
                        <span>{activeGemMeta.name} Nv.{activeGem.tier}</span>
                        <button
                          type="button"
                          className="gem-inline-remove"
                          aria-label="Remover gema"
                          onClick={() => onUnsocketGem(selectedSlot)}
                        >
                          ×
                        </button>
                      </span>
                    ) : (
                      <small className="socket-empty-hint">
                        Nenhuma gema engastada em {activeSlotMeta.shortName}
                      </small>
                    )}
                  </div>

                  {activeEquipped && (
                    <div className="selected-slot-buttons">
                      <button
                        type="button"
                        className="relic-mini-btn slot-enhance-btn"
                        disabled={!canEnhanceActive}
                        onClick={() => handleFeedback(onEnhanceSlot(selectedSlot))}
                      >
                        {activeEnhanceCost
                          ? `Aprimorar +1 (${activeEnhanceCost.coins}m · ${activeEnhanceCost.refineMaterials}r)`
                          : `Máx. +${MAX_ENHANCE_LEVEL}`}
                      </button>
                      <button
                        type="button"
                        className="relic-mini-btn"
                        onClick={() => {
                          const res = onUnequipSlot(selectedSlot)
                          handleFeedback(res)
                          if (res.ok && res.slotIndex !== undefined) {
                            setSelectedSlotIndex(res.slotIndex)
                          }
                        }}
                      >
                        Desequipar
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Coluna Direita: Inventário Paginado (Páginas 1-4) + Inspeção & Comparação */}
              <div className="inventory-column">
                <div className="inventory-header-bar">
                  <div className="inventory-page-tabs" role="tablist" aria-label="Páginas do Inventário">
                    {[1, 2, 3, 4].map(page => {
                      const locked = page > unlockedPages
                      return (
                        <button
                          key={page}
                          type="button"
                          role="tab"
                          aria-selected={activePage === page}
                          className={`inv-page-tab${activePage === page ? ' active' : ''}${locked ? ' is-locked' : ''}`}
                          onClick={() => setActivePage(page)}
                          onDragEnter={() => {
                            if (!dragPayload || locked || activePage === page) return
                            clearPageHoverTimer()
                            pageHoverTimerRef.current = window.setTimeout(() => {
                              setActivePage(page)
                              pageHoverTimerRef.current = null
                            }, 350)
                          }}
                          onDragOver={e => {
                            if (dragPayload && !locked) {
                              e.preventDefault()
                            }
                          }}
                          onDragLeave={clearPageHoverTimer}
                        >
                          Pág. {page} {locked ? '🔒' : ''}
                        </button>
                      )
                    })}
                  </div>
                  <div className="inv-capacity-box">
                    <span className="inv-capacity-pill">
                      {occupiedCount} / {totalCapacity} slots
                    </span>
                    <div className="inv-capacity-bar" aria-hidden="true">
                      <div className="inv-capacity-fill" style={{ width: `${occupancyPct}%` }} />
                    </div>
                  </div>
                </div>

                {isPageLocked ? (
                  <div className="inv-locked-card">
                    <h3>Página {activePage} Bloqueada 🔒</h3>
                    <p>
                      Expanda sua mochila arcana com <strong>+16 slots</strong> para guardar equipamentos raros,
                      épicos e lendários obtidos em duelos e Baús Astrais.
                    </p>
                    {isNextSequentialPage ? (
                      <button
                        type="button"
                        className="inv-unlock-btn"
                        disabled={patronos < pageUnlockCost}
                        onClick={() => {
                          const res = onUnlockNextPage()
                          handleFeedback(res)
                        }}
                      >
                        <PatronosPixelIcon size={16} />
                        Desbloquear Página {activePage} (+16 slots) por {pageUnlockCost} Patronos
                      </button>
                    ) : (
                      <p className="inv-locked-hint">
                        Desbloqueie primeiro a <strong>Página {unlockedPages + 1}</strong> ({nextUnlockCost} Patronos).
                      </p>
                    )}
                    {isNextSequentialPage && patronos < pageUnlockCost && (
                      <button
                        type="button"
                        className="relic-mini-btn patronos-add-btn"
                        onClick={() => setShowPatronosStore(true)}
                      >
                        Obter mais Patronos
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="inv-grid-4x4" role="grid" aria-label={`Slots da Página ${activePage}`}>
                    {pageSlots.map((item, idx) => {
                      const globalIndex = pageOffset + idx
                      const isDropHover = hoverInvSlot === globalIndex
                      const isDraggingThis =
                        dragPayload?.source === 'inventory' && dragPayload.slotIndex === globalIndex

                      if (!item) {
                        return (
                          <div
                            key={`slot-${globalIndex}`}
                            className={`inv-cell is-empty${isDropHover ? ' is-drop-target' : ''}`}
                            aria-label={`Slot vazio ${globalIndex + 1}`}
                            onDragOver={e => {
                              if (!dragPayload) return
                              e.preventDefault()
                              e.dataTransfer.dropEffect = 'move'
                              if (hoverInvSlot !== globalIndex) setHoverInvSlot(globalIndex)
                            }}
                            onDragLeave={() => {
                              if (hoverInvSlot === globalIndex) setHoverInvSlot(null)
                            }}
                            onDrop={e => {
                              e.preventDefault()
                              handleDropOnInventorySlot(globalIndex, e.dataTransfer)
                            }}
                          />
                        )
                      }
                      const rMeta = EQUIPMENT_RARITY_META[item.rarity]
                      const selected = selectedSlotIndex === globalIndex
                      return (
                        <button
                          key={`slot-${globalIndex}-${item.uid}`}
                          type="button"
                          draggable
                          className={`inv-cell has-item${selected ? ' is-selected' : ''}${isDropHover ? ' is-drop-target' : ''}${isDraggingThis ? ' is-dragging' : ''}`}
                          style={{
                            borderColor: isDropHover || selected ? '#fef08a' : rMeta.color,
                            background: `radial-gradient(circle at 50% 40%, ${rMeta.bgTint}, rgba(10, 16, 28, 0.94))`,
                          }}
                          title={`${item.name} (${rMeta.label}) · Arraste para mover ou solte no bruxo para equipar`}
                          onClick={() => setSelectedSlotIndex(globalIndex)}
                          onDragStart={e => {
                            const payload: DragPayload = {
                              source: 'inventory',
                              slotIndex: globalIndex,
                              itemSlot: item.slot,
                            }
                            setDragPayload(payload)
                            setSelectedSlotIndex(globalIndex)
                            e.dataTransfer.effectAllowed = 'move'
                            e.dataTransfer.setData(DRAG_MIME, JSON.stringify(payload))
                            e.dataTransfer.setData('text/plain', JSON.stringify(payload))
                          }}
                          onDragEnd={resetDragState}
                          onDragOver={e => {
                            if (!dragPayload) return
                            e.preventDefault()
                            e.dataTransfer.dropEffect = 'move'
                            if (hoverInvSlot !== globalIndex) setHoverInvSlot(globalIndex)
                          }}
                          onDragLeave={() => {
                            if (hoverInvSlot === globalIndex) setHoverInvSlot(null)
                          }}
                          onDrop={e => {
                            e.preventDefault()
                            handleDropOnInventorySlot(globalIndex, e.dataTransfer)
                          }}
                        >
                          <RelicSlotIcon slotId={item.slot} size={30} />
                          <span className="inv-cell-enh">+{item.enhanceLevel}</span>
                          <span className="inv-cell-rarity-dot" style={{ backgroundColor: rMeta.color }} />
                        </button>
                      )
                    })}
                  </div>
                )}

                {/* Painel de Inspeção & Comparação */}
                <div className="inv-inspector-card">
                  {selectedItem && comparison ? (
                    <>
                      <div className="inv-inspector-head">
                        <div className="relic-slot-icon-box" style={{ borderColor: EQUIPMENT_RARITY_META[selectedItem.rarity].color }}>
                          <RelicSlotIcon slotId={selectedItem.slot} size={26} />
                        </div>
                        <div className="inv-inspector-title">
                          <strong style={{ color: EQUIPMENT_RARITY_META[selectedItem.rarity].color }}>
                            {selectedItem.name} {selectedItem.enhanceLevel > 0 ? `+${selectedItem.enhanceLevel}` : ''}
                          </strong>
                          <small>
                            {EQUIPMENT_RARITY_META[selectedItem.rarity].label} · {RELIC_SLOT_CATALOG[selectedItem.slot].name} · {comparison.candPc} PC
                          </small>
                        </div>
                      </div>

                      <div className="inv-stats-row">
                        {comparison.candStats.attack > 0 && <span>Força +{comparison.candStats.attack}</span>}
                        {comparison.candStats.maxHp > 0 && <span>HP +{comparison.candStats.maxHp}</span>}
                        {comparison.candStats.maxMagic > 0 && <span>MP +{comparison.candStats.maxMagic}</span>}
                        {comparison.candStats.defense > 0 && <span>DEF +{comparison.candStats.defense}</span>}
                        {comparison.candStats.stability > 0 && <span>EST +{comparison.candStats.stability}</span>}
                      </div>

                      <div className="inv-compare-row" aria-label="Comparação com item equipado">
                        <small>
                          vs {comparison.currentEq ? comparison.currentEq.name : 'Slot vazio'}:
                        </small>
                        <div className="inv-delta-chips">
                          {comparison.deltas.length === 0 ? (
                            <span className="delta-chip neutral">Mesmos atributos</span>
                          ) : (
                            comparison.deltas.map(d => (
                              <span key={d.text} className={`delta-chip ${d.tone}`}>
                                {d.text}
                              </span>
                            ))
                          )}
                        </div>
                      </div>

                      <div className="inv-inspector-actions">
                        <button
                          type="button"
                          className="relic-mini-btn inv-equip-btn"
                          onClick={() => {
                            const res =
                              selectedSlotIndex !== null
                                ? onEquipFromSlot(selectedSlotIndex)
                                : onEquipItem(selectedItem.uid)
                            handleFeedback(res)
                            if (res.ok) {
                              setSelectedSlot(selectedItem.slot)
                              if (res.slotIndex !== undefined) {
                                setSelectedSlotIndex(res.slotIndex)
                              }
                            }
                          }}
                        >
                          Equipar
                        </button>
                        <button
                          type="button"
                          className="relic-mini-btn inv-dismantle-btn"
                          onClick={() => {
                            const res = onDismantleItem(selectedItem.uid)
                            handleFeedback(res)
                            if (res.ok) setSelectedSlotIndex(null)
                          }}
                        >
                          Desmantelar
                        </button>
                      </div>
                    </>
                  ) : (
                    <p className="inv-inspector-empty">
                      Selecione um equipamento na grade acima ou arraste um item entre slots ou direto no bruxo para equipar.
                    </p>
                  )}

                  <div className="inv-summon-bar">
                    <button
                      type="button"
                      className="relic-mini-btn inv-summon-coins-btn"
                      disabled={coins < SUMMON_COINS_COST}
                      onClick={() => {
                        const res = onSummonEquipment('coins')
                        handleFeedback(res)
                        if (res.ok && res.slotIndex !== undefined) {
                          setActivePage(Math.floor(res.slotIndex / SLOTS_PER_INVENTORY_PAGE) + 1)
                          setSelectedSlotIndex(res.slotIndex)
                        }
                      }}
                    >
                      Baú Comum ({SUMMON_COINS_COST} Moedas)
                    </button>
                    <button
                      type="button"
                      className="relic-mini-btn inv-summon-patronos-btn"
                      disabled={patronos < SUMMON_PATRONOS_COST}
                      onClick={() => {
                        const res = onSummonEquipment('patronos')
                        handleFeedback(res)
                        if (res.ok && res.slotIndex !== undefined) {
                          setActivePage(Math.floor(res.slotIndex / SLOTS_PER_INVENTORY_PAGE) + 1)
                          setSelectedSlotIndex(res.slotIndex)
                        }
                      }}
                    >
                      <PatronosPixelIcon size={14} />
                      Baú Astral Épico+ ({SUMMON_PATRONOS_COST} Patronos)
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Faixa Inferior: Bolsa de Gemas & Fusão (3 -> 1) */}
            <section className="gem-bench-section" aria-label="Bolsa e Fusão de Gemas">
              <div className="gem-bench-head">
                <h3>Bolsa de Gemas & Bancada de Fusão (3 → 1)</h3>
                <span className="gem-target-indicator">
                  Alvo do Engaste: <b>{RELIC_SLOT_CATALOG[selectedSlot].name}</b>
                </span>
              </div>

              {bagEntries.length === 0 ? (
                <p className="gem-empty-note">
                  Nenhuma gema solta na bolsa. Vença Duelos Ranqueados, o Guardião ou abra baús do Castelo para obter Gemas Nv. 1!
                </p>
              ) : (
                <div className="gem-bag-grid">
                  {bagEntries.map(entry => {
                    const meta = GEM_CATALOG[entry.type]
                    const canFuse = entry.count >= 3 && entry.tier < MAX_GEM_TIER
                    return (
                      <div key={entry.key} className="gem-bag-card" style={{ borderColor: `${meta.color}88` }}>
                        <div className="gem-bag-info">
                          <FacetedGemIcon type={entry.type} tier={entry.tier} size={22} />
                          <div>
                            <strong>{meta.name} Nv.{entry.tier}</strong>
                            <small>{meta.perTierSummary}</small>
                          </div>
                          <span className="gem-qty-badge">x{entry.count}</span>
                        </div>
                        <div className="gem-bag-actions">
                          <button
                            type="button"
                            className="relic-mini-btn gem-socket-btn"
                            onClick={() => onSocketGem(selectedSlot, entry.type, entry.tier)}
                          >
                            Engastar em {RELIC_SLOT_CATALOG[selectedSlot].shortName}
                          </button>
                          <button
                            type="button"
                            className="relic-mini-btn gem-fuse-btn"
                            disabled={!canFuse}
                            onClick={() => onFuseGems(entry.type, entry.tier)}
                          >
                            {entry.tier >= MAX_GEM_TIER
                              ? 'Tier Máx.'
                              : `Fundir 3 → Nv.${entry.tier + 1}`}
                          </button>
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </section>
          </>
        ) : (
          <section className="power-xray-section" aria-label="Raio-X do Poder de Combate">
            <div className="xray-tier-card" style={{ borderColor: breakdown.tier.color }}>
              <PowerTierCrestIcon tierId={breakdown.tier.id} size={44} />
              <div className="xray-tier-info">
                <small>Patente Atual</small>
                <strong style={{ color: breakdown.tier.color }}>{breakdown.tier.title}</strong>
                <div className="xray-tier-progress-track">
                  <div
                    className="xray-tier-progress-fill"
                    style={{
                      width: `${Math.round(breakdown.progressToNextTier * 100)}%`,
                      backgroundColor: breakdown.tier.color,
                    }}
                  />
                </div>
                <span className="xray-tier-progress-label">
                  {breakdown.nextTier
                    ? `${breakdown.totalPc} / ${breakdown.nextTier.minPc} PC para ${breakdown.nextTier.title}`
                    : `${breakdown.totalPc} PC · Patente Suprema Alcançada!`}
                </span>
              </div>
            </div>

            <div className="xray-breakdown-list">
              {breakdownRows.map(row => {
                const pct = Math.round((row.pc / totalForRatio) * 100)
                return (
                  <div key={row.id} className="xray-row">
                    <div className="xray-row-head">
                      <strong>{row.label}</strong>
                      <span>{row.pc} PC ({pct}%)</span>
                    </div>
                    <div className="xray-row-body">
                      <div className="xray-bar-track">
                        <div
                          className="xray-bar-fill"
                          style={{ width: `${Math.max(2, pct)}%`, backgroundColor: row.color }}
                        />
                      </div>
                      <button type="button" className="relic-mini-btn xray-evolve-btn" onClick={row.onAction}>
                        {row.actionLabel}
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          </section>
        )}
      </div>
    </dialog>
  )
}
