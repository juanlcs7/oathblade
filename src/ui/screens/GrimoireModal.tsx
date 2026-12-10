import { useState } from 'react'
import { GRIMOIRE_SPELL_IDS, SPELLS, type SpellId } from '../../core/combat/Spells'
import { ULTIMATE_LIST, type UltimateId } from '../../core/combat/UltimateSystem'
import {
  analyzeDeckElementalSynergies,
  type GrimoireState,
  type SpellDeckId,
} from '../../core/spells/GrimoireSystem'
import {
  computeEffectiveSpellStats,
  getSpellMasteryUpgradeCost,
  MAX_SPELL_MASTERY_LEVEL,
  SPELL_MASTERY_PERKS,
  type SpellMasteryMap,
} from '../../core/spells/SpellMasterySystem'

const SLOT_KEYS = ['Q', 'E', 'R', 'F'] as const

type GrimoireTab = 'decks' | 'mastery'

export function GrimoireModal({
  grimoire,
  equippedUltimate,
  spellMastery,
  runes,
  coins,
  onSelectDeck,
  onEquipSlot,
  onSelectUltimate,
  onUpgradeMastery,
  onClose,
}: {
  grimoire: GrimoireState
  equippedUltimate: UltimateId
  spellMastery: SpellMasteryMap
  runes: number
  coins: number
  onSelectDeck: (deckId: SpellDeckId) => void
  onEquipSlot: (slotIndex: 0 | 1 | 2 | 3, spellId: SpellId) => void
  onSelectUltimate: (ultimateId: UltimateId) => void
  onUpgradeMastery: (spellId: SpellId) => void
  onClose: () => void
}) {
  const [activeTab, setActiveTab] = useState<GrimoireTab>('decks')
  const [selectedSlot, setSelectedSlot] = useState<0 | 1 | 2 | 3>(0)
  const activeLoadout = grimoire.decks[grimoire.activeDeckId]
  const synergies = analyzeDeckElementalSynergies(activeLoadout)
  const selectedKey = SLOT_KEYS[selectedSlot]

  return (
    <>
      <header className="training-header">
        <div>
          <h2 id="interaction-title">Grimório Arcano</h2>
          {activeTab === 'mastery' ? (
            <p className="training-balance">
              Runas de Duelo: <b>{runes}</b> <span>Moedas: <b>{coins}</b></span>
            </p>
          ) : (
            <p className="fast-travel-subtitle">
              Monte seus 2 decks, combine sinergias e escolha seu Supremo.
            </p>
          )}
        </div>
        <button type="button" autoFocus onClick={onClose}>
          Fechar
        </button>
      </header>

      <div className="grimoire-deck-tabs" role="tablist" aria-label="Abas do Grimório">
        <button
          type="button"
          className="grimoire-deck-tab"
          aria-pressed={activeTab === 'decks'}
          onClick={() => setActiveTab('decks')}
        >
          Deck &amp; Supremos
        </button>
        <button
          type="button"
          className="grimoire-deck-tab"
          aria-pressed={activeTab === 'mastery'}
          onClick={() => setActiveTab('mastery')}
        >
          Maestria Rúnica
        </button>
      </div>

      {activeTab === 'decks' ? (
        <>
          <div className="grimoire-deck-tabs" role="tablist" aria-label="Seleção de deck">
            <button
              type="button"
              className="grimoire-deck-tab"
              aria-pressed={grimoire.activeDeckId === 'deck_1'}
              onClick={() => onSelectDeck('deck_1')}
            >
              Deck I
            </button>
            <button
              type="button"
              className="grimoire-deck-tab"
              aria-pressed={grimoire.activeDeckId === 'deck_2'}
              onClick={() => onSelectDeck('deck_2')}
            >
              Deck II
            </button>
          </div>

          <div className="training-grid grimoire-content">
            <section className="grimoire-slots-section" aria-label="Slots ativos">
              <div className="grimoire-slots-grid">
                {([0, 1, 2, 3] as const).map(slotIdx => {
                  const spellId = activeLoadout[slotIdx]
                  const spell = SPELLS[spellId]
                  const eff = computeEffectiveSpellStats(spellId, spellMastery[spellId] ?? 1)
                  const isSelected = selectedSlot === slotIdx
                  return (
                    <button
                      key={slotIdx}
                      type="button"
                      className={isSelected ? 'grimoire-slot-card grimoire-slot-selected' : 'grimoire-slot-card'}
                      style={{ borderTopColor: spell.color }}
                      aria-pressed={isSelected}
                      onClick={() => setSelectedSlot(slotIdx)}
                    >
                      <span className="grimoire-slot-key">
                        {SLOT_KEYS[slotIdx]} · Nv.{eff.masteryLevel}
                      </span>
                      <strong style={{ color: spell.color }}>{spell.name}</strong>
                      <small>{spell.element}</small>
                      <span className="grimoire-slot-meta">
                        {eff.effectiveMagicCost} Magia · {eff.effectiveCooldownSec}s
                      </span>
                    </button>
                  )
                })}
              </div>
            </section>

            <section className="grimoire-synergies" aria-live="polite">
              <h3>Sinergias Elementais Ativas</h3>
              {synergies.length > 0 ? (
                <ul className="grimoire-synergy-list">
                  {synergies.map(syn => (
                    <li key={syn.reactionId}>
                      <strong>{syn.name}</strong>{' '}
                      <span>
                        ({SPELLS[syn.pair[0]].name} + {SPELLS[syn.pair[1]].name})
                      </span>
                      <p>{syn.description}</p>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="grimoire-synergy-empty">
                  Nenhuma sinergia ativa neste deck. Experimente combinar Glacius + Depulso, Ignis + Ventus,
                  Ignis + Glacius, Glacius + Fulmen, Fulmen + Ventus ou Accio + Depulso.
                </p>
              )}
            </section>

            <h3 className="grimoire-catalog-heading">
              Catálogo de Feitiços — Editando Slot {selectedKey}
            </h3>

            {GRIMOIRE_SPELL_IDS.map(spellId => {
              const spell = SPELLS[spellId]
              const eff = computeEffectiveSpellStats(spellId, spellMastery[spellId] ?? 1)
              const existingIdx = activeLoadout.indexOf(spellId)
              const isInSelected = existingIdx === selectedSlot
              const isInOther = existingIdx !== -1 && !isInSelected
              return (
                <article key={spellId} className="training-card grimoire-spell-card">
                  <header>
                    <h3 style={{ color: spell.color }}>{spell.name}</h3>
                    <span className="grimoire-element-pill" style={{ borderColor: spell.color, color: spell.color }}>
                      {spell.element} · Nv.{eff.masteryLevel}
                    </span>
                  </header>
                  <p>{spell.description}</p>
                  <p className="grimoire-spell-stats">
                    Magia: <b>{eff.effectiveMagicCost}</b> · Recarga: <b>{eff.effectiveCooldownSec}s</b> · Dano:{' '}
                    <b>{eff.effectiveDamage}</b>
                  </p>
                  <button
                    type="button"
                    disabled={isInSelected}
                    onClick={() => onEquipSlot(selectedSlot, spellId)}
                  >
                    {isInSelected
                      ? `Equipado no Slot ${selectedKey}`
                      : isInOther
                        ? `Trocar de Slot (${SLOT_KEYS[existingIdx]} ↔ ${selectedKey})`
                        : `Equipar no Slot ${selectedKey}`}
                  </button>
                </article>
              )
            })}

            <h3 className="grimoire-catalog-heading">
              Ataque Supremo (Tecla X / Especial)
            </h3>

            <div className="grimoire-ultimates-grid">
              {ULTIMATE_LIST.map(ult => {
                const isEquipped = equippedUltimate === ult.id
                return (
                  <article
                    key={ult.id}
                    className={
                      isEquipped
                        ? 'training-card grimoire-ult-card grimoire-ult-equipped'
                        : 'training-card grimoire-ult-card'
                    }
                  >
                    <header>
                      <h3>{ult.name}</h3>
                      {isEquipped && <span className="grimoire-ult-badge">Equipado</span>}
                    </header>
                    <small className="grimoire-ult-tag">{ult.tag}</small>
                    <p>{ult.description}</p>
                    <button
                      type="button"
                      disabled={isEquipped}
                      onClick={() => onSelectUltimate(ult.id)}
                    >
                      {isEquipped ? 'Supremo Equipado' : 'Equipar Supremo'}
                    </button>
                  </article>
                )
              })}
            </div>
          </div>
        </>
      ) : (
        <div className="training-grid grimoire-mastery-grid">
          {GRIMOIRE_SPELL_IDS.map(spellId => {
            const spell = SPELLS[spellId]
            const level = spellMastery[spellId] ?? 1
            const current = computeEffectiveSpellStats(spellId, level)
            const next = level < MAX_SPELL_MASTERY_LEVEL ? computeEffectiveSpellStats(spellId, level + 1) : null
            const cost = getSpellMasteryUpgradeCost(level)
            const perk = SPELL_MASTERY_PERKS[spellId]
            const canAfford = cost !== null && runes >= cost.runes && coins >= cost.coins
            const stars = '★'.repeat(level) + '☆'.repeat(MAX_SPELL_MASTERY_LEVEL - level)

            return (
              <article key={spellId} className="training-card mastery-card">
                <header>
                  <h3 style={{ color: spell.color }}>{spell.name}</h3>
                  <span className="mastery-level-badge">
                    Nv. {level}/{MAX_SPELL_MASTERY_LEVEL}
                  </span>
                </header>
                <div className="mastery-stars" aria-label={`Nível ${level} de ${MAX_SPELL_MASTERY_LEVEL}`}>
                  {stars}
                </div>

                {next ? (
                  <ul className="mastery-compare">
                    <li>
                      Dano: <b>+{Math.round((current.damageMultiplier - 1) * 100)}%</b> →{' '}
                      <b className="mastery-next">+{Math.round((next.damageMultiplier - 1) * 100)}%</b>
                    </li>
                    <li>
                      Magia: <b>{current.effectiveMagicCost}</b> →{' '}
                      <b className="mastery-next">{next.effectiveMagicCost}</b>
                    </li>
                    <li>
                      Recarga: <b>{current.effectiveCooldownSec}s</b> →{' '}
                      <b className="mastery-next">{next.effectiveCooldownSec}s</b>
                    </li>
                  </ul>
                ) : (
                  <ul className="mastery-compare">
                    <li>
                      Dano: <b className="mastery-next">+{Math.round((current.damageMultiplier - 1) * 100)}%</b> ·
                      Estabilidade: <b className="mastery-next">+{Math.round((current.stabilityMultiplier - 1) * 100)}%</b>
                    </li>
                    <li>
                      Magia: <b className="mastery-next">{current.effectiveMagicCost}</b> · Recarga:{' '}
                      <b className="mastery-next">{current.effectiveCooldownSec}s</b>
                    </li>
                  </ul>
                )}

                <div className={current.hasMaxMasteryPerk ? 'mastery-perk mastery-perk-unlocked' : 'mastery-perk'}>
                  <strong>
                    Signature Nv. 5 · {perk.title}
                  </strong>
                  <p>{perk.description}</p>
                </div>

                {cost ? (
                  <button
                    type="button"
                    className="mastery-upgrade-btn"
                    disabled={!canAfford}
                    onClick={() => onUpgradeMastery(spellId)}
                  >
                    Aprimorar ({cost.runes} Runas • {cost.coins} Moedas)
                  </button>
                ) : (
                  <strong className="mastery-max-badge">Maestria Máxima (Nv. 5)</strong>
                )}
              </article>
            )
          })}
        </div>
      )}
    </>
  )
}
