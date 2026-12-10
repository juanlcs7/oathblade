import { ENGINE_VERSION } from '../../core/version'

export interface SavedJourneySummary {
  roomName: string
  combatPower: number
  savedAtIso: string
}

export function TitleOverlay({
  savedSummary,
  onContinue,
  onNewJourney,
}: {
  savedSummary: SavedJourneySummary | null
  onContinue: () => void
  onNewJourney: () => void
}) {
  return (
    <section className="title-overlay" role="dialog" aria-modal="true" aria-labelledby="title-emblem-heading">
      <div className="title-card">
        <header className="title-emblem">
          <span className="title-version">v{ENGINE_VERSION}</span>
          <h1 id="title-emblem-heading">OATHBLADE</h1>
          <p>Duelos arcanos, varinhas modulares e segredos do Castelo</p>
        </header>

        <div className="title-controls" aria-label="Resumo de controles">
          <div className="title-control-row">
            <strong>PC</strong>
            <span>WASD + Clique + Q/E/R/F + Espaço + X · Botão Direito: Escudo/Parry · G/Enter: Interagir</span>
          </div>
          <div className="title-control-row">
            <strong>Mobile</strong>
            <span>Joystick + Mira Assistida + Arco de Feitiços</span>
          </div>
        </div>

        <div className="title-actions">
          {savedSummary && (
            <button type="button" className="title-btn title-btn-primary" autoFocus onClick={onContinue}>
              <span>Continuar Jornada</span>
              <small>PC {savedSummary.combatPower} · {savedSummary.roomName}</small>
            </button>
          )}
          <button
            type="button"
            className={savedSummary ? 'title-btn' : 'title-btn title-btn-primary'}
            autoFocus={!savedSummary}
            onClick={onNewJourney}
          >
            <span>Iniciar Nova Jornada</span>
          </button>
        </div>
      </div>
    </section>
  )
}
