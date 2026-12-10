import { useState } from 'react'
import { ACADEMY_HOUSES, type AcademyHouseId } from '../../core/character/HouseSystem'
import { CASTLE_ROOMS } from '../../core/world/CastleRooms'
import {
  canFastTravelTo,
  FAST_TRAVEL_DESTINATIONS,
  groupFastTravelDestinationsByFloor,
} from '../../core/world/FastTravelSystem'
import type { CastleFloorId, RoomId } from '../../core/world/RoomTypes'

export function FastTravelModal({
  currentRoomId,
  discoveredRooms,
  hasActiveEncounter,
  playerHouseId = 'ignisval',
  onTravel,
  onClose,
}: {
  currentRoomId: RoomId
  discoveredRooms: readonly RoomId[]
  hasActiveEncounter: boolean
  playerHouseId?: AcademyHouseId
  onTravel: (roomId: RoomId) => void
  onClose: () => void
}) {
  const [selectedFloor, setSelectedFloor] = useState<CastleFloorId>(CASTLE_ROOMS[currentRoomId].floorId)
  const visibleDestinations = FAST_TRAVEL_DESTINATIONS.filter(
    dest => !dest.secretOnly || discoveredRooms.includes(dest.roomId),
  )
  const floorGroups = groupFastTravelDestinationsByFloor(visibleDestinations, playerHouseId)
  const activeGroup = floorGroups.find(g => g.floorId === selectedFloor) ?? floorGroups[0]

  const playerHouse = ACADEMY_HOUSES[playerHouseId]
  const playerDormId = playerHouse.dormitoryRoomId as RoomId
  const dormCheck = canFastTravelTo(playerDormId, {
    currentRoomId,
    discoveredRooms,
    hasActiveEncounter,
    playerHouseId,
  })

  return (
    <>
      <header className="training-header">
        <div>
          <h2 id="interaction-title">Mapa do Castelo &amp; Lareiras</h2>
          <p className="fast-travel-subtitle">
            {hasActiveEncounter
              ? 'Combate ativo: conclua ou abandone o encontro antes de viajar.'
              : 'Escolha o andar e viaje instantaneamente para qualquer lareira descoberta.'}
          </p>
        </div>
        <button type="button" autoFocus onClick={onClose}>
          Fechar
        </button>
      </header>

      <div className="fast-travel-house-cta">
        <button
          type="button"
          className="fast-travel-btn fast-travel-dorm-btn"
          style={{ borderColor: playerHouse.primaryColor }}
          disabled={!dormCheck.allowed}
          onClick={() => onTravel(playerDormId)}
        >
          {currentRoomId === playerDormId
            ? `Você está na Sala Comunal (${playerHouse.name})`
            : `Minha Sala Comunal (${playerHouse.name})`}
        </button>
      </div>

      <nav className="fast-travel-floor-tabs" aria-label="Andares do Castelo">
        {floorGroups.map(group => {
          const isActive = group.floorId === activeGroup.floorId
          return (
            <button
              key={group.floorId}
              type="button"
              className={isActive ? 'fast-travel-floor-tab active' : 'fast-travel-floor-tab'}
              aria-pressed={isActive}
              onClick={() => setSelectedFloor(group.floorId)}
            >
              {group.floorLabel}
            </button>
          )
        })}
      </nav>

      <div className="training-grid fast-travel-grid">
        {activeGroup.destinations.map(dest => {
          const isCurrent = dest.roomId === currentRoomId
          const isDiscovered = discoveredRooms.includes(dest.roomId) || dest.isPlayerHouseDormitory
          const check = canFastTravelTo(dest.roomId, {
            currentRoomId,
            discoveredRooms,
            hasActiveEncounter,
            playerHouseId,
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
                <div>
                  <h3>{dest.name}</h3>
                  <small className="fast-travel-zone">{dest.zoneLabel}</small>
                </div>
                <div className="fast-travel-badges">
                  {dest.isPlayerHouseDormitory && <span className="fast-travel-house-badge">Sua Casa</span>}
                  {isCurrent && <span className="fast-travel-badge">Local Atual</span>}
                  {!isCurrent && !isDiscovered && <span className="fast-travel-locked">Não descoberta</span>}
                </div>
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
