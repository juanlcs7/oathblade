import type { Rect, Vector2D } from '../../shared/types'

// Distância até o primeiro contato ao longo de uma direção unitária.
export function rayCircle(start: Vector2D, dir: Vector2D, x: number, y: number, radius: number): number {
  const dx = x - start.x
  const dy = y - start.y
  const outside = dx * dx + dy * dy - radius * radius
  if (outside <= 0) return 0
  const projection = dx * dir.x + dy * dir.y
  const discriminant = projection * projection - outside
  if (projection <= 0 || discriminant < 0) return Infinity
  return projection - Math.sqrt(discriminant)
}

export function sweepRect(start: Vector2D, dir: Vector2D, radius: number, rect: Rect): number {
  const right = rect.x + rect.width
  const bottom = rect.y + rect.height
  const gapX = Math.max(rect.x - start.x, 0, start.x - right)
  const gapY = Math.max(rect.y - start.y, 0, start.y - bottom)
  if (gapX * gapX + gapY * gapY <= radius * radius) return 0

  if (dir.x !== 0) {
    const face = dir.x > 0 ? rect.x - radius : right + radius
    const distance = (face - start.x) / dir.x
    const y = start.y + distance * dir.y
    if (distance >= 0 && y >= rect.y && y <= bottom) return distance
  }
  if (dir.y !== 0) {
    const face = dir.y > 0 ? rect.y - radius : bottom + radius
    const distance = (face - start.y) / dir.y
    const x = start.x + distance * dir.x
    if (distance >= 0 && x >= rect.x && x <= right) return distance
  }

  return Math.min(
    rayCircle(start, dir, rect.x, rect.y, radius), rayCircle(start, dir, right, rect.y, radius),
    rayCircle(start, dir, rect.x, bottom, radius), rayCircle(start, dir, right, bottom, radius),
  )
}
