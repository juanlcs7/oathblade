import type { InteractiveProp, RoomDefinition, RoomPortal } from '../core/world/RoomTypes'
import type { WorldManager } from '../core/world/WorldManager'
import { drawOriginRune, renderGrid } from './GridRenderer'
import { drawTrainingDummy, drawWalls } from './WizardRenderer'

const themes = {
  crypt: { floor: '#24272d', joints: '#30363a', blocks: '#464942', stone: '#40433d', edge: '#85806a', light: '#dfc689' },
  courtyard: { floor: '#19292e', joints: '#223539', blocks: '#304348', stone: '#37494c', edge: '#718481', light: '#a8dbd0' },
  arena: { floor: '#171e30', joints: '#232e45', blocks: '#34425b', stone: '#313c53', edge: '#66718e', light: '#c0b2ec' },
  workshop: { floor: '#2b2425', joints: '#372f2e', blocks: '#4b3b36', stone: '#514039', edge: '#8e7363', light: '#e9be89' },
  library: { floor: '#222036', joints: '#302b45', blocks: '#40394f', stone: '#41394e', edge: '#7a6c8c', light: '#bcb1e9' },
}

function disc(ctx: CanvasRenderingContext2D, x: number, y: number, radius: number, color: string) {
  ctx.beginPath()
  ctx.arc(x, y, radius, 0, 2 * Math.PI)
  ctx.fillStyle = color
  ctx.fill()
}

function drawFountain(ctx: CanvasRenderingContext2D) {
  disc(ctx, 0, 0, 49, '#9baba0')
  disc(ctx, 0, 0, 45, '#445e62')
  const water = ctx.createRadialGradient(-5, -9, 3, 0, 0, 42)
  water.addColorStop(0, '#81ada8')
  water.addColorStop(0.65, '#416f74')
  water.addColorStop(1, '#294952')
  ctx.fillStyle = water
  ctx.beginPath()
  ctx.arc(0, 0, 41, 0, Math.PI * 2)
  ctx.fill()
  ctx.strokeStyle = '#9bc8bd'
  for (const radius of [20, 31, 36]) {
    ctx.beginPath()
    ctx.ellipse(0, 1, radius, radius * 0.86, -0.2, radius, radius + 3.9)
    ctx.stroke()
  }
  disc(ctx, 0, 2, 13, '#778c85')
  ctx.fillStyle = '#d0c9a2'
  ctx.beginPath()
  ctx.moveTo(0, -24)
  ctx.lineTo(8, -4)
  ctx.lineTo(0, 9)
  ctx.lineTo(-8, -4)
  ctx.closePath()
  ctx.fill()
  ctx.fillStyle = '#9d997e'
  ctx.beginPath()
  ctx.moveTo(0, -24)
  ctx.lineTo(8, -4)
  ctx.lineTo(0, 9)
  ctx.fill()
}

function drawPortal(ctx: CanvasRenderingContext2D, portal: RoomPortal, light: string, zoom: number) {
  const { x, y, width, height } = portal.bounds
  const cx = x + width / 2
  const cy = y + height / 2
  ctx.save()
  ctx.translate(cx, cy)
  ctx.save()
  if (height > width) ctx.rotate(Math.PI / 2)
  const glow = ctx.createLinearGradient(0, -23, 0, 23)
  glow.addColorStop(0, light + '00')
  glow.addColorStop(0.5, light + '70')
  glow.addColorStop(1, light + '00')
  ctx.fillStyle = glow
  ctx.fillRect(-64, -23, 128, 46)
  ctx.strokeStyle = light
  ctx.lineWidth = 1.6
  ctx.beginPath()
  for (const side of [-1, 1]) {
    ctx.moveTo(side * 10, 0)
    ctx.lineTo(side * 57, 0)
    ctx.lineTo(side * 62, -6)
    ctx.moveTo(side * 15, 5)
    ctx.lineTo(side * 51, 5)
  }
  ctx.moveTo(0, -7)
  ctx.lineTo(7, 0)
  ctx.lineTo(0, 7)
  ctx.lineTo(-7, 0)
  ctx.closePath()
  ctx.stroke()
  ctx.restore()

  // A placa mantém a mesma altura de texto em pixels CSS em todos os perfis.
  ctx.translate(0, -height / 2 - 10)
  ctx.scale(1 / zoom, 1 / zoom)
  ctx.font = '15px Georgia, serif'
  ctx.textAlign = 'center'
  const labelWidth = ctx.measureText(portal.label).width + 22
  ctx.fillStyle = '#101822ed'
  ctx.fillRect(-labelWidth / 2, -19, labelWidth, 26)
  ctx.fillStyle = light
  ctx.fillText(portal.label, 0, 0)
  ctx.restore()
}

