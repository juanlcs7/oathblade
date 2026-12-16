import { useState } from 'react'
import { ACADEMY_HOUSES, type AcademyHouseId } from '../../core/character/HouseSystem'
import { CASTLE_ROOMS } from '../../core/world/CastleRooms'
import {
  canFastTravelTo,
  FAST_TRAVEL_DESTINATIONS,
  groupFastTravelDestinationsByFloor,
} from '../../core/world/FastTravelSystem'
import type { CastleFloorId, RoomId } from '../../core/world/RoomTypes'

export interface HearthTravelModalProps {
  currentRoomId: RoomId
  discoveredRooms: readonly RoomId[]
  hasActiveEncounter: boolean
  playerHouseId?: AcademyHouseId
  onTravel: (roomId: RoomId) => void
  onClose: () => void
}

export function HearthTravelModal({
  currentRoomId,
  discoveredRooms,
  hasActiveEncounter,
  playerHouseId = 'ignisval',
  onTravel,
  onClose,
}: HearthTravelModalProps) {
  const [selectedFloor, setSelectedFloor] = useState<CastleFloorId>(
    CASTLE_ROOMS[currentRoomId].floorId,
  )

  const hearthDestinations = FAST_TRAVEL_DESTINATIONS.filter(dest => {
    if (dest.secretOnly && !discoveredRooms.includes(dest.roomId)) return false
    return CASTLE_ROOMS[dest.roomId].props.some(prop => prop.kind === 'fast_travel_hearth')
  })

  const floorGroups = groupFastTravelDestinationsByFloor(hearthDestinations, playerHouseId).filter(
    group => group.destinations.length > 0,
  )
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
    <div className="hearth-travel-shell">
      <header className="hearth-travel-header">
        <div className="hearth-travel-title-wrap">
          <span className="hearth-flame-emblem" aria-hidden="true">🔥</span>
          <div>
            <h2 id="interaction-title">Rede de Lareiras Arcanas</h2>
            <p className="hearth-travel-subtitle">
              {hasActiveEncounter
                ? 'Combate ativo: conclua ou abandone o encontro antes de atravessar as chamas.'
                : 'Chamas verde-esmeralda aguardam. Escolha uma Lareira Arcana descoberta para viajar.'}
            </p>
          </div>
        </div>
        <button type="button" className="hearth-close-btn" autoFocus onClick={onClose}>
          Fechar
        </button>
      </header>

      <div className="hearth-house-cta">
        <button
          type="button"
          className="hearth-travel-btn hearth-dorm-btn"
          style={{ borderColor: playerHouse.primaryColor }}
          disabled={!dormCheck.allowed}
          onClick={() => onTravel(playerDormId)}
        >
          {currentRoomId === playerDormId
            ? `Você está na Sala Comunal (${playerHouse.name})`
            : `Viajar pelas Chamas → Sala Comunal (${playerHouse.name})`}
        </button>
      </div>

      <nav className="hearth-floor-tabs" aria-label="Andares com Lareiras Arcanas">
        {floorGroups.map(group => {
          const isActive = group.floorId === activeGroup.floorId
          return (
            <button
              key={group.floorId}
              type="button"
              className={isActive ? 'hearth-floor-tab active' : 'hearth-floor-tab'}
              aria-pressed={isActive}
              onClick={() => setSelectedFloor(group.floorId)}
            >
              {group.floorLabel}
            </button>
          )
        })}
      </nav>

      <div className="hearth-destinations-grid">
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
              className={isCurrent ? 'hearth-card is-current' : 'hearth-card'}
              aria-current={isCurrent ? 'location' : undefined}
            >
              <header className="hearth-card-head">
                <div>
                  <h3>{dest.name}</h3>
                  <small>{dest.zoneLabel}</small>
                </div>
                <div className="hearth-card-badges">
                  {dest.isPlayerHouseDormitory && (
                    <span className="hearth-badge-house">Sua Casa</span>
                  )}
                  {isCurrent && <span className="hearth-badge-current">Lareira Atual</span>}
                  {!isCurrent && !isDiscovered && (
                    <span className="hearth-badge-locked">Não descoberta</span>
                  )}
                </div>
              </header>
              <p className="hearth-card-desc">{dest.description}</p>
              <button
                type="button"
                className="hearth-travel-btn"
                disabled={!check.allowed}
                onClick={() => onTravel(dest.roomId)}
              >
                {isCurrent
                  ? 'Você está aqui'
                  : check.allowed
                    ? 'Viajar pelas Chamas'
                    : hasActiveEncounter
                      ? 'Bloqueado em Combate'
                      : 'Explore a pé primeiro'}
              </button>
            </article>
          )
        })}
      </div>
    </div>
  )
}
