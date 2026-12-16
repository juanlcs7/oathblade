import { ACADEMY_HOUSES, type AcademyHouseId } from '../../core/character/HouseSystem'
import type { RoomDefinition } from '../../core/world/RoomTypes'
import type { Rect } from '../../shared/types'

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

/** Centros dos 4 braseiros acesos no topo dos pilares internos de 'dueling_club' */
export const DUELING_CLUB_PILLAR_BRAZIERS: readonly { x: number; y: number; phase: number }[] = [
  { x: -224, y: -144, phase: 0.2 },
  { x: 224, y: -144, phase: 1.4 },
  { x: -224, y: 144, phase: 2.6 },
  { x: 224, y: 144, phase: 3.8 },
]

/** Posições das arandelas de tocha nas paredes de 'dueling_club' */
export const DUELING_CLUB_SCONCES: readonly { x: number; y: number; phase: number }[] = [
  { x: -420, y: -392, phase: 0.4 },
  { x: -210, y: -392, phase: 1.2 },
  { x: 0, y: -392, phase: 2.0 },
  { x: 210, y: -392, phase: 2.9 },
  { x: 420, y: -392, phase: 3.7 },
  { x: -530, y: -140, phase: 1.5 },
  { x: -530, y: 140, phase: 2.7 },
  { x: 530, y: -140, phase: 3.9 },
  { x: 530, y: 140, phase: 4.8 },
]

function getHouseBannerSprite(houseId: AcademyHouseId): OffscreenSurface | null {
  return cachedSprite(`duel_banner_${houseId}`, 32, 46, ctx => {
    const house = ACADEMY_HOUSES[houseId]
    // Sombra
    ctx.fillStyle = 'rgba(4, 6, 14, 0.45)'
    ctx.fillRect(5, 6, 24, 38)
    // Haste dourada superior
    ctx.fillStyle = '#92400e'
    ctx.fillRect(2, 2, 28, 4)
    ctx.fillStyle = '#fbbf24'
    ctx.fillRect(1, 1, 4, 6)
    ctx.fillRect(27, 1, 4, 6)
    ctx.fillRect(4, 3, 24, 2)
    // Tecido principal com ponta em V
    ctx.fillStyle = house.primaryColor
    ctx.fillRect(5, 6, 22, 30)
    ctx.fillRect(8, 36, 16, 4)
    ctx.fillRect(11, 40, 10, 3)
    ctx.fillRect(14, 43, 4, 2)
    // Borda dourada/prata da Casa
    ctx.fillStyle = house.secondaryColor
    ctx.fillRect(5, 6, 22, 2)
    ctx.fillRect(5, 6, 2, 30)
    ctx.fillRect(25, 6, 2, 30)
    // Brasão geométrico central
    ctx.fillStyle = '#0f172a'
    ctx.fillRect(10, 14, 12, 13)
    ctx.fillStyle = house.secondaryColor
    ctx.fillRect(11, 15, 10, 11)
    ctx.fillStyle = house.primaryColor
    ctx.fillRect(13, 17, 6, 7)
    ctx.fillStyle = '#fef3c7'
    ctx.fillRect(15, 19, 2, 3)
  })
}

function getWandRackSprite(): OffscreenSurface | null {
  return cachedSprite('duel_wand_rack', 46, 26, ctx => {
    ctx.fillStyle = 'rgba(6, 9, 16, 0.45)'
    ctx.fillRect(2, 20, 42, 5)
    // Moldura de carvalho
    ctx.fillStyle = '#3b2416'
    ctx.fillRect(3, 4, 40, 18)
    ctx.fillStyle = '#5c3822'
    ctx.fillRect(5, 6, 36, 14)
    ctx.fillStyle = '#b45309'
    ctx.fillRect(5, 6, 36, 2)
    // 5 varinhas de treino apoiadas
    const wandColors = ['#a87544', '#7c3f2c', '#2b2f3c', '#8d754c', '#9f9482']
    const tipColors = ['#f59e0b', '#38bdf8', '#ef4444', '#10b981', '#a855f7']
    for (let i = 0; i < 5; i++) {
      const wx = 9 + i * 7
      ctx.fillStyle = wandColors[i]
      ctx.fillRect(wx, 8, 2, 11)
      ctx.fillStyle = tipColors[i]
      ctx.fillRect(wx, 7, 2, 2)
    }
  })
}

