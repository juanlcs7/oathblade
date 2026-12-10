import type { RoomId } from '../../core/world/RoomTypes'
import { getRoomVisualTheme } from './RoomThemeConfig'

export const ROOM_TILE_SIZE = 32
const GRID = 16
const PIXEL = ROOM_TILE_SIZE / GRID

const tileCache = new Map<string, HTMLCanvasElement>()

export function pickFloorTileVariant(tileX: number, tileY: number): 0 | 1 {
  return Math.abs(tileX * 31 + tileY * 17) % 7 === 0 ? 1 : 0
}

function createTileCanvas(): { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D } | null {
  if (typeof document === 'undefined') return null
  const canvas = document.createElement('canvas')
  canvas.width = ROOM_TILE_SIZE
  canvas.height = ROOM_TILE_SIZE
  const ctx = canvas.getContext('2d')
  if (!ctx) return null
  ctx.imageSmoothingEnabled = false
  return { canvas, ctx }
}

function px(ctx: CanvasRenderingContext2D, x: number, y: number, w = 1, h = 1) {
  ctx.fillRect(x * PIXEL, y * PIXEL, w * PIXEL, h * PIXEL)
}

export function getRoomFloorTile(roomId: RoomId, variant: 0 | 1): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null
  const key = `floor_${roomId}_${variant}`
  const cached = tileCache.get(key)
  if (cached) return cached

  const target = createTileCanvas()
  if (!target) return null
  const { canvas, ctx } = target
  const theme = getRoomVisualTheme(roomId)

  // Base fill
  ctx.fillStyle = theme.floorBaseColor
  ctx.fillRect(0, 0, ROOM_TILE_SIZE, ROOM_TILE_SIZE)

  switch (theme.floorStyle) {
    case 'cobblestone': {
      ctx.fillStyle = theme.floorAltColor
      px(ctx, 1, 1, 6, 6)
      px(ctx, 9, 1, 6, 6)
      px(ctx, 0, 9, 3, 6)
      px(ctx, 5, 9, 6, 6)
      px(ctx, 13, 9, 3, 6)

      ctx.fillStyle = theme.floorGroutColor
      px(ctx, 0, 0, 16, 1)
      px(ctx, 0, 8, 16, 1)
      px(ctx, 8, 0, 1, 8)
      px(ctx, 4, 8, 1, 8)
      px(ctx, 12, 8, 1, 8)

      if (variant === 1) {
        ctx.fillStyle = theme.floorAccentColor
        px(ctx, 2, 2, 2, 1)
        px(ctx, 3, 3, 1, 2)
        px(ctx, 9, 11, 2, 1)
        ctx.fillStyle = theme.floorGroutColor
        px(ctx, 10, 4, 2, 1)
        px(ctx, 11, 5, 1, 2)
      }
      break
    }
    case 'duel_marble': {
      ctx.fillStyle = theme.floorAltColor
      px(ctx, 0, 0, 8, 8)
      px(ctx, 8, 8, 8, 8)

      ctx.fillStyle = theme.floorGroutColor
      px(ctx, 0, 0, 16, 1)
      px(ctx, 0, 0, 1, 16)
      px(ctx, 8, 0, 1, 16)
      px(ctx, 0, 8, 16, 1)

      if (variant === 1) {
        ctx.fillStyle = theme.floorAccentColor
        px(ctx, 7, 7, 2, 2)
        ctx.fillStyle = theme.floorGroutColor
        px(ctx, 2, 3, 2, 1)
        px(ctx, 11, 12, 3, 1)
      }
      break
    }
    case 'workshop_wood': {
      ctx.fillStyle = theme.floorAltColor
      px(ctx, 0, 1, 16, 3)
      px(ctx, 0, 9, 16, 3)

      ctx.fillStyle = theme.floorGroutColor
      px(ctx, 0, 0, 16, 1)
      px(ctx, 0, 4, 16, 1)
      px(ctx, 0, 8, 16, 1)
      px(ctx, 0, 12, 16, 1)
      px(ctx, 6, 0, 1, 4)
      px(ctx, 12, 4, 1, 4)
      px(ctx, 3, 8, 1, 4)
      px(ctx, 10, 12, 1, 4)

      if (variant === 1) {
        ctx.fillStyle = theme.floorGroutColor
        px(ctx, 9, 2, 2, 1)
        px(ctx, 7, 10, 2, 1)
        ctx.fillStyle = theme.floorAccentColor
        px(ctx, 5, 1, 1, 1)
        px(ctx, 11, 5, 1, 1)
      }
      break
    }
    case 'library_carpet': {
      ctx.fillStyle = theme.floorGroutColor
      px(ctx, 0, 0, 16, 1)
      px(ctx, 0, 5, 16, 1)
      px(ctx, 0, 10, 16, 1)
      px(ctx, 7, 0, 1, 5)
      px(ctx, 13, 5, 1, 5)
      px(ctx, 4, 10, 1, 6)

      if (variant === 1) {
        ctx.fillStyle = theme.floorAccentColor
        px(ctx, 2, 2, 1, 1)
        px(ctx, 11, 12, 2, 1)
      }
      break
    }
    case 'obsidian_runic': {
      ctx.fillStyle = theme.floorAltColor
      px(ctx, 1, 1, 14, 14)

      ctx.fillStyle = theme.floorGroutColor
      px(ctx, 0, 0, 16, 1)
      px(ctx, 0, 0, 1, 16)
      px(ctx, 0, 15, 16, 1)
      px(ctx, 15, 0, 1, 16)

      if (variant === 1) {
        ctx.fillStyle = theme.floorAccentColor
        px(ctx, 7, 4, 2, 1)
        px(ctx, 6, 5, 1, 2)
        px(ctx, 9, 5, 1, 2)
        px(ctx, 7, 7, 2, 1)
        px(ctx, 7, 9, 2, 3)
      }
      break
    }
    case 'emerald_sanctum': {
      ctx.fillStyle = theme.floorAltColor
      px(ctx, 1, 1, 6, 14)
      px(ctx, 9, 1, 6, 14)

      ctx.fillStyle = theme.floorGroutColor
      px(ctx, 0, 0, 16, 1)
      px(ctx, 8, 0, 1, 16)
      px(ctx, 0, 8, 16, 1)

      if (variant === 1) {
        ctx.fillStyle = theme.floorAccentColor
        px(ctx, 2, 3, 2, 1)
        px(ctx, 4, 4, 2, 1)
        px(ctx, 10, 11, 3, 1)
        px(ctx, 12, 12, 1, 2)
      }
      break
    }
    case 'meadow_grass': {
      ctx.fillStyle = theme.floorAltColor
      px(ctx, 1, 2, 3, 2)
      px(ctx, 7, 1, 2, 3)
      px(ctx, 12, 4, 3, 2)
      px(ctx, 3, 9, 4, 2)
      px(ctx, 10, 11, 3, 2)
      px(ctx, 6, 13, 2, 2)

      ctx.fillStyle = theme.floorGroutColor
      px(ctx, 2, 5, 1, 2)
      px(ctx, 9, 6, 1, 2)
      px(ctx, 14, 10, 1, 2)
      px(ctx, 4, 14, 1, 2)

      if (variant === 1) {
        // Pequenas flores silvestres
        ctx.fillStyle = '#fde047'
        px(ctx, 3, 4, 1, 1)
        px(ctx, 11, 12, 1, 1)
        ctx.fillStyle = theme.floorAccentColor
        px(ctx, 12, 3, 1, 1)
        px(ctx, 7, 9, 1, 1)
        ctx.fillStyle = '#f8fafc'
        px(ctx, 8, 9, 1, 1)
      }
      break
    }
    case 'lake_bridge': {
      ctx.fillStyle = theme.floorAltColor
      px(ctx, 1, 1, 6, 6)
      px(ctx, 9, 1, 6, 6)
      px(ctx, 1, 9, 6, 6)
      px(ctx, 9, 9, 6, 6)

      ctx.fillStyle = theme.floorGroutColor
      px(ctx, 0, 0, 16, 1)
      px(ctx, 0, 8, 16, 1)
      px(ctx, 0, 0, 1, 16)
      px(ctx, 8, 0, 1, 16)

      if (variant === 1) {
        ctx.fillStyle = theme.floorGroutColor
        px(ctx, 3, 3, 2, 1)
        px(ctx, 11, 12, 2, 1)
        ctx.fillStyle = '#2d475e'
        px(ctx, 2, 11, 2, 1)
      }
      break
    }
    case 'greenhouse_soil': {
      ctx.fillStyle = theme.floorAltColor
      px(ctx, 1, 1, 14, 6)
      px(ctx, 1, 9, 14, 6)

      ctx.fillStyle = theme.floorGroutColor
      px(ctx, 0, 0, 16, 1)
      px(ctx, 0, 8, 16, 1)
      px(ctx, 7, 0, 1, 8)
      px(ctx, 12, 8, 1, 8)

      if (variant === 1) {
        ctx.fillStyle = theme.floorAccentColor
        px(ctx, 3, 3, 1, 1)
        px(ctx, 4, 4, 1, 1)
        ctx.fillStyle = '#3f2f24'
        px(ctx, 10, 11, 2, 2)
      }
      break
    }
    case 'great_hall_flagstone': {
      ctx.fillStyle = theme.floorAltColor
      px(ctx, 1, 1, 14, 6)
      px(ctx, 1, 9, 6, 6)
      px(ctx, 9, 9, 6, 6)

      ctx.fillStyle = theme.floorGroutColor
      px(ctx, 0, 0, 16, 1)
      px(ctx, 0, 8, 16, 1)
      px(ctx, 0, 0, 1, 16)
      px(ctx, 8, 8, 1, 8)

      if (variant === 1) {
        ctx.fillStyle = theme.floorAccentColor
        ctx.globalAlpha = 0.35
        px(ctx, 7, 3, 2, 2)
        ctx.globalAlpha = 1
      }
      break
    }
    case 'staircase_marble': {
      ctx.fillStyle = theme.floorAltColor
      px(ctx, 0, 0, 8, 8)
      px(ctx, 8, 8, 8, 8)

      ctx.fillStyle = theme.floorGroutColor
      px(ctx, 0, 0, 16, 1)
      px(ctx, 0, 8, 16, 1)
      px(ctx, 8, 0, 1, 16)

      if (variant === 1) {
        ctx.fillStyle = theme.floorAccentColor
        ctx.globalAlpha = 0.28
        px(ctx, 2, 2, 3, 1)
        px(ctx, 11, 11, 3, 1)
        ctx.globalAlpha = 1
      }
      break
    }
    case 'classroom_parquet': {
      ctx.fillStyle = theme.floorAltColor
      px(ctx, 0, 0, 8, 4)
      px(ctx, 8, 4, 8, 4)
      px(ctx, 0, 8, 8, 4)
      px(ctx, 8, 12, 8, 4)

      ctx.fillStyle = theme.floorGroutColor
      px(ctx, 0, 0, 16, 1)
      px(ctx, 0, 4, 16, 1)
      px(ctx, 0, 8, 16, 1)
      px(ctx, 0, 12, 16, 1)
      px(ctx, 8, 0, 1, 16)

      if (variant === 1) {
        ctx.fillStyle = theme.floorAccentColor
        ctx.globalAlpha = 0.25
        px(ctx, 3, 2, 2, 1)
        px(ctx, 11, 10, 2, 1)
        ctx.globalAlpha = 1
      }
      break
    }
    case 'dungeon_cobble': {
      ctx.fillStyle = theme.floorAltColor
      px(ctx, 1, 1, 5, 5)
      px(ctx, 8, 1, 7, 5)
      px(ctx, 1, 8, 7, 7)
      px(ctx, 10, 8, 5, 7)

      ctx.fillStyle = theme.floorGroutColor
      px(ctx, 0, 0, 16, 1)
      px(ctx, 0, 7, 16, 1)
      px(ctx, 7, 0, 1, 7)
      px(ctx, 9, 7, 1, 9)

      if (variant === 1) {
        // Reflexo úmido / musgo esmeralda de masmorra
        ctx.fillStyle = theme.floorAccentColor
        ctx.globalAlpha = 0.35
        px(ctx, 3, 10, 2, 1)
        px(ctx, 11, 3, 2, 1)
        ctx.globalAlpha = 1
      }
      break
    }
    case 'dorm_ignisval': {
      ctx.fillStyle = theme.floorAltColor
      px(ctx, 0, 1, 16, 3)
      px(ctx, 0, 9, 16, 3)
      ctx.fillStyle = theme.floorGroutColor
      px(ctx, 0, 0, 16, 1)
      px(ctx, 0, 4, 16, 1)
      px(ctx, 0, 8, 16, 1)
      px(ctx, 0, 12, 16, 1)
      if (variant === 1) {
        ctx.fillStyle = theme.floorAccentColor
        ctx.globalAlpha = 0.3
        px(ctx, 6, 2, 2, 1)
        px(ctx, 11, 10, 2, 1)
        ctx.globalAlpha = 1
      }
      break
    }
    case 'dorm_aethelgard': {
      ctx.fillStyle = theme.floorAltColor
      px(ctx, 1, 1, 6, 6)
      px(ctx, 9, 9, 6, 6)
      ctx.fillStyle = theme.floorGroutColor
      px(ctx, 0, 0, 16, 1)
      px(ctx, 0, 8, 16, 1)
      px(ctx, 8, 0, 1, 16)
      if (variant === 1) {
        ctx.fillStyle = theme.floorAccentColor
        ctx.globalAlpha = 0.35
        px(ctx, 3, 3, 1, 1)
        px(ctx, 12, 12, 1, 1)
        ctx.globalAlpha = 1
      }
      break
    }
    case 'dorm_viperion': {
      ctx.fillStyle = theme.floorAltColor
      px(ctx, 1, 1, 14, 6)
      px(ctx, 1, 9, 14, 6)
      ctx.fillStyle = theme.floorGroutColor
      px(ctx, 0, 0, 16, 1)
      px(ctx, 0, 8, 16, 1)
      px(ctx, 8, 0, 1, 8)
      if (variant === 1) {
        // Reflexo submerso esmeralda
        ctx.fillStyle = theme.floorAccentColor
        ctx.globalAlpha = 0.35
        px(ctx, 2, 4, 3, 1)
        px(ctx, 10, 12, 3, 1)
        ctx.globalAlpha = 1
      }
      break
    }
    case 'dorm_terravale': {
      ctx.fillStyle = theme.floorAltColor
      px(ctx, 1, 1, 6, 6)
      px(ctx, 9, 1, 6, 6)
      px(ctx, 1, 9, 6, 6)
      px(ctx, 9, 9, 6, 6)
      ctx.fillStyle = theme.floorGroutColor
      px(ctx, 0, 0, 16, 1)
      px(ctx, 0, 8, 16, 1)
      px(ctx, 8, 0, 1, 16)
      if (variant === 1) {
        ctx.fillStyle = theme.floorAccentColor
        ctx.globalAlpha = 0.32
        px(ctx, 4, 4, 2, 1)
        px(ctx, 11, 11, 2, 1)
        ctx.globalAlpha = 1
      }
      break
    }
  }

  tileCache.set(key, canvas)
  return canvas
}

