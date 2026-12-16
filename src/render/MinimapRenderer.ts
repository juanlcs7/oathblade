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
  world: Pick<
    WorldManager,
    'currentRoom' | 'currentRoomId' | 'combatTargets' | 'wizard' | 'secretWallUnlocked'
  > & { getTrackedNavigationRoute?: WorldManager['getTrackedNavigationRoute'] },
  minimapSize: Size,
  timeSec = 0,
): void {
  const { width, height } = minimapSize
  const room = world.currentRoom
  const origin = { x: -room.size.width / 2, y: -room.size.height / 2 }
  const pulse = 0.55 + 0.45 * Math.sin(timeSec * 4.2)
  const trackedPortalId = world.getTrackedNavigationRoute?.()?.nextPortal?.id ?? null

  ctx.save()
  ctx.imageSmoothingEnabled = false
  ctx.clearRect(0, 0, width, height)

  // 1. Piso caminhável em azul-ardósia profundo (#121a2b) com grade tática sutil
  ctx.fillStyle = '#121a2b'
  ctx.fillRect(0, 0, width, height)
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.06)'
  ctx.lineWidth = 1
  for (let gx = 16; gx < width; gx += 16) {
    ctx.beginPath()
    ctx.moveTo(gx + 0.5, 0)
    ctx.lineTo(gx + 0.5, height)
    ctx.stroke()
  }
  for (let gy = 16; gy < height; gy += 16) {
    ctx.beginPath()
    ctx.moveTo(0, gy + 0.5)
    ctx.lineTo(width, gy + 0.5)
    ctx.stroke()
  }

  // 2. Zonas de água / áreas especiais em azul-petróleo (#0d2840)
  if (room.waterZones) {
    for (const wz of room.waterZones) {
      const r = projectRectToMinimap(wz, room.size, minimapSize, MINIMAP_PADDING, origin)
      ctx.fillStyle = '#0d2840'
      ctx.fillRect(Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height))
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.28)'
      ctx.strokeRect(Math.round(r.x) + 0.5, Math.round(r.y) + 0.5, Math.max(1, Math.round(r.width) - 1), Math.max(1, Math.round(r.height) - 1))
    }
  }

  // 3. Paredes e obstáculos em relevo escuro (#080c15) com bisel sutil
  for (const wall of room.walls) {
    const r = projectRectToMinimap(wall.bounds, room.size, minimapSize, MINIMAP_PADDING, origin)
    const rx = Math.round(r.x)
    const ry = Math.round(r.y)
    const rw = Math.max(2, Math.round(r.width))
    const rh = Math.max(2, Math.round(r.height))
    ctx.fillStyle = '#080c15'
    ctx.fillRect(rx, ry, rw, rh)
    ctx.fillStyle = 'rgba(148, 163, 184, 0.22)'
    ctx.fillRect(rx, ry, rw, 1)
  }

  // 4. Saídas / Portas (arcos azul-celeste; ouro pulsante com seta se for o próximo passo da rota)
  for (const portal of room.portals) {
    const r = projectRectToMinimap(portal.bounds, room.size, minimapSize, MINIMAP_PADDING, origin)
    const rx = Math.round(r.x)
    const ry = Math.round(r.y)
    const rw = Math.max(4, Math.round(r.width))
    const rh = Math.max(4, Math.round(r.height))
    const isTracked = trackedPortalId !== null && portal.id === trackedPortalId

    if (isTracked) {
      ctx.fillStyle = `rgba(251, 191, 36, ${(0.35 + 0.35 * pulse).toFixed(2)})`
      ctx.fillRect(rx - 2, ry - 2, rw + 4, rh + 4)
      ctx.fillStyle = '#fbbf24'
      ctx.fillRect(rx, ry, rw, rh)
      ctx.fillStyle = '#fef08a'
      ctx.fillRect(rx + 1, ry + 1, Math.max(2, rw - 2), Math.max(2, rh - 2))
    } else {
      ctx.fillStyle = '#38bdf8'
      ctx.fillRect(rx, ry, rw, rh)
      ctx.fillStyle = '#bae6fd'
      ctx.fillRect(rx + 1, ry + 1, Math.max(1, rw - 2), Math.max(1, rh - 2))
    }
  }

  // 5. Props diferenciados: Lareiras (mini-chama esmeralda), Missões (! dourado), outros (âmbar)
  for (const prop of room.props) {
    if (prop.kind === 'training_dummy') continue
    if (prop.kind === 'secret_wall') {
      if (!world.secretWallUnlocked && prop.solid !== false) {
        const r = projectRectToMinimap(prop.bounds, room.size, minimapSize, MINIMAP_PADDING, origin)
        ctx.fillStyle = '#080c15'
        ctx.fillRect(Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height))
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
    const px = Math.round(pos.x)
    const py = Math.round(pos.y)

    if (prop.kind === 'fast_travel_hearth') {
      // Mini-chama verde-esmeralda cintilante
      ctx.fillStyle = `rgba(16, 185, 129, ${(0.28 + 0.25 * pulse).toFixed(2)})`
      ctx.fillRect(px - 4, py - 4, 8, 8)
      ctx.fillStyle = '#10b981'
      ctx.fillRect(px - 2, py - 2, 4, 5)
      ctx.fillStyle = '#6ee7b7'
      ctx.fillRect(px - 1, py - 3, 2, 4)
      ctx.fillStyle = '#fef08a'
      ctx.fillRect(px - 1, py, 2, 2)
    } else if (prop.kind === 'quest_board') {
      // Marcador dourado de Missão (!)
      ctx.fillStyle = '#78350f'
      ctx.fillRect(px - 3, py - 4, 6, 8)
      ctx.fillStyle = '#fbbf24'
      ctx.fillRect(px - 1, py - 3, 2, 4)
      ctx.fillRect(px - 1, py + 2, 2, 1)
    } else if (prop.kind === 'boss_altar' || prop.kind === 'secret_trial_altar') {
      ctx.fillStyle = '#a855f7'
      ctx.fillRect(px - 3, py - 3, 6, 6)
      ctx.fillStyle = '#e9d5ff'
      ctx.fillRect(px - 1, py - 1, 2, 2)
    } else {
      ctx.fillStyle = '#f59e0b'
      ctx.fillRect(px - 2, py - 2, 4, 4)
      ctx.fillStyle = '#fef08a'
      ctx.fillRect(px - 1, py - 1, 2, 2)
    }
  }

  // 6. Alvos, duelistas e chefes vivos em carmesim (#f43f5e)
  for (const target of world.combatTargets) {
    if (target.roomId !== world.currentRoomId || target.hp <= 0) continue
    const pos = projectPointToMinimap(target.position, room.size, minimapSize, MINIMAP_PADDING, origin)
    const tx = Math.round(pos.x)
    const ty = Math.round(pos.y)
    ctx.fillStyle = '#881337'
    ctx.fillRect(tx - 3, ty - 3, 6, 6)
    ctx.fillStyle = '#f43f5e'
    ctx.fillRect(tx - 2, ty - 2, 4, 4)
  }

  // 7. Jogador: seta/emblema ciano-dourado com anel pulsante
  const player = projectPointToMinimap(world.wizard.position, room.size, minimapSize, MINIMAP_PADDING, origin)
  const dirX = Math.cos(world.wizard.facingAngle)
  const dirY = Math.sin(world.wizard.facingAngle)

  ctx.strokeStyle = `rgba(56, 189, 248, ${(0.35 + 0.4 * pulse).toFixed(2)})`
  ctx.lineWidth = 1.2
  ctx.beginPath()
  ctx.arc(player.x, player.y, 4.5 + pulse * 1.4, 0, Math.PI * 2)
  ctx.stroke()

  ctx.save()
  ctx.translate(player.x, player.y)
  ctx.rotate(world.wizard.facingAngle)
  ctx.fillStyle = '#38bdf8'
  ctx.beginPath()
  ctx.moveTo(6, 0)
  ctx.lineTo(-3.5, -3.5)
  ctx.lineTo(-1.5, 0)
  ctx.lineTo(-3.5, 3.5)
  ctx.closePath()
  ctx.fill()
  ctx.fillStyle = '#fef08a'
  ctx.fillRect(-1, -1, 3, 2)
  ctx.restore()
  void dirX
  void dirY

  // 8. Pontos cardeais discretos N / S / L / O e moldura dourada interna
  ctx.font = '700 8px system-ui, sans-serif'
  ctx.fillStyle = 'rgba(251, 191, 36, 0.55)'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'top'
  ctx.fillText('N', width / 2, 2)
  ctx.textBaseline = 'bottom'
  ctx.fillText('S', width / 2, height - 1)
  ctx.textAlign = 'left'
  ctx.textBaseline = 'middle'
  ctx.fillText('O', 3, height / 2)
  ctx.textAlign = 'right'
  ctx.fillText('L', width - 3, height / 2)

  ctx.strokeStyle = 'rgba(217, 119, 6, 0.45)'
  ctx.lineWidth = 1
  ctx.strokeRect(0.5, 0.5, width - 1, height - 1)
  ctx.restore()
}
