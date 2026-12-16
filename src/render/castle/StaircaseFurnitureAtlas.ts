import type { Vector2D } from '../../shared/types'

type OffscreenSurface = HTMLCanvasElement

function createPixelCanvas(width: number, height: number, draw: (ctx: CanvasRenderingContext2D) => void): OffscreenSurface | null {
  if (typeof document === 'undefined') return null
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  if (!ctx) return null
  ctx.imageSmoothingEnabled = false
  draw(ctx)
  return canvas
}

const spriteCache = new Map<string, OffscreenSurface | null>()

function cachedSprite(key: string, width: number, height: number, draw: (ctx: CanvasRenderingContext2D) => void): OffscreenSurface | null {
  if (spriteCache.has(key)) return spriteCache.get(key) ?? null
  const created = createPixelCanvas(width, height, draw)
  spriteCache.set(key, created)
  return created
}

export interface StaircaseAbyssCandle {
  x: number
  y: number
  phase: number
  scale: number
}

/** Velas encantadas flutuando no espaço aberto do abismo entre os patamares */
export const STAIRCASE_ABYSS_CANDLES: readonly StaircaseAbyssCandle[] = [
  { x: -248, y: -252, phase: 0.2, scale: 1.0 },
  { x: 248, y: -252, phase: 1.5, scale: 1.0 },
  { x: -252, y: 248, phase: 2.7, scale: 1.0 },
  { x: 252, y: 248, phase: 3.9, scale: 1.0 },
  { x: -195, y: -205, phase: 0.9, scale: 0.85 },
  { x: 195, y: -205, phase: 2.1, scale: 0.85 },
  { x: -195, y: 210, phase: 4.4, scale: 0.85 },
  { x: 195, y: 210, phase: 5.2, scale: 0.85 },
  { x: -295, y: -185, phase: 1.1, scale: 0.9 },
  { x: 295, y: -185, phase: 3.3, scale: 0.9 },
  { x: -290, y: 290, phase: 4.9, scale: 0.9 },
  { x: 290, y: 290, phase: 0.6, scale: 0.9 },
  { x: -230, y: -330, phase: 2.4, scale: 0.8 },
  { x: 230, y: -330, phase: 5.6, scale: 0.8 },
]

/** Posições das arandelas de tocha nas paredes das galerias */
export const STAIRCASE_SCONCE_POSITIONS: readonly { x: number; y: number; side: 'north' | 'west' | 'east' | 'south'; phase: number }[] = [
  { x: -118, y: -536, side: 'north', phase: 0.3 },
  { x: 118, y: -536, side: 'north', phase: 1.4 },
  { x: -536, y: -260, side: 'west', phase: 2.1 },
  { x: -536, y: 88, side: 'west', phase: 3.2 },
  { x: 536, y: -260, side: 'east', phase: 4.0 },
  { x: 536, y: 88, side: 'east', phase: 5.1 },
  { x: -116, y: 534, side: 'south', phase: 1.8 },
  { x: 150, y: 534, side: 'south', phase: 3.7 },
]

function getFounderStatueSprite(): OffscreenSurface | null {
  return cachedSprite('founder_statue', 28, 44, ctx => {
    // Sombra oval de contato
    ctx.fillStyle = 'rgba(10, 12, 20, 0.42)'
    ctx.fillRect(3, 38, 22, 5)
    // Pedestal de mármore esculpido
    ctx.fillStyle = '#44403c'
    ctx.fillRect(4, 30, 20, 11)
    ctx.fillStyle = '#78716c'
    ctx.fillRect(5, 31, 18, 8)
    ctx.fillStyle = '#a8a29e'
    ctx.fillRect(5, 31, 18, 2)
    ctx.fillStyle = '#d97706'
    ctx.fillRect(7, 34, 14, 2)
    // Manto de pedra clara do fundador
    ctx.fillStyle = '#64748b'
    ctx.fillRect(7, 14, 14, 17)
    ctx.fillStyle = '#94a3b8'
    ctx.fillRect(8, 14, 11, 16)
    ctx.fillStyle = '#cbd5e1'
    ctx.fillRect(9, 15, 5, 14)
    // Barba e rosto esculpido
    ctx.fillStyle = '#cbd5e1'
    ctx.fillRect(10, 8, 8, 7)
    ctx.fillStyle = '#e2e8f0'
    ctx.fillRect(11, 12, 6, 5)
    // Chapéu pontudo de pedra
    ctx.fillStyle = '#475569'
    ctx.fillRect(7, 7, 14, 2)
    ctx.fillRect(9, 4, 10, 3)
    ctx.fillRect(11, 1, 6, 3)
    // Cajado dourado na lateral direita
    ctx.fillStyle = '#b45309'
    ctx.fillRect(21, 9, 2, 22)
    ctx.fillStyle = '#fde047'
    ctx.fillRect(20, 6, 4, 4)
  })
}

