import {
  COMBO_TRIALS,
  type ComboTrialId,
  type ComboTrialProgressState,
} from '../../core/combat/ComboTrialSystem'

export function ComboTrialsModal({
  progress,
  onStartTrial,
  onClose,
}: {
  progress: ComboTrialProgressState
  onStartTrial: (trialId: ComboTrialId) => void
  onClose: () => void
}) {
  return (
    <>
      <header className="training-header">
        <div>
          <h2 id="interaction-title">Desafios de Combo</h2>
          <p className="fast-travel-subtitle">
            Pratique reações elementais com regeneração acelerada de Magia (+25/s).
          </p>
        </div>
        <button type="button" autoFocus onClick={onClose}>
          Fechar
        </button>
      </header>
      <div className="training-grid combo-trials-grid">
        {COMBO_TRIALS.map(trial => {
          const completed = progress.completedTrialIds.includes(trial.id)
          const active = progress.activeTrialId === trial.id
          return (
            <article
              key={trial.id}
              className={completed ? 'training-card combo-trial-card combo-trial-done' : 'training-card combo-trial-card'}
            >
              <header>
                <h3>{trial.title}</h3>
                {completed && <span className="combo-done-badge">Concluído</span>}
              </header>
              <p>{trial.subtitle}</p>
              <p className="combo-hint">
                Deck sugerido: <b>{trial.recommendedDeckHint}</b>
              </p>
              <ul className="combo-steps-preview">
                {trial.steps.map(step => (
                  <li key={step.key}>○ {step.label}</li>
                ))}
              </ul>
              {trial.timeLimitSec && (
                <small className="combo-timer-note">Limite de tempo: {trial.timeLimitSec}s</small>
              )}
              <p className="quest-reward">
                Recompensa: +{trial.rewards.coins} Moedas · +{trial.rewards.runes} Runas
                {trial.rewards.rarePieceShards ? ` · +${trial.rewards.rarePieceShards} Estilhaços Raros` : ''}
              </p>
              <button
                type="button"
                className="combo-start-btn"
                onClick={() => onStartTrial(trial.id)}
              >
                {active ? 'Reiniciar Prática' : 'Iniciar Prática'}
              </button>
            </article>
          )
        })}
      </div>
    </>
  )
}
