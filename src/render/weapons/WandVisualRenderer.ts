import {
  WAND_CORE_CATALOG,
  WAND_RARITY_TIER_META,
  WAND_WOOD_CATALOG,
  type WandCoreId,
  type WandRarityTier,
  type WandState,
  type WandWoodId,
} from '../../core/progression/WandSystem'
import wandOfWandsUrl from '../../assets/wands/wand_of_wands.png'

export const WAND_SPRITE_WIDTH = 64
export const WAND_SPRITE_HEIGHT = 14

interface WoodArtPalette {
  outline: string
  shadow: string
  base: string
  highlight: string
  gripDark: string
  gripMid: string
  gripLight: string
  accent: string
}

const WOOD_ART_PALETTES: Record<WandWoodId, WoodArtPalette> = {
  holly: {
    outline: '#170d0a',
    shadow: '#3b2316',
    base: '#6b3e26',
    highlight: '#9e6240',
    gripDark: '#26140c',
    gripMid: '#3b2316',
    gripLight: '#5c3723',
    accent: '#b45309',
  },
  elder: {
    outline: '#161b26',
    shadow: '#64748b',
    base: '#94a3b8',
    highlight: '#e2e8f0',
    gripDark: '#475569',
    gripMid: '#94a3b8',
    gripLight: '#cbd5e1',
    accent: '#f8fafc',
  },
  yew: {
    outline: '#1f1c18',
    shadow: '#94a3b8',
    base: '#e2e8f0',
    highlight: '#ffffff',
    gripDark: '#64748b',
    gripMid: '#cbd5e1',
    gripLight: '#f1f5f9',
    accent: '#475569',
  },
  hawthorn: {
    outline: '#1a0b0d',
    shadow: '#451a14',
    base: '#7c2d22',
    highlight: '#b45345',
    gripDark: '#2e100d',
    gripMid: '#591e17',
    gripLight: '#8c3529',
    accent: '#d97706',
  },
  vine: {
    outline: '#1c1509',
    shadow: '#854d0e',
    base: '#ca8a04',
    highlight: '#fde047',
    gripDark: '#713f12',
    gripMid: '#a16207',
    gripLight: '#eab308',
    accent: '#15803d',
  },
  ebony: {
    outline: '#060912',
    shadow: '#0f172a',
    base: '#1e293b',
    highlight: '#475569',
    gripDark: '#475569',
    gripMid: '#94a3b8',
    gripLight: '#f1f5f9',
    accent: '#e2e8f0',
  },
  english_oak: {
    outline: '#1a0f08',
    shadow: '#92400e',
    base: '#b45309',
    highlight: '#f59e0b',
    gripDark: '#2c170b',
    gripMid: '#4a2614',
    gripLight: '#783f22',
    accent: '#fbbf24',
  },
  willow: {
    outline: '#1f1a12',
    shadow: '#a89070',
    base: '#d6c29d',
    highlight: '#f5ebd6',
    gripDark: '#786248',
    gripMid: '#b49a6d',
    gripLight: '#e7dac1',
    accent: '#cbd5e1',
  },
}

function getRarityMetal(rank: number): { metal: string; bright: string } {
  if (rank >= 6) return { metal: '#f59e0b', bright: '#fef08a' }
  if (rank === 5) return { metal: '#fbbf24', bright: '#fef3c7' }
  if (rank === 4) return { metal: '#c084fc', bright: '#f3e8ff' }
  if (rank === 3) return { metal: '#94a3b8', bright: '#f8fafc' }
  return { metal: '#78716c', bright: '#d6d3d1' }
}

const wandSpriteCache = new Map<string, HTMLCanvasElement | null>()

function px(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, color: string) {
  ctx.fillStyle = color
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h))
}

/** Calcula o offset vertical (curvatura) da haste para cada madeira no sprite 64×14 */
function getWoodCenterY(woodId: WandWoodId, x: number): number {
  if (woodId === 'hawthorn') {
    // Silhueta organicamente arqueada como galho retorcido / garra de rapina
    if (x < 12) return 8
    if (x < 22) return 7
    if (x < 34) return 6
    if (x < 46) return 5
    if (x < 55) return 6
    return 7
  }
  return 7
}

/**
 * Gera e armazena em cache offscreen o sprite pixel-art 64×14 da varinha
 * com silhueta exclusiva por madeira e evolução visual por raridade/núcleo.
 */