export function getRoomWallTile(
  roomId: RoomId,
  kind: 'perimeter' | 'pillar',
): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null
  const key = `wall_${roomId}_${kind}`
  const cached = tileCache.get(key)
  if (cached) return cached

  const target = createTileCanvas()
  if (!target) return null
  const { canvas, ctx } = target
  const theme = getRoomVisualTheme(roomId)

  // Topo da parede / pilar (0..9)
  ctx.fillStyle = theme.wallTopColor
  px(ctx, 0, 0, 16, 10)

  // Borda iluminada superior
  ctx.fillStyle = theme.wallTrimColor
  px(ctx, 0, 0, 16, 1)
  px(ctx, 0, 9, 16, 1)

  // Textura sutil no topo
  ctx.fillStyle = theme.floorGroutColor
  px(ctx, 8, 1, 1, 8)
  px(ctx, 0, 5, 8, 1)
  px(ctx, 9, 3, 7, 1)

  // Face frontal sombreada 2.5D (10..15)
  ctx.fillStyle = theme.wallFaceColor
  px(ctx, 0, 10, 16, 6)

  ctx.fillStyle = theme.floorGroutColor
  px(ctx, 0, 15, 16, 1)
  px(ctx, 4, 10, 1, 5)
  px(ctx, 12, 10, 1, 5)
  px(ctx, 0, 13, 16, 1)

  if (kind === 'pillar') {
    // Relevo ornamental nos pilares e estantes
    ctx.fillStyle = theme.wallTrimColor
    px(ctx, 0, 0, 1, 10)
    px(ctx, 15, 0, 1, 10)
    ctx.fillStyle = theme.arenaBorderColor
    px(ctx, 6, 3, 4, 4)
    ctx.fillStyle = theme.wallTopColor
    px(ctx, 7, 4, 2, 2)
  }

  tileCache.set(key, canvas)
  return canvas
}

