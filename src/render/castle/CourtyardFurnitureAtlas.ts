import { ACADEMY_HOUSES, type AcademyHouseId } from '../../core/character/HouseSystem'
import {
  COURTYARD_BANNERS,
  COURTYARD_BEDS,
  COURTYARD_BENCHES,
  COURTYARD_LANTERNS,
  COURTYARD_TREES,
} from './CourtyardLayout'

const cache = new Map<string, HTMLCanvasElement>()

function buildSprite(
  key: string,
  width: number,
  height: number,
  draw: (c: CanvasRenderingContext2D) => void,
): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null
  const hit = cache.get(key)
  if (hit) return hit
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const c = canvas.getContext('2d')
  if (!c) return null
  c.imageSmoothingEnabled = false
  draw(c)
  cache.set(key, canvas)
  return canvas
}

function rect(c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, color: string) {
  c.fillStyle = color
  c.fillRect(x, y, w, h)
}

function disc(c: CanvasRenderingContext2D, cx: number, cy: number, r: number, color: string) {
  c.fillStyle = color
  for (let dy = -r; dy <= r; dy++) {
    const half = Math.floor(Math.sqrt(r * r - dy * dy))
    c.fillRect(Math.round(cx - half), Math.round(cy + dy), half * 2 + 1, 1)
  }
}

/** Octógono preenchido por linhas; `a` = meia-largura. */
function octagon(c: CanvasRenderingContext2D, cx: number, cy: number, a: number, color: string) {
  const cut = Math.round(a * 0.4142)
  c.fillStyle = color
  for (let dy = -a; dy <= a; dy++) {
    const over = Math.max(0, Math.abs(dy) - (a - cut))
    const half = a - over
    c.fillRect(cx - half, cy + dy, half * 2, 1)
  }
}

function rng(seed: number) {
  let s = seed * 2654435761 >>> 0
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0
    return s / 4294967296
  }
}

export function getPavingTile(): HTMLCanvasElement | null {
  return buildSprite('courtyard_paving', 32, 32, c => {
    rect(c, 0, 0, 32, 32, '#8b8472')
    rect(c, 0, 0, 32, 1, '#6a6455')
    rect(c, 0, 16, 32, 1, '#6a6455')
    rect(c, 0, 0, 1, 16, '#6a6455')
    rect(c, 16, 16, 1, 16, '#6a6455')
    rect(c, 1, 1, 30, 1, '#9d9582')
    rect(c, 1, 17, 30, 1, '#9d9582')
    for (const [x, y] of [[6, 6], [22, 10], [10, 24], [26, 27], [4, 20]]) rect(c, x, y, 2, 1, '#7a7362')
    rect(c, 12, 3, 1, 1, '#4d5e3c')
    rect(c, 28, 19, 1, 1, '#4d5e3c')
  })
}

/** Praça octogonal (420x420) com mosaico solar dourado. */
export function getPlazaSprite(): HTMLCanvasElement | null {
  return buildSprite('courtyard_plaza', 420, 420, c => {
    const m = 210
    octagon(c, m, m, 210, '#4d4739')
    octagon(c, m, m, 206, '#7d7664')
    octagon(c, m, m, 196, '#9a927f')
    octagon(c, m, m, 160, '#887f6c')
    octagon(c, m, m, 154, '#a39a86')
    disc(c, m, m, 112, '#6d5a2c')
    disc(c, m, m, 108, '#caa04a')
    disc(c, m, m, 96, '#a67c2f')
    // Raios solares
    for (let i = 0; i < 16; i++) {
      const a = (i * Math.PI) / 8
      const long = i % 2 === 0
      for (let r = 40; r < (long ? 148 : 128); r++) {
        const px = Math.round(m + Math.cos(a) * r)
        const py = Math.round(m + Math.sin(a) * r)
        const w = Math.max(1, Math.round((long ? 4 : 3) * (1 - r / 190)))
        rect(c, px - w, py - w, w * 2, w * 2, long ? '#e8b95a' : '#d4a24c')
      }
    }
    disc(c, m, m, 56, '#caa04a')
    disc(c, m, m, 50, '#8a6a28')
    disc(c, m, m, 44, '#e8b95a')
    // Pavimentação radial discreta fora do sol
    for (let i = 0; i < 24; i++) {
      const a = (i * Math.PI) / 12 + 0.13
      for (let r = 160; r < 196; r += 2) {
        rect(c, Math.round(m + Math.cos(a) * r), Math.round(m + Math.sin(a) * r), 1, 1, '#6a6455')
      }
    }
  })
}