type RoomVisualState = Pick<WorldManager, 'combatTargets' | 'currentRoomId' | 'lockedTargetId' | 'secretWallUnlocked' | 'secretChestOpened'>

function drawMonitor(ctx: CanvasRenderingContext2D) {
  ctx.fillStyle = '#305958'
  ctx.beginPath()
  ctx.moveTo(-8, -8)
  ctx.quadraticCurveTo(-14, -6, -16, 14)
  ctx.quadraticCurveTo(0, 23, 16, 14)
  ctx.quadraticCurveTo(13, -7, 8, -8)
  ctx.closePath()
  ctx.fill()
  ctx.strokeStyle = '#bcab79'
  ctx.stroke()
  disc(ctx, 0, -7, 8, '#bf9c82')
  ctx.fillStyle = '#553e37'
  ctx.fillRect(-7, -13, 14, 4)
  ctx.fillStyle = '#dfc88c'
  ctx.fillRect(3, 3, 4, 5)
  ctx.translate(0, -27)
  ctx.rotate(Math.PI / 4)
  ctx.strokeRect(-3, -3, 6, 6)
}

function drawTorch(ctx: CanvasRenderingContext2D, lit: boolean) {
  disc(ctx, 0, 6, 10, '#55524a')
  ctx.fillStyle = '#937052'
  ctx.fillRect(-3, -8, 6, 16)
  disc(ctx, 0, -7, 6, '#3c3836')
  if (!lit) return
  ctx.shadowColor = '#ffc366'
  ctx.shadowBlur = 12
  ctx.fillStyle = '#efaf58'
  ctx.beginPath()
  ctx.moveTo(-6, -9)
  ctx.quadraticCurveTo(-7, -15, 3, -25)
  ctx.quadraticCurveTo(2, -20, 6, -14)
  ctx.quadraticCurveTo(8, -3, -6, -9)
  ctx.fill()
  disc(ctx, 0, -11, 3, '#fff1b7')
}

function drawChest(ctx: CanvasRenderingContext2D, opened: boolean) {
  ctx.fillStyle = '#624235'
  ctx.fillRect(-26, -15, 52, 30)
  ctx.strokeStyle = '#b29a68'
  ctx.strokeRect(-25, -14, 50, 28)
  ctx.fillStyle = opened ? '#241d26' : '#886146'
  ctx.fillRect(-22, -11, 44, 18)
  ctx.fillStyle = '#bda375'
  for (const x of [-18, 15]) ctx.fillRect(x, opened ? 8 : -14, 3, opened ? 6 : 28)
  if (opened) {
    ctx.fillStyle = '#926e50'
    ctx.fillRect(-25, -21, 50, 8)
  } else {
    ctx.shadowColor = '#f1c66e'
    ctx.shadowBlur = 6
    ctx.fillRect(-4, -1, 8, 7)
  }
}

function drawHearth(ctx: CanvasRenderingContext2D) {
  ctx.fillStyle = '#252c36'
  ctx.fillRect(-28, -17, 56, 34)
  ctx.strokeStyle = '#6f8786'
  ctx.lineWidth = 1.5
  ctx.strokeRect(-27, -16, 54, 32)
  ctx.fillStyle = '#111920'
  ctx.fillRect(-20, -10, 40, 20)
  ctx.save()
  ctx.shadowColor = '#22d3ee'
  ctx.shadowBlur = 14
  ctx.fillStyle = '#10b981'
  ctx.beginPath()
  ctx.moveTo(-14, 7)
  ctx.quadraticCurveTo(-15, -6, -4, -14)
  ctx.quadraticCurveTo(0, -4, 5, -15)
  ctx.quadraticCurveTo(15, -4, 14, 7)
  ctx.closePath()
  ctx.fill()
  ctx.fillStyle = '#34d399'
  ctx.beginPath()
  ctx.moveTo(-9, 6)
  ctx.quadraticCurveTo(-6, -4, 0, -10)
  ctx.quadraticCurveTo(6, -3, 9, 6)
  ctx.closePath()
  ctx.fill()
  disc(ctx, 0, 2, 5, '#a5f3fc')
  ctx.restore()
}

