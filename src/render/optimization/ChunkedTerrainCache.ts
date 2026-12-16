import { BRUMA_ALTA_WALK_IN_BUILDINGS } from '../../core/world/BrumaAltaWorld'
import type { RoomDefinition, RoomId } from '../../core/world/RoomTypes'
import type { Size, Vector2D } from '../../shared/types'
import { computeViewportBounds, getVisibleChunkRange } from './ViewportCuller'

export const TERRAIN_CHUNK_SIZE = 512

const chunkCache = new Map<string, HTMLCanvasElement>()

export function shouldUseChunkedTerrain(room: RoomDefinition): boolean {
  return room.id === 'bruma_alta_valley'
}

export function clearTerrainChunkCache(): void {
  chunkCache.clear()
}

function hash2D(x: number, y: number): number {
  const n = Math.imul(x, 374761393) + Math.imul(y, 668265263)
  return ((n ^ (n >>> 13)) >>> 0) % 100
}

/** Calcula o Y central da estrada sinuosa de paralelepípedos em Bruma-Alta */
function getRoadCenterY(worldX: number): number {
  if (worldX < -680) {
    return Math.sin((worldX + 2200) * 0.0028) * 95
  }
  if (worldX < 980) {
    return Math.sin((worldX + 680) * 0.0022) * 55
  }
  return 0
}

function isOnBrumaCobbleRoad(wx: number, wy: number): boolean {
  // Praça Central de Bruma-Alta (calçamento amplo em torno do coreto/poço)
  if (wx >= -540 && wx <= 640 && wy >= -270 && wy <= 240) {
    return true
  }
  // Estrada principal vindo dos portões do Castelo até a Praça
  const mainY = getRoadCenterY(wx)
  if (wx <= 1180 && Math.abs(wy - mainY) <= 78) {
    return true
  }
  // Ramificação Sul-Leste para a Estalagem do Javali Caolho
  if (wx >= 880 && wx <= 1260 && wy >= 0 && wy <= 340) {
    const branchX = 980 + (wy / 340) * 240
    if (Math.abs(wx - branchX) <= 68) return true
  }
  // Ramificação Norte-Leste subindo para a Mansão Uivante
  if (wx >= 960 && wx <= 1820 && wy >= -450 && wy <= 40) {
    const t = (wx - 960) / 860
    const trailY = -t * 410
    if (Math.abs(wy - trailY) <= 56) return true
  }
  return false
}

