import { useEffect, useRef, useState } from 'react'
import { ACADEMY_HOUSES, ACADEMY_HOUSE_IDS, type AcademyHouseId } from '../../core/character/HouseSystem'
import type { Facing8Dir, WizardVisualActionState } from '../../core/entities/Wizard'
import type { WandState } from '../../core/progression/WandSystem'
import {
  FACE_ACCESSORY_OPTIONS,
  FACIAL_EXPRESSIONS,
  UNIFORM_TRIM_METALS,
  WARDROBE_CATALOG,
  WARDROBE_EYE_COLORS,
  WARDROBE_HAIR_COLORS,
  WARDROBE_HAIR_STYLES,
  WARDROBE_SKIN_TONES,
  getWardrobeItemsBySlot,
  type WardrobeBaseAppearance,
  type WardrobeItemDefinition,
  type WardrobeSlot,
  type WardrobeState,
} from '../../core/appearance/WardrobeSystem'
import {
  drawHouseCharacterBottomCenter,
  drawPaperDollProtegoShield,
  drawWardrobeAura,
  drawWardrobeItemPreview,
  type CharacterPose,
} from '../../render/characters/WizardSpriteRenderer'
import {
  getPlayerSheetsRevision,
  subscribePlayerSheetsReady,
} from '../../render/characters/PlayerSpriteSheetLoader'
import { sharedPaperDollLayerLoader } from '../../render/characters/paperdoll/PaperDollLayerLoader'
import {
  cloneTransmogState,
  hideVisualEquipment,
  showVisualEquipment,
  type TransmogState,
  type VisualSlotId,
} from '../../core/appearance/TransmogSystem'
import { resolveCharacterVisualDescriptor } from '../../core/appearance/VisualDescriptor'

type StudioSubTab = 'face_hair' | 'hat' | 'robe' | 'cloak_aura'

function WardrobeItemThumb({
  item,
  houseId,
}: {
  item: WardrobeItemDefinition
  houseId: AcademyHouseId
}) {
  const ref = useRef<HTMLCanvasElement | null>(null)
  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    drawWardrobeItemPreview(ctx, item, houseId)
  }, [item, houseId])

  return (
    <canvas
      ref={ref}
      width={48}
      height={48}
      className="wardrobe-item-thumb-canvas"
      aria-hidden="true"
    />
  )
}

