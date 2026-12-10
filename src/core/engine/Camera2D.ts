import type { Size, Vector2D } from '../../shared/types'
import { classifyViewport } from '../version'

const adaptiveZoom = { mobile: 0.82, tablet: 0.92, desktop: 1 }
const FOLLOW_RATE = 4
const ZOOM_RATE = 6

export function computeAdaptiveZoom(viewport: Size, hasActiveBoss = false): number {
  const profile = classifyViewport(viewport.width)
  return hasActiveBoss ? { mobile: 0.74, tablet: 0.80, desktop: 0.86 }[profile] : adaptiveZoom[profile]
}

export class Camera2D {
  position: Vector2D = { x: 0, y: 0 }
  target: Vector2D = { x: 0, y: 0 }
  bossFocusPosition: Vector2D | null = null

  setBossFocus(pos: Vector2D | null): void {
    this.bossFocusPosition = pos ? { ...pos } : null
    this.targetZoom = computeAdaptiveZoom(this.viewport, pos !== null)
  }
  viewport: Size
  zoom: number
  targetZoom: number

  constructor(viewport: Size) {
    this.viewport = { ...viewport }
    this.zoom = this.targetZoom = computeAdaptiveZoom(viewport)
  }

  setViewport(viewport: Size): void {
    this.viewport = { ...viewport }
    this.targetZoom = computeAdaptiveZoom(viewport, this.bossFocusPosition !== null)
  }

  update(dt: number): void {
    if (dt <= 0 || !Number.isFinite(dt)) return
    const follow = -Math.expm1(-FOLLOW_RATE * dt)
    const scale = -Math.expm1(-ZOOM_RATE * dt)
    const boss = this.bossFocusPosition
    const x = boss ? this.target.x * 0.72 + boss.x * 0.28 : this.target.x
    const y = boss ? this.target.y * 0.72 + boss.y * 0.28 : this.target.y
    this.position.x += (x - this.position.x) * follow
    this.position.y += (y - this.position.y) * follow
    this.zoom += (this.targetZoom - this.zoom) * scale
  }

  worldToScreen(point: Vector2D): Vector2D {
    return {
      x: this.viewport.width / 2 + (point.x - this.position.x) * this.zoom,
      y: this.viewport.height / 2 + (point.y - this.position.y) * this.zoom,
    }
  }

  screenToWorld(point: Vector2D): Vector2D {
    return {
      x: this.position.x + (point.x - this.viewport.width / 2) / this.zoom,
      y: this.position.y + (point.y - this.viewport.height / 2) / this.zoom,
    }
  }
}
