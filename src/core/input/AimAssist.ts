import type { Vector2D } from '../../shared/types'

export interface AimTarget {
  id: string
  position: Vector2D
  active: boolean
}

interface AimParams {
  wizardPos: Vector2D
  currentFacingAngle: number
  manualAim: Vector2D | null
  moveIntent: Vector2D
  targets: AimTarget[]
  maxAssistRange?: number
}

export function resolveAimDirection({
  wizardPos, currentFacingAngle, manualAim, moveIntent, targets, maxAssistRange = 480,
}: AimParams): { direction: Vector2D; lockedTargetId: string | null } {
  let vector = manualAim ?? moveIntent
  let lockedTargetId: string | null = null
  if (!manualAim) {
    let closest = Infinity
    for (const target of targets) {
      if (!target.active) continue
      const x = target.position.x - wizardPos.x
      const y = target.position.y - wizardPos.y
      const distance = Math.hypot(x, y)
      if (distance <= maxAssistRange && distance < closest) {
        closest = distance
        lockedTargetId = target.id
        vector = { x, y }
      }
    }
  }
  const length = Math.hypot(vector.x, vector.y)
  const direction = length > 0
    ? { x: vector.x / length, y: vector.y / length }
    : { x: Math.cos(currentFacingAngle), y: Math.sin(currentFacingAngle) }
  return { direction, lockedTargetId }
}