export function getWandSprite64x14(
  woodId: WandWoodId,
  coreId: WandCoreId,
  rarityTier: WandRarityTier,
  runePulseFrame: 0 | 1 = 0,
): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null
  const key = `wand64_${woodId}_${coreId}_${rarityTier}_${runePulseFrame}`
  if (wandSpriteCache.has(key)) return wandSpriteCache.get(key) ?? null

  const canvas = document.createElement('canvas')
  canvas.width = WAND_SPRITE_WIDTH
  canvas.height = WAND_SPRITE_HEIGHT
  const ctx = canvas.getContext('2d')
  if (!ctx) return null
  ctx.imageSmoothingEnabled = false

  const pal = WOOD_ART_PALETTES[woodId]
  const core = WAND_CORE_CATALOG[coreId]
  const rank = WAND_RARITY_TIER_META[rarityTier].rank
  const { metal, bright } = getRarityMetal(rank)

  // Passo 1: Desenhar silhueta base (contorno + corpo + realce) coluna a coluna com afunilamento real até 1px
  for (let x = 3; x <= 59; x++) {
    const cy = getWoodCenterY(woodId, x)
    let halfH = 1
    const isGrip = x <= 20

    if (woodId === 'elder') {
      // 4 bulbos/nós esféricos esculpidos ao longo da haste
      const isNode =
        Math.abs(x - 10) <= 2 ||
        Math.abs(x - 24) <= 2 ||
        Math.abs(x - 38) <= 2 ||
        Math.abs(x - 50) <= 1
      halfH = isNode ? 3 : x < 24 ? 2 : x < 44 ? 1.5 : 1
    } else if (woodId === 'holly') {
      // Empunhadura de casca grossa irregular + colar rústico + afunilamento fino
      if (x <= 18) halfH = x % 4 === 0 ? 3 : 2.5
      else if (x <= 21) halfH = 3
      else if (x <= 36) halfH = 2
      else if (x <= 50) halfH = 1.5
      else halfH = 1
    } else if (woodId === 'yew') {
      // Cabo esguio com pomo em gancho de osso desenhado separadamente
      if (x <= 18) halfH = 2.5
      else if (x <= 35) halfH = 1.8
      else if (x <= 48) halfH = 1.2
      else halfH = 1
    } else if (woodId === 'hawthorn') {
      // Galho retorcido com nós naturais
      const knot = x === 16 || x === 30 || x === 43
      if (x <= 18) halfH = knot ? 3 : 2.2
      else if (x <= 36) halfH = knot ? 2.5 : 1.8
      else if (x <= 50) halfH = 1.2
      else halfH = 1
    } else if (woodId === 'vine') {
      // Empunhadura + haste média com relevo de trepadeira
      if (x <= 22) halfH = 2.5
      else if (x <= 40) halfH = 1.8
      else if (x <= 52) halfH = 1.2
      else halfH = 1
    } else if (woodId === 'ebony') {
      // Cabo prateado esguio + anel central + haste preta elegante
      if (x <= 19) halfH = x === 19 ? 3 : 2.2
      else if (x <= 38) halfH = 1.8
      else if (x <= 52) halfH = 1.2
      else halfH = 1
    } else if (woodId === 'english_oak') {
      // Cabo escuro torcido + esferas torneadas na transição + haste robusta
      if (x <= 16) halfH = 2.6
      else if (x === 18 || x === 21) halfH = 3.2
      else if (x <= 40) halfH = 2
      else if (x <= 53) halfH = 1.3
      else halfH = 1
    } else {
      // Salgueiro: bulbo elegante no cabo + haste longa, fina e flexível
      if (x >= 7 && x <= 14) halfH = 2.8
      else if (x <= 20) halfH = 2
      else if (x <= 34) halfH = 1.4
      else halfH = 1
    }

    const h = Math.max(1, Math.round(halfH * 2 - 1))
    const topY = Math.round(cy - Math.floor(h / 2))

    // Contorno escuro harmonizado
    px(ctx, x, topY - 1, 1, h + 2, pal.outline)

    // Preenchimento principal (hue-shifting: topo claro, centro base, base sombreada)
    const cDark = isGrip ? pal.gripDark : pal.shadow
    const cMid = isGrip ? pal.gripMid : pal.base
    const cLight = isGrip ? pal.gripLight : pal.highlight

    if (h === 1) {
      px(ctx, x, topY, 1, 1, x > 55 ? cLight : cMid)
    } else if (h === 2) {
      px(ctx, x, topY, 1, 1, cLight)
      px(ctx, x, topY + 1, 1, 1, cDark)
    } else {
      px(ctx, x, topY, 1, 1, cLight)
      px(ctx, x, topY + 1, 1, h - 2, cMid)
      px(ctx, x, topY + h - 1, 1, 1, cDark)
    }
  }
  // Contorno nas extremidades esquerda e direita
  px(ctx, 2, getWoodCenterY(woodId, 3) - 1, 1, 3, pal.outline)
  px(ctx, 60, getWoodCenterY(woodId, 59), 1, 1, pal.outline)

  // Passo 2: Detalhes escultóricos exclusivos de cada madeira
  if (woodId === 'holly') {
    // Textura de casca orgânica sulcada no cabo
    for (let bx = 5; bx <= 17; bx += 3) {
      px(ctx, bx, 6, 1, 2, pal.outline)
      px(ctx, bx + 1, 5, 1, 1, pal.highlight)
    }
  } else if (woodId === 'elder') {
    // Micro-runas gravadas dentro dos 4 bulbos de Sabugueiro
    const runeCol = rank >= 3 ? (runePulseFrame === 0 ? core.auraColor : core.glowColor) : '#475569'
    for (const nx of [10, 24, 38, 50]) {
      px(ctx, nx, 6, 1, 2, runeCol)
      px(ctx, nx - 1, 7, 1, 1, pal.outline)
    }
  } else if (woodId === 'yew') {
    // Pomo curvado em esporão/gancho de osso na base
    px(ctx, 1, 8, 5, 3, pal.outline)
    px(ctx, 2, 9, 4, 2, pal.base)
    px(ctx, 2, 9, 3, 1, pal.highlight)
    px(ctx, 1, 10, 2, 2, pal.shadow)
    // Pontilhado arcano no cabo
    for (let sx = 7; sx <= 16; sx += 3) {
      px(ctx, sx, 7, 1, 1, pal.accent)
    }
  } else if (woodId === 'hawthorn') {
    // Espinhos e nós rústicos no galho curvado
    px(ctx, 15, 4, 2, 2, pal.outline)
    px(ctx, 16, 5, 1, 1, pal.highlight)
    px(ctx, 30, 8, 2, 2, pal.outline)
    px(ctx, 30, 8, 1, 1, pal.shadow)
  } else if (woodId === 'vine') {
    // Relevo em espiral contínua de trepadeira e folhas ao longo do cabo e metade da haste
    for (let vx = 6; vx <= 36; vx += 4) {
      px(ctx, vx, 5, 2, 1, '#15803d')
      px(ctx, vx + 1, 6, 1, 2, '#166534')
      px(ctx, vx + 2, 8, 2, 1, '#22c55e')
    }
  } else if (woodId === 'ebony') {
    // Pomo bifurcado em prata
    px(ctx, 1, 4, 3, 2, pal.outline)
    px(ctx, 1, 8, 3, 2, pal.outline)
    px(ctx, 2, 5, 2, 1, '#f8fafc')
    px(ctx, 2, 8, 2, 1, '#cbd5e1')
    // Anel branco-prata central
    px(ctx, 19, 4, 2, 6, '#f8fafc')
    px(ctx, 19, 8, 2, 2, '#94a3b8')
    // Linha espiral prateada percorrendo a haste preta acetinada
    for (let ex = 23; ex <= 51; ex += 5) {
      px(ctx, ex, 6, 2, 1, '#cbd5e1')
      px(ctx, ex + 2, 7, 2, 1, '#94a3b8')
    }
  } else if (woodId === 'english_oak') {
    // Sulcos torcidos no cabo escuro + anéis dourados torneados na transição
    for (let ox = 5; ox <= 14; ox += 3) {
      px(ctx, ox, 5, 1, 4, pal.outline)
    }
    px(ctx, 18, 4, 1, 6, '#f59e0b')
    px(ctx, 21, 4, 1, 6, '#fde047')
  } else if (woodId === 'willow') {
    // Arco/laço metálico ornamental na guarda
    px(ctx, 16, 3, 5, 2, pal.outline)
    px(ctx, 17, 4, 3, 1, '#e2e8f0')
    px(ctx, 16, 9, 5, 2, pal.outline)
    px(ctx, 17, 9, 3, 1, '#94a3b8')
  }

  // Passo 3: Evolução Visual Progressiva por Raridade (rank 1..6)
  if (rank >= 3) {
    // Rara (Nv. 31+): Anel metálico engastado no colar + runas discretas na madeira
    const collarY = getWoodCenterY(woodId, 20)
    px(ctx, 20, collarY - 2, 2, 5, metal)
    px(ctx, 20, collarY - 2, 1, 2, bright)
    const runeColor = runePulseFrame === 0 ? core.auraColor : core.glowColor
    px(ctx, 28, getWoodCenterY(woodId, 28), 2, 1, runeColor)
    px(ctx, 36, getWoodCenterY(woodId, 36), 2, 1, runeColor)
  }

  if (rank >= 4) {
    // Épica (Nv. 51+): Filigrana dourada/prateada ao longo do cabo
    for (let fx = 6; fx <= 16; fx += 4) {
      px(ctx, fx, getWoodCenterY(woodId, fx) - 1, 2, 1, bright)
      px(ctx, fx + 1, getWoodCenterY(woodId, fx + 1) + 1, 1, 1, metal)
    }
  }

  if (rank >= 5) {
    // Lendária / Mítica (Nv. 71–99): Cristal do Núcleo no pomo e na virola + runas acesas na haste
    const pomY = getWoodCenterY(woodId, 4)
    px(ctx, 3, pomY - 1, 2, 3, core.auraColor)
    px(ctx, 3, pomY, 1, 1, '#ffffff')

    const ferY = getWoodCenterY(woodId, 20)
    px(ctx, 20, ferY - 1, 2, 3, core.auraColor)
    px(ctx, 20, ferY, 1, 1, '#ffffff')

    const runeCol = runePulseFrame === 0 ? core.glowColor : '#ffffff'
    for (let rx = 25; rx <= 53; rx += 7) {
      px(ctx, rx, getWoodCenterY(woodId, rx), 2, 1, runeCol)
    }
  }

  // Passo 4: Centelha fina de 1px–2px do Núcleo na ponta (x = 59..61)
  const tipY = getWoodCenterY(woodId, 59)
  px(ctx, 60, tipY, 2, 1, core.auraColor)
  px(ctx, 60, tipY, 1, 1, '#ffffff')
  if (rank >= 4) {
    px(ctx, 61, tipY - 1, 1, 3, core.glowColor)
    px(ctx, 61, tipY, 1, 1, '#ffffff')
  }

  wandSpriteCache.set(key, canvas)
  return canvas
}