function getKnightArmorSprite(): OffscreenSurface | null {
  return cachedSprite('knight_armor', 26, 42, ctx => {
    // Sombra
    ctx.fillStyle = 'rgba(10, 12, 20, 0.42)'
    ctx.fillRect(3, 36, 20, 5)
    // Pedestal de pedra
    ctx.fillStyle = '#3f3b37'
    ctx.fillRect(4, 30, 18, 9)
    ctx.fillStyle = '#6b655e'
    ctx.fillRect(5, 31, 16, 6)
    // Grevas metálicas
    ctx.fillStyle = '#475569'
    ctx.fillRect(7, 22, 4, 9)
    ctx.fillRect(14, 22, 4, 9)
    ctx.fillStyle = '#94a3b8'
    ctx.fillRect(8, 22, 2, 8)
    ctx.fillRect(15, 22, 2, 8)
    // Peitoral e ombreiras
    ctx.fillStyle = '#334155'
    ctx.fillRect(6, 12, 13, 11)
    ctx.fillStyle = '#94a3b8'
    ctx.fillRect(7, 13, 10, 9)
    ctx.fillStyle = '#e2e8f0'
    ctx.fillRect(8, 14, 4, 6)
    ctx.fillStyle = '#d97706'
    ctx.fillRect(7, 18, 11, 2)
    // Elmo com viseira e pluma bordô
    ctx.fillStyle = '#64748b'
    ctx.fillRect(8, 5, 9, 7)
    ctx.fillStyle = '#cbd5e1'
    ctx.fillRect(9, 6, 6, 5)
    ctx.fillStyle = '#0f172a'
    ctx.fillRect(10, 8, 5, 2)
    ctx.fillStyle = '#991b1b'
    ctx.fillRect(10, 2, 5, 3)
    ctx.fillStyle = '#ef4444'
    ctx.fillRect(11, 1, 3, 2)
    // Alabarda lateral
    ctx.fillStyle = '#78350f'
    ctx.fillRect(20, 8, 2, 24)
    ctx.fillStyle = '#cbd5e1'
    ctx.fillRect(19, 4, 5, 6)
    ctx.fillStyle = '#f8fafc'
    ctx.fillRect(21, 5, 2, 4)
  })
}

