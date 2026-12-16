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

/** Arandelas de parede de ferro forjado com fogo alquímico esmeralda e âmbar */
export const POTIONS_SCONCE_POSITIONS: readonly { x: number; y: number; color: string; phase: number }[] = [
  { x: -420, y: -424, color: '#10b981', phase: 0.3 },
  { x: -160, y: -424, color: '#f59e0b', phase: 1.2 },
  { x: 160, y: -424, color: '#f59e0b', phase: 2.1 },
  { x: 420, y: -424, color: '#10b981', phase: 3.0 },
  { x: -532, y: -120, color: '#10b981', phase: 1.6 },
  { x: -532, y: 180, color: '#a855f7', phase: 2.8 },
  { x: 532, y: -120, color: '#10b981', phase: 3.9 },
  { x: 532, y: 180, color: '#a855f7', phase: 4.7 },
]

/** Pontos luminosos das estantes de boticário */
export const POTIONS_APOTHECARY_GLOW_SPOTS: readonly { x: number; y: number; color: string; phase: number }[] = [
  { x: -290, y: -414, color: '#10b981', phase: 0.5 },
  { x: 250, y: -414, color: '#a855f7', phase: 1.9 },
  { x: -512, y: -280, color: '#38bdf8', phase: 2.6 },
  { x: 512, y: 40, color: '#f59e0b', phase: 3.4 },
]

/** Braseiros esmeralda ladeando o Portal Norte das Masmorras */
export const POTIONS_PORTAL_BRAZIERS: readonly { x: number; y: number; phase: number }[] = [
  { x: -78, y: -420, phase: 0.4 },
  { x: 78, y: -420, phase: 2.2 },
]

function getApothecaryShelfSprite(horizontal: boolean): OffscreenSurface | null {
  if (horizontal) {
    return cachedSprite('potions_shelf_h', 120, 34, ctx => {
      // Sombra
      ctx.fillStyle = 'rgba(4, 7, 12, 0.55)'
      ctx.fillRect(2, 28, 116, 6)
      // Armário alto de carvalho escuro com ferragens
      ctx.fillStyle = '#231710'
      ctx.fillRect(2, 2, 116, 28)
      ctx.fillStyle = '#3b2519'
      ctx.fillRect(4, 4, 112, 24)
      // Prateleiras internas
      ctx.fillStyle = '#1a110b'
      ctx.fillRect(6, 7, 108, 8)
      ctx.fillRect(6, 17, 108, 8)
      // Frascos de poções luminosas (rubi, safira, esmeralda, âmbar, ametista)
      const colors = ['#ef4444', '#38bdf8', '#10b981', '#f59e0b', '#a855f7', '#22d3ee', '#fbbf24', '#34d399', '#f43f5e']
      for (let i = 0; i < 9; i++) {
        const fx = 10 + i * 11
        ctx.fillStyle = colors[i % colors.length]
        ctx.fillRect(fx, 9, 6, 6)
        ctx.fillStyle = '#ffffff'
        ctx.fillRect(fx + 1, 10, 2, 2)
        ctx.fillStyle = '#92400e'
        ctx.fillRect(fx + 2, 7, 2, 2)
      }
      // Potes de ingredientes, raízes e pergaminhos na prateleira inferior
      for (let i = 0; i < 7; i++) {
        const fx = 11 + i * 15
        if (i % 2 === 0) {
          ctx.fillStyle = '#cbd5e1'
          ctx.fillRect(fx, 18, 8, 7)
          ctx.fillStyle = colors[(i + 2) % colors.length]
          ctx.fillRect(fx + 1, 20, 6, 4)
        } else {
          ctx.fillStyle = '#e7dcc8'
          ctx.fillRect(fx, 19, 10, 5)
          ctx.fillStyle = '#b45309'
          ctx.fillRect(fx + 4, 19, 2, 5)
        }
      }
    })
  }
  return cachedSprite('potions_shelf_v', 30, 96, ctx => {
    ctx.fillStyle = 'rgba(4, 7, 12, 0.52)'
    ctx.fillRect(4, 4, 24, 90)
    ctx.fillStyle = '#231710'
    ctx.fillRect(2, 2, 26, 92)
    ctx.fillStyle = '#3b2519'
    ctx.fillRect(4, 4, 22, 88)
    const colors = ['#10b981', '#a855f7', '#38bdf8', '#f59e0b', '#ef4444', '#34d399']
    for (let row = 0; row < 6; row++) {
      const ry = 8 + row * 14
      ctx.fillStyle = '#1a110b'
      ctx.fillRect(6, ry, 18, 10)
      ctx.fillStyle = colors[row % colors.length]
      ctx.fillRect(8, ry + 3, 5, 6)
      ctx.fillStyle = colors[(row + 2) % colors.length]
      ctx.fillRect(16, ry + 2, 5, 7)
      ctx.fillStyle = '#ffffff'
      ctx.fillRect(9, ry + 4, 1, 2)
      ctx.fillRect(17, ry + 3, 1, 2)
    }
  })
}