function getArenaTrophyCaseSprite(): OffscreenSurface | null {
  return cachedSprite('duel_trophy_case', 40, 32, ctx => {
    ctx.fillStyle = 'rgba(6, 9, 16, 0.45)'
    ctx.fillRect(3, 26, 34, 5)
    // Pedestal de carvalho e ouro
    ctx.fillStyle = '#3b2416'
    ctx.fillRect(4, 16, 32, 12)
    ctx.fillStyle = '#6b4226'
    ctx.fillRect(6, 18, 28, 8)
    ctx.fillStyle = '#d97706'
    ctx.fillRect(4, 16, 32, 2)
    // Taça dourada da Copa de Duelos
    ctx.fillStyle = '#b45309'
    ctx.fillRect(14, 14, 12, 3)
    ctx.fillRect(18, 10, 4, 5)
    ctx.fillStyle = '#f59e0b'
    ctx.fillRect(13, 4, 14, 7)
    ctx.fillStyle = '#fde047'
    ctx.fillRect(15, 5, 10, 5)
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(16, 5, 3, 2)
    // Alças laterais da taça
    ctx.fillStyle = '#fbbf24'
    ctx.fillRect(11, 5, 2, 4)
    ctx.fillRect(27, 5, 2, 4)
    // Escudos rúnicos menores ao lado
    ctx.fillStyle = '#475569'
    ctx.fillRect(6, 10, 5, 6)
    ctx.fillRect(29, 10, 5, 6)
    ctx.fillStyle = '#fbbf24'
    ctx.fillRect(7, 11, 3, 4)
    ctx.fillRect(30, 11, 3, 4)
  })
}

function getSpectatorBleacherSprite(side: 'left' | 'right'): OffscreenSurface | null {
  return cachedSprite(`duel_bleacher_${side}`, 78, 210, ctx => {
    const houseColors = ['#991b1b', '#1d4ed8', '#047857', '#b45309']
    // Sombra base
    ctx.fillStyle = 'rgba(4, 6, 14, 0.48)'
    ctx.fillRect(4, 4, 72, 204)
    // Dois degraus de arquibancada de carvalho escuro
    ctx.fillStyle = '#332014'
    ctx.fillRect(2, 2, 74, 206)
    ctx.fillStyle = '#4c301e'
    ctx.fillRect(4, 4, 34, 202)
    ctx.fillStyle = '#5f3d26'
    ctx.fillRect(40, 4, 34, 202)
    // Friso divisório entre fileiras
    ctx.fillStyle = '#24150c'
    ctx.fillRect(38, 4, 2, 202)
    // Almofadas nas cores das 4 Casas ao longo dos bancos
    for (let i = 0; i < 4; i++) {
      const cy = 14 + i * 48
      ctx.fillStyle = houseColors[i]
      ctx.fillRect(10, cy, 20, 36)
      ctx.fillRect(46, cy, 20, 36)
      ctx.fillStyle = '#fde68a'
      ctx.fillRect(10, cy, 20, 2)
      ctx.fillRect(46, cy, 20, 2)
    }
    // Cordão dourado na frente da arquibancada (voltado para o centro)
    const ropeX = side === 'left' ? 72 : 4
    ctx.fillStyle = '#d97706'
    ctx.fillRect(ropeX, 6, 2, 198)
    for (let py = 8; py <= 200; py += 48) {
      ctx.fillStyle = '#fbbf24'
      ctx.fillRect(ropeX - 2, py, 6, 6)
      ctx.fillStyle = '#fef08a'
      ctx.fillRect(ropeX - 1, py + 1, 2, 2)
    }
  })
}