function getMarbleUrnSprite(variant: 'fern' | 'flame', frame: 0 | 1): OffscreenSurface | null {
  return cachedSprite(`marble_urn_${variant}_${frame}`, 22, 30, ctx => {
    // Sombra
    ctx.fillStyle = 'rgba(10, 12, 20, 0.38)'
    ctx.fillRect(3, 25, 16, 4)
    // Urna de mármore creme e bronze
    ctx.fillStyle = '#57534e'
    ctx.fillRect(6, 22, 10, 5)
    ctx.fillStyle = '#d6cab5'
    ctx.fillRect(5, 13, 12, 10)
    ctx.fillStyle = '#efe7d6'
    ctx.fillRect(6, 14, 5, 8)
    ctx.fillStyle = '#b45309'
    ctx.fillRect(4, 12, 14, 3)
    ctx.fillStyle = '#f59e0b'
    ctx.fillRect(5, 12, 12, 1)

    if (variant === 'fern') {
      // Samambaia exuberante
      ctx.fillStyle = '#14532d'
      ctx.fillRect(4, 6, 14, 6)
      ctx.fillStyle = '#16a34a'
      ctx.fillRect(3, 5, 7, 5)
      ctx.fillRect(12, 5, 7, 5)
      ctx.fillRect(7, 2, 8, 6)
      ctx.fillStyle = '#4ade80'
      ctx.fillRect(8, 3, 4, 3)
      ctx.fillRect(4, 6, 3, 2)
      ctx.fillRect(15, 6, 3, 2)
    } else {
      // Chama azul arcana animada
      const shift = frame === 0 ? 0 : 1
      ctx.fillStyle = '#0284c7'
      ctx.fillRect(7, 5 - shift, 8, 7 + shift)
      ctx.fillStyle = '#38bdf8'
      ctx.fillRect(8, 3 - shift, 6, 8 + shift)
      ctx.fillStyle = '#e0f2fe'
      ctx.fillRect(10, 5, 2, 5)
    }
  })
}

function getStoneBenchSprite(vertical: boolean): OffscreenSurface | null {
  if (vertical) {
    return cachedSprite('stone_bench_v', 18, 44, ctx => {
      ctx.fillStyle = 'rgba(10, 12, 20, 0.36)'
      ctx.fillRect(3, 4, 14, 40)
      ctx.fillStyle = '#57534e'
      ctx.fillRect(2, 2, 14, 40)
      ctx.fillStyle = '#cfc3ad'
      ctx.fillRect(3, 3, 12, 38)
      ctx.fillStyle = '#eae2d2'
      ctx.fillRect(4, 4, 4, 36)
      // Almofada bordô central
      ctx.fillStyle = '#7f1d1d'
      ctx.fillRect(5, 8, 8, 28)
      ctx.fillStyle = '#b91c1c'
      ctx.fillRect(6, 9, 5, 26)
      ctx.fillStyle = '#d97706'
      ctx.fillRect(5, 8, 8, 2)
      ctx.fillRect(5, 34, 8, 2)
    })
  }
  return cachedSprite('stone_bench_h', 44, 18, ctx => {
    ctx.fillStyle = 'rgba(10, 12, 20, 0.36)'
    ctx.fillRect(4, 4, 40, 14)
    ctx.fillStyle = '#57534e'
    ctx.fillRect(2, 2, 40, 14)
    ctx.fillStyle = '#cfc3ad'
    ctx.fillRect(3, 3, 38, 12)
    ctx.fillStyle = '#eae2d2'
    ctx.fillRect(4, 4, 36, 4)
    ctx.fillStyle = '#7f1d1d'
    ctx.fillRect(8, 5, 28, 8)
    ctx.fillStyle = '#b91c1c'
    ctx.fillRect(9, 6, 26, 5)
    ctx.fillStyle = '#d97706'
    ctx.fillRect(8, 5, 2, 8)
    ctx.fillRect(34, 5, 2, 8)
  })
}

function getWallSconceSprite(frame: 0 | 1): OffscreenSurface | null {
  return cachedSprite(`wall_sconce_${frame}`, 16, 22, ctx => {
    // Suporte de ferro e bronze
    ctx.fillStyle = '#44403c'
    ctx.fillRect(6, 12, 4, 8)
    ctx.fillStyle = '#b45309'
    ctx.fillRect(5, 10, 6, 3)
    ctx.fillStyle = '#f59e0b'
    ctx.fillRect(6, 11, 4, 2)
    // Chama animada
    const h = frame === 0 ? 8 : 7
    const ox = frame === 0 ? 0 : 1
    ctx.fillStyle = '#ea580c'
    ctx.fillRect(5 + ox, 10 - h, 6, h)
    ctx.fillStyle = '#fbbf24'
    ctx.fillRect(6 + ox, 11 - h, 4, h - 1)
    ctx.fillStyle = '#fef9c3'
    ctx.fillRect(7, 8, 2, 3)
  })
}