function drawProp(ctx: CanvasRenderingContext2D, prop: InteractiveProp, near: boolean, state: RoomVisualState) {
  if (prop.kind === 'secret_wall' && !prop.solid) return
  const { x, y, width, height } = prop.bounds
  const cx = x + width / 2
  const cy = y + height / 2
  ctx.save()
  if (near) {
    ctx.strokeStyle = '#dfcc9b'
    ctx.lineWidth = 1.5
    ctx.strokeRect(x - 5, y - 5, width + 10, height + 10)
  }
  if (prop.kind === 'training_dummy') {
    const target = state.combatTargets.find(t => t.roomId === state.currentRoomId && t.id === prop.id)
    if (target) {
      if (target.hp > 0) {
        if (target.telegraphBeamTimer > 0) {
          ctx.save()
          ctx.strokeStyle = '#fa77c8'
          ctx.lineWidth = 2 + 2 * (1 - target.telegraphBeamTimer / 0.75)
          ctx.setLineDash([12, 5])
          ctx.beginPath()
          ctx.moveTo(target.position.x, target.position.y)
          ctx.lineTo(target.position.x + target.beamAim.x * 580, target.position.y + target.beamAim.y * 580)
          ctx.stroke()
          ctx.restore()
        }
        drawTrainingDummy(ctx, target.position, target.id === state.lockedTargetId, target.hitFlashTimer > 0)
        if (target.statuses.chilled) {
          ctx.strokeStyle = '#93ddff'
          ctx.beginPath()
          ctx.ellipse(cx, cy + 8, 22, 10, 0, 0, 2 * Math.PI)
          ctx.stroke()
        }
        if (target.statuses.burning) {
          ctx.fillStyle = '#ff984f'
          for (const x of [-11, 4, 12]) {
            ctx.beginPath()
            ctx.moveTo(cx + x - 3, cy + 7)
            ctx.quadraticCurveTo(cx + x - 5, cy, cx + x + 2, cy - 6)
            ctx.quadraticCurveTo(cx + x + 6, cy + 7, cx + x - 3, cy + 7)
            ctx.fill()
          }
        }
      } else {
        disc(ctx, cx, cy + 7, 12, '#504448')
      }
      ctx.fillStyle = '#141822'
      ctx.fillRect(cx - 23, cy - 33, 46, 6)
      ctx.fillStyle = '#db9484'
      ctx.fillRect(cx - 22, cy - 32, 44 * target.hp / target.maxHp, 4)
      ctx.fillStyle = '#18191d'
      ctx.fillRect(cx - 23, cy - 27, 46, 4)
      ctx.fillStyle = '#f59e0b'
      ctx.fillRect(cx - 22, cy - 26, 44 * target.stability / target.maxStability, 2)
      if (target.hp > 0 && target.guardBrokenTimer > 0) {
        const radius = 27 + 2 * Math.sin(target.guardBrokenTimer * 14)
        ctx.strokeStyle = '#ffce80'
        ctx.lineWidth = 2
        ctx.beginPath()
        for (let i = 0; i < 6; i++) {
          const angle = i * Math.PI / 3
          ctx.moveTo(cx + (radius - 4) * Math.cos(angle), cy + (radius - 4) * Math.sin(angle))
          ctx.arc(cx, cy, radius, angle, angle + 0.78)
        }
        ctx.stroke()
      }
    }
  } else if (prop.kind === 'boss_altar' || prop.kind === 'secret_trial_altar') {
    disc(ctx, cx, cy, 32, '#2b354c')
    ctx.strokeStyle = prop.kind === 'secret_trial_altar' ? '#34d399' : '#c6a9ef'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.arc(cx, cy, 27, 0, Math.PI * 2)
    ctx.stroke()
    ctx.translate(cx, cy)
    ctx.rotate(Math.PI / 4)
    ctx.strokeRect(-12, -12, 24, 24)
  } else if (prop.kind === 'fast_travel_hearth') {
    ctx.translate(cx, cy)
    drawHearth(ctx)
  } else if (prop.kind === 'npc') {
    ctx.translate(cx, cy)
    drawMonitor(ctx)
  } else if (prop.kind === 'ancient_torch') {
    ctx.translate(cx, cy)
    drawTorch(ctx, state.secretWallUnlocked)
  } else if (prop.kind === 'secret_chest') {
    ctx.translate(cx, cy)
    drawChest(ctx, state.secretChestOpened)
  } else if (prop.kind === 'secret_wall') {
    ctx.fillStyle = themes.courtyard.stone
    ctx.fillRect(x, y, width, height)
    ctx.strokeStyle = themes.courtyard.edge
    ctx.strokeRect(x + 2, y + 2, width - 4, height - 4)
    ctx.strokeStyle = '#b9b99a'
    for (const offset of [-38, 0, 38]) {
      ctx.save()
      ctx.translate(cx + offset, cy)
      ctx.rotate(Math.PI / 4)
      ctx.strokeRect(-4, -4, 8, 8)
      ctx.restore()
    }
  } else {
    ctx.fillStyle = '#10151c'
    ctx.fillRect(x + 2, y + 4, width, height)
    ctx.fillStyle = '#634d42'
    ctx.fillRect(x, y, width, height)
    ctx.strokeStyle = '#aa9070'
    ctx.strokeRect(x + 2, y + 2, width - 4, height - 4)
    ctx.translate(cx, cy)
    if (prop.kind === 'quest_board' || prop.kind === 'duel_ladder') {
      for (const offset of [-18, 0, 18]) {
        ctx.fillStyle = offset === 0 ? '#c7b48c' : '#e1cf9e'
        ctx.fillRect(offset - 6, -8 + offset / 12, 12, 16)
        ctx.fillStyle = '#84594b'
        ctx.fillRect(offset - 3, -4, 6, 1)
        disc(ctx, offset, 3, 2, '#995c50')
      }
    } else if (prop.kind === 'wand_bench') {
      ctx.fillStyle = '#39474a'
      ctx.fillRect(-39, -18, 52, 36)
      ctx.strokeStyle = '#e0bc86'
      ctx.lineWidth = 3
      ctx.beginPath()
      ctx.moveTo(-32, 11)
      ctx.lineTo(6, -11)
      ctx.stroke()
      for (const offset of [-10, 4, 17]) disc(ctx, 32, offset, 4, '#8ba9a7')
    } else if (prop.kind === 'grimoire_lectern') {
      ctx.fillStyle = '#e4d5b1'
      ctx.fillRect(-19, -13, 18, 25)
      ctx.fillStyle = '#cbbd9f'
      ctx.fillRect(0, -13, 18, 25)
      ctx.fillStyle = '#877d78'
      for (const offset of [-7, -3, 1, 5]) {
        ctx.fillRect(-15, offset, 11, 1)
        ctx.fillRect(4, offset, 10, 1)
      }
      ctx.fillStyle = '#934c5c'
      ctx.fillRect(9, -13, 3, 18)
    }
  }
  ctx.restore()
}

