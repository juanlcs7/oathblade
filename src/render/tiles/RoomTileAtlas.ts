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
      // Tábuas corridas de madeira nobre com emendas alternadas e pregos discretos
      ctx.fillStyle = theme.floorAltColor
      px(ctx, 0, 1, 16, 3)
      px(ctx, 0, 6, 16, 3)
      px(ctx, 0, 11, 16, 3)
      // Veios sutis
      ctx.fillStyle = theme.floorAccentColor
      px(ctx, 2, 2, 5, 1)
      px(ctx, 9, 7, 6, 1)
      px(ctx, 3, 12, 6, 1)

      // Frestas entre tábuas
      ctx.fillStyle = theme.floorGroutColor
      px(ctx, 0, 0, 16, 1)
      px(ctx, 0, 5, 16, 1)
      px(ctx, 0, 10, 16, 1)
      px(ctx, 0, 15, 16, 1)
      // Emendas alternadas
      px(ctx, 7, 1, 1, 4)
      px(ctx, 13, 6, 1, 4)
      px(ctx, 4, 11, 1, 4)

      // Pregos discretos nas extremidades das tábuas
      ctx.fillStyle = '#7c5a3a'
      px(ctx, 1, 2, 1, 1)
      px(ctx, 14, 7, 1, 1)
      px(ctx, 2, 12, 1, 1)

      if (variant === 1) {
        // Nó de madeira
        ctx.fillStyle = theme.floorGroutColor
        px(ctx, 10, 2, 2, 1)
        px(ctx, 9, 3, 1, 1)
        px(ctx, 12, 3, 1, 1)
        ctx.fillStyle = theme.floorAccentColor
        px(ctx, 10, 3, 2, 1)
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
      // Relva em camadas e tufos naturais
      ctx.fillStyle = theme.floorAltColor
      px(ctx, 1, 2, 4, 2)
      px(ctx, 7, 1, 3, 3)
      px(ctx, 12, 4, 3, 3)
      px(ctx, 2, 9, 5, 2)
      px(ctx, 9, 11, 4, 2)
      px(ctx, 5, 13, 3, 2)

      // Tufos mais claros e trevos
      ctx.fillStyle = theme.floorAccentColor
      px(ctx, 2, 2, 1, 1)
      px(ctx, 8, 2, 2, 1)
      px(ctx, 13, 5, 1, 2)
      px(ctx, 4, 10, 2, 1)
      px(ctx, 10, 12, 2, 1)

      // Sombras sutis de relva
      ctx.fillStyle = theme.floorGroutColor
      px(ctx, 2, 5, 1, 2)
      px(ctx, 9, 6, 1, 2)
      px(ctx, 14, 10, 1, 2)
      px(ctx, 4, 14, 1, 2)
      px(ctx, 11, 2, 1, 1)

      if (variant === 1) {
        // Flores silvestres brancas, amarelas e lilases espalhadas naturalmente
        ctx.fillStyle = '#fde047'
        px(ctx, 3, 4, 1, 1)
        px(ctx, 11, 13, 1, 1)
        ctx.fillStyle = '#f8fafc'
        px(ctx, 12, 3, 1, 1)
        px(ctx, 7, 9, 1, 1)
        ctx.fillStyle = '#c084fc'
        px(ctx, 5, 7, 1, 1)
        px(ctx, 13, 11, 1, 1)
      }
      break
    }
    case 'lake_bridge': {
      // Lajes irregulares de pedra calcária antiga encaixadas com juntas desgastadas e musgo costeiro
      ctx.fillStyle = theme.floorAltColor
      px(ctx, 1, 1, 7, 6)
      px(ctx, 9, 1, 6, 7)
      px(ctx, 1, 8, 5, 7)
      px(ctx, 7, 9, 8, 6)

      // Quina iluminada superior das lajes
      ctx.fillStyle = '#57534e'
      px(ctx, 1, 1, 7, 1)
      px(ctx, 9, 1, 6, 1)
      px(ctx, 1, 8, 5, 1)
      px(ctx, 7, 9, 8, 1)

      // Juntas desgastadas
      ctx.fillStyle = theme.floorGroutColor
      px(ctx, 0, 0, 16, 1)
      px(ctx, 0, 7, 9, 1)
      px(ctx, 7, 8, 9, 1)
      px(ctx, 0, 0, 1, 16)
      px(ctx, 8, 0, 1, 8)
      px(ctx, 6, 8, 1, 8)

      if (variant === 1) {
        // Manchas sutis de musgo úmido nas frestas e pequenas pedras soltas
        ctx.fillStyle = theme.floorAccentColor
        px(ctx, 1, 7, 4, 2)
        px(ctx, 11, 14, 4, 2)
        px(ctx, 8, 4, 2, 2)
        ctx.fillStyle = '#6b655c'
        px(ctx, 11, 4, 2, 1)
        px(ctx, 3, 12, 2, 1)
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
      // Lajes grandes de pedra calcária e ardósia nobre com juntas limpas e filetes dourados sutis
      ctx.fillStyle = theme.floorAltColor
      px(ctx, 1, 1, 14, 7)
      px(ctx, 1, 9, 7, 6)
      px(ctx, 9, 9, 6, 6)

      // Brilho chanfrado suave nas bordas superiores das lajes
      ctx.fillStyle = '#443f3a'
      px(ctx, 1, 1, 14, 1)
      px(ctx, 1, 9, 7, 1)
      px(ctx, 9, 9, 6, 1)

      // Juntas limpas
      ctx.fillStyle = theme.floorGroutColor
      px(ctx, 0, 0, 16, 1)
      px(ctx, 0, 8, 16, 1)
      px(ctx, 0, 0, 1, 16)
      px(ctx, 8, 8, 1, 8)

      // Filete dourado sutil em variantes
      if (variant === 1) {
        ctx.fillStyle = theme.floorAccentColor
        ctx.globalAlpha = 0.28
        px(ctx, 2, 7, 12, 1)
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
      // Assoalho de carvalho escolar quente com tábuas bem definidas e veios sutis
      ctx.fillStyle = theme.floorAltColor
      px(ctx, 0, 1, 8, 3)
      px(ctx, 8, 5, 8, 3)
      px(ctx, 0, 9, 8, 3)
      px(ctx, 8, 13, 8, 3)

      // Veios de madeira clara
      ctx.fillStyle = theme.floorAccentColor
      ctx.globalAlpha = 0.45
      px(ctx, 1, 2, 5, 1)
      px(ctx, 9, 6, 5, 1)
      px(ctx, 2, 10, 4, 1)
      px(ctx, 10, 14, 4, 1)
      ctx.globalAlpha = 1

      // Frestas escuras entre as tábuas
      ctx.fillStyle = theme.floorGroutColor
      px(ctx, 0, 0, 16, 1)
      px(ctx, 0, 4, 16, 1)
      px(ctx, 0, 8, 16, 1)
      px(ctx, 0, 12, 16, 1)
      px(ctx, 8, 0, 1, 16)

      if (variant === 1) {
        ctx.fillStyle = theme.floorAccentColor
        ctx.globalAlpha = 0.55
        px(ctx, 11, 2, 2, 1)
        px(ctx, 3, 14, 2, 1)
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
      // Tábuas quentes de mogno avermelhado com juntas douradas sutis e nós orgânicos
      ctx.fillStyle = theme.floorAltColor
      px(ctx, 0, 1, 16, 3)
      px(ctx, 0, 9, 16, 3)
      ctx.fillStyle = theme.floorGroutColor
      px(ctx, 0, 0, 16, 1)
      px(ctx, 0, 4, 16, 1)
      px(ctx, 0, 8, 16, 1)
      px(ctx, 0, 12, 16, 1)
      // Juntas verticais desencontradas entre tábuas de mogno
      px(ctx, variant === 0 ? 5 : 10, 0, 1, 4)
      px(ctx, variant === 0 ? 12 : 3, 4, 1, 4)
      px(ctx, variant === 0 ? 7 : 13, 8, 1, 4)
      px(ctx, variant === 0 ? 2 : 8, 12, 1, 4)
      // Filetes dourados sutis nas juntas e brilho quente (hue-shifting)
      ctx.fillStyle = theme.floorAccentColor
      ctx.globalAlpha = variant === 1 ? 0.26 : 0.14
      px(ctx, 1, 1, 5, 1)
      px(ctx, 9, 5, 4, 1)
      px(ctx, 3, 9, 5, 1)
      px(ctx, 10, 13, 4, 1)
      ctx.globalAlpha = 1
      break
    }
    case 'dorm_aethelgard': {
      // Placas polidas de mármore azul-profundo e alabastro com estrelas e linhas astrológicas
      ctx.fillStyle = theme.floorAltColor
      px(ctx, 1, 1, 14, 6)
      px(ctx, 1, 9, 6, 6)
      px(ctx, 9, 9, 6, 6)
      ctx.fillStyle = theme.floorGroutColor
      px(ctx, 0, 0, 16, 1)
      px(ctx, 0, 8, 16, 1)
      px(ctx, 0, 0, 1, 16)
      px(ctx, 8, 8, 1, 8)
      // Reflexo alabastro polido no topo das placas
      ctx.fillStyle = '#94a3b8'
      ctx.globalAlpha = 0.24
      px(ctx, 1, 1, 14, 1)
      px(ctx, 1, 9, 6, 1)
      px(ctx, 9, 9, 6, 1)
      ctx.globalAlpha = 1
      // Linhas astrológicas em bronze/prata e incrustação estelar
      if (variant === 1) {
        ctx.fillStyle = '#b45309'
        ctx.globalAlpha = 0.38
        px(ctx, 2, 4, 12, 1)
        ctx.fillStyle = theme.floorAccentColor
        ctx.globalAlpha = 0.55
        px(ctx, 7, 2, 1, 5)
        px(ctx, 5, 4, 5, 1)
        px(ctx, 12, 11, 1, 3)
        px(ctx, 11, 12, 3, 1)
        ctx.globalAlpha = 1
      }
      break
    }
    case 'dorm_viperion': {
      // Lajes irregulares de pedra úmida das masmorras com veios esmeralda
      ctx.fillStyle = theme.floorAltColor
      px(ctx, 1, 1, 9, 6)
      px(ctx, 11, 1, 4, 6)
      px(ctx, 1, 8, 5, 7)
      px(ctx, 7, 9, 8, 6)
      ctx.fillStyle = theme.floorGroutColor
      px(ctx, 0, 0, 16, 1)
      px(ctx, 0, 7, 10, 1)
      px(ctx, 6, 8, 10, 1)
      px(ctx, 10, 0, 1, 8)
      px(ctx, 6, 7, 1, 9)
      // Veios esmeralda irregulares e brilho úmido nas frestas
      ctx.fillStyle = theme.floorAccentColor
      ctx.globalAlpha = variant === 1 ? 0.4 : 0.18
      px(ctx, 3, 3, 3, 1)
      px(ctx, 5, 4, 2, 1)
      px(ctx, 9, 11, 3, 1)
      px(ctx, 11, 12, 2, 1)
      px(ctx, 2, 12, 2, 1)
      ctx.globalAlpha = 1
      break
    }
    case 'dorm_terravale': {
      // Assoalho rústico de carvalho mel alternado com ladrilhos de terracota aquecida
      ctx.fillStyle = theme.floorAltColor
      px(ctx, 1, 1, 6, 6)
      px(ctx, 9, 9, 6, 6)
      // Ladrilhos de terracota quente nos quadrantes opostos
      ctx.fillStyle = '#5c3621'
      px(ctx, 9, 1, 6, 6)
      px(ctx, 1, 9, 6, 6)
      ctx.fillStyle = theme.floorGroutColor
      px(ctx, 0, 0, 16, 1)
      px(ctx, 0, 8, 16, 1)
      px(ctx, 0, 0, 1, 16)
      px(ctx, 8, 0, 1, 16)
      // Veios de madeira mel e brilho âmbar na terracota
      ctx.fillStyle = theme.floorAccentColor
      ctx.globalAlpha = variant === 1 ? 0.32 : 0.16
      px(ctx, 2, 3, 4, 1)
      px(ctx, 10, 11, 4, 1)
      px(ctx, 10, 2, 4, 1)
      px(ctx, 2, 10, 4, 1)
      ctx.globalAlpha = 1
      break
    }
  }

  tileCache.set(key, canvas)
  return canvas
}

const BOOK_SPINE_COLORS = ['#b91c1c', '#1d4ed8', '#047857', '#d97706', '#e2e8f0', '#7e22ce'] as const

function drawLibraryBookshelfTile(ctx: CanvasRenderingContext2D): void {
  const r = (x: number, y: number, w: number, h: number, color: string) => {
    ctx.fillStyle = color
    ctx.fillRect(x, y, w, h)
  }

  // Fundo escuro interno da estante
  r(0, 0, 32, 32, '#1a0f0a')

  // Topo de madeira esculpida com moldura dourada
  r(0, 0, 32, 4, '#5c3622')
  r(0, 0, 32, 1, '#92400e')
  r(0, 3, 32, 1, '#b45309')
  for (let x = 2; x < 31; x += 5) r(x, 1, 2, 2, '#7c4a2a')

  // Montantes laterais de mogno
  r(0, 4, 2, 24, '#4a2c1d')
  r(30, 4, 2, 24, '#4a2c1d')
  r(0, 4, 1, 24, '#5c3622')

  // 3 prateleiras cheias de lombadas de livros
  const shelves = [4, 12, 20]
  let seed = 7
  const next = () => {
    seed = (seed * 1103515245 + 12345) & 0x7fffffff
    return seed
  }
  for (const sy of shelves) {
    let x = 2
    while (x < 30) {
      const width = 2 + (next() % 3)
      if (x + width > 30) break
      if (next() % 11 === 0) {
        x += 2 // pequeno vão entre os livros
        continue
      }
      const bookH = 4 + (next() % 4)
      const color = BOOK_SPINE_COLORS[next() % BOOK_SPINE_COLORS.length]
      const by = sy + (7 - bookH)
      r(x, by, width, bookH, color)
      // Realce lateral e detalhes dourados
      r(x, by, 1, bookH, 'rgba(255, 255, 255, 0.18)')
      r(x + width - 1, by, 1, bookH, 'rgba(0, 0, 0, 0.25)')
      if (next() % 3 === 0 && bookH >= 5) r(x, by + 1, width, 1, '#fbbf24')
      if (next() % 4 === 0) r(x, by + bookH - 2, width, 1, '#f59e0b')
      x += width
    }
    // Tábua da prateleira
    r(2, sy + 7, 28, 1, '#3b2415')
  }
  r(2, 11, 28, 1, '#6b3f22')
  r(2, 19, 28, 1, '#6b3f22')
  r(2, 27, 28, 1, '#6b3f22')

  // Rodapé de madeira + sombra projetada na base
  r(0, 28, 32, 3, '#3a2314')
  r(0, 28, 32, 1, '#7c4a2a')
  r(0, 31, 32, 1, 'rgba(0, 0, 0, 0.55)')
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

  if (roomId === 'library' && kind === 'pillar') {
    drawLibraryBookshelfTile(ctx)
    tileCache.set(key, canvas)
    return canvas
  }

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

  // Camada 1: Azul-abissal profundo do Lago Negro
  ctx.fillStyle = '#071324'
  ctx.fillRect(0, 0, ROOM_TILE_SIZE, ROOM_TILE_SIZE)

  // Camada 2: Azul-petróleo intermediário ondulado
  const shift = frameIndex * 5
  ctx.fillStyle = '#0d223d'
  px(ctx, 0, 1, 16, 5)
  px(ctx, (2 + shift) % 16, 7, 10, 4)
  px(ctx, (9 + shift) % 16, 12, 7, 3)

  // Camada 3: Reflexos ondulados
  ctx.fillStyle = '#183b63'
  px(ctx, (1 + shift) % 16, 2, 6, 2)
  px(ctx, (8 + shift) % 16, 6, 7, 2)
  px(ctx, (3 + shift) % 16, 11, 6, 2)
  px(ctx, (10 + shift) % 16, 14, 5, 1)

  // Camada 4: Brilhos nítidos de superfície
  ctx.fillStyle = '#38bdf8'
  ctx.globalAlpha = 0.3
  px(ctx, (3 + shift) % 16, 2, 3, 1)
  px(ctx, (10 + shift) % 16, 6, 2, 1)
  px(ctx, (5 + shift) % 16, 11, 3, 1)
  ctx.globalAlpha = 1

  tileCache.set(key, canvas)
  return canvas
}