let wandOfWandsCachedCanvas: HTMLCanvasElement | null = null
let wandOfWandsLoadStarted = false

/**
 * Carrega `src/assets/wands/wand_of_wands.png` em um HTMLCanvasElement offscreen cacheado,
 * removendo pixels de fundo quase brancos (r > 242 && g > 242 && b > 242 -> alpha = 0)
 * e recortando exatamente na bounding box da varinha para preservar sua proporção esguia original.
 */
export function getWandOfWandsImageCanvas(): HTMLCanvasElement | null {
  if (wandOfWandsCachedCanvas) return wandOfWandsCachedCanvas
  if (typeof document === 'undefined' || typeof Image === 'undefined') return null
  if (!wandOfWandsLoadStarted) {
    wandOfWandsLoadStarted = true
    const img = new Image()
    img.onload = () => {
      const w = img.naturalWidth || img.width
      const h = img.naturalHeight || img.height
      if (!w || !h) return

      const rawCanvas = document.createElement('canvas')
      rawCanvas.width = w
      rawCanvas.height = h
      const rawCtx = rawCanvas.getContext('2d')
      if (!rawCtx) return
      rawCtx.drawImage(img, 0, 0)

      const imageData = rawCtx.getImageData(0, 0, w, h)
      const data = imageData.data
      let minX = w
      let minY = h
      let maxX = 0
      let maxY = 0

      for (let py = 0; py < h; py++) {
        for (let pxIdx = 0; pxIdx < w; pxIdx++) {
          const i = (py * w + pxIdx) * 4
          const r = data[i]
          const g = data[i + 1]
          const b = data[i + 2]
          const a = data[i + 3]

          if (a === 0 || (r > 242 && g > 242 && b > 242)) {
            data[i + 3] = 0
            continue
          }
          // Suaviza franja branca muito clara na borda externa sem tocar no brilho dourado/esmeralda
          if (r > 232 && g > 232 && b > 232 && Math.abs(r - g) < 10 && Math.abs(g - b) < 10) {
            data[i + 3] = Math.round(a * 0.25)
          }
          if (data[i + 3] > 20) {
            if (pxIdx < minX) minX = pxIdx
            if (pxIdx > maxX) maxX = pxIdx
            if (py < minY) minY = py
            if (py > maxY) maxY = py
          }
        }
      }
      rawCtx.putImageData(imageData, 0, 0)

      if (maxX > minX && maxY > minY) {
        const cropW = maxX - minX + 1
        const cropH = maxY - minY + 1
        const cropped = document.createElement('canvas')
        cropped.width = cropW
        cropped.height = cropH
        const cropCtx = cropped.getContext('2d')
        if (cropCtx) {
          cropCtx.drawImage(rawCanvas, minX, minY, cropW, cropH, 0, 0, cropW, cropH)
          wandOfWandsCachedCanvas = cropped
          return
        }
      }
      wandOfWandsCachedCanvas = rawCanvas
    }
    img.src = wandOfWandsUrl
  }
  return wandOfWandsCachedCanvas
}

