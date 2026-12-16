import type { Rect, Size, Vector2D } from '../../shared/types'

export interface ViewportBounds {
  left: number
  right: number
  top: number
  bottom: number
}

export function computeViewportBounds(
  cameraPosition: Vector2D,
  viewport: Size,
  zoom: number,
  margin = 0,
): ViewportBounds {
  const safeZoom = Math.max(0.25, zoom)
  const halfW = viewport.width / (2 * safeZoom) + margin
  const halfH = viewport.height / (2 * safeZoom) + margin
  return {
    left: cameraPosition.x - halfW,
    right: cameraPosition.x + halfW,
    top: cameraPosition.y - halfH,
    bottom: cameraPosition.y + halfH,
  }
}

export function isRectVisible(
  bounds: ViewportBounds,
  x: number,
  y: number,
  w: number,
  h: number,
  margin = 0,
): boolean {
  return (
    x + w >= bounds.left - margin &&
    x <= bounds.right + margin &&
    y + h >= bounds.top - margin &&
    y <= bounds.bottom + margin
  )
}

export function isPointVisible(
  bounds: ViewportBounds,
  x: number,
  y: number,
  margin = 0,
): boolean {
  return (
    x >= bounds.left - margin &&
    x <= bounds.right + margin &&
    y >= bounds.top - margin &&
    y <= bounds.bottom + margin
  )
}

export function getVisibleChunkRange(
  viewportBounds: ViewportBounds,
  roomBounds: Rect,
  chunkSize: number,
): { minChunkX: number; maxChunkX: number; minChunkY: number; maxChunkY: number } {
  const maxCols = Math.ceil(roomBounds.width / chunkSize) - 1
  const maxRows = Math.ceil(roomBounds.height / chunkSize) - 1

  const minChunkX = Math.max(0, Math.floor((viewportBounds.left - roomBounds.x) / chunkSize))
  const maxChunkX = Math.min(maxCols, Math.floor((viewportBounds.right - roomBounds.x) / chunkSize))
  const minChunkY = Math.max(0, Math.floor((viewportBounds.top - roomBounds.y) / chunkSize))
  const maxChunkY = Math.min(maxRows, Math.floor((viewportBounds.bottom - roomBounds.y) / chunkSize))

  return { minChunkX, maxChunkX, minChunkY, maxChunkY }
}
