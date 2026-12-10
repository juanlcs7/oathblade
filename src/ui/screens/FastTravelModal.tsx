import { canFastTravelTo, FAST_TRAVEL_DESTINATIONS } from '../../core/world/FastTravelSystem'
import type { RoomId } from '../../core/world/RoomTypes'

export function FastTravelModal({
  currentRoomId,
  discoveredRooms,
  hasActiveEncounter,
  onTravel,
  onClose,
}: {
  currentRoomId: RoomId
  discoveredRooms: readonly RoomId[]
  hasActiveEncounter: boolean
  onTravel: (roomId: RoomId) => void
  onClose: () => void
}) {
  const destinations = FAST_TRAVEL_DESTINATIONS.filter(
    dest => !dest.secretOnly || discoveredRooms.includes(dest.roomId),
  )

  return (
    <>
      <header className="training-header">
        <div>
          <h2 id="interaction-title">Lareiras do Castelo</h2>
          <p className="fast-travel-subtitle">
            {hasActiveEncounter
              ? 'Combate ativo: conclua ou abandone o encontro antes de viajar.'
              : 'Viaje instantaneamente para qualquer lareira descoberta.'}
          </p>
        </div>
        <button type="button" autoFocus onClick={onClose}>
          Fechar
        </button>
      </header>
      <div className="training-grid fast-travel-grid">
        {destinations.map(dest => {
          const isCurrent = dest.roomId === currentRoomId
          const isDiscovered = discoveredRooms.includes(dest.roomId)
          const check = canFastTravelTo(dest.roomId, {
            currentRoomId,
            discoveredRooms,
            hasActiveEncounter,
          })
          return (
            <article
              key={dest.roomId}
              className={
                isCurrent
                  ? 'training-card fast-travel-card fast-travel-current'
                  : 'training-card fast-travel-card'
              }
              aria-current={isCurrent ? 'location' : undefined}
            >
              <header>
                <h3>{dest.name}</h3>
                {isCurrent && <span className="fast-travel-badge">Local Atual</span>}
                {!isCurrent && !isDiscovered && <span className="fast-travel-locked">Não descoberta</span>}
              </header>
              <p>{dest.description}</p>
              <button
                type="button"
                className="fast-travel-btn"
                disabled={!check.allowed}
                onClick={() => onTravel(dest.roomId)}
              >
                {isCurrent ? 'Você está aqui' : check.allowed ? 'Viajar' : hasActiveEncounter ? 'Bloqueado em Combate' : 'Não Descoberta'}
              </button>
            </article>
          )
        })}
      </div>
    </>
  )
}