/**
 * Renderiza a Varinha das Varinhas usando exclusivamente o asset oficial `wand_of_wands.png`
 * envolto por aura dupla verde-esmeralda & ouro antigo, anel circular de progresso e partículas estelares.
 */
export function drawWandOfWands(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  timeSec: number,
  options?: { showAura?: boolean; fragments?: number; hasWand?: boolean },
): void {
  const showAura = options?.showAura ?? true
  const fragments = options?.fragments
  const hasWand = options?.hasWand ?? true

  const cx = x + width / 2
  const cy = y + height / 2
  const bobY = Math.sin(timeSec * 2.2) * 3

  ctx.save()

  // 1. Aura Dupla Verde-Esmeralda & Ouro Antigo por baixo da imagem
  if (showAura) {
    const outerEm = ctx.createRadialGradient(cx, cy, 10, cx, cy, Math.max(width, height) * 0.52)
    outerEm.addColorStop(0, 'rgba(16, 185, 129, 0.34)')
    outerEm.addColorStop(0.55, 'rgba(6, 78, 59, 0.2)')
    outerEm.addColorStop(1, 'rgba(4, 18, 15, 0)')
    ctx.fillStyle = outerEm
    ctx.fillRect(x, y, width, height)

    const innerGold = ctx.createRadialGradient(cx, cy, 4, cx, cy, Math.max(width, height) * 0.34)
    innerGold.addColorStop(0, 'rgba(251, 191, 36, 0.28)')
    innerGold.addColorStop(0.6, 'rgba(217, 119, 6, 0.1)')
    innerGold.addColorStop(1, 'rgba(0, 0, 0, 0)')
    ctx.fillStyle = innerGold
    ctx.fillRect(x, y, width, height)

    // Anel circular dourado de progresso (X / 100 Fragmentos)
    const ringR = Math.min(height * 0.42, 56)
    ctx.save()
    ctx.strokeStyle = 'rgba(16, 185, 129, 0.24)'
    ctx.lineWidth = 3.2
    ctx.beginPath()
    ctx.arc(cx, cy, ringR, 0, Math.PI * 2)
    ctx.stroke()

    const pct =
      fragments !== undefined
        ? hasWand
          ? 1
          : Math.min(1, Math.max(0, fragments / 100))
        : 1
    if (pct > 0) {
      ctx.strokeStyle = hasWand ? '#fde047' : '#f59e0b'
      ctx.shadowColor = '#fbbf24'
      ctx.shadowBlur = 12
      ctx.lineWidth = 3.2
      ctx.beginPath()
      ctx.arc(cx, cy, ringR, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * pct)
      ctx.stroke()
    }
    ctx.restore()
  }

  // 2. Renderização fiel de `wand_of_wands.png` (sem formas geométricas substitutas, sem deformar proporção)
  const wandImg = getWandOfWandsImageCanvas()
  let drawnW = Math.min(width - 28, 308)
  if (wandImg) {
    const maxW = width - 26
    const maxH = height - 42
    const ratio = Math.min(maxW / wandImg.width, maxH / wandImg.height)
    drawnW = wandImg.width * ratio
    const drawnH = wandImg.height * ratio
    const drawX = cx - drawnW / 2
    const drawY = cy + bobY - drawnH / 2

    ctx.save()
    ctx.imageSmoothingEnabled = true
    ctx.imageSmoothingQuality = 'high'
    ctx.shadowColor = hasWand ? 'rgba(16, 185, 129, 0.65)' : 'rgba(251, 191, 36, 0.45)'
    ctx.shadowBlur = hasWand ? 16 : 10
    ctx.drawImage(wandImg, drawX, drawY, drawnW, drawnH)
    ctx.restore()

    // Brilho sutil na ponta direita da varinha
    const tipX = drawX + drawnW - 6
    const tipY = cy + bobY
    const tipGlow = ctx.createRadialGradient(tipX, tipY, 1, tipX, tipY, 20)
    tipGlow.addColorStop(0, 'rgba(254, 240, 138, 0.72)')
    tipGlow.addColorStop(0.45, 'rgba(16, 185, 129, 0.36)')
    tipGlow.addColorStop(1, 'rgba(0, 0, 0, 0)')
    ctx.fillStyle = tipGlow
    ctx.fillRect(tipX - 22, tipY - 22, 44, 44)
  }

  // 3. Partículas estelares douradas (#fef08a) e esmeraldas (#6ee7b7) orbitando ao redor da haste e da ponta
  if (showAura) {
    ctx.imageSmoothingEnabled = false
    for (let i = 0; i < 16; i++) {
      const phase = i * 1.31
      const normX = ((i + 0.5) / 16) - 0.5
      const pxPos = cx + normX * (drawnW * 0.96) + Math.cos(timeSec * 1.5 + phase) * 8
      const pyPos = cy + bobY + Math.sin(timeSec * 2.1 + phase) * 18 - ((timeSec * 7 + i * 6) % 12) + 6
      const sz = i % 3 === 0 ? 2 : 1
      ctx.fillStyle = i % 2 === 0 ? '#fef08a' : '#6ee7b7'
      ctx.globalAlpha = 0.45 + 0.45 * Math.sin(timeSec * 2.5 + phase)
      ctx.fillRect(Math.round(pxPos), Math.round(pyPos), sz, sz)
    }
    ctx.globalAlpha = 1
  }

  ctx.restore()
}