/** Bacia octogonal 2.5D da Fonte (120x120); a água animada é desenhada em tempo real. */
export function getFountainBasinSprite(): HTMLCanvasElement | null {
  return buildSprite('courtyard_fountain_basin', 120, 120, c => {
    octagon(c, 60, 64, 58, '#3d3a33')
    octagon(c, 60, 60, 58, '#b3ac9a')
    octagon(c, 60, 60, 54, '#8f8877')
    octagon(c, 60, 60, 48, '#6e695b')
    octagon(c, 60, 60, 44, '#1c5d86')
    rect(c, 10, 14, 100, 2, '#d3ccb8')
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4 + Math.PI / 8
      rect(c, Math.round(60 + Math.cos(a) * 52) - 1, Math.round(60 + Math.sin(a) * 52) - 1, 3, 3, '#d3ccb8')
    }
  })
}

/** Escultura de coruja de pedra vertendo água (28x40). */
export function getOwlStatueSprite(): HTMLCanvasElement | null {
  return buildSprite('courtyard_owl', 28, 40, c => {
    rect(c, 6, 32, 16, 6, '#6e695b')
    rect(c, 6, 32, 16, 1, '#a39a86')
    rect(c, 8, 12, 12, 20, '#a8a08c')
    rect(c, 8, 12, 2, 20, '#c8c0aa')
    rect(c, 18, 12, 2, 20, '#7e7767')
    rect(c, 5, 16, 4, 14, '#8f8877')
    rect(c, 19, 16, 4, 14, '#8f8877')
    rect(c, 8, 5, 12, 9, '#b8b09a')
    rect(c, 8, 3, 3, 3, '#a8a08c')
    rect(c, 17, 3, 3, 3, '#a8a08c')
    rect(c, 10, 8, 3, 3, '#fbbf24')
    rect(c, 15, 8, 3, 3, '#fbbf24')
    rect(c, 11, 9, 1, 1, '#1f1b16')
    rect(c, 16, 9, 1, 1, '#1f1b16')
    rect(c, 13, 11, 2, 3, '#d97706')
    for (const y of [18, 22, 26]) rect(c, 11, y, 6, 1, '#8f8877')
  })
}

export function getFlowerBedSprite(seed: number): HTMLCanvasElement | null {
  return buildSprite(`courtyard_bed_${seed}`, 160, 104, c => {
    const rand = rng(seed)
    rect(c, 0, 0, 160, 104, '#4a463f')
    rect(c, 0, 0, 160, 5, '#948b79')
    rect(c, 0, 0, 5, 104, '#7a7364')
    rect(c, 0, 99, 160, 5, '#37342d')
    rect(c, 155, 0, 5, 104, '#37342d')
    rect(c, 5, 5, 150, 94, '#6b6557')
    rect(c, 9, 9, 142, 86, '#3b2a1c')
    const greens = ['#1f5a30', '#2f7d43', '#4a9a52']
    for (let i = 0; i < 60; i++) {
      disc(c, 12 + Math.floor(rand() * 136), 12 + Math.floor(rand() * 80), 4 + Math.floor(rand() * 5), greens[Math.floor(rand() * 3)])
    }
    const blooms = ['#be123c', '#a78bfa', '#f59e0b', '#f8fafc', '#f472b6']
    for (let i = 0; i < 44; i++) {
      const x = 14 + Math.floor(rand() * 130)
      const y = 14 + Math.floor(rand() * 74)
      const color = blooms[Math.floor(rand() * blooms.length)]
      rect(c, x, y, 3, 3, color)
      rect(c, x + 1, y + 1, 1, 1, '#fde047')
      if (rand() > 0.5) rect(c, x + 4, y + 2, 2, 2, color)
    }
  })
}