export function renderRoom(ctx: CanvasRenderingContext2D, room: RoomDefinition, zoom: number,
  nearby: InteractiveProp | null, state: RoomVisualState) {
  const theme = themes[room.ambientTheme]
  const { width, height } = room.size
  const bounds = { x: -width / 2, y: -height / 2, width, height }
  renderGrid(ctx, bounds, zoom, theme)
  ctx.strokeStyle = theme.blocks
  ctx.lineWidth = 2
  ctx.strokeRect(bounds.x + 45, bounds.y + 45, width - 90, height - 90)
  if (room.ambientTheme === 'courtyard') {
    for (const side of [-84, 84]) {
      ctx.beginPath()
      ctx.moveTo(side, bounds.y)
      ctx.lineTo(side, -84)
      ctx.moveTo(bounds.x, side)
      ctx.lineTo(-84, side)
      ctx.moveTo(84, side)
      ctx.lineTo(-bounds.x, side)
      ctx.stroke()
    }
    ctx.strokeRect(-84, -84, 168, 168)
  } else if (room.ambientTheme === 'arena') {
    ctx.strokeRect(-320, -210, 640, 420)
    drawOriginRune(ctx)
  }
  drawWalls(ctx, room.walls, theme.stone, theme.edge)
  if (room.ambientTheme === 'courtyard') drawFountain(ctx)
  for (const door of room.portals) drawPortal(ctx, door, theme.light, zoom)
  for (const prop of room.props) drawProp(ctx, prop, prop === nearby, state)
}
