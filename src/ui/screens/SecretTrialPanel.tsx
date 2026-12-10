import { useLayoutEffect, useRef } from 'react'
import type { SecretTrialState, SecretTrialVictorySummary } from '../../core/quests/SecretTrialSystem'

export function SecretTrialPanel({ trial, onStart, onClose }: {
  trial: SecretTrialState; onStart: () => void; onClose: () => void
}) {
  return <>
    <header className="training-header"><h2 id="interaction-title">Altar do Juramento Oculto</h2>
      <button onClick={onClose}>Fechar</button></header>
    <div className="secret-trial-intro">
      <h3>Vesper, Eco dos Fundadores</h3>
      <p>Vesper absorve ataques diretos com sua Égide Reflexiva: apenas 1 de dano.
        Derrote-o usando Parry Mágico (120 de dano) ou Reações Elementais (140 de dano).</p>
      <p>Rebata um projétil com Escudo no instante do impacto. Para reagir, combine
        Glacius + Depulso, Herbivicus + Ignis ou Aqua + Fulmen.</p>
      <div className="secret-reward"><strong>Recompensa exclusiva</strong>
        <p>Ponta Rúnica Lendária do Juramento Oculto</p>
        <span>Recebida no nível 1 · Teto de refino +75 · Aura Soberana</span>
        <p>+400 moedas (com seu bônus de ouro) e +3 Fragmentos de Boss na primeira vitória.</p>
      </div>
      <p>{trial.rewardClaimed ? 'Exclusiva já recebida. Repetições concedem 120 moedas, com seu bônus de ouro.' :
        'A recompensa exclusiva só pode ser recebida uma vez.'}</p>
      <p>Você pode abandonar ou tentar novamente após uma derrota sem perder itens.</p>
      <button className="secret-start" onClick={onStart}>Iniciar Provação Secreta</button>
    </div>
  </>
}

export function SecretTrialVictoryCard({ summary, onRetry, onClose }: {
  summary: SecretTrialVictorySummary; onRetry: () => void; onClose: () => void
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useLayoutEffect(() => {
    const dialog = ref.current!
    dialog.showModal()
    return () => dialog.close()
  }, [])
  return <dialog ref={ref} className="interaction-dialog ranked-victory" aria-labelledby="secret-victory-title"
    onCancel={event => { event.preventDefault(); onClose() }}>
    <strong id="secret-victory-title">Juramento Oculto cumprido</strong>
    <span>+{summary.coinsEarned} moedas</span>
    {summary.bossFragmentsEarned > 0 && <span>+{summary.bossFragmentsEarned} Fragmentos de Boss</span>}
    {summary.exclusivePartName ? <strong className="secret-reward">{summary.exclusivePartName} · Nv. 1 / +75</strong>
      : <span>A peça exclusiva já foi recebida na primeira vitória.</span>}
    <div><button onClick={onRetry}>Tentar Novamente</button><button onClick={onClose}>Fechar</button></div>
  </dialog>
}

