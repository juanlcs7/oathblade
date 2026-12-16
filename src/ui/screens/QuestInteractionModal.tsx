import type { ActiveQuestInteractionModal } from '../../core/quests/QuestEngine'
import { IconQuestQuillScroll } from '../icons/HudArtworkAtlas'

export function QuestInteractionModal({
  modal,
  onSelectChoice,
  onClose,
}: {
  modal: ActiveQuestInteractionModal
  onSelectChoice: (choiceId: string) => void
  onClose: () => void
}) {
  return (
    <div className="quests-modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="quest-clue-title">
      <div className="quest-interaction-dialog">
        <header className="quest-interaction-head">
          <div className="quest-interaction-portrait" aria-hidden="true">
            <IconQuestQuillScroll size={28} />
          </div>
          <div>
            <span className="quest-cat-badge cat-interactive">{modal.questTitle}</span>
            <h2 id="quest-clue-title">{modal.speakerName}</h2>
            <small>{modal.speakerTitle}</small>
          </div>
        </header>

        <div className="quest-interaction-body">
          <p className="quest-interaction-step">✓ Etapa: {modal.stepLabel}</p>
          <p className="quest-interaction-narrative">{modal.narrativeText}</p>
        </div>

        {modal.isChoice && modal.choices ? (
          <div className="quest-choice-grid">
            {modal.choices.map(opt => (
              <button
                key={opt.choiceId}
                type="button"
                className="quest-choice-btn"
                onClick={() => onSelectChoice(opt.choiceId)}
              >
                <strong>{opt.label}</strong>
                <span>{opt.flavor}</span>
                <em className="quest-choice-reward">{opt.rewardPreview}</em>
              </button>
            ))}
          </div>
        ) : (
          <footer className="quest-interaction-footer">
            <button type="button" className="quest-btn-claim" autoFocus onClick={onClose}>
              Continuar Jornada
            </button>
          </footer>
        )}
      </div>
    </div>
  )
}
