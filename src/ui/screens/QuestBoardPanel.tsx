import { SIDEQUEST_LIST } from '../../core/quests/QuestCatalog'
import type { SecretTrialState } from '../../core/quests/SecretTrialSystem'
import type { QuestId, QuestLog } from '../../core/quests/QuestTypes'
import type { AttributeValues } from '../../core/progression/StatsTypes'

export function QuestBoardPanel({ log, bonuses, onClaim, onClose, secretTrial }: {
  secretTrial: SecretTrialState
  log: QuestLog; bonuses: AttributeValues; onClaim: (id: QuestId) => void; onClose: () => void
}) {
  return <>
    <header className="training-header"><div><h2 id="interaction-title">Mural de Sidequests</h2>
      <strong>Bônus permanentes</strong>
      <div className="wand-resources" aria-live="polite">
        <span>Vida +{bonuses.hp}</span><span>Ataque +{bonuses.attack}</span><span>Defesa +{bonuses.defense}</span>
        <span>Magia +{bonuses.magic}</span><span>Crítico +{Math.round(bonuses.critDamage * 100)}%</span>
        <span>Ouro +{Math.round(bonuses.goldGain * 100)}%</span>
      </div></div><button autoFocus onClick={onClose}>Fechar</button></header>
    <div className="training-grid">{SIDEQUEST_LIST.map(quest => {
      const { currentCount, status } = log[quest.id]
      const count = currentCount + '/' + quest.targetCount
      return <article key={quest.id} className="training-card quest-card">
        <h3>{quest.title}</h3><p>{quest.description}</p>
        <div className="quest-progress"><progress aria-label={quest.title} value={currentCount} max={quest.targetCount} /><span>{count}</span></div>
        <p className="quest-reward">{quest.rewardSummaryText}</p>
        {quest.coinReward && <small>+{quest.coinReward} Moedas</small>}
        {status === 'claimed' ? <strong className="quest-claimed">Concluída • Bônus Ativo</strong> :
          <button className="quest-claim" disabled={status !== 'ready_to_claim'} onClick={() => onClaim(quest.id)}>
            {status === 'ready_to_claim' ? 'Resgatar Bônus Permanente' : 'Em Progresso (' + count + ')'}
          </button>}
      </article>
    })}
      <article className="training-card quest-card secret-quest-card">
        <h3>Missão Secreta · Juramento Oculto</h3>
        <p>Encontre o altar na Câmara Oculta, além da passagem da tocha antiga, e vença Vesper com Parry ou combos.</p>
        <strong>{({ not_started: 'Não iniciada', active: 'Provação em andamento', completed: 'Concluída' })[secretTrial.status]}</strong>
        <p>Tentativas: {secretTrial.attempts} · Parries: {secretTrial.parryHitsLanded} · Reações: {secretTrial.reactionHitsLanded}</p>
        <p className="quest-reward">Ponta Rúnica Lendária do Juramento Oculto · Teto +75</p>
        <span>{secretTrial.rewardClaimed ? 'Recompensa exclusiva recebida' : 'Recompensa exclusiva disponível'}</span>
      </article>
    </div>
  </>
}
