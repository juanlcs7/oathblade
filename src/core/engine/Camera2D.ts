import type { Size, Vector2D } from '../../shared/types'
import { classifyViewport } from '../version'

const adaptiveZoom = { mobile: 0.82, tablet: 0.92, desktop: 1 }
const FOLLOW_RATE = 4
const ZOOM_RATE = 6

export const BASE_RPG_ZOOM_DESKTOP = 1.45
export const BASE_RPG_ZOOM_MOBILE = 1.25
export const CAMERA_SHAKE_MARGIN_PX = 8

export function computeAdaptiveZoom(viewport: Size, hasActiveBoss = false): number {
  const profile = classifyViewport(viewport.width)
  return hasActiveBoss ? { mobile: 0.74, tablet: 0.80, desktop: 0.86 }[profile] : adaptiveZoom[profile]
}

/**
 * Calcula o zoom efetivo de RPG que garante preenchimento total do viewport
 * sem jamais expor área externa fora das paredes da sala (incluindo folga para screen shake).
 */
export function computeRoomCoverZoom(
  viewport: Size,
  roomSize: Size,
  hasActiveBoss = false,
  shakeMarginPx = CAMERA_SHAKE_MARGIN_PX,
): number {
  const safeW = Math.max(1, roomSize.width)
  const safeH = Math.max(1, roomSize.height)
  const baseZoom = viewport.width < 640 ? BASE_RPG_ZOOM_MOBILE : BASE_RPG_ZOOM_DESKTOP
  const preferredZoom = hasActiveBoss ? Math.max(1.15, baseZoom - 0.15) : baseZoom
  const fitCoverZoom = Math.max(
    (viewport.width + shakeMarginPx * 2) / safeW,
    (viewport.height + shakeMarginPx * 2) / safeH,
  )
  return Math.max(preferredZoom, fitCoverZoom)
}

/**
 * Trava o centro da câmera estritamente dentro dos limites da sala centrada em (0, 0)
 * [-roomSize.width/2 .. +roomSize.width/2] e [-roomSize.height/2 .. +roomSize.height/2].
 */
export function clampCameraToRoom(
  position: Vector2D,
  viewport: Size,
  zoom: number,
  roomSize: Size,
  shakeMarginPx = 0,
): Vector2D {
  const safeZoom = Math.max(0.1, zoom)
  const halfViewW = (viewport.width / safeZoom) * 0.5 + shakeMarginPx
  const halfViewH = (viewport.height / safeZoom) * 0.5 + shakeMarginPx
  const halfRoomW = roomSize.width * 0.5
  const halfRoomH = roomSize.height * 0.5
  const maxOffsetX = Math.max(0, halfRoomW - halfViewW)
  const maxOffsetY = Math.max(0, halfRoomH - halfViewH)
  return {
    x: Math.max(-maxOffsetX, Math.min(maxOffsetX, position.x)),
    y: Math.max(-maxOffsetY, Math.min(maxOffsetY, position.y)),
  }
}

export class Camera2D {
  position: Vector2D = { x: 0, y: 0 }
  target: Vector2D = { x: 0, y: 0 }
  bossFocusPosition: Vector2D | null = null
  roomBounds: Size | null = null

  viewport: Size
  zoom: number
  targetZoom: number

  constructor(viewport: Size, roomBounds: Size | null = null) {
    this.viewport = { ...viewport }
    this.roomBounds = roomBounds ? { ...roomBounds } : null
    this.zoom = this.targetZoom = this.computeDesiredZoom()
  }

  private computeDesiredZoom(): number {
    if (this.roomBounds) {
      return computeRoomCoverZoom(this.viewport, this.roomBounds, this.bossFocusPosition !== null)
    }
    return computeAdaptiveZoom(this.viewport, this.bossFocusPosition !== null)
  }

  private getMinCoverZoom(): number {
    if (!this.roomBounds) return 0.1
    return Math.max(
      (this.viewport.width + CAMERA_SHAKE_MARGIN_PX * 2) / Math.max(1, this.roomBounds.width),
      (this.viewport.height + CAMERA_SHAKE_MARGIN_PX * 2) / Math.max(1, this.roomBounds.height),
    )
  }

  clampPosition(): void {
    if (!this.roomBounds) return
    this.zoom = Math.max(this.zoom, this.getMinCoverZoom())
    this.position = clampCameraToRoom(this.position, this.viewport, this.zoom, this.roomBounds)
  }

  setRoomBounds(roomSize: Size | null, snap = false): void {
    this.roomBounds = roomSize ? { ...roomSize } : null
    this.targetZoom = this.computeDesiredZoom()
    if (this.roomBounds) {
      if (snap) {
        this.zoom = this.targetZoom
      } else {
        this.zoom = Math.max(this.zoom, this.getMinCoverZoom())
      }
      this.clampPosition()
    }
  }

  setBossFocus(pos: Vector2D | null): void {
    this.bossFocusPosition = pos ? { ...pos } : null
    this.targetZoom = this.computeDesiredZoom()
  }

  setViewport(viewport: Size): void {
    this.viewport = { ...viewport }
    this.targetZoom = this.computeDesiredZoom()
    if (this.roomBounds) {
      this.zoom = Math.max(this.zoom, this.getMinCoverZoom())
      this.clampPosition()
    }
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
    if (this.roomBounds) {
      this.zoom = Math.max(this.zoom, this.getMinCoverZoom())
      this.position = clampCameraToRoom(this.position, this.viewport, this.zoom, this.roomBounds)
    }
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