function buildBrumaAltaChunk(
  roomId: RoomId,
  worldOriginX: number,
  worldOriginY: number,
  chunkX: number,
  chunkY: number,
): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null
  const key = `${roomId}:${chunkX}:${chunkY}`
  const existing = chunkCache.get(key)
  if (existing) return existing

  const canvas = document.createElement('canvas')
  canvas.width = TERRAIN_CHUNK_SIZE
  canvas.height = TERRAIN_CHUNK_SIZE
  const ctx = canvas.getContext('2d')
  if (!ctx) return null
  ctx.imageSmoothingEnabled = false

  const startWx = worldOriginX + chunkX * TERRAIN_CHUNK_SIZE
  const startWy = worldOriginY + chunkY * TERRAIN_CHUNK_SIZE
  const step = 16

  for (let ly = 0; ly < TERRAIN_CHUNK_SIZE; ly += step) {
    const wy = startWy + ly
    for (let lx = 0; lx < TERRAIN_CHUNK_SIZE; lx += step) {
      const wx = startWx + lx
      const h = hash2D(wx >> 4, wy >> 4)

      if (isOnBrumaCobbleRoad(wx, wy)) {
        // Paralelepípedos medievais com juntas frias e manchas de geada
        ctx.fillStyle = h < 35 ? '#3b4659' : h < 72 ? '#475569' : '#334155'
        ctx.fillRect(lx, ly, step, step)
        ctx.fillStyle = '#1e293b'
        ctx.fillRect(lx, ly, step, 1)
        ctx.fillRect(lx + (h % 8), ly, 1, step)
        if (h > 82) {
          // Neve acumulada nas frestas dos paralelepípedos
          ctx.fillStyle = 'rgba(226, 232, 240, 0.32)'
          ctx.fillRect(lx + 2, ly + 2, 5, 3)
        }
      } else {
        // Neve fresca e gramado escocês coberto de geada (azul-ardósia frio -> branco-neve)
        ctx.fillStyle = h < 30 ? '#1b2b3e' : h < 62 ? '#23364d' : h < 85 ? '#2d435e' : '#cbd5e1'
        ctx.fillRect(lx, ly, step, step)
        if (h >= 55 && h < 85) {
          // Bancos de neve suaves
          ctx.fillStyle = 'rgba(219, 234, 254, 0.28)'
          ctx.fillRect(lx + 2, ly + 3, 10, 7)
        } else if (h < 18) {
          // Tufos de relva hibernada / pedrinhas
          ctx.fillStyle = '#143026'
          ctx.fillRect(lx + 4, ly + 6, 4, 3)
        }
      }
    }
  }

  // Pré-renderiza o assoalho quente de carvalho dentro dos 4 edifícios walk-in que cruzam este chunk
  for (const b of BRUMA_ALTA_WALK_IN_BUILDINGS) {
    const r = b.bounds
    if (
      r.x + r.width < startWx ||
      r.x > startWx + TERRAIN_CHUNK_SIZE ||
      r.y + r.height < startWy ||
      r.y > startWy + TERRAIN_CHUNK_SIZE
    ) {
      continue
    }
    const rx = r.x - startWx
    const ry = r.y - startWy
    ctx.fillStyle = '#3b2416'
    ctx.fillRect(rx, ry, r.width, r.height)
    ctx.fillStyle = '#4d301d'
    for (let py = 0; py < r.height; py += 12) {
      ctx.fillRect(rx + 2, ry + py, r.width - 4, 9)
    }
    ctx.fillStyle = '#24150c'
    for (let py = 0; py < r.height; py += 12) {
      ctx.fillRect(rx, ry + py + 9, r.width, 2)
    }
  }

  chunkCache.set(key, canvas)
  return canvas
}

/**
 * Desenha apenas os chunks 512×512 que intersectam a viewport atual da câmera.
 */
export function drawVisibleTerrainChunks(
  ctx: CanvasRenderingContext2D,
  room: RoomDefinition,
  cameraPosition: Vector2D,
  viewport: Size,
  zoom: number,
): boolean {
  if (!shouldUseChunkedTerrain(room)) return false

  const roomBounds = {
    x: -room.size.width / 2,
    y: -room.size.height / 2,
    width: room.size.width,
    height: room.size.height,
  }
  const vpBounds = computeViewportBounds(cameraPosition, viewport, zoom, 64)
  const { minChunkX, maxChunkX, minChunkY, maxChunkY } = getVisibleChunkRange(
    vpBounds,
    roomBounds,
    TERRAIN_CHUNK_SIZE,
  )

  ctx.save()
  ctx.beginPath()
  ctx.rect(roomBounds.x, roomBounds.y, roomBounds.width, roomBounds.height)
  ctx.clip()
  ctx.imageSmoothingEnabled = false

  for (let cy = minChunkY; cy <= maxChunkY; cy++) {
    for (let cx = minChunkX; cx <= maxChunkX; cx++) {
      const chunk = buildBrumaAltaChunk(room.id, roomBounds.x, roomBounds.y, cx, cy)
      if (!chunk) continue
      const wx = roomBounds.x + cx * TERRAIN_CHUNK_SIZE
      const wy = roomBounds.y + cy * TERRAIN_CHUNK_SIZE
      ctx.drawImage(chunk, wx, wy)
    }
  }

  ctx.restore()
  return true
}