export function WardrobeStudioPanel({
  houseId,
  wardrobe,
  transmog,
  wand,
  onUpdateBase,
  onEquipItem,
  onToggleSlotHidden,
}: {
  houseId: AcademyHouseId
  wardrobe: WardrobeState
  transmog: TransmogState
  wand?: WandState
  onUpdateBase: (partial: Partial<WardrobeBaseAppearance>) => { ok: boolean; reason?: string }
  onEquipItem: (slot: WardrobeSlot, itemId: string) => { ok: boolean; reason?: string }
  onToggleSlotHidden?: (slot: VisualSlotId, hidden: boolean) => void
}) {
  const [dir8, setDir8] = useState<Facing8Dir>('down')
  const [pose, setPose] = useState<CharacterPose>('idle')
  const [previewHouseId, setPreviewHouseId] = useState<AcademyHouseId>(houseId)
  const [draftHidden, setDraftHidden] = useState<{ robe: boolean; cloak_scarf: boolean }>(() => ({
    robe: transmog.hiddenSlots.includes('robe'),
    cloak_scarf: transmog.hiddenSlots.includes('cloak_scarf'),
  }))
  const [subTab, setSubTab] = useState<StudioSubTab>('face_hair')
  const [notice, setNotice] = useState<string | null>(null)
  const [sheetRevision, setSheetRevision] = useState(() => getPlayerSheetsRevision())
  const stageRef = useRef<HTMLCanvasElement | null>(null)

  const persistedRobeHidden = transmog.hiddenSlots.includes('robe')
  const persistedScarfHidden = transmog.hiddenSlots.includes('cloak_scarf')
  const hasPendingLayerChanges =
    draftHidden.robe !== persistedRobeHidden || draftHidden.cloak_scarf !== persistedScarfHidden

  useEffect(() => {
    setDraftHidden({
      robe: persistedRobeHidden,
      cloak_scarf: persistedScarfHidden,
    })
  }, [persistedRobeHidden, persistedScarfHidden])

  useEffect(() => {
    const unsubLegacy = subscribePlayerSheetsReady(() => {
      setSheetRevision(r => r + 1 + getPlayerSheetsRevision() * 0)
    })
    const unsubModular = sharedPaperDollLayerLoader.subscribeSheetReady(() => {
      setSheetRevision(r => r + 1)
    })
    return () => {
      unsubLegacy()
      unsubModular()
    }
  }, [])

  const house = ACADEMY_HOUSES[previewHouseId]
  const totalCollectibles = WARDROBE_CATALOG.filter(i => i.slot !== 'face_accessory').length
  const unlockedCollectibles = WARDROBE_CATALOG.filter(
    i => i.slot !== 'face_accessory' && wardrobe.unlockedItemIds.includes(i.id),
  ).length

  // Animação em tempo real do manequim no Palco Arcano
  useEffect(() => {
    let rafId = 0
    const render = (ts: number) => {
      const canvas = stageRef.current
      if (canvas) {
        const ctx = canvas.getContext('2d')
        if (ctx) {
          const timeSec = ts / 1000
          ctx.clearRect(0, 0, canvas.width, canvas.height)
          ctx.imageSmoothingEnabled = false

          const cx = canvas.width / 2
          const cy = canvas.height * 0.56
          const grad = ctx.createRadialGradient(cx, cy - 16, 8, cx, cy - 16, 78)
          grad.addColorStop(0, `${house.primaryColor}55`)
          grad.addColorStop(1, 'rgba(11, 16, 27, 0)')
          ctx.fillStyle = grad
          ctx.fillRect(0, 0, canvas.width, canvas.height)

          ctx.save()
          ctx.translate(cx, canvas.height - 30)
          ctx.fillStyle = 'rgba(8, 12, 24, 0.72)'
          ctx.beginPath()
          ctx.ellipse(0, 6, 54, 15, 0, 0, Math.PI * 2)
          ctx.fill()
          ctx.strokeStyle = house.secondaryColor
          ctx.lineWidth = 1.5
          ctx.beginPath()
          ctx.ellipse(0, 4, 48, 12, 0, 0, Math.PI * 2)
          ctx.stroke()

          drawWardrobeAura(ctx, previewHouseId, wardrobe.equipped.aura, timeSec, 2.2)
          ctx.restore()

          // Na prévia do estúdio, 'cast' demonstra o ciclo Preparação (0) -> Liberação (1) com breve pausa
          const castPreviewPhase = timeSec % 0.7
          const frame =
            pose === 'walk'
              ? Math.floor(timeSec * 8) % 4
              : pose === 'shield'
                ? Math.floor(timeSec * 4) % 2
                : pose === 'cast'
                  ? castPreviewPhase < 0.14
                    ? 0
                    : 1
                  : 0
          const actionState: WizardVisualActionState =
            pose === 'cast'
              ? 'attacking'
              : pose === 'combat'
                ? 'combat_stance'
                : pose === 'shield'
                  ? 'shielding'
                  : pose === 'walk'
                    ? 'walking'
                    : 'idle'
          const previewTransmog = cloneTransmogState(transmog)
          if (draftHidden.robe) hideVisualEquipment(previewTransmog, 'robe')
          else showVisualEquipment(previewTransmog, 'robe')
          if (draftHidden.cloak_scarf) hideVisualEquipment(previewTransmog, 'cloak_scarf')
          else showVisualEquipment(previewTransmog, 'cloak_scarf')

          const previewDescriptor = resolveCharacterVisualDescriptor({
            appearance: { houseId: previewHouseId },
            wardrobe,
            transmog: previewTransmog,
            wand,
          })
          // Sprite via PaperDollComposer (modo 'auto' + fallback) em escala inteira 2x nearest-neighbor
          drawHouseCharacterBottomCenter(
            ctx,
            previewHouseId,
            dir8,
            actionState,
            frame,
            cx,
            canvas.height - 26,
            2,
            false,
            wardrobe,
            wand,
            timeSec,
            previewDescriptor,
          )
          if (pose === 'shield') {
            const shieldAngles: Record<Facing8Dir, number> = {
              right: 0,
              down_right: Math.PI * 0.25,
              down: Math.PI * 0.5,
              down_left: Math.PI * 0.75,
              left: Math.PI,
              up_left: -Math.PI * 0.75,
              up: -Math.PI * 0.5,
              up_right: -Math.PI * 0.25,
            }
            const shieldAngle = shieldAngles[dir8]
            ctx.save()
            ctx.translate(cx, canvas.height - 72)
            ctx.scale(2, 2)
            drawPaperDollProtegoShield(ctx, shieldAngle, previewHouseId, timeSec)
            ctx.restore()
          }
        }
      }
      rafId = window.requestAnimationFrame(render)
    }
    rafId = window.requestAnimationFrame(render)
    return () => window.cancelAnimationFrame(rafId)
  }, [
    previewHouseId,
    house.primaryColor,
    house.secondaryColor,
    wardrobe,
    transmog,
    draftHidden.robe,
    draftHidden.cloak_scarf,
    wand,
    dir8,
    pose,
    sheetRevision,
  ])

  const handleEquip = (slot: WardrobeSlot, item: WardrobeItemDefinition) => {
    const res = onEquipItem(slot, item.id)
    if (!res.ok && res.reason) setNotice(res.reason)
    else setNotice(`Equipado: ${item.name}`)
  }

  const renderSlotGrid = (slot: WardrobeSlot) => (
    <div className="wardrobe-items-grid">
      {getWardrobeItemsBySlot(slot).map(item => {
        const unlocked = wardrobe.unlockedItemIds.includes(item.id)
        const equipped = wardrobe.equipped[slot] === item.id
        return (
          <button
            key={item.id}
            type="button"
            className={[
              'wardrobe-item-card',
              `rarity-${item.rarity}`,
              equipped ? 'is-equipped' : '',
              !unlocked ? 'is-locked' : '',
            ]
              .filter(Boolean)
              .join(' ')}
            onClick={() => handleEquip(slot, item)}
          >
            <div className="wardrobe-item-thumb-wrap">
              <WardrobeItemThumb item={item} houseId={previewHouseId} />
              {!unlocked && <span className="wardrobe-lock-badge" aria-label="Bloqueado">🔒</span>}
            </div>
            <div className="wardrobe-item-info">
              <strong>{item.name}</strong>
              <small>{unlocked ? (equipped ? '✓ Equipado' : item.description) : item.unlockSourceLabel}</small>
            </div>
          </button>
        )
      })}
    </div>
  )

  return (
    <div className="wardrobe-studio-grid">
      {/* COLUNA ESQUERDA — PALCO DO MANEQUIM VIVO */}
      <section className="wardrobe-stage-col" aria-label="Prévia do Personagem">
        <div className="wardrobe-stage-box">
          <canvas ref={stageRef} width={186} height={206} className="wardrobe-stage-canvas" />
          <div className="wardrobe-collection-pill">
            ✦ Coleção: <strong>{unlockedCollectibles}/{totalCollectibles}</strong>
          </div>
        </div>

        <div className="wardrobe-stage-controls">
          <span className="wardrobe-ctrl-label">Casa (Prévia)</span>
          <div className="wardrobe-dir-grid">
            {ACADEMY_HOUSE_IDS.map(hid => (
              <button
                key={hid}
                type="button"
                className={previewHouseId === hid ? 'wardrobe-mini-btn active' : 'wardrobe-mini-btn'}
                onClick={() => setPreviewHouseId(hid)}
                title={ACADEMY_HOUSES[hid].name}
              >
                {hid.slice(0, 3).toUpperCase()}
              </button>
            ))}
          </div>

          <span className="wardrobe-ctrl-label">Direção (8-Way)</span>
          <div className="wardrobe-dir-grid">
            {(
              [
                ['down', 'S'],
                ['down_left', 'SO'],
                ['left', 'O'],
                ['up_left', 'NO'],
                ['up', 'N'],
                ['up_right', 'NE'],
                ['right', 'L'],
                ['down_right', 'SE'],
              ] as const
            ).map(([d, label]) => (
              <button
                key={d}
                type="button"
                className={dir8 === d ? 'wardrobe-mini-btn active' : 'wardrobe-mini-btn'}
                onClick={() => setDir8(d)}
              >
                {label}
              </button>
            ))}
          </div>

          <span className="wardrobe-ctrl-label">Camadas (Manto &amp; Cachecol)</span>
          <div className="wardrobe-pose-grid">
            <button
              type="button"
              className={!draftHidden.robe ? 'wardrobe-mini-btn active' : 'wardrobe-mini-btn'}
              onClick={() => setDraftHidden(prev => ({ ...prev, robe: !prev.robe }))}
            >
              {draftHidden.robe ? 'Manto: Oculto' : 'Manto: Visível'}
            </button>
            <button
              type="button"
              className={!draftHidden.cloak_scarf ? 'wardrobe-mini-btn active' : 'wardrobe-mini-btn'}
              onClick={() => setDraftHidden(prev => ({ ...prev, cloak_scarf: !prev.cloak_scarf }))}
            >
              {draftHidden.cloak_scarf ? 'Cachecol: Oculto' : 'Cachecol: Visível'}
            </button>
          </div>

          {hasPendingLayerChanges && (
            <div className="wardrobe-pose-grid">
              <button
                type="button"
                className="wardrobe-mini-btn active"
                onClick={() => {
                  onToggleSlotHidden?.('robe', draftHidden.robe)
                  onToggleSlotHidden?.('cloak_scarf', draftHidden.cloak_scarf)
                  setNotice('Alterações de camadas aplicadas.')
                }}
              >
                ✓ Aplicar
              </button>
              <button
                type="button"
                className="wardrobe-mini-btn"
                onClick={() => {
                  setDraftHidden({
                    robe: persistedRobeHidden,
                    cloak_scarf: persistedScarfHidden,
                  })
                  setNotice('Alterações canceladas.')
                }}
              >
                ✕ Cancelar
              </button>
            </div>
          )}

          <span className="wardrobe-ctrl-label">Animação</span>
          <div className="wardrobe-pose-grid">
            {(
              [
                ['idle', 'Parado'],
                ['walk', 'Andando'],
                ['combat', 'Combate'],
                ['cast', 'Conjurar'],
                ['shield', 'Escudo'],
              ] as const
            ).map(([p, label]) => (
              <button
                key={p}
                type="button"
                className={pose === p ? 'wardrobe-mini-btn active' : 'wardrobe-mini-btn'}
                onClick={() => setPose(p)}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* COLUNA DIREITA — SUB-ABAS COMPACTAS */}
      <section className="wardrobe-controls-col">
        <nav className="wardrobe-slot-tabs" aria-label="Sub-abas do Guarda-Roupa">
          {(
            [
              ['face_hair', 'Rosto & Cabelo'],
              ['hat', 'Chapéus'],
              ['robe', 'Vestes'],
              ['cloak_aura', 'Capas & Auras'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              className={subTab === id ? 'wardrobe-slot-tab active' : 'wardrobe-slot-tab'}
              onClick={() => setSubTab(id)}
            >
              {label}
            </button>
          ))}
        </nav>

        {notice && (
          <div className="wardrobe-notice-banner" role="status">
            {notice}
          </div>
        )}

        {subTab === 'face_hair' && (
          <div className="wardrobe-base-card">
            <div className="wardrobe-chip-group">
              <span className="wardrobe-field-label">Corpo</span>
              <div className="wardrobe-chips-wrap">
                <button
                  type="button"
                  className={wardrobe.base.bodyType === 'male' ? 'wardrobe-chip-btn active' : 'wardrobe-chip-btn'}
                  onClick={() => onUpdateBase({ bodyType: 'male' })}
                >
                  Masculino
                </button>
                <button
                  type="button"
                  className={wardrobe.base.bodyType === 'female' ? 'wardrobe-chip-btn active' : 'wardrobe-chip-btn'}
                  onClick={() => onUpdateBase({ bodyType: 'female' })}
                >
                  Feminino
                </button>
              </div>
            </div>

            <div className="wardrobe-swatch-row">
              <span className="wardrobe-field-label">Pele</span>
              <div className="wardrobe-swatch-list">
                {WARDROBE_SKIN_TONES.map(t => (
                  <button
                    key={t.id}
                    type="button"
                    className={wardrobe.base.skinTone === t.id ? 'wardrobe-swatch active' : 'wardrobe-swatch'}
                    style={{ backgroundColor: t.base }}
                    title={t.label}
                    aria-label={`Pele ${t.label}`}
                    onClick={() => onUpdateBase({ skinTone: t.id })}
                  />
                ))}
              </div>
            </div>

            <div className="wardrobe-swatch-row">
              <span className="wardrobe-field-label">Cabelo</span>
              <div className="wardrobe-swatch-list">
                {WARDROBE_HAIR_COLORS.map(c => (
                  <button
                    key={c.id}
                    type="button"
                    className={wardrobe.base.hairColor === c.id ? 'wardrobe-swatch active' : 'wardrobe-swatch'}
                    style={{ backgroundColor: c.base }}
                    title={c.label}
                    aria-label={`Cor de cabelo ${c.label}`}
                    onClick={() => onUpdateBase({ hairColor: c.id })}
                  />
                ))}
              </div>
            </div>

            <div className="wardrobe-swatch-row">
              <span className="wardrobe-field-label">Olhos</span>
              <div className="wardrobe-swatch-list">
                {WARDROBE_EYE_COLORS.map(e => (
                  <button
                    key={e.id}
                    type="button"
                    className={wardrobe.base.eyeColor === e.id ? 'wardrobe-swatch active' : 'wardrobe-swatch'}
                    style={{ backgroundColor: e.hex }}
                    title={e.label}
                    aria-label={`Olhos ${e.label}`}
                    onClick={() => onUpdateBase({ eyeColor: e.id })}
                  />
                ))}
              </div>
            </div>

            <div className="wardrobe-swatch-row">
              <span className="wardrobe-field-label">Acabamento</span>
              <div className="wardrobe-swatch-list">
                {UNIFORM_TRIM_METALS.map(m => (
                  <button
                    key={m.id}
                    type="button"
                    className={wardrobe.base.trimMetal === m.id ? 'wardrobe-swatch active' : 'wardrobe-swatch'}
                    style={{ backgroundColor: m.hex }}
                    title={`Metal: ${m.label}`}
                    aria-label={`Acabamento ${m.label}`}
                    onClick={() => onUpdateBase({ trimMetal: m.id })}
                  />
                ))}
              </div>
            </div>

            <div className="wardrobe-chip-group">
              <span className="wardrobe-field-label">Penteado</span>
              <div className="wardrobe-chips-wrap">
                {WARDROBE_HAIR_STYLES.map(s => (
                  <button
                    key={s.id}
                    type="button"
                    className={wardrobe.base.hairStyle === s.id ? 'wardrobe-chip-btn active' : 'wardrobe-chip-btn'}
                    onClick={() => onUpdateBase({ hairStyle: s.id })}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="wardrobe-chip-group">
              <span className="wardrobe-field-label">Expressão</span>
              <div className="wardrobe-chips-wrap">
                {FACIAL_EXPRESSIONS.map(exp => (
                  <button
                    key={exp.id}
                    type="button"
                    className={wardrobe.base.expression === exp.id ? 'wardrobe-chip-btn active' : 'wardrobe-chip-btn'}
                    onClick={() => onUpdateBase({ expression: exp.id })}
                  >
                    {exp.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="wardrobe-chip-group">
              <span className="wardrobe-field-label">Acessório</span>
              <div className="wardrobe-chips-wrap">
                {FACE_ACCESSORY_OPTIONS.map(opt => {
                  const locked = !!opt.requiredUnlockId && !wardrobe.unlockedItemIds.includes(opt.requiredUnlockId)
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      className={[
                        'wardrobe-chip-btn',
                        wardrobe.base.faceAccessory === opt.id ? 'active' : '',
                        locked ? 'is-locked' : '',
                      ]
                        .filter(Boolean)
                        .join(' ')}
                      title={locked ? opt.unlockHint : opt.label}
                      onClick={() => {
                        const res = onUpdateBase({ faceAccessory: opt.id })
                        if (!res.ok && res.reason) setNotice(res.reason)
                        else setNotice(`Acessório: ${opt.label}`)
                      }}
                    >
                      {locked ? '🔒 ' : ''}
                      {opt.label}
                    </button>
                  )
                })}
              </div>
            </div>
          </div>
        )}

        {subTab === 'hat' && renderSlotGrid('hat')}
        {subTab === 'robe' && renderSlotGrid('robe')}
        {subTab === 'cloak_aura' && (
          <div className="wardrobe-cloak-aura-stack">
            <h5 className="wardrobe-subsec-title">Capas &amp; Cachecóis</h5>
            {renderSlotGrid('cloak_scarf')}
            <h5 className="wardrobe-subsec-title">Auras Arcanas</h5>
            {renderSlotGrid('aura')}
          </div>
        )}
      </section>
    </div>
  )
}
