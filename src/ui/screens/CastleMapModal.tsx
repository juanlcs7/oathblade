import { useMemo, useState } from 'react'
import { ACADEMY_HOUSES, type AcademyHouseId } from '../../core/character/HouseSystem'
import {
  getAllCartographicEdges,
  getNavigationRoute,
  getRoomCartographicInfo,
  MAP_FILTER_TABS,
  roomMatchesMapFilter,
  type MapFilterTabId,
} from '../../core/world/CastleNavigationSystem'
import { CASTLE_ROOMS } from '../../core/world/CastleRooms'
import type { RoomId } from '../../core/world/RoomTypes'

export interface CastleMapModalProps {
  currentRoomId: RoomId
  discoveredRooms: readonly RoomId[]
  trackedDestinationRoomId: RoomId | null
  playerHouseId: AcademyHouseId
  readyQuestCount: number
  secretWallUnlocked: boolean
  onSetDestination: (roomId: RoomId | null) => void
  onClose: () => void
}

export function CastleMapModal({
  currentRoomId,
  discoveredRooms,
  trackedDestinationRoomId,
  playerHouseId,
  readyQuestCount,
  secretWallUnlocked,
  onSetDestination,
  onClose,
}: CastleMapModalProps) {
  const [activeFilter, setActiveFilter] = useState<MapFilterTabId>('all')
  const [selectedRoomId, setSelectedRoomId] = useState<RoomId>(
    trackedDestinationRoomId ?? currentRoomId,
  )

  const includeSecret = secretWallUnlocked || discoveredRooms.includes('secret_chamber')
  const playerDormId = ACADEMY_HOUSES[playerHouseId].dormitoryRoomId as RoomId

  const allNodes = useMemo(() => {
    const ids = Object.keys(CASTLE_ROOMS) as RoomId[]
    return ids
      .filter(id => includeSecret || id !== 'secret_chamber')
      .map(id => getRoomCartographicInfo(id))
  }, [includeSecret])

  const nodeById = useMemo(
    () => new Map(allNodes.map(node => [node.roomId, node])),
    [allNodes],
  )

  const edges = useMemo(() => getAllCartographicEdges(includeSecret), [includeSecret])

  const selectedInfo = nodeById.get(selectedRoomId) ?? getRoomCartographicInfo(currentRoomId)
  const routeToSelected = useMemo(
    () => getNavigationRoute(currentRoomId, selectedInfo.roomId, includeSecret),
    [currentRoomId, selectedInfo.roomId, includeSecret],
  )
  const activeRoute = useMemo(
    () =>
      trackedDestinationRoomId
        ? getNavigationRoute(currentRoomId, trackedDestinationRoomId, includeSecret)
        : null,
    [currentRoomId, trackedDestinationRoomId, includeSecret],
  )

  const highlightedEdgeKeys = useMemo(() => {
    const set = new Set<string>()
    const path = routeToSelected?.path ?? activeRoute?.path ?? []
    for (let i = 0; i < path.length - 1; i++) {
      set.add([path[i], path[i + 1]].sort().join('::'))
    }
    return set
  }, [routeToSelected, activeRoute])

  const isSelectedTracked = trackedDestinationRoomId === selectedInfo.roomId
  const isSelectedCurrent = currentRoomId === selectedInfo.roomId

  return (
    <div
      className="modal-backdrop parchment-map-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="castle-map-title"
      onClick={e => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div className="parchment-map-shell">
        <header className="parchment-map-header">
          <div className="parchment-map-title-group">
            <span className="parchment-wax-seal" aria-hidden="true">✦</span>
            <div>
              <h2 id="castle-map-title">Mapa Cartográfico do Castelo</h2>
              <p className="parchment-map-subtitle">
                Pergaminho Vivo da Academia · {discoveredRooms.length}/{allNodes.length} salas exploradas
              </p>
            </div>
          </div>
          <button type="button" className="parchment-close-btn" autoFocus onClick={onClose}>
            Fechar [M]
          </button>
        </header>

        <nav className="parchment-filter-bar" aria-label="Filtrar mapa por andar">
          {MAP_FILTER_TABS.map(tab => {
            const isActive = activeFilter === tab.id
            return (
              <button
                key={tab.id}
                type="button"
                className={isActive ? 'parchment-filter-tab active' : 'parchment-filter-tab'}
                aria-pressed={isActive}
                onClick={() => setActiveFilter(tab.id)}
              >
                {tab.label}
              </button>
            )
          })}
        </nav>

        <div className="parchment-map-body">
          {/* Planta Cartográfica Conectada */}
          <section className="parchment-canvas-panel" aria-label="Planta conectada do castelo">
            <div className="parchment-compass" aria-hidden="true">
              <span className="compass-n">N</span>
              <span className="compass-star">✥</span>
              <span className="compass-s">S</span>
            </div>

            <svg
              className="parchment-edges-svg"
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              {edges.map(edge => {
                const a = nodeById.get(edge.from)
                const b = nodeById.get(edge.to)
                if (!a || !b) return null
                const visible =
                  roomMatchesMapFilter(a, activeFilter) || roomMatchesMapFilter(b, activeFilter)
                const edgeKey = [edge.from, edge.to].sort().join('::')
                const isRouteEdge = highlightedEdgeKeys.has(edgeKey)
                return (
                  <line
                    key={edgeKey}
                    x1={a.mapX}
                    y1={a.mapY}
                    x2={b.mapX}
                    y2={b.mapY}
                    stroke={isRouteEdge ? '#991b1b' : '#5c3c20'}
                    strokeWidth={isRouteEdge ? 0.9 : 0.48}
                    strokeDasharray={isRouteEdge ? '1.8 1.0' : '1.1 1.1'}
                    opacity={visible ? (isRouteEdge ? 0.95 : 0.52) : 0.14}
                  />
                )
              })}
              {/* Pegadas sutis de alunos circulando */}
              <circle cx="50" cy="42" r="0.6" fill="#5c3c20" opacity="0.55" />
              <circle cx="48.8" cy="44" r="0.5" fill="#5c3c20" opacity="0.4" />
              <circle cx="65" cy="31" r="0.6" fill="#5c3c20" opacity="0.55" />
              <circle cx="67" cy="31.8" r="0.5" fill="#5c3c20" opacity="0.4" />
            </svg>

            {allNodes.map(node => {
              const matchesFilter = roomMatchesMapFilter(node, activeFilter)
              const isCurrent = node.roomId === currentRoomId
              const isSelected = node.roomId === selectedInfo.roomId
              const isTracked = node.roomId === trackedDestinationRoomId
              const isDiscovered =
                discoveredRooms.includes(node.roomId) || node.roomId === playerDormId
              const hasQuestBadge = node.roomId === 'central_courtyard' && readyQuestCount > 0

              return (
                <button
                  key={node.roomId}
                  type="button"
                  className={[
                    'parchment-room-node',
                    matchesFilter ? 'in-filter' : 'dimmed',
                    isCurrent ? 'is-current' : '',
                    isSelected ? 'is-selected' : '',
                    isTracked ? 'is-tracked' : '',
                    !isDiscovered ? 'is-undiscovered' : '',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                  style={{ left: `${node.mapX}%`, top: `${node.mapY}%` }}
                  onClick={() => setSelectedRoomId(node.roomId)}
                  aria-pressed={isSelected}
                >
                  {isCurrent && (
                    <span className="parchment-you-here-pill">Você está aqui</span>
                  )}
                  <span className="parchment-node-name">{node.name}</span>
                  <span className="parchment-node-icons" aria-hidden="true">
                    {node.hasHearth && <span title="Lareira Arcana">🔥</span>}
                    {hasQuestBadge && <span className="quest-bang" title="Missões Prontas">!</span>}
                    {node.hasDueling && <span title="Duelos / Treino">⚔</span>}
                    {node.hasWandWorkshop && <span title="Oficina da Varinha">✦</span>}
                    {node.roomId === playerDormId && <span title="Baú da sua Casa">◈</span>}
                    {isTracked && <span className="route-pin" title="Destino Marcado">⚑</span>}
                  </span>
                </button>
              )
            })}
          </section>

          {/* Painel Lateral de Inspeção & Guia de Caminho (Sem Teleporte) */}
          <aside className="parchment-inspector" aria-label="Detalhes da sala selecionada">
            <div className="parchment-inspector-head">
              <span className="parchment-zone-tag">{selectedInfo.zoneLabel}</span>
              <h3>{selectedInfo.name}</h3>
              <p className="parchment-desc">{selectedInfo.description}</p>
            </div>

            <div className="parchment-section">
              <h4>Rota a Partir de Onde Você Está</h4>
              {isSelectedCurrent ? (
                <p className="parchment-route-here">Você já está nesta sala.</p>
              ) : routeToSelected && routeToSelected.path.length > 1 ? (
                <ol className="parchment-route-steps">
                  {routeToSelected.path.map((stepId, idx) => (
                    <li
                      key={stepId}
                      className={
                        idx === 0
                          ? 'route-step-start'
                          : idx === routeToSelected.path.length - 1
                            ? 'route-step-end'
                            : ''
                      }
                    >
                      <span>{CASTLE_ROOMS[stepId].name}</span>
                      {idx < routeToSelected.path.length - 1 && (
                        <span className="route-arrow" aria-hidden="true"> → </span>
                      )}
                    </li>
                  ))}
                </ol>
              ) : (
                <p className="parchment-route-here">Rota direta indisponível.</p>
              )}

              {!isSelectedCurrent && (
                <button
                  type="button"
                  className={isSelectedTracked ? 'parchment-route-btn active' : 'parchment-route-btn'}
                  onClick={() => onSetDestination(isSelectedTracked ? null : selectedInfo.roomId)}
                >
                  {isSelectedTracked ? 'Remover Marcação' : 'Marcar Rota no Mapa'}
                </button>
              )}
            </div>

            <div className="parchment-section">
              <h4>Atividades &amp; Marcos</h4>
              <ul className="parchment-list">
                {selectedInfo.activities.map(item => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>

            <div className="parchment-section">
              <h4>NPCs &amp; Presenças</h4>
              <ul className="parchment-list">
                {selectedInfo.npcs.map(npc => (
                  <li key={npc}>{npc}</li>
                ))}
              </ul>
            </div>
          </aside>
        </div>

        <footer className="parchment-map-footer">
          <span aria-hidden="true">🔥</span>
          <span>
            Dica: Para viajar instantaneamente, vá até uma <strong>Lareira Arcana</strong> acesa e pressione <strong>[Enter]</strong>.
          </span>
        </footer>
      </div>
    </div>
  )
}
