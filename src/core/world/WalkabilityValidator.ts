import type { Rect, Vector2D } from '../../shared/types'
import {
  createInitialMovingStaircaseState,
  isPointSupportedByStaircase,
  type MovingStaircaseState,
} from './MovingStaircaseSystem'
import type { InteractiveProp, RoomDefinition } from './RoomTypes'

export interface WalkabilityOptions {
  /** Se true (padrão), verifica colisão contra props sólidos físicos da sala. */
  checkSolidProps?: boolean
  /** Se true, ignora props de tipo 'secret_wall' que já tenham sido abertos (solid === false). */
  ignoreOpenedSecretWalls?: boolean
}

export interface MovementResolutionResult {
  x: number
  y: number
  didCollide: boolean
}

const SOLID_PROP_KINDS = new Set<InteractiveProp['kind']>([
  'fast_travel_hearth',
  'wand_bench',
  'grimoire_lectern',
  'boss_altar',
  'secret_trial_altar',
  'stair_control_pedestal',
  'potions_cauldron',
  'herbology_table',
  'house_hourglasses',
  'charms_podium',
  'house_personal_chest',
  'secret_chest',
  'ancient_torch',
  'garden_lantern',
  'bioluminescent_planter',
])

const FALLBACK_STAIRCASE = createInitialMovingStaircaseState()

export function circleIntersectsRect(x: number, y: number, radius: number, rect: Rect): boolean {
  const closestX = Math.max(rect.x, Math.min(x, rect.x + rect.width))
  const closestY = Math.max(rect.y, Math.min(y, rect.y + rect.height))
  const dx = x - closestX
  const dy = y - closestY
  return dx * dx + dy * dy < radius * radius
}

function isBlockingProp(prop: InteractiveProp, ignoreOpenedSecretWalls: boolean): boolean {
  if (prop.kind === 'secret_wall') {
    return ignoreOpenedSecretWalls ? prop.solid === true : true
  }
  return prop.solid === true || SOLID_PROP_KINDS.has(prop.kind)
}

/**
 * Validador único e determinístico de caminhabilidade para jogador, NPCs e bots em qualquer sala.
 */
export function isPositionWalkable(
  room: RoomDefinition,
  x: number,
  y: number,
  radius: number,
  movingStaircase?: MovingStaircaseState,
  options: WalkabilityOptions = {},
): boolean {
  if (!Number.isFinite(x) || !Number.isFinite(y) || !Number.isFinite(radius) || radius < 0) {
    return false
  }

  const halfW = room.size.width / 2
  const halfH = room.size.height / 2
  if (x - radius < -halfW || x + radius > halfW || y - radius < -halfH || y + radius > halfH) {
    return false
  }

  // 1. Colisão círculo-retângulo contra todos os WallCollider da sala (paredes, móveis, água, árvores)
  for (let i = 0; i < room.walls.length; i++) {
    if (circleIntersectsRect(x, y, radius, room.walls[i].bounds)) {
      return false
    }
  }

  // 2. Colisão contra props sólidos físicos da sala
  const checkSolidProps = options.checkSolidProps !== false
  const ignoreOpenedSecretWalls = options.ignoreOpenedSecretWalls !== false
  if (checkSolidProps) {
    for (let i = 0; i < room.props.length; i++) {
      const prop = room.props[i]
      if (!isBlockingProp(prop, ignoreOpenedSecretWalls)) continue
      if (circleIntersectsRect(x, y, radius, prop.bounds)) {
        return false
      }
    }
  }

  // 3. Regra especial para 'grand_staircase': centro + 4 pontos da borda do raio devem estar apoiados
  if (room.id === 'grand_staircase') {
    const stair = movingStaircase ?? FALLBACK_STAIRCASE
    const w = room.size.width
    const h = room.size.height
    if (!isPointSupportedByStaircase(stair, x, y, w, h)) {
      return false
    }
    const edge = Math.max(4, radius * 0.75)
    if (
      !isPointSupportedByStaircase(stair, x + edge, y, w, h) ||
      !isPointSupportedByStaircase(stair, x - edge, y, w, h) ||
      !isPointSupportedByStaircase(stair, x, y + edge, w, h) ||
      !isPointSupportedByStaircase(stair, x, y - edge, w, h)
    ) {
      return false
    }
  }

  return true
}

/**
 * Busca em espiral radial (step = 8px) o ponto caminhável mais próximo dentro da sala.
 */
export function findNearestWalkablePoint(
  room: RoomDefinition,
  x: number,
  y: number,
  radius: number,
  movingStaircase?: MovingStaircaseState,
  options: WalkabilityOptions = {},
): Vector2D {
  if (isPositionWalkable(room, x, y, radius, movingStaircase, options)) {
    return { x, y }
  }

  const step = 8
  const maxRadius = 480
  const angles = 16
  for (let r = step; r <= maxRadius; r += step) {
    for (let i = 0; i < angles; i++) {
      const angle = (i * Math.PI * 2) / angles
      const cx = Math.round(x + Math.cos(angle) * r)
      const cy = Math.round(y + Math.sin(angle) * r)
      if (isPositionWalkable(room, cx, cy, radius, movingStaircase, options)) {
        return { x: cx, y: cy }
      }
    }
  }

  if (isPositionWalkable(room, room.spawnPoint.x, room.spawnPoint.y, radius, movingStaircase, options)) {
    return { x: room.spawnPoint.x, y: room.spawnPoint.y }
  }

  return { x: 0, y: 0 }
}

/**
 * Resolve movimento com deslizamento por eixo (axis-separated sliding) impedindo que
 * NPCs, bots ou jogador atravessem paredes, móveis, água ou o abismo da Escadaria.
 */
export function resolveEntityMovement(
  room: RoomDefinition,
  currentX: number,
  currentY: number,
  nextX: number,
  nextY: number,
  radius: number,
  movingStaircase?: MovingStaircaseState,
  options: WalkabilityOptions = {},
): MovementResolutionResult {
  if (isPositionWalkable(room, nextX, nextY, radius, movingStaircase, options)) {
    return { x: nextX, y: nextY, didCollide: false }
  }

  const dx = nextX - currentX
  const dy = nextY - currentY
  const canMoveX = Math.abs(dx) > 1e-4 && isPositionWalkable(room, nextX, currentY, radius, movingStaircase, options)
  const canMoveY = Math.abs(dy) > 1e-4 && isPositionWalkable(room, currentX, nextY, radius, movingStaircase, options)

  if (canMoveX && canMoveY) {
    if (Math.abs(dx) >= Math.abs(dy)) {
      return { x: nextX, y: currentY, didCollide: true }
    }
    return { x: currentX, y: nextY, didCollide: true }
  }
  if (canMoveX) {
    return { x: nextX, y: currentY, didCollide: true }
  }
  if (canMoveY) {
    return { x: currentX, y: nextY, didCollide: true }
  }

  // Se a posição atual já for válida, permanece nela com colisão reportada
  if (isPositionWalkable(room, currentX, currentY, radius, movingStaircase, options)) {
    return { x: currentX, y: currentY, didCollide: true }
  }

  // Caso de segurança: projeta para o ponto caminhável mais próximo
  const safe = findNearestWalkablePoint(room, currentX, currentY, radius, movingStaircase, options)
  return { x: safe.x, y: safe.y, didCollide: true }
}
