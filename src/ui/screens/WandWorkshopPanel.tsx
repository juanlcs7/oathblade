import { computeWandPartStats, type WandPartStats } from '../../core/wand/WandCalculator'
import { WAND_RARITY_CONFIG, WAND_SLOTS, type EquippedWandState, type WandPartInstance, type WandPassiveId } from '../../core/wand/WandTypes'

import { useState, type ReactNode } from 'react'
import type { ResourceWallet } from '../../core/inventory/ResourceTypes'
import { FusionPanel, TransferPanel } from './WorkshopTransactions'
import type { WandPartSlot } from '../../core/wand/WandTypes'
import { computeWandResonance } from '../../core/wand/WandResonance'
import { getWandPartUpgradeState, type RefineResources } from '../../core/wand/WandRefiningSystem'

const slots = { wood: 'Madeira', core: 'Núcleo Mágico', grip: 'Empunhadura', tip: 'Ponta Rúnica' }
const passives: Record<WandPassiveId, string> = { arc_amplification: 'Amplificação arcana (+12% de dano em feitiços)', frost_resonance: 'Ressonância glacial',
  pyre_catalyst: 'Catalisador de pira', aegis_efficiency: 'Eficiência de égide', golden_fortune: 'Fortuna dourada', sovereign_aura: 'Aura soberana' }
const labels: Record<keyof WandPartStats, string> = { hp: 'Vida', attack: 'Ataque', defense: 'Defesa', magic: 'Magia',
  critDamage: 'Dano crítico', goldGain: 'Ganho de ouro', magicRegenBonus: 'Magia/s', specialChargeMultiplier: 'Carga especial' }
const number = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 2 })

function UpgradeAction({ part, resources, onRefine, onAwaken }: {
  part: WandPartInstance; resources: RefineResources
  onRefine: (slot: WandPartSlot) => void; onAwaken: (slot: WandPartSlot) => void
}) {
  const state = getWandPartUpgradeState(part, resources)
  if (state.kind === 'max_rarity_cap') return <p className="rarity-cap">Teto da Raridade Atingido</p>
  if (state.kind === 'awakening_locked') return <button className="awaken-action" disabled={!state.canAfford} onClick={() => onAwaken(part.slot)}>
    Despertar Marco +{part.level} ({state.bossFragmentsCost} Frag • {state.coinCost} Moedas)
  </button>
  return <button disabled={!state.canAfford} onClick={() => onRefine(part.slot)}>
    Refinar +1 ({state.materialCost} Mat • {state.coinCost} Moedas)
  </button>
}

function Piece({ part, nextPc, pc, equip, children }: { part: WandPartInstance; pc: number; nextPc?: number; equip?: () => void; children?: ReactNode }) {
  const rarity = WAND_RARITY_CONFIG[part.rarity]
  const stats = computeWandPartStats(part)
  return <article className="training-card wand-piece">
    <header><strong>{slots[part.slot]}</strong><span style={{ color: rarity.badgeColor }}>{rarity.label}</span></header>
    <h3>{part.name}</h3><small>Nv. {part.level} / {rarity.maxLevel} · Despertar {part.awakeningTier} <span aria-hidden="true">{'★'.repeat(part.awakeningTier)}</span></small>
    <ul>{(Object.keys(stats) as (keyof WandPartStats)[]).map(key => {
      const value = stats[key]!
      const percent = key === 'critDamage' || key === 'goldGain' || key === 'specialChargeMultiplier'
      const bonus = key === 'specialChargeMultiplier' ? value - 1 : value
      return <li key={key}>{labels[key]} +{number.format(percent ? bonus * 100 : bonus)}{percent && '%'}</li>
    })}</ul>
    {part.passives.slice(0, rarity.maxPassives).map(id => <p key={id}>{passives[id]}</p>)}
    {children}
    {nextPc !== undefined && <><p>PC: {pc} → {nextPc} ({nextPc >= pc ? '+' : ''}{nextPc - pc})</p>
      <button type="button" onClick={equip} aria-label={'Equipar ' + part.name}>Equipar</button></>}
  </article>
}

const tabs = ['Equipar & Refinar', 'Transferir Refino', 'Inventário & Fusão'] as const

export function WandWorkshopPanel({ equipped, inventory, pc, resources, preview, onEquip, onRefine, onAwaken, onTransfer, onCraft, onClose }: {
  onTransfer: (source: string, target: string) => boolean; onCraft: (id: string) => boolean
  resources: ResourceWallet; onRefine: (slot: WandPartSlot) => void; onAwaken: (slot: WandPartSlot) => void
  equipped: EquippedWandState; inventory: WandPartInstance[]; pc: number
  preview: (part: WandPartInstance) => number; onEquip: (id: string) => void; onClose: () => void
}) {
  const [tab, setTab] = useState<typeof tabs[number]>(tabs[0])
  const resonance = computeWandResonance(equipped)
  return <>
    <header className="training-header"><div><h2 id="interaction-title">Bancada da Varinha</h2>
      <div className="wand-resources" aria-live="polite"><b>PC: {pc}</b><span>Moedas: {resources.coins}</span>
        <span>Materiais de Refino: {resources.refineMaterials}</span><span>Fragmentos de Boss: {resources.bossFragments}</span></div>
      </div><button autoFocus onClick={onClose}>Fechar</button></header>
    <nav className="workshop-tabs" aria-label="Seções da oficina">{tabs.map(name =>
      <button key={name} type="button" aria-pressed={tab === name} onClick={() => setTab(name)}>{name}</button>)}</nav>
    {tab === 'Transferir Refino' ? <TransferPanel equipped={equipped} inventory={inventory} coins={resources.coins} onTransfer={onTransfer} /> :
      tab === 'Inventário & Fusão' ? <FusionPanel wallet={resources} onCraft={onCraft} /> :
    <div className="training-grid wand-grid">
      <div className="wand-resonance"><strong>Ressonância da Varinha · Grau {resonance.tier}</strong>
        <div>Menor nível: +{resonance.minPartLevel} · {resonance.nextMilestone === null ? 'Ressonância máxima' :
          'Próximo marco: +' + resonance.nextMilestone + ' (+' + (resonance.nextMilestone - resonance.minPartLevel) + ' restante)'}</div></div>
      <h3>Peças equipadas</h3>{WAND_SLOTS.map(slot => <Piece key={slot} part={equipped[slot]} pc={pc}>
        <UpgradeAction part={equipped[slot]} resources={resources} onRefine={onRefine} onAwaken={onAwaken} />
      </Piece>)}
      <h3>Inventário</h3>{inventory.map(part => <Piece key={part.instanceId} part={part} pc={pc} nextPc={preview(part)} equip={() => onEquip(part.instanceId)} />)}
    </div>}
  </>
}