/**
 * Desenha a varinha esguia e afunilada em pixel-art na mão do bruxo no mapa (já rotacionada em facingAngle).
 * Para a Varinha das Varinhas: traço esguio de 16px (pomo dourado 2px, cabo 1px, corpo esmeralda 1.5px -> 1px com 2 anéis dourados).
 */
export function drawPixelWandInHand(
  ctx: CanvasRenderingContext2D,
  wand: Pick<WandState, 'woodId' | 'coreId' | 'rarityTier' | 'upgradeLevel' | 'wandOfWandsEquipped'>,
  nowMs: number,
  castBoost = 0,
): void {
  if (wand.wandOfWandsEquipped) {
    ctx.save()
    ctx.imageSmoothingEnabled = false
    const startX = 9 + castBoost * 2
    const baseY = 3

    // Pomo dourado (2px) + cabo (1px)
    ctx.fillStyle = '#451a03'
    ctx.fillRect(startX - 0.5, baseY - 1.5, 3.5, 3)
    ctx.fillStyle = '#f59e0b'
    ctx.fillRect(startX, baseY - 1, 2, 2)
    ctx.fillStyle = '#fef08a'
    ctx.fillRect(startX, baseY - 1, 1, 1)
    ctx.fillStyle = '#081f15'
    ctx.fillRect(startX + 2, baseY - 1, 1, 2)

    // Corpo verde-esmeralda fino (13px: 1.5px descendo para 1px na ponta -> total 16px)
    const shaftStart = startX + 3
    ctx.fillStyle = '#0a291b'
    ctx.fillRect(shaftStart, baseY - 0.75, 6, 1.5)
    ctx.fillStyle = '#176342'
    ctx.fillRect(shaftStart, baseY - 0.75, 6, 0.75)
    ctx.fillStyle = '#10432c'
    ctx.fillRect(shaftStart + 6, baseY - 0.5, 7, 1)
    ctx.fillStyle = '#34d399'
    ctx.fillRect(shaftStart + 9, baseY - 0.5, 4, 1)

    // 2 pontos de anel dourado ao longo da haste
    for (const rx of [shaftStart + 2, shaftStart + 7]) {
      ctx.fillStyle = '#f59e0b'
      ctx.fillRect(rx, baseY - 1, 1, 2)
      ctx.fillStyle = '#fef08a'
      ctx.fillRect(rx, baseY - 1, 1, 1)
    }

    // Centelha sutil esmeralda-dourada na ponta (X = startX + 16)
    const tipX = shaftStart + 13
    const pulse = Math.sin(nowMs / 180) > 0
    ctx.save()
    ctx.shadowColor = '#10b981'
    ctx.shadowBlur = 5 + castBoost * 5
    ctx.fillStyle = '#34d399'
    ctx.fillRect(tipX, baseY - 1, 1.5, 2)
    ctx.fillStyle = pulse ? '#fef08a' : '#6ee7b7'
    ctx.fillRect(tipX + 0.5, baseY - 0.5, 1.5, 1)
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(tipX + 0.5, baseY - 0.5, 1, 1)
    ctx.restore()

    // Micro-faíscas sutis
    for (let i = 0; i < 2; i++) {
      const a = nowMs / 230 + i * Math.PI
      ctx.fillStyle = i === 0 ? '#fef08a' : '#6ee7b7'
      ctx.fillRect(Math.round(tipX + Math.cos(a) * 3.5), Math.round(baseY + Math.sin(a) * 3), 1, 1)
    }
    ctx.restore()
    return
  }
  const pal = WOOD_ART_PALETTES[wand.woodId]
  const core = WAND_CORE_CATALOG[wand.coreId]
  const rank = WAND_RARITY_TIER_META[wand.rarityTier].rank
  const { metal } = getRarityMetal(rank)

  ctx.save()
  ctx.imageSmoothingEnabled = false
  const startX = 9 + castBoost * 2
  const baseY = 3

  // 1. Empunhadura esculpida compacta (4px de largura, 2px de altura)
  ctx.fillStyle = pal.outline
  ctx.fillRect(startX - 1, baseY - 2, 6, 4)
  ctx.fillStyle = pal.gripMid
  ctx.fillRect(startX, baseY - 1, 4, 2)
  ctx.fillStyle = pal.gripLight
  ctx.fillRect(startX, baseY - 1, 3, 1)

  // Detalhes de silhueta por madeira na empunhadura
  if (wand.woodId === 'yew') {
    // Gancho de osso no pomo
    ctx.fillStyle = pal.highlight
    ctx.fillRect(startX - 1, baseY + 1, 2, 1)
  } else if (wand.woodId === 'ebony') {
    // Anel prateado na transição
    ctx.fillStyle = '#f8fafc'
    ctx.fillRect(startX + 3, baseY - 1, 1, 2)
  } else if (wand.woodId === 'willow') {
    // Laço fino na guarda
    ctx.fillStyle = '#e2e8f0'
    ctx.fillRect(startX + 3, baseY - 2, 1, 1)
  } else if (rank >= 3) {
    ctx.fillStyle = metal
    ctx.fillRect(startX + 3, baseY - 1, 1, 2)
  }

  // 2. Haste esguia afunilando para 1px (11px de comprimento; total 15px)
  const shaftStart = startX + 4
  const shaftLen = 11
  for (let i = 0; i < shaftLen; i++) {
    const sx = shaftStart + i
    const curveY =
      wand.woodId === 'hawthorn'
        ? i < 4
          ? -1
          : i < 8
            ? -2
            : -1
        : 0
    const sy = baseY + curveY

    // Contorno superior/inferior super sutil apenas na base da haste
    if (i < 4) {
      ctx.fillStyle = pal.outline
      ctx.fillRect(sx, sy - 1, 1, 3)
    }

    // Haste 1px (2px nos nós do Sabugueiro)
    const isElderNode = wand.woodId === 'elder' && (i === 2 || i === 5 || i === 8)
    ctx.fillStyle = i < 3 ? pal.base : pal.highlight
    if (isElderNode) {
      ctx.fillRect(sx, sy - 1, 1, 2)
      if (rank >= 3) {
        ctx.fillStyle = core.auraColor
        ctx.fillRect(sx, sy, 1, 1)
      }
    } else {
      ctx.fillRect(sx, sy, 1, 1)
      if (wand.woodId === 'ebony' && i % 4 === 2) {
        ctx.fillStyle = '#cbd5e1'
        ctx.fillRect(sx, sy, 1, 1)
      } else if (wand.woodId === 'vine' && i < 6 && i % 3 === 1) {
        ctx.fillStyle = '#22c55e'
        ctx.fillRect(sx, sy - 1, 1, 1)
      }
    }
  }

  // 3. Centelha fina de 1px–2px pulsante na ponta (nunca quadrado gigante!)
  const tipX = shaftStart + shaftLen
  const tipY = baseY + (wand.woodId === 'hawthorn' ? -1 : 0)
  const pulse = Math.sin(nowMs / 180) > 0
  ctx.save()
  ctx.shadowColor = core.auraColor
  ctx.shadowBlur = 3 + rank * 1.2 + castBoost * 5
  ctx.fillStyle = core.auraColor
  ctx.fillRect(tipX, tipY - (pulse || castBoost > 0 ? 1 : 0), 2, pulse || castBoost > 0 ? 2 : 1)
  ctx.fillStyle = '#ffffff'
  ctx.fillRect(tipX, tipY, 1, 1)
  ctx.restore()

  // 4. Micro-partículas mágicas soltas ao conjurar ou em raridade Épica+
  const sparkCount = castBoost > 0 ? 3 : rank >= 5 ? 2 : rank >= 4 ? 1 : 0
  for (let i = 0; i < sparkCount; i++) {
    const a = nowMs / 240 + i * 2.2
    const ox = Math.round(tipX + Math.cos(a) * (3 + i))
    const oy = Math.round(tipY + Math.sin(a) * 3)
    ctx.fillStyle = i % 2 === 0 ? core.glowColor : core.auraColor
    ctx.fillRect(ox, oy, 1, 1)
  }
  ctx.restore()
}