function getOakBarrelClusterSprite(): OffscreenSurface | null {
  return cachedSprite('potions_barrels', 48, 42, ctx => {
    // Sombra
    ctx.fillStyle = 'rgba(4, 7, 12, 0.5)'
    ctx.fillRect(4, 34, 40, 7)
    // Dois barris de carvalho com aros de ferro
    for (const [bx, by] of [[4, 8], [24, 14]]) {
      ctx.fillStyle = '#3b2416'
      ctx.fillRect(bx, by, 20, 24)
      ctx.fillStyle = '#5c3822'
      ctx.fillRect(bx + 2, by + 2, 16, 20)
      ctx.fillStyle = '#7c4d30'
      ctx.fillRect(bx + 4, by + 3, 5, 18)
      // Aros de ferro forjado
      ctx.fillStyle = '#475569'
      ctx.fillRect(bx, by + 4, 20, 3)
      ctx.fillRect(bx, by + 17, 20, 3)
      ctx.fillStyle = '#94a3b8'
      ctx.fillRect(bx + 2, by + 5, 6, 1)
      ctx.fillRect(bx + 2, by + 18, 6, 1)
    }
  })
}

function getIngredientCrateSprite(): OffscreenSurface | null {
  return cachedSprite('potions_crate', 38, 32, ctx => {
    ctx.fillStyle = 'rgba(4, 7, 12, 0.48)'
    ctx.fillRect(3, 26, 32, 5)
    // Caixote aberto de madeira
    ctx.fillStyle = '#3b2416'
    ctx.fillRect(4, 8, 30, 20)
    ctx.fillStyle = '#5c3822'
    ctx.fillRect(6, 10, 26, 16)
    ctx.fillStyle = '#1f140d'
    ctx.fillRect(8, 12, 22, 10)
    // Cogumelos luminescentes esmeralda e cristais violeta dentro do caixote
    ctx.fillStyle = '#10b981'
    ctx.fillRect(10, 13, 6, 5)
    ctx.fillStyle = '#6ee7b7'
    ctx.fillRect(11, 13, 3, 2)
    ctx.fillStyle = '#a855f7'
    ctx.fillRect(20, 12, 5, 8)
    ctx.fillStyle = '#e9d5ff'
    ctx.fillRect(21, 13, 2, 4)
    ctx.fillStyle = '#38bdf8'
    ctx.fillRect(15, 16, 4, 5)
  })
}