export function getAnimatedWaterTile(frameIndex: 0 | 1 | 2): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null
  const key = `water_black_lake_${frameIndex}`
  const cached = tileCache.get(key)
  if (cached) return cached

  const target = createTileCanvas()
  if (!target) return null
  const { canvas, ctx } = target

  // Base azul-abissal do Lago Negro
  ctx.fillStyle = '#0b192c'
  ctx.fillRect(0, 0, ROOM_TILE_SIZE, ROOM_TILE_SIZE)

  // Camada intermediária ondulada
  const shift = frameIndex * 5
  ctx.fillStyle = '#132a46'
  px(ctx, (1 + shift) % 16, 2, 6, 2)
  px(ctx, (8 + shift) % 16, 6, 7, 2)
  px(ctx, (3 + shift) % 16, 11, 6, 2)
  px(ctx, (10 + shift) % 16, 14, 5, 1)

  // Reflexos horizontais sutis
  ctx.fillStyle = '#1e3a5f'
  px(ctx, (2 + shift) % 16, 3, 4, 1)
  px(ctx, (9 + shift) % 16, 7, 4, 1)
  px(ctx, (4 + shift) % 16, 12, 3, 1)

  // Pequeno brilho prateado/ciano animado
  ctx.fillStyle = '#38bdf8'
  ctx.globalAlpha = 0.25
  px(ctx, (4 + shift) % 16, 3, 2, 1)
  px(ctx, (11 + shift) % 16, 12, 2, 1)
  ctx.globalAlpha = 1

  tileCache.set(key, canvas)
  return canvas
}
