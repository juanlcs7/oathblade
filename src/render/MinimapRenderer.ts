import type { Rect, Size, Vector2D } from '../shared/types'
import type { WorldManager } from '../core/world/WorldManager'

const MINIMAP_PADDING = 4

function clamp01(value: number): number {
  return Math.max(0, Math.min(1, value))
}

export function projectPointToMinimap(
  point: Vector2D,
  roomSize: Size,
  minimapSize: Size,
  padding = MINIMAP_PADDING,
  origin: Vector2D = { x: 0, y: 0 },
): Vector2D {
  const innerWidth = Math.max(1, minimapSize.width - padding * 2)
  const innerHeight = Math.max(1, minimapSize.height - padding * 2)
  const normX = roomSize.width > 0 ? clamp01((point.x - origin.x) / roomSize.width) : 0.5
  const normY = roomSize.height > 0 ? clamp01((point.y - origin.y) / roomSize.height) : 0.5
  return {
    x: padding + normX * innerWidth,
    y: padding + normY * innerHeight,
  }
}

export function projectRectToMinimap(
  rect: Rect,
  roomSize: Size,
  minimapSize: Size,
  padding = MINIMAP_PADDING,
  origin: Vector2D = { x: 0, y: 0 },
): Rect {
  const topLeft = projectPointToMinimap({ x: rect.x, y: rect.y }, roomSize, minimapSize, padding, origin)
  const bottomRight = projectPointToMinimap(
    { x: rect.x + rect.width, y: rect.y + rect.height },
    roomSize,
    minimapSize,
    padding,
    origin,
  )
  return {
    x: topLeft.x,
    y: topLeft.y,
    width: Math.max(2, bottomRight.x - topLeft.x),
    height: Math.max(2, bottomRight.y - topLeft.y),
  }
}

export function renderRoomMinimap(
  ctx: CanvasRenderingContext2D,
  world: Pick<WorldManager, 'currentRoom' | 'currentRoomId' | 'combatTargets' | 'wizard' | 'secretWallUnlocked'>,
  minimapSize: Size,
): void {
  const { width, height } = minimapSize
  const room = world.currentRoom
  const origin = { x: -room.size.width / 2, y: -room.size.height / 2 }

  ctx.clearRect(0, 0, width, height)

  // Fundo translúcido escuro com borda sutil.
  ctx.fillStyle = 'rgba(11, 17, 29, 0.8)'
  ctx.fillRect(0, 0, width, height)
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)'
  ctx.lineWidth = 1
  ctx.strokeRect(0.5, 0.5, width - 1, height - 1)

  // Paredes e pilares.
  ctx.fillStyle = 'rgba(148, 163, 184, 0.55)'
  for (const wall of room.walls) {
    const r = projectRectToMinimap(wall.bounds, room.size, minimapSize, MINIMAP_PADDING, origin)
    ctx.fillRect(r.x, r.y, r.width, r.height)
  }

  // Saídas e portais em ciano (#38bdf8).
  ctx.fillStyle = '#38bdf8'
  for (const portal of room.portals) {
    const r = projectRectToMinimap(portal.bounds, room.size, minimapSize, MINIMAP_PADDING, origin)
    ctx.fillRect(r.x, r.y, Math.max(3, r.width), Math.max(3, r.height))
  }

  // Props interativos, altares e lareiras em âmbar (#f59e0b).
  for (const prop of room.props) {
    if (prop.kind === 'training_dummy') continue
    if (prop.kind === 'secret_wall') {
      if (!world.secretWallUnlocked && prop.solid !== false) {
        const r = projectRectToMinimap(prop.bounds, room.size, minimapSize, MINIMAP_PADDING, origin)
        ctx.fillStyle = 'rgba(148, 163, 184, 0.65)'
        ctx.fillRect(r.x, r.y, r.width, r.height)
      }
      continue
    }
    const pos = projectPointToMinimap(
      { x: prop.bounds.x + prop.bounds.width / 2, y: prop.bounds.y + prop.bounds.height / 2 },
      room.size,
      minimapSize,
      MINIMAP_PADDING,
      origin,
    )
    ctx.fillStyle = prop.kind === 'fast_travel_hearth' ? '#34d399' : '#f59e0b'
    ctx.beginPath()
    ctx.arc(pos.x, pos.y, prop.kind === 'boss_altar' || prop.kind === 'secret_trial_altar' ? 3 : 2.3, 0, Math.PI * 2)
    ctx.fill()
    if (prop.kind === 'fast_travel_hearth') {
      ctx.strokeStyle = '#f59e0b'
      ctx.lineWidth = 1
      ctx.stroke()
    }
  }

  // Alvos, duelistas e bosses vivos em carmesim (#f43f5e).
  ctx.fillStyle = '#f43f5e'
  for (const target of world.combatTargets) {
    if (target.roomId !== world.currentRoomId || target.hp <= 0) continue
    const pos = projectPointToMinimap(target.position, room.size, minimapSize, MINIMAP_PADDING, origin)
    ctx.beginPath()
    ctx.arc(pos.x, pos.y, 2.8, 0, Math.PI * 2)
    ctx.fill()
  }

  // Jogador em esmeralda/branco com indicador de direção.
  const player = projectPointToMinimap(world.wizard.position, room.size, minimapSize, MINIMAP_PADDING, origin)
  const dirX = Math.cos(world.wizard.facingAngle)
  const dirY = Math.sin(world.wizard.facingAngle)
  ctx.strokeStyle = '#ffffff'
  ctx.lineWidth = 1.6
  ctx.beginPath()
  ctx.moveTo(player.x, player.y)
  ctx.lineTo(player.x + dirX * 6, player.y + dirY * 6)
  ctx.stroke()

  ctx.fillStyle = '#10b981'
  ctx.beginPath()
  ctx.arc(player.x, player.y, 3, 0, Math.PI * 2)
  ctx.fill()
  ctx.strokeStyle = '#ffffff'
  ctx.lineWidth = 1.2
  ctx.stroke()
}