function getOrnateDrainGrateSprite(): OffscreenSurface | null {
  return cachedSprite('potions_drain', 30, 30, ctx => {
    ctx.fillStyle = '#090d12'
    ctx.fillRect(2, 2, 26, 26)
    ctx.fillStyle = '#334155'
    ctx.fillRect(2, 2, 26, 3)
    ctx.fillRect(2, 25, 26, 3)
    ctx.fillRect(2, 2, 3, 26)
    ctx.fillRect(25, 2, 3, 26)
    // Grade de ferro forjado cruzada
    ctx.fillStyle = '#475569'
    for (let i = 7; i <= 22; i += 5) {
      ctx.fillRect(i, 4, 2, 22)
      ctx.fillRect(4, i, 22, 2)
    }
    ctx.fillStyle = '#64748b'
    ctx.fillRect(13, 13, 4, 4)
  })
}

function getDungeonSconceSprite(color: string, frame: 0 | 1): OffscreenSurface | null {
  return cachedSprite(`potions_sconce_${color}_${frame}`, 14, 20, ctx => {
    ctx.fillStyle = '#334155'
    ctx.fillRect(5, 11, 4, 7)
    ctx.fillStyle = '#64748b'
    ctx.fillRect(4, 9, 6, 3)
    const h = frame === 0 ? 7 : 6
    ctx.fillStyle = color
    ctx.fillRect(4, 9 - h, 6, h)
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(6, 7, 2, 2)
  })
}

/**
 * Renderiza uma das Bancadas Alquímicas 2.5D nas dimensões exatas do WallCollider,
 * com 2 caldeirões borbulhantes, alambique de cobre, balança, almofariz e frascos.
 */
