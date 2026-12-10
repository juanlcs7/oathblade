import { useState } from 'react'
import { RESOURCE_CATALOG, type ResourceId, type ResourceWallet } from '../../core/inventory/ResourceTypes'
import { WORKSHOP_RECIPES, canCraftRecipe } from '../../core/inventory/CraftingFusionSystem'
import { previewRefineTransfer } from '../../core/wand/WandTransferSystem'
import type { EquippedWandState, WandPartInstance } from '../../core/wand/WandTypes'

export function TransferPanel({ equipped, inventory, coins, onTransfer }: {
  equipped: EquippedWandState; inventory: WandPartInstance[]; coins: number; onTransfer: (source: string, target: string) => boolean
}) {
  const [sourceId, setSource] = useState('')
  const [targetId, setTarget] = useState('')
  const [notice, setNotice] = useState('')
  const parts = [...Object.values(equipped), ...inventory]
  const donors = parts.filter(p => p.level > 1)
  const source = donors.find(p => p.instanceId === sourceId) ?? donors[0]
  const recipients = source ? parts.filter(p => previewRefineTransfer(source, p, coins).valid) : []
  const target = recipients.find(p => p.instanceId === targetId) ?? recipients[0]
  const preview = source && target && previewRefineTransfer(source, target, coins)
  const option = (p: WandPartInstance) => <option key={p.instanceId} value={p.instanceId}>
    {p.name} · Nv. +{p.level} · {equipped[p.slot].instanceId === p.instanceId ? 'Equipada' : 'Inventário'}
  </option>
  return <div className="training-grid wand-grid"><section className="training-card transfer-card">
    <h3>Transferir refino</h3>
    <label>Peça doadora<select disabled={!source} value={source?.instanceId ?? ''} onChange={e => { setSource(e.target.value); setTarget(''); setNotice('') }}>
      {!source && <option value="">Refine uma peça até +2</option>}{donors.map(option)}</select></label>
    <label>Peça receptora<select disabled={!target} value={target?.instanceId ?? ''} onChange={e => { setTarget(e.target.value); setNotice('') }}>
      {!target && <option value="">Nenhuma peça compatível</option>}{recipients.map(option)}</select></label>
    {preview && <><p>Receptora: Nv. +{target.level} → Nv. +{preview.transferredLevel} · Despertar {preview.transferredAwakeningTier}</p>
      <p>A doadora voltará ao nível +1 e ao grau de despertar 0.</p>
      <strong>{preview.coinCost} Moedas</strong>{!preview.canAfford && <p>Saldo insuficiente.</p>}</>}
    <button disabled={!preview?.canAfford} onClick={() => {
      if (source && target && onTransfer(source.instanceId, target.instanceId)) setNotice('Refino transferido para ' + target.name + '.')
    }}>Confirmar Transferência</button>
    <p role="status">{notice}</p>
  </section></div>
}

export function FusionPanel({ wallet, onCraft }: { wallet: ResourceWallet; onCraft: (id: string) => boolean }) {
  const [notice, setNotice] = useState('')
  return <div className="training-grid wand-grid">
    <h3>Recursos</h3>
    {Object.values(RESOURCE_CATALOG).map(info => <article className="training-card" key={info.id}>
      <header><strong>{info.name}</strong><b>{wallet[info.id]}</b></header><p>{info.description}</p>
    </article>)}
    <h3>Receitas</h3>
    {WORKSHOP_RECIPES.map(recipe => {
      const resource = recipe.outputResource
      const output = resource ? resource.amount + ' × ' + RESOURCE_CATALOG[resource.resourceId].name : recipe.outputWandPart?.name
      return <article className="training-card" key={recipe.id}>
        <h3>{recipe.name}</h3><p>{recipe.description}</p>
        <p>{(Object.keys(recipe.inputs) as ResourceId[]).map(id => recipe.inputs[id] + ' ' + RESOURCE_CATALOG[id].name).join(' + ')}</p>
        <strong>Resultado: {output}</strong>
        <button disabled={!canCraftRecipe(recipe, wallet)} onClick={() => { if (onCraft(recipe.id)) setNotice('Recebido: ' + output) }}>
          {recipe.category === 'fusion' ? 'Fundir' : 'Forjar'}
        </button>
      </article>
    })}
    <p role="status">{notice}</p>
  </div>
}