function getWallSconceSprite(frame: 0 | 1): OffscreenSurface | null {
  return cachedSprite(`duel_sconce_${frame}`, 14, 20, ctx => {
    ctx.fillStyle = '#44403c'
    ctx.fillRect(5, 11, 4, 7)
    ctx.fillStyle = '#d97706'
    ctx.fillRect(4, 9, 6, 3)
    const h = frame === 0 ? 7 : 6
    ctx.fillStyle = '#ea580c'
    ctx.fillRect(4, 9 - h, 6, h)
    ctx.fillStyle = '#fbbf24'
    ctx.fillRect(5, 10 - h, 4, h - 1)
    ctx.fillStyle = '#fef9c3'
    ctx.fillRect(6, 7, 2, 2)
  })
}

/**
 * Desenha o Tablado Cerimonial Elevado (Passarela de Duelo 2.5D) no centro da sala.
 */
function drawCeremonialDuelingStage(ctx: CanvasRenderingContext2D, timeSec: number) {
  const sx = -172
  const sy = -96
  const sw = 344
  const sh = 192

  ctx.save()
  ctx.imageSmoothingEnabled = false

  // Sombra profunda 2.5D lançada pelo tablado elevado
  ctx.fillStyle = 'rgba(4, 6, 14, 0.58)'
  ctx.fillRect(sx + 6, sy + 12, sw, sh + 4)

  // Degraus laterais de acesso (oeste e leste)
  for (const stepSide of [-1, 1]) {
    const baseX = stepSide < 0 ? sx - 18 : sx + sw
    ctx.fillStyle = '#3f3a36'
    ctx.fillRect(baseX, -38, 18, 76)
    ctx.fillStyle = '#78716c'
    ctx.fillRect(baseX + (stepSide < 0 ? 6 : 2), -34, 10, 68)
    ctx.fillStyle = '#a89b84'
    ctx.fillRect(baseX + (stepSide < 0 ? 12 : 2), -30, 5, 60)
  }

  // Face vertical 2.5D de pedra esculpida na borda sul do tablado
  ctx.fillStyle = '#292524'
  ctx.fillRect(sx, sy + sh - 2, sw, 10)
  ctx.fillStyle = '#57534e'
  ctx.fillRect(sx + 2, sy + sh, sw - 4, 5)

  // Base de mármore escuro e carvalho polido
  ctx.fillStyle = '#3f3a36'
  ctx.fillRect(sx, sy, sw, sh)
  ctx.fillStyle = '#4a3324'
  ctx.fillRect(sx + 8, sy + 8, sw - 16, sh - 16)

  // Tábuas horizontais sutis de carvalho nobre
  for (let ty = sy + 12; ty < sy + sh - 10; ty += 16) {
    ctx.fillStyle = ((ty - sy) / 16) % 2 === 0 ? '#553b2a' : '#463022'
    ctx.fillRect(sx + 10, ty, sw - 20, 14)
    ctx.fillStyle = 'rgba(20, 12, 8, 0.35)'
    ctx.fillRect(sx + 10, ty + 14, sw - 20, 2)
  }

  // Moldura dupla em ouro velho
  ctx.fillStyle = '#b45309'
  ctx.fillRect(sx + 6, sy + 6, sw - 12, 3)
  ctx.fillRect(sx + 6, sy + sh - 9, sw - 12, 3)
  ctx.fillRect(sx + 6, sy + 6, 3, sh - 12)
  ctx.fillRect(sx + sw - 9, sy + 6, 3, sh - 12)

  ctx.fillStyle = '#fbbf24'
  ctx.fillRect(sx + 12, sy + 12, sw - 24, 2)
  ctx.fillRect(sx + 12, sy + sh - 14, sw - 24, 2)
  ctx.fillRect(sx + 12, sy + 12, 2, sh - 24)
  ctx.fillRect(sx + sw - 14, sy + 12, 2, sh - 24)

  // Linha divisória central e marcas de posição dos dois duelistas (esquerda e direita)
  ctx.fillStyle = 'rgba(251, 191, 36, 0.35)'
  ctx.fillRect(-1, sy + 16, 2, sh - 32)
  for (const duelX of [-108, 108]) {
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.72)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.arc(duelX, 0, 22, 0, Math.PI * 2)
    ctx.stroke()
    ctx.fillStyle = duelX < 0 ? 'rgba(56, 189, 248, 0.16)' : 'rgba(239, 68, 68, 0.16)'
    ctx.beginPath()
    ctx.arc(duelX, 0, 18, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = '#fde68a'
    ctx.fillRect(duelX - 2, -6, 4, 12)
    ctx.fillRect(duelX - 6, -2, 12, 4)
  }

  // Brasão Arcano Central em dourado, esmeralda e safira
  const pulse = 0.7 + 0.3 * Math.sin(timeSec * 2.2)
  ctx.fillStyle = '#1e293b'
  ctx.beginPath()
  ctx.arc(0, 0, 48, 0, Math.PI * 2)
  ctx.fill()

  ctx.strokeStyle = '#d97706'
  ctx.lineWidth = 3
  ctx.beginPath()
  ctx.arc(0, 0, 46, 0, Math.PI * 2)
  ctx.stroke()

  ctx.strokeStyle = `rgba(253, 224, 71, ${pulse.toFixed(2)})`
  ctx.lineWidth = 1.5
  ctx.beginPath()
  ctx.arc(0, 0, 34, 0, Math.PI * 2)
  ctx.stroke()

  // Quadrantes coloridos discretos no brasão central (ouro, esmeralda, safira, carmesim)
  ctx.fillStyle = 'rgba(153, 27, 27, 0.55)'
  ctx.fillRect(-20, -20, 18, 18)
  ctx.fillStyle = 'rgba(29, 78, 216, 0.55)'
  ctx.fillRect(2, -20, 18, 18)
  ctx.fillStyle = 'rgba(4, 120, 87, 0.55)'
  ctx.fillRect(-20, 2, 18, 18)
  ctx.fillStyle = 'rgba(180, 83, 9, 0.55)'
  ctx.fillRect(2, 2, 18, 18)

  // Cruz dourada e varinhas cruzadas estilizadas no centro
  ctx.fillStyle = '#fbbf24'
  ctx.fillRect(-2, -24, 4, 48)
  ctx.fillRect(-24, -2, 48, 4)
  ctx.fillStyle = '#fef08a'
  ctx.fillRect(-4, -4, 8, 8)

  ctx.restore()
}