export function renderPotionsAlchemyBench(
  ctx: CanvasRenderingContext2D,
  bounds: Rect,
  timeSec: number,
  variant = 0,
): void {
  const { x, y, width, height } = bounds
  const bubblePhase = Math.sin(timeSec * 4.5 + variant * 1.4)

  ctx.save()
  ctx.imageSmoothingEnabled = false

  // 1. Sombra projetada no piso da masmorra
  ctx.fillStyle = 'rgba(3, 6, 12, 0.62)'
  ctx.fillRect(x + 5, y + 9, width, height + 3)

  // 2. Base e frente 2.5D de carvalho escuro com cantoneiras de ferro rebitado
  ctx.fillStyle = '#1f150e'
  ctx.fillRect(x, y, width, height)
  ctx.fillStyle = '#3b2618'
  ctx.fillRect(x + 3, y + 3, width - 6, height - 10)
  ctx.fillStyle = '#4e3321'
  ctx.fillRect(x + 5, y + 5, width - 10, height - 16)
  // Face frontal sombreada
  ctx.fillStyle = '#291a11'
  ctx.fillRect(x + 2, y + height - 8, width - 4, 6)
  // Rebites e cantoneiras de ferro
  ctx.fillStyle = '#64748b'
  for (const rx of [x + 4, x + width - 10]) {
    ctx.fillRect(rx, y + 4, 6, 6)
    ctx.fillRect(rx, y + height - 10, 6, 6)
  }

  // 3. Dois Caldeirões de Ferro Fundido 2.5D com brasa e líquido borbulhante
  const cauldronOffsets = [
    { ox: 36, liquid: variant % 2 === 0 ? '#10b981' : '#a855f7', glow: variant % 2 === 0 ? '#6ee7b7' : '#e9d5ff' },
    { ox: width - 44, liquid: variant % 2 === 0 ? '#a855f7' : '#10b981', glow: variant % 2 === 0 ? '#e9d5ff' : '#6ee7b7' },
  ]
  for (let i = 0; i < cauldronOffsets.length; i++) {
    const c = cauldronOffsets[i]
    const cx = x + c.ox
    const cy = y + Math.floor(height * 0.44)
    // Brasa acesa por baixo do caldeirão
    ctx.fillStyle = '#ea580c'
    ctx.fillRect(cx - 10, cy + 10, 20, 4)
    ctx.fillStyle = '#fde047'
    ctx.fillRect(cx - 6, cy + 11, 12, 2)
    // Corpo do caldeirão de ferro fundido
    ctx.fillStyle = '#1e293b'
    ctx.fillRect(cx - 13, cy - 11, 26, 22)
    ctx.fillStyle = '#334155'
    ctx.fillRect(cx - 11, cy - 9, 22, 18)
    // Líquido alquímico borbulhante
    ctx.fillStyle = c.liquid
    ctx.fillRect(cx - 9, cy - 7, 18, 12)
    // Bolhas animadas
    const b1 = Math.round(Math.sin(timeSec * 5 + i * 2) * 2)
    ctx.fillStyle = c.glow
    ctx.fillRect(cx - 5 + b1, cy - 4, 4, 4)
    ctx.fillRect(cx + 2 - b1, cy - 1, 3, 3)
    // Vapores ascendentes sutis
    const vPhase = (timeSec * 0.8 + i * 0.5 + variant * 0.25) % 1
    const vy = Math.round(cy - 10 - vPhase * 18)
    const vx = Math.round(cx + Math.sin(timeSec * 3 + i) * 4)
    ctx.fillStyle = c.glow
    ctx.globalAlpha = Math.sin(vPhase * Math.PI) * 0.55
    ctx.fillRect(vx - 2, vy, 4, 4)
    ctx.globalAlpha = 1
  }

  // 4. Alambique de cobre com serpentina, balança de latão, almofariz e frascos no centro
  const midX = x + Math.floor(width / 2)
  const midY = y + Math.floor(height * 0.42)
  // Alambique de cobre
  ctx.fillStyle = '#b45309'
  ctx.fillRect(midX - 24, midY - 8, 12, 14)
  ctx.fillStyle = '#f59e0b'
  ctx.fillRect(midX - 22, midY - 6, 6, 10)
  ctx.fillRect(midX - 19, midY - 12, 4, 5)
  // Serpentina de destilação
  ctx.fillStyle = '#d97706'
  ctx.fillRect(midX - 15, midY - 11, 10, 2)
  ctx.fillRect(midX - 7, midY - 9, 2, 8)

  // Balança de latão / almofariz
  ctx.fillStyle = '#fbbf24'
  ctx.fillRect(midX + 6, midY - 10, 2, 14)
  ctx.fillRect(midX, midY - 8, 14, 2)
  ctx.fillStyle = '#94a3b8'
  ctx.fillRect(midX - 1, midY - 4, 4, 3)
  ctx.fillRect(midX + 11, midY - 4, 4, 3)

  // Fileira de frascos facetados coloridos
  const flaskColors = ['#ef4444', '#38bdf8', '#fde047', '#34d399']
  for (let i = 0; i < flaskColors.length; i++) {
    const fx = midX - 14 + i * 9
    const fy = y + height - 18
    ctx.fillStyle = flaskColors[i]
    ctx.fillRect(fx, fy, 5, 6)
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(fx + 1, fy + 1, 2, 2)
  }

  // Reflexo sutil no tampo
  ctx.fillStyle = `rgba(16, 185, 129, ${(0.08 + 0.04 * bubblePhase).toFixed(3)})`
  ctx.fillRect(x + 8, y + 6, width - 16, 4)

  ctx.restore()
}

/**
 * Renderiza o Caldeirão Mestre Monumental de Cobre e Ferro sobre lareira circular de pedra rúnica.
 */