export function getOrnamentalTreeSprite(seed: number): HTMLCanvasElement | null {
  return buildSprite(`courtyard_tree_${seed}`, 96, 104, c => {
    const rand = rng(seed)
    rect(c, 43, 84, 10, 16, '#3f2918')
    rect(c, 43, 84, 3, 16, '#5c3b22')
    disc(c, 48, 52, 42, '#103019')
    disc(c, 48, 50, 38, '#14391f')
    const layers: [string, number, number, number][] = [
      ['#1f5a30', 36, 30, 26],
      ['#1f5a30', 62, 36, 24],
      ['#1f5a30', 46, 62, 24],
      ['#2f7d43', 38, 34, 20],
      ['#2f7d43', 58, 38, 18],
      ['#2f7d43', 44, 56, 16],
      ['#4a9a52', 36, 28, 11],
      ['#4a9a52', 54, 30, 9],
      ['#6dbd6b', 33, 25, 5],
    ]
    for (const [color, x, y, r] of layers) disc(c, x, y, r, color)
    for (let i = 0; i < 70; i++) {
      const x = 12 + Math.floor(rand() * 72)
      const y = 12 + Math.floor(rand() * 66)
      if (Math.hypot(x - 48, y - 50) > 38) continue
      rect(c, x, y, 2, 1, rand() > 0.5 ? '#6dbd6b' : '#0d2a16')
    }
  })
}

function drawHouseEmblem(c: CanvasRenderingContext2D, houseId: AcademyHouseId, color: string) {
  switch (houseId) {
    case 'ignisval':
      rect(c, 14, 22, 2, 3, color)
      rect(c, 13, 25, 4, 4, color)
      rect(c, 12, 29, 6, 6, color)
      rect(c, 14, 35, 2, 2, color)
      rect(c, 14, 30, 2, 4, '#fff7d6')
      break
    case 'aethelgard':
      rect(c, 14, 22, 2, 14, color)
      rect(c, 9, 28, 12, 2, color)
      for (let i = 1; i <= 4; i++) {
        rect(c, 15 + i, 29 - i, 1, 1, color)
        rect(c, 14 - i, 29 - i, 1, 1, color)
        rect(c, 15 + i, 29 + i, 1, 1, color)
        rect(c, 14 - i, 29 + i, 1, 1, color)
      }
      break
    case 'viperion':
      rect(c, 11, 22, 8, 2, color)
      rect(c, 10, 24, 2, 4, color)
      rect(c, 11, 28, 8, 2, color)
      rect(c, 18, 30, 2, 4, color)
      rect(c, 10, 34, 9, 2, color)
      break
    case 'terravale':
      for (let i = 0; i < 7; i++) {
        const w = i < 4 ? i * 2 + 2 : (6 - i) * 2 + 2
        rect(c, 15 - w / 2, 22 + i * 2, w, 2, color)
      }
      rect(c, 14, 26, 2, 4, '#27272a')
      break
  }
}

export function getHouseBannerSprite(houseId: AcademyHouseId): HTMLCanvasElement | null {
  const house = ACADEMY_HOUSES[houseId]
  return buildSprite(`courtyard_banner_${houseId}`, 30, 98, c => {
    rect(c, 0, 0, 30, 4, '#5c3b22')
    rect(c, 0, 0, 30, 1, '#a16c36')
    rect(c, 0, 0, 3, 5, '#d4a24c')
    rect(c, 27, 0, 3, 5, '#d4a24c')
    rect(c, 3, 4, 24, 78, house.primaryColor)
    rect(c, 3, 4, 3, 78, 'rgba(255,255,255,0.12)')
    rect(c, 24, 4, 3, 78, 'rgba(0,0,0,0.25)')
    rect(c, 3, 4, 24, 2, house.secondaryColor)
    rect(c, 3, 4, 2, 78, house.secondaryColor)
    rect(c, 25, 4, 2, 78, house.secondaryColor)
    // Flâmula bifurcada
    for (let k = 0; k < 14; k++) {
      const w = Math.max(0, 12 - k)
      rect(c, 3, 82 + k, w + 1, 1, house.primaryColor)
      rect(c, 27 - w - 1, 82 + k, w + 1, 1, house.primaryColor)
      rect(c, 3, 82 + k, 2, 1, house.secondaryColor)
      rect(c, 25, 82 + k, 2, 1, house.secondaryColor)
    }
    rect(c, 7, 12, 16, 2, house.secondaryColor)
    drawHouseEmblem(c, houseId, house.secondaryColor)
    rect(c, 7, 64, 16, 2, house.secondaryColor)
  })
}

