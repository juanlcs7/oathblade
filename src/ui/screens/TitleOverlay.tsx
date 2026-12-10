import { ACADEMY_HOUSES, type AcademyHouseId } from '../../core/character/HouseSystem'
import { ENGINE_VERSION } from '../../core/version'

export interface SavedJourneySummary {
  roomName: string
  combatPower: number
  savedAtIso: string
  studentName: string
  houseId: AcademyHouseId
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
  const savedHouse = savedSummary ? ACADEMY_HOUSES[savedSummary.houseId] : null
  return (
    <section className="title-overlay" role="dialog" aria-modal="true" aria-labelledby="title-emblem-heading">
      <div className="title-card">
        <header className="title-emblem">
          <span className="title-version">v{ENGINE_VERSION}</span>
          <h1 id="title-emblem-heading">OATHBLADE</h1>
          <p>Duelos arcanos, varinhas modulares e o Castelo Multi-Andar</p>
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
          {savedSummary && savedHouse && (
            <button type="button" className="title-btn title-btn-primary" autoFocus onClick={onContinue}>
              <span>Continuar Jornada</span>
              <small>
                <span
                  className="hud-house-crest"
                  style={{
                    display: 'inline-block',
                    verticalAlign: 'middle',
                    marginRight: 6,
                    backgroundColor: savedHouse.primaryColor,
                    borderColor: savedHouse.secondaryColor,
                  }}
                  aria-hidden="true"
                />
                {savedSummary.studentName} ({savedHouse.name}) · PC {savedSummary.combatPower} · {savedSummary.roomName}
              </small>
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
