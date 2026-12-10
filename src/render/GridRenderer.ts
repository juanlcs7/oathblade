import type { Rect } from '../shared/types'

const TILE_SIZE = 64
const TAU = 2 * Math.PI

function drawGrid(ctx: CanvasRenderingContext2D, bounds: Rect, step: number, color: string) {
  const right = bounds.x + bounds.width
  const bottom = bounds.y + bounds.height
  ctx.beginPath()
  for (let x = Math.ceil(bounds.x / step) * step; x <= right; x += step) {
    ctx.moveTo(x, bounds.y)
    ctx.lineTo(x, bottom)
  }
  for (let y = Math.ceil(bounds.y / step) * step; y <= bottom; y += step) {
    ctx.moveTo(bounds.x, y)
    ctx.lineTo(right, y)
  }
  ctx.strokeStyle = color
  ctx.stroke()
}

export function drawOriginRune(ctx: CanvasRenderingContext2D) {
  ctx.save()
  ctx.beginPath()
  ctx.arc(0, 0, 33, 0, TAU)
  ctx.fillStyle = '#131e32'
  ctx.fill()
  ctx.strokeStyle = '#45516b'
  ctx.stroke()
  ctx.beginPath()
  ctx.arc(0, 0, 29, 0, TAU)
  ctx.stroke()
  for (let i = 0; i < 4; i++) {
    ctx.beginPath()
    ctx.moveTo(-3, -33)
    ctx.lineTo(0, -39)
    ctx.lineTo(3, -33)
    ctx.stroke()
    ctx.rotate(Math.PI / 2)
  }
  ctx.beginPath()
  ctx.moveTo(0, -19)
  ctx.lineTo(7, -5)
  ctx.lineTo(0, 9)
  ctx.lineTo(-7, -5)
  ctx.closePath()
  ctx.moveTo(0, -19)
  ctx.lineTo(0, 19)
  ctx.moveTo(-9, 4)
  ctx.lineTo(0, 11)
  ctx.lineTo(9, 4)
  ctx.strokeStyle = '#b7acd7'
  ctx.lineWidth = 1.6
  ctx.stroke()
  ctx.restore()
}

export function renderGrid(ctx: CanvasRenderingContext2D, bounds: Rect, zoom: number,
  colors: { floor: string; joints: string; blocks: string }) {
  ctx.fillStyle = colors.floor
  ctx.fillRect(bounds.x, bounds.y, bounds.width, bounds.height)
  ctx.lineWidth = 1 / zoom
  drawGrid(ctx, bounds, TILE_SIZE, colors.joints)
  ctx.lineWidth = 1.5 / zoom
  drawGrid(ctx, bounds, TILE_SIZE * 5, colors.blocks)
}