export function renderMasterPotionsCauldron(
  ctx: CanvasRenderingContext2D,
  bounds: Rect,
  timeSec: number,
): void {
  const { x, y, width, height } = bounds
  const cx = Math.round(x + width / 2)
  const cy = Math.round(y + height / 2)

  ctx.save()
  ctx.imageSmoothingEnabled = false

  // Lareira circular de pedra rúnica sob o caldeirão
  ctx.fillStyle = 'rgba(3, 6, 12, 0.58)'
  ctx.beginPath()
  ctx.ellipse(cx, cy + 16, 36, 14, 0, 0, Math.PI * 2)
  ctx.fill()

  ctx.fillStyle = '#334155'
  ctx.beginPath()
  ctx.ellipse(cx, cy + 10, 32, 12, 0, 0, Math.PI * 2)
  ctx.fill()

  ctx.strokeStyle = '#10b981'
  ctx.lineWidth = 1.5
  ctx.beginPath()
  ctx.ellipse(cx, cy + 10, 29, 10, 0, 0, Math.PI * 2)
  ctx.stroke()

  // Chamas verde-douradas sob o bojo do caldeirão
  const flick = Math.sin(timeSec * 7.5) > 0 ? 1 : 0
  ctx.fillStyle = '#10b981'
  ctx.fillRect(cx - 16, cy + 6 - flick, 32, 7 + flick)
  ctx.fillStyle = '#fde047'
  ctx.fillRect(cx - 10, cy + 8, 20, 4)

  // Corpo monumental de ferro e cobre
  ctx.fillStyle = '#1e293b'
  ctx.fillRect(cx - 22, cy - 12, 44, 22)
  ctx.fillStyle = '#334155'
  ctx.fillRect(cx - 19, cy - 10, 38, 18)
  // Anéis e alças de cobre
  ctx.fillStyle = '#b45309'
  ctx.fillRect(cx - 24, cy - 6, 48, 4)
  ctx.fillStyle = '#f59e0b'
  ctx.fillRect(cx - 22, cy - 5, 44, 2)

  // Poção borbulhante verde-esmeralda luminosa
  ctx.fillStyle = '#059669'
  ctx.fillRect(cx - 16, cy - 14, 32, 10)
  ctx.fillStyle = '#34d399'
  ctx.fillRect(cx - 13, cy - 13, 26, 7)
  const bx = Math.round(Math.sin(timeSec * 4.2) * 5)
  ctx.fillStyle = '#d1fae5'
  ctx.fillRect(cx - 4 + bx, cy - 12, 5, 4)
  ctx.fillRect(cx + 4 - bx, cy - 10, 4, 3)

  // Concha de madeira mergulhada
  ctx.fillStyle = '#78350f'
  ctx.fillRect(cx + 10, cy - 22, 3, 14)
  ctx.fillStyle = '#b45309'
  ctx.fillRect(cx + 11, cy - 24, 3, 4)

  // Livro de receitas aberto em pequeno suporte à esquerda
  ctx.fillStyle = '#3b2416'
  ctx.fillRect(cx - 38, cy + 2, 14, 12)
  ctx.fillStyle = '#fef3c7'
  ctx.fillRect(cx - 36, cy + 4, 10, 8)
  ctx.fillStyle = '#92400e'
  ctx.fillRect(cx - 31, cy + 4, 1, 8)

  // Cesto de ingredientes à direita
  ctx.fillStyle = '#78350f'
  ctx.fillRect(cx + 25, cy + 4, 12, 10)
  ctx.fillStyle = '#a855f7'
  ctx.fillRect(cx + 27, cy + 2, 4, 4)
  ctx.fillStyle = '#34d399'
  ctx.fillRect(cx + 31, cy + 3, 4, 3)

  // Vapores ascendentes animados
  for (let i = 0; i < 3; i++) {
    const p = (timeSec * 0.7 + i * 0.33) % 1
    const vy = Math.round(cy - 18 - p * 26)
    const vx = Math.round(cx + Math.sin(timeSec * 2.5 + i * 2.1) * 9)
    ctx.fillStyle = i % 2 === 0 ? '#6ee7b7' : '#fde68a'
    ctx.globalAlpha = Math.sin(p * Math.PI) * 0.65
    ctx.fillRect(vx - 2, vy, 5, 5)
  }
  ctx.globalAlpha = 1
  ctx.restore()
}

/**
 * Renderiza toda a ambientação da Masmorra de Poções:
 * selo alquímico central, estantes de boticário, barris de carvalho, caixotes, ralos ornamentados e arandelas.
 */