/**
 * Renderiza um dos 4 Pilares Monumentais de Pedra e Ouro com Braseiro Aceso no topo.
 */
export function renderDuelingClubPillar(
  ctx: CanvasRenderingContext2D,
  bounds: Rect,
  timeSec: number,
): void {
  const { x, y, width, height } = bounds
  const cx = x + width / 2
  const cy = y + height / 2
  const flick = Math.sin(timeSec * 8 + x * 0.05)

  ctx.save()
  ctx.imageSmoothingEnabled = false

  // Sombra 2.5D do pilar no piso
  ctx.fillStyle = 'rgba(4, 6, 14, 0.62)'
  ctx.fillRect(x + 6, y + 10, width, height)

  // Base chanfrada de pedra escura
  ctx.fillStyle = '#292524'
  ctx.fillRect(x, y, width, height)
  ctx.fillStyle = '#44403c'
  ctx.fillRect(x + 3, y + 3, width - 6, height - 6)
  // Corpo de pedra talhada clara
  ctx.fillStyle = '#6b655e'
  ctx.fillRect(x + 7, y + 7, width - 14, height - 14)
  ctx.fillStyle = '#8a8278'
  ctx.fillRect(x + 9, y + 9, width - 18, 8)

  // Moldura de bronze e relevo rúnico
  ctx.fillStyle = '#b45309'
  ctx.fillRect(x + 6, y + 6, width - 12, 3)
  ctx.fillRect(x + 6, y + height - 9, width - 12, 3)
  ctx.fillRect(x + 6, y + 6, 3, height - 12)
  ctx.fillRect(x + width - 9, y + 6, 3, height - 12)

  // Braseiro Dourado Aceso no topo do pilar
  ctx.fillStyle = '#1c1917'
  ctx.fillRect(cx - 14, cy - 14, 28, 28)
  ctx.fillStyle = '#92400e'
  ctx.fillRect(cx - 12, cy - 12, 24, 24)
  ctx.fillStyle = '#451a03'
  ctx.fillRect(cx - 9, cy - 9, 18, 18)

  // Chamas animadas em camadas
  const dy = flick > 0 ? -1 : 0
  ctx.fillStyle = '#ea580c'
  ctx.fillRect(cx - 8, cy - 7 + dy, 16, 14)
  ctx.fillStyle = '#f59e0b'
  ctx.fillRect(cx - 6, cy - 9 + dy, 12, 13)
  ctx.fillStyle = '#fde047'
  ctx.fillRect(cx - 4, cy - 6 + dy, 8, 8)
  ctx.fillStyle = '#ffffff'
  ctx.fillRect(cx - 2, cy - 4 + dy, 4, 4)

  ctx.restore()
}