/**
 * Desenha um Retrato Mágico Animado em moldura dourada ornamentada.
 * O personagem pintado se mexe, acena e acompanha o bruxo com o olhar.
 */
export function drawAnimatedMagicPortrait(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  vertical: boolean,
  variant: number,
  timeSec: number,
  wizardPosition?: Vector2D,
): void {
  const robeColors = ['#991b1b', '#1d4ed8', '#047857', '#6b21a8', '#b45309', '#0f766e']
  const hairColors = ['#e2e8f0', '#5c3a21', '#1e1b18', '#9a3412', '#d9a441', '#475569']
  const bgColors = ['#1e293b', '#271e36', '#1b2e2a', '#2e1d1d']
  const robe = robeColors[variant % robeColors.length]
  const hair = hairColors[variant % hairColors.length]
  const bg = bgColors[variant % bgColors.length]
  const sway = Math.round(Math.sin(timeSec * 1.7 + variant * 1.9))
  const wave = Math.sin(timeSec * 2.9 + variant * 2.3) > 0.35
  const blink = Math.floor(timeSec * 2.2 + variant * 3) % 9 === 0

  let lookX = 0
  if (wizardPosition) {
    const dx = wizardPosition.x - x
    lookX = dx > 45 ? 1 : dx < -45 ? -1 : 0
  }

  ctx.save()
  ctx.imageSmoothingEnabled = false
  ctx.translate(x, y)
  if (vertical) ctx.rotate(Math.PI / 2)

  // Sombra atrás da moldura
  ctx.fillStyle = 'rgba(4, 6, 14, 0.55)'
  ctx.fillRect(-23, -11, 46, 26)

  // Moldura dourada ornamentada com cantoneiras
  ctx.fillStyle = '#78350f'
  ctx.fillRect(-22, -13, 44, 26)
  ctx.fillStyle = '#d97706'
  ctx.fillRect(-20, -11, 40, 22)
  ctx.fillStyle = '#fde68a'
  ctx.fillRect(-21, -12, 4, 4)
  ctx.fillRect(17, -12, 4, 4)
  ctx.fillRect(-21, 8, 4, 4)
  ctx.fillRect(17, 8, 4, 4)

  // Tela da pintura
  ctx.fillStyle = bg
  ctx.fillRect(-16, -8, 32, 16)

  // Busto animado do bruxo pintado
  ctx.fillStyle = robe
  ctx.fillRect(-8 + sway, 1, 16, 7)
  ctx.fillStyle = '#fde68a'
  ctx.fillRect(-1 + sway, 2, 2, 5)
  // Rosto
  ctx.fillStyle = '#f1c27d'
  ctx.fillRect(-4 + sway, -5, 8, 6)
  // Cabelo ou chapéu
  ctx.fillStyle = hair
  ctx.fillRect(-5 + sway, -7, 10, 3)
  ctx.fillRect(-5 + sway, -4, 2, 3)
  ctx.fillRect(3 + sway, -4, 2, 3)
  // Olhos que piscam e acompanham o jogador
  if (!blink) {
    ctx.fillStyle = '#0f172a'
    ctx.fillRect(-2 + sway + lookX, -3, 1, 2)
    ctx.fillRect(1 + sway + lookX, -3, 1, 2)
  }
  // Mão/varinha acenando
  if (wave) {
    ctx.fillStyle = '#f1c27d'
    ctx.fillRect(8 + sway, -3, 3, 3)
    ctx.fillStyle = '#fde047'
    ctx.fillRect(10 + sway, -6, 2, 3)
  }

  ctx.restore()
}

/**
 * Renderiza estátuas, armaduras, urnas, bancos, arandelas e retratos mágicos
 * nas margens livres das galerias da Escadaria Monumental (sem obstruir corredores nem portais).
 */