/**
 * Desenha miniatura nítida da silhueta 64×14 para o seletor de madeiras da Oficina ([B]).
 */
export function drawWandMiniatureCanvas(
  ctx: CanvasRenderingContext2D,
  woodId: WandWoodId,
  coreId: WandCoreId,
  rarityTier: WandRarityTier,
  width: number,
  height: number,
): void {
  ctx.save()
  ctx.imageSmoothingEnabled = false
  ctx.clearRect(0, 0, width, height)
  const sprite = getWandSprite64x14(woodId, coreId, rarityTier, 0)
  if (sprite) {
    const scale = Math.max(1, Math.min(Math.floor(width / WAND_SPRITE_WIDTH), Math.floor(height / WAND_SPRITE_HEIGHT)))
    const drawW = WAND_SPRITE_WIDTH * scale
    const drawH = WAND_SPRITE_HEIGHT * scale
    const dx = Math.round((width - drawW) / 2)
    const dy = Math.round((height - drawH) / 2)
    ctx.drawImage(sprite, dx, dy, drawW, drawH)
  }
  ctx.restore()
}

/**
 * Palco ampliado da Oficina da Varinha ([B]):
 * Renderiza o sprite 64×14 em escala 5× (320×70px nítidos) flutuando sobre suporte de veludo e ouro.
 */