export function getStoneBenchSprite(): HTMLCanvasElement | null {
  return buildSprite('courtyard_bench', 56, 22, c => {
    rect(c, 2, 4, 52, 12, '#9a927f')
    rect(c, 2, 4, 52, 2, '#c8c0aa')
    rect(c, 2, 14, 52, 4, '#5a5447')
    rect(c, 0, 2, 8, 18, '#7a7364')
    rect(c, 0, 2, 8, 2, '#a39a86')
    rect(c, 48, 2, 8, 18, '#7a7364')
    rect(c, 48, 2, 8, 2, '#a39a86')
    rect(c, 8, 8, 40, 1, '#85806f')
    rect(c, 0, 19, 56, 3, 'rgba(0,0,0,0.25)')
  })
}

export function getIronLanternSprite(frame: 0 | 1): HTMLCanvasElement | null {
  return buildSprite(`courtyard_lantern_${frame}`, 14, 34, c => {
    rect(c, 3, 28, 8, 5, '#2b2b30')
    rect(c, 4, 28, 6, 1, '#4b4b54')
    rect(c, 6, 11, 2, 17, '#1c1c20')
    rect(c, 2, 0, 10, 2, '#2b2b30')
    rect(c, 3, 2, 8, 10, '#2b2b30')
    rect(c, 4, 3, 6, 8, frame === 0 ? '#f59e0b' : '#fbbf24')
    rect(c, 5, 4, 3, 5, '#fde68a')
    rect(c, 6, 5, 1, 3, '#fffbe6')
  })
}

function drawPathStrip(
  ctx: CanvasRenderingContext2D,
  pattern: CanvasPattern | null,
  x: number,
  y: number,
  w: number,
  h: number,
) {
  ctx.fillStyle = '#5c564a'
  ctx.fillRect(x - 4, y - 4, w + 8, h + 8)
  ctx.fillStyle = pattern ?? '#8b8472'
  ctx.fillRect(x, y, w, h)
}

function contactShadow(ctx: CanvasRenderingContext2D, cx: number, cy: number, rx: number, ry: number) {
  ctx.fillStyle = 'rgba(6, 8, 6, 0.34)'
  ctx.beginPath()
  ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2)
  ctx.fill()
}

function blit(ctx: CanvasRenderingContext2D, sprite: HTMLCanvasElement | null, x: number, y: number) {
  if (!sprite) return
  ctx.drawImage(sprite, Math.round(x), Math.round(y))
}

/** Calçamento cruzado, praça solar, canteiros, árvores, bancos, lanternas e estandartes. */
export function renderCourtyardScenery(
  ctx: CanvasRenderingContext2D,
  timeSec: number,
  roomTop: number,
): void {
  ctx.save()
  ctx.imageSmoothingEnabled = false
  const tile = getPavingTile()
  const pattern = tile ? ctx.createPattern(tile, 'repeat') : null

  // Caminhos principais ligando os portais à praça + anéis de circulação
  drawPathStrip(ctx, pattern, -56, -560, 112, 1120)
  drawPathStrip(ctx, pattern, -776, -56, 1552, 112)
  for (const cx of [-384, 384]) drawPathStrip(ctx, pattern, cx - 40, -560, 80, 330)
  drawPathStrip(ctx, pattern, -384, -278, 768, 56)
  drawPathStrip(ctx, pattern, -456, 222, 80, 338)
  drawPathStrip(ctx, pattern, 588, 222, 80, 338)
  drawPathStrip(ctx, pattern, -416, 222, 1044, 56)

  // Praça octogonal com mosaico solar
  blit(ctx, getPlazaSprite(), -210, -210)

  // Canteiros floridos com borda de pedra talhada
  for (const bed of COURTYARD_BEDS) {
    contactShadow(ctx, bed.x + 84, bed.y + 100, 82, 9)
    blit(ctx, getFlowerBedSprite(bed.seed), bed.x, bed.y)
  }

  // Bancos de pedra
  const bench = getStoneBenchSprite()
  for (const b of COURTYARD_BENCHES) {
    if (b.orientation === 'horizontal') {
      blit(ctx, bench, b.x, b.y)
    } else if (bench) {
      ctx.save()
      ctx.translate(b.x + 11, b.y + 28)
      ctx.rotate(Math.PI / 2)
      ctx.drawImage(bench, -28, -11)
      ctx.restore()
    }
  }

  // Lanternas de ferro forjado
  const flicker = (Math.floor(timeSec * 6) % 2) as 0 | 1
  for (const [i, l] of COURTYARD_LANTERNS.entries()) {
    contactShadow(ctx, l.x, l.y + 2, 8, 3)
    blit(ctx, getIronLanternSprite(((flicker + i) % 2) as 0 | 1), l.x - 7, l.y - 32)
  }

  // Árvores ornamentais
  for (const t of COURTYARD_TREES) {
    contactShadow(ctx, t.x + 8, t.y + 46, 42, 14)
    blit(ctx, getOrnamentalTreeSprite(t.seed), t.x - 48, t.y - 52)
  }

  // Estandartes longos das 4 Casas pendurados no claustro norte
  for (const banner of COURTYARD_BANNERS) {
    const sway = Math.round(Math.sin(timeSec * 1.4 + banner.x) * 1)
    contactShadow(ctx, banner.x + 4, roomTop + 108, 12, 3)
    blit(ctx, getHouseBannerSprite(banner.houseId), banner.x - 15 + sway, roomTop + 18)
  }

  ctx.restore()
}

