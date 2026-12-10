import { ATTRIBUTE_DISPLAY_INFO, type AttributeUpgradePreview } from '../../core/progression/TrainingSystem'
import type { AttributeKey } from '../../core/progression/StatsTypes'

interface TrainingPanelProps {
  coins: number
  combatPower: number
  previews: AttributeUpgradePreview[]
  onUpgrade: (attr: AttributeKey) => void
  onClose: () => void
}

export function AttributeTrainingPanel({ coins, combatPower, previews, onUpgrade, onClose }: TrainingPanelProps) {
  return <>
    <header className="training-header">
      <div>
        <h2 id="interaction-title">Treinamento de atributos</h2>
        <div className="training-balance" aria-live="polite">{coins} Moedas <span>PC: {combatPower}</span></div>
      </div>
      <button type="button" autoFocus onClick={onClose}>Fechar</button>
    </header>
    <div className="training-grid">
      {previews.map(p => <article key={p.attr} className="training-card">
        <header><h3>{ATTRIBUTE_DISPLAY_INFO[p.attr].label}</h3><span>Nv. {p.currentLevel}</span></header>
        <p>{ATTRIBUTE_DISPLAY_INFO[p.attr].description}</p>
        <div className="training-preview">
          <strong>{p.currentDisplayValue} → {p.nextDisplayValue}</strong><span>+{p.pcDelta} PC</span>
        </div>
        <button type="button" disabled={!p.canAfford} onClick={() => onUpgrade(p.attr)}
          aria-label={'Melhorar ' + ATTRIBUTE_DISPLAY_INFO[p.attr].label + ' por ' + p.coinCost + ' moedas'}>
          Melhorar • {p.coinCost} Moedas
        </button>
      </article>)}
    </div>
  </>
}