export function drawWandShowcaseCanvas(
  ctx: CanvasRenderingContext2D,
  wand: Pick<WandState, 'woodId' | 'coreId' | 'rarityTier' | 'upgradeLevel' | 'perfectAffinity' | 'wandOfWandsEquipped'>,
  width: number,
  height: number,
  timeSec: number,
): void {
  if (wand.wandOfWandsEquipped) {
    drawWandOfWandsShowcaseCanvas(ctx, width, height, timeSec, 100, true)
    return
  }
  const core = WAND_CORE_CATALOG[wand.coreId]
  const rarity = WAND_RARITY_TIER_META[wand.rarityTier]
  const rank = rarity.rank

  ctx.save()
  ctx.imageSmoothingEnabled = false
  ctx.clearRect(0, 0, width, height)

  const cx = Math.round(width / 2)
  const cy = Math.round(height / 2) - 6

  // 1. Halo radial fluido na cor exata do Núcleo e da Raridade
  const halo = ctx.createRadialGradient(cx, cy, 10, cx, cy, Math.max(width, height) * 0.5)
  halo.addColorStop(0, `${core.auraColor}${rank >= 5 ? '66' : '44'}`)
  halo.addColorStop(0.55, `${rarity.color}22`)
  halo.addColorStop(1, 'rgba(9, 13, 24, 0)')
  ctx.fillStyle = halo
  ctx.fillRect(0, 0, width, height)

  // 2. Suporte de veludo carmesim/obsidiana e moldura de ouro
  const standY = height - 22
  const standHalfW = Math.min(132, Math.floor(width * 0.38))
  ctx.fillStyle = 'rgba(2, 6, 16, 0.72)'
  ctx.fillRect(cx - standHalfW - 4, standY + 8, (standHalfW + 4) * 2, 7)
  ctx.fillStyle = '#4c1d24'
  ctx.fillRect(cx - standHalfW, standY, standHalfW * 2, 10)
  ctx.fillStyle = '#7f1d1d'
  ctx.fillRect(cx - standHalfW + 4, standY + 2, (standHalfW - 4) * 2, 4)
  ctx.fillStyle = '#b45309'
  ctx.fillRect(cx - standHalfW, standY - 2, standHalfW * 2, 2)
  ctx.fillRect(cx - standHalfW, standY + 10, standHalfW * 2, 2)
  // Berços dourados laterais
  for (const bx of [cx - Math.round(standHalfW * 0.65), cx + Math.round(standHalfW * 0.65) - 8]) {
    ctx.fillStyle = '#fbbf24'
    ctx.fillRect(bx, standY - 10, 8, 10)
    ctx.fillStyle = '#fef08a'
    ctx.fillRect(bx + 2, standY - 12, 4, 4)
  }

  // 3. Partículas orbitais da cor do núcleo
  const particleCount = 6 + rank * 2
  for (let i = 0; i < particleCount; i++) {
    const angle = timeSec * (0.75 + (i % 3) * 0.25) + (i * Math.PI * 2) / particleCount
    const rx = Math.round(width * 0.36) + (i % 3) * 12
    const ry = 24 + (i % 3) * 7
    const pxPos = Math.round(cx + Math.cos(angle) * rx)
    const pyPos = Math.round(cy + Math.sin(angle) * ry)
    const sz = i % 3 === 0 ? 3 : 2
    ctx.fillStyle = i % 2 === 0 ? core.glowColor : core.auraColor
    ctx.fillRect(pxPos, pyPos, sz, sz)
  }

  // 4. Sprite 64×14 em escala 5× (320×70px nítidos) flutuando suavemente
  const pulseFrame = (Math.floor(timeSec * 2.4) % 2) as 0 | 1
  const sprite = getWandSprite64x14(wand.woodId, wand.coreId, wand.rarityTier, pulseFrame)
  const bobY = Math.round(Math.sin(timeSec * 2.2) * 4)
  const scale = width >= 340 ? 5 : Math.max(3, Math.floor((width - 24) / WAND_SPRITE_WIDTH))
  const drawW = WAND_SPRITE_WIDTH * scale
  const drawH = WAND_SPRITE_HEIGHT * scale

  if (sprite) {
    ctx.save()
    ctx.translate(cx, cy + bobY)
    if (rank >= 5) {
      ctx.shadowColor = core.auraColor
      ctx.shadowBlur = 14 + Math.round(Math.sin(timeSec * 4) * 4)
    }
    ctx.drawImage(sprite, -Math.round(drawW / 2), -Math.round(drawH / 2), drawW, drawH)
    ctx.restore()

    // Aura luminosa sutil na ponta (direita)
    const tipWorldX = cx + Math.round(drawW / 2) - scale * 2
    const tipWorldY = cy + bobY
    const tipGlow = ctx.createRadialGradient(tipWorldX, tipWorldY, 2, tipWorldX, tipWorldY, 18 + rank * 3)
    tipGlow.addColorStop(0, '#ffffffcc')
    tipGlow.addColorStop(0.35, `${core.auraColor}88`)
    tipGlow.addColorStop(1, 'rgba(0,0,0,0)')
    ctx.fillStyle = tipGlow
    ctx.fillRect(tipWorldX - 36, tipWorldY - 36, 72, 72)
  }

  // Selo de Afinidade Perfeita da Cerimônia
  if (wand.perfectAffinity) {
    ctx.fillStyle = '#fde047'
    ctx.font = '700 11px system-ui, sans-serif'
    ctx.textAlign = 'center'
    ctx.fillText('✦ AFINIDADE PERFEITA (+15% PC) ✦', cx, 16)
  }
  ctx.restore()
}