/** Fonte Arcana Monumental: bacia 2.5D, água animada, ondulações e jato da coruja. Centro em (0,0). */
export function drawArcaneFountain(ctx: CanvasRenderingContext2D, timeSec: number): void {
  ctx.save()
  ctx.imageSmoothingEnabled = false
  contactShadow(ctx, 6, 8, 66, 52)
  blit(ctx, getFountainBasinSprite(), -60, -60)

  // Água: superfície clara com faixas animadas dentro da bacia octogonal
  ctx.save()
  ctx.beginPath()
  ctx.arc(0, 0, 42, 0, Math.PI * 2)
  ctx.clip()
  const water = ctx.createRadialGradient(-8, -10, 4, 0, 0, 46)
  water.addColorStop(0, '#6fc7e8')
  water.addColorStop(0.6, '#2c8bb8')
  water.addColorStop(1, '#1c5d86')
  ctx.fillStyle = water
  ctx.fillRect(-46, -46, 92, 92)
  // Ondulações concêntricas
  for (let i = 0; i < 4; i++) {
    const phase = (timeSec * 0.55 + i / 4) % 1
    ctx.strokeStyle = `rgba(224, 247, 255, ${(0.55 * (1 - phase)).toFixed(3)})`
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.arc(0, 6, 12 + phase * 30, 0, Math.PI * 2)
    ctx.stroke()
  }
  // Brilhos pixelados deslizando
  ctx.fillStyle = 'rgba(255, 255, 255, 0.55)'
  for (let i = 0; i < 9; i++) {
    const a = timeSec * 0.4 + i * 0.7
    ctx.fillRect(Math.round(Math.cos(a) * (14 + (i % 3) * 9)), Math.round(Math.sin(a * 1.2) * (12 + (i % 4) * 7)), 3, 1)
  }
  ctx.restore()

  // Pedestal e coruja central
  ctx.fillStyle = 'rgba(8, 20, 32, 0.4)'
  ctx.beginPath()
  ctx.ellipse(4, 8, 16, 9, 0, 0, Math.PI * 2)
  ctx.fill()
  blit(ctx, getOwlStatueSprite(), -14, -40)

  // Jato de água caindo do bico
  ctx.fillStyle = 'rgba(190, 235, 255, 0.85)'
  for (let i = 0; i < 10; i++) {
    const p = (timeSec * 0.9 + i / 10) % 1
    const dir = i % 2 === 0 ? 1 : -1
    const spread = (0.35 + (i % 5) * 0.14) * dir
    const x = spread * p * 56
    const y = -26 + (p * p) * 62 - p * 14
    ctx.fillRect(Math.round(x - 1), Math.round(y), 2, 2)
  }
  ctx.restore()
}