/**
 * Renderiza toda a decoração arquitetônica da Arena do Clube de Duelos:
 * Tablado elevado 2.5D, arquibancadas, racks de varinhas, troféus, estandartes e arandelas.
 */
export function renderDuelingClubScenery(
  ctx: CanvasRenderingContext2D,
  room: RoomDefinition,
  timeSec: number,
): void {
  const halfH = room.size.height / 2
  const animFrame = (Math.floor(timeSec * 5) % 2) as 0 | 1

  ctx.save()
  ctx.imageSmoothingEnabled = false

  // 1. Tapete de entrada ligando o Portal Sul ao Tablado
  ctx.fillStyle = '#6f1820'
  ctx.fillRect(-44, 96, 88, halfH - 126)
  ctx.fillStyle = '#d97706'
  ctx.fillRect(-40, 96, 2, halfH - 126)
  ctx.fillRect(38, 96, 2, halfH - 126)

  // 2. Tablado Cerimonial Elevado (Passarela de Duelo 2.5D)
  drawCeremonialDuelingStage(ctx, timeSec)

  // 3. Arquibancadas de Espectadores nas faixas laterais livres (fora da área de combate)
  const leftBleacher = getSpectatorBleacherSprite('left')
  const rightBleacher = getSpectatorBleacherSprite('right')
  if (leftBleacher) ctx.drawImage(leftBleacher, -520, -105)
  if (rightBleacher) ctx.drawImage(rightBleacher, 442, -105)

  // 4. Racks de Varinhas & Troféus da Copa de Duelos nos cantos seguros
  const rack = getWandRackSprite()
  const trophy = getArenaTrophyCaseSprite()
  if (rack) {
    ctx.drawImage(rack, -480, -340)
    ctx.drawImage(rack, 434, -340)
  }
  if (trophy) {
    ctx.drawImage(trophy, -474, 290)
    ctx.drawImage(trophy, 434, 290)
  }

  // 5. Parede Norte Monumental: 4 Estandartes das Casas sem sobrepor os Bonecos de Treino
  const banners: Array<{ x: number; houseId: AcademyHouseId }> = [
    { x: -346, houseId: 'ignisval' },
    { x: -136, houseId: 'aethelgard' },
    { x: 104, houseId: 'viperion' },
    { x: 314, houseId: 'terravale' },
  ]
  for (const b of banners) {
    const spr = getHouseBannerSprite(b.houseId)
    if (spr) ctx.drawImage(spr, b.x, -halfH + 10)
  }

  // 6. Arandelas de Tocha nas paredes
  const sconce = getWallSconceSprite(animFrame)
  if (sconce) {
    for (const sc of DUELING_CLUB_SCONCES) {
      ctx.drawImage(sconce, Math.round(sc.x - 7), Math.round(sc.y - 10))
    }
  }

  ctx.restore()
}