/**
 * Palco Sagrado da Varinha das Varinhas (Aba 1% no modal [B]):
 * Sprite 64×14 em escala 5× flutuando sobre altar rúnico com anel de progresso circular X/100
 * e partículas em ouro solar e prata celestial.
 */
export function drawWandOfWandsShowcaseCanvas(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  timeSec: number,
  fragments: number,
  hasWand: boolean,
): void {
  ctx.save()
  ctx.clearRect(0, 0, width, height)

  const cx = Math.round(width / 2)
  const altarY = height - 18
  const halfW = Math.min(142, Math.floor(width * 0.41))

  // Pedestal rúnico de ouro antigo e obsidiana-esmeralda na base
  ctx.fillStyle = '#051810'
  ctx.fillRect(cx - halfW, altarY, halfW * 2, 11)
  ctx.fillStyle = '#0a291b'
  ctx.fillRect(cx - halfW + 3, altarY + 2, halfW * 2 - 6, 4)
  ctx.fillStyle = '#d97706'
  ctx.fillRect(cx - halfW, altarY - 2, halfW * 2, 2)
  ctx.fillRect(cx - halfW, altarY + 9, halfW * 2, 2)
  ctx.fillStyle = '#fef08a'
  ctx.fillRect(cx - halfW + 24, altarY - 2, halfW * 2 - 48, 1)

  // Varinha das Varinhas (wand_of_wands.png) centralizada sobre o altar com aura dupla e anel de progresso
  drawWandOfWands(ctx, 0, 2, width, height - 12, timeSec, {
    showAura: true,
    fragments,
    hasWand,
  })

  ctx.fillStyle = hasWand ? '#fef08a' : '#6ee7b7'
  ctx.font = '700 11px system-ui, sans-serif'
  ctx.textAlign = 'center'
  ctx.fillText(
    hasWand
      ? '✦ VARINHA DAS VARINHAS · ECO DO DESTINO ATIVO ✦'
      : `✦ VARINHA DAS VARINHAS · ${Math.min(100, fragments)} / 100 FRAGMENTOS ✦`,
    cx,
    14,
  )
  ctx.restore()
}