export function drawStaircaseGalleryDecor(
  ctx: CanvasRenderingContext2D,
  timeSec: number,
  wizardPosition?: Vector2D,
): void {
  const animFrame = (Math.floor(timeSec * 4.5) % 2) as 0 | 1
  const statue = getFounderStatueSprite()
  const armor = getKnightArmorSprite()
  const fernUrn = getMarbleUrnSprite('fern', animFrame)
  const flameUrn = getMarbleUrnSprite('flame', animFrame)
  const benchV = getStoneBenchSprite(true)
  const benchH = getStoneBenchSprite(false)
  const sconce = getWallSconceSprite(animFrame)

  ctx.save()
  ctx.imageSmoothingEnabled = false

  // 1. Estátuas de Fundadores & Armaduras nas galerias Oeste, Leste, Norte e Sul
  const statues: Array<{ x: number; y: number; kind: 'statue' | 'armor' }> = [
    // Galeria Oeste (x: -560..-350, y: -450..160)
    { x: -536, y: -225, kind: 'statue' },
    { x: -536, y: 105, kind: 'armor' },
    // Galeria Leste (x: 350..560, y: -450..160)
    { x: 508, y: -225, kind: 'statue' },
    { x: 510, y: 105, kind: 'armor' },
    // Patamar Norte (x: -160..160, y: -560..-350)
    { x: -146, y: -534, kind: 'armor' },
    { x: 120, y: -534, kind: 'armor' },
    // Patamar Sul (x: -160..420, y: 350..560)
    { x: -146, y: 492, kind: 'statue' },
    { x: 146, y: 492, kind: 'armor' },
  ]
  for (const s of statues) {
    const spr = s.kind === 'statue' ? statue : armor
    if (spr) ctx.drawImage(spr, s.x, s.y)
  }

  // 2. Urnas de Mármore com Samambaias e Chamas Azuis nos cantos seguros
  const urns: Array<{ x: number; y: number; kind: 'fern' | 'flame' }> = [
    // Cantos do Patamar Central (-160..160, -160..160)
    { x: -142, y: -144, kind: 'flame' },
    { x: 120, y: -144, kind: 'flame' },
    { x: -142, y: 112, kind: 'flame' },
    { x: 120, y: 112, kind: 'flame' },
    // Cantos das galerias laterais
    { x: -392, y: -432, kind: 'fern' },
    { x: -392, y: 118, kind: 'fern' },
    { x: 370, y: -432, kind: 'fern' },
    { x: 370, y: 118, kind: 'fern' },
    // Patamar Sul (lado leste)
    { x: 382, y: 372, kind: 'flame' },
    { x: 382, y: 496, kind: 'fern' },
  ]
  for (const u of urns) {
    const spr = u.kind === 'fern' ? fernUrn : flameUrn
    if (spr) ctx.drawImage(spr, u.x, u.y)
  }

  // 3. Bancos de Pedra Esculpida encostados em trechos livres
  if (benchV) {
    ctx.drawImage(benchV, -536, -158)
    ctx.drawImage(benchV, 518, -158)
  }
  if (benchH) {
    ctx.drawImage(benchH, 108, 372)
  }

  // 4. Arandelas de Tocha nas paredes
  if (sconce) {
    for (const sc of STAIRCASE_SCONCE_POSITIONS) {
      ctx.drawImage(sconce, Math.round(sc.x - 8), Math.round(sc.y - 11))
    }
  }

  // 5. Galeria de Retratos Mágicos Animados nas paredes externas
  drawAnimatedMagicPortrait(ctx, -104, -544, false, 0, timeSec, wizardPosition)
  drawAnimatedMagicPortrait(ctx, 104, -544, false, 1, timeSec, wizardPosition)
  drawAnimatedMagicPortrait(ctx, 544, -225, true, 2, timeSec, wizardPosition)
  drawAnimatedMagicPortrait(ctx, 544, 72, true, 3, timeSec, wizardPosition)
  drawAnimatedMagicPortrait(ctx, -544, -225, true, 4, timeSec, wizardPosition)
  drawAnimatedMagicPortrait(ctx, -544, 72, true, 5, timeSec, wizardPosition)

  ctx.restore()
}
