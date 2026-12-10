import type { Rect, Vector2D } from '../../shared/types'
import type { WizardState } from '../entities/Wizard'

export interface WallCollider {
  id: string
  bounds: Rect
  destructible?: boolean
  tag?: string
}

export function resolveCircleRectCollision(circlePos: Vector2D, radius: number, rect: Rect): Vector2D {
  const { x, y } = circlePos
  const right = rect.x + rect.width
  const bottom = rect.y + rect.height
  const closestX = Math.max(rect.x, Math.min(x, right))
  const closestY = Math.max(rect.y, Math.min(y, bottom))
  const dx = x - closestX
  const dy = y - closestY
  const squared = dx * dx + dy * dy
  if (squared >= radius * radius) return circlePos

  if (squared > 0) {
    const scale = radius / Math.sqrt(squared)
    return { x: closestX + dx * scale, y: closestY + dy * scale }
  }

  // Na borda ou no interior, a normal vem da face mais próxima.
  const nearest = Math.min(x - rect.x, right - x, y - rect.y, bottom - y)
  if (nearest === x - rect.x) return { x: rect.x - radius, y }
  if (nearest === right - x) return { x: right + radius, y }
  if (nearest === y - rect.y) return { x, y: rect.y - radius }
  return { x, y: bottom + radius }
}

export function resolveWizardCollisions(wizard: Pick<WizardState, 'position' | 'velocity' | 'radius'>, walls: WallCollider[]): void {
  // Uma correção pode tocar uma segunda face na junção entre paredes.
  for (let pass = 0; pass < walls.length; pass++) {
    let corrected = false
    for (const wall of walls) {
      const position = wizard.position
      const next = resolveCircleRectCollision(position, wizard.radius, wall.bounds)
      const dx = next.x - position.x
      const dy = next.y - position.y
      if (dx === 0 && dy === 0) continue
      const length = Math.hypot(dx, dy)
      const nx = dx / length
      const ny = dy / length
      const inward = Math.min(0, wizard.velocity.x * nx + wizard.velocity.y * ny)
      wizard.velocity.x -= inward * nx
      wizard.velocity.y -= inward * ny
      wizard.position = next
      corrected = true
    }
    if (!corrected) break
  }
}