export function renderPotionsDungeonScenery(
  ctx: CanvasRenderingContext2D,
  room: RoomDefinition,
  timeSec: number,
): void {
  const halfW = room.size.width / 2
  const halfH = room.size.height / 2
  const animFrame = (Math.floor(timeSec * 4.6) % 2) as 0 | 1

  ctx.save()
  ctx.imageSmoothingEnabled = false

  // 1. Círculo Alquímico Discreto em Latão Envelhecido no corredor central
  ctx.strokeStyle = 'rgba(217, 119, 6, 0.32)'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.arc(0, 0, 108, 0, Math.PI * 2)
  ctx.stroke()
  ctx.strokeStyle = 'rgba(16, 185, 129, 0.28)'
  ctx.lineWidth = 1.5
  ctx.beginPath()
  ctx.arc(0, 0, 82, 0, Math.PI * 2)
  ctx.stroke()
  // Triângulos alquímicos sutis inscritos
  ctx.strokeStyle = 'rgba(217, 119, 6, 0.22)'
  ctx.beginPath()
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3
    const px = Math.cos(a) * 82
    const py = Math.sin(a) * 82
    if (i === 0) ctx.moveTo(px, py)
    else ctx.lineTo(px, py)
  }
  ctx.closePath()
  ctx.stroke()

  // 2. Ralos Ornamentados de Ferro Forjado no piso com névoa alquímica suave
  const drain = getOrnateDrainGrateSprite()
  const drainSpots: Array<[number, number]> = [
    [-128, -110],
    [98, -110],
    [-128, 210],
    [98, 210],
  ]
  for (let i = 0; i < drainSpots.length; i++) {
    const [gx, gy] = drainSpots[i]
    if (drain) ctx.drawImage(drain, gx, gy)
    const mistAlpha = 0.08 + 0.05 * Math.sin(timeSec * 1.8 + i * 1.4)
    const mist = ctx.createRadialGradient(gx + 15, gy + 15, 2, gx + 15, gy + 15, 28)
    mist.addColorStop(0, `rgba(16, 185, 129, ${mistAlpha.toFixed(3)})`)
    mist.addColorStop(1, 'rgba(16, 185, 129, 0)')
    ctx.fillStyle = mist
    ctx.fillRect(gx - 16, gy - 16, 62, 62)
  }

  // 3. Estantes Altas de Boticário na parede norte e laterais livres
  const shelfH = getApothecaryShelfSprite(true)
  const shelfV = getApothecaryShelfSprite(false)
  if (shelfH) {
    ctx.drawImage(shelfH, -350, -halfH + 14)
    ctx.drawImage(shelfH, 190, -halfH + 14)
  }
  if (shelfV) {
    ctx.drawImage(shelfV, -halfW + 14, -320)
    ctx.drawImage(shelfV, -halfW + 14, -20)
    ctx.drawImage(shelfV, halfW - 44, -20)
    ctx.drawImage(shelfV, halfW - 44, 170)
  }

  // 4. Barris de Carvalho com Aros de Ferro & Caixotes com Cogumelos/Cristais nos cantos livres
  const barrels = getOakBarrelClusterSprite()
  const crate = getIngredientCrateSprite()
  if (barrels) {
    ctx.drawImage(barrels, -halfW + 24, -halfH + 30)
    ctx.drawImage(barrels, -halfW + 24, halfH - 76)
    ctx.drawImage(barrels, halfW - 82, halfH - 76)
  }
  if (crate) {
    ctx.drawImage(crate, -halfW + 80, -halfH + 36)
    ctx.drawImage(crate, -halfW + 80, halfH - 68)
    ctx.drawImage(crate, halfW - 128, halfH - 68)
  }

  // 5. Arandelas de Ferro Forjado com Fogo Alquímico nas paredes
  for (const sc of POTIONS_SCONCE_POSITIONS) {
    const spr = getDungeonSconceSprite(sc.color, animFrame)
    if (spr) ctx.drawImage(spr, Math.round(sc.x - 7), Math.round(sc.y - 10))
  }

  ctx.restore()
}
