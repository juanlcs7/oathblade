import type { RoomDefinition } from '../../core/world/RoomTypes'
import type { Rect } from '../../shared/types'
import { drawVillageMerchantSprite } from '../characters/NpcSpriteRenderer'

const tavernCache = new Map<string, HTMLCanvasElement | null>()

function getCached(
  key: string,
  w: number,
  h: number,
  draw: (ctx: CanvasRenderingContext2D) => void,
): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null
  if (tavernCache.has(key)) return tavernCache.get(key) ?? null
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  const ctx = c.getContext('2d')
  if (!ctx) return null
  ctx.imageSmoothingEnabled = false
  draw(ctx)
  tavernCache.set(key, c)
  return c
}

/** Tapete tecido com padrão geométrico celta/alpino e franjas */
function getWovenRugSprite(w: number, h: number): HTMLCanvasElement | null {
  return getCached(`tavern_rug_${w}x${h}`, w, h, ctx => {
    ctx.fillStyle = '#1c110a'
    ctx.fillRect(2, 2, w - 4, h - 4)
    ctx.fillStyle = '#7f1d1d'
    ctx.fillRect(4, 4, w - 8, h - 8)
    // Borda celta em ouro velho e creme
    ctx.fillStyle = '#d97706'
    ctx.fillRect(6, 6, w - 12, 3)
    ctx.fillRect(6, h - 9, w - 12, 3)
    ctx.fillRect(6, 6, 3, h - 12)
    ctx.fillRect(w - 9, 6, 3, h - 12)
    ctx.fillStyle = '#fef3c7'
    for (let x = 10; x < w - 12; x += 8) {
      ctx.fillRect(x, 7, 4, 1)
      ctx.fillRect(x, h - 8, 4, 1)
    }
    // Trama interna losangular
    ctx.fillStyle = '#991b1b'
    for (let y = 12; y < h - 12; y += 8) {
      for (let x = 12; x < w - 12; x += 8) {
        if (((x + y) / 8) % 2 === 0) ctx.fillRect(x, y, 6, 6)
      }
    }
    // Franjas nas pontas esquerda e direita
    ctx.fillStyle = '#fde68a'
    for (let y = 5; y < h - 5; y += 4) {
      ctx.fillRect(0, y, 3, 2)
      ctx.fillRect(w - 3, y, 3, 2)
    }
  })
}

export function renderTavernWovenRug(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
): void {
  const sp = getWovenRugSprite(w, h)
  if (!sp) return
  ctx.save()
  ctx.imageSmoothingEnabled = false
  ctx.drawImage(sp, Math.round(x), Math.round(y))
  ctx.restore()
}

/** Parede interna norte 2.5D (52px de altura) com pedra talhada, vigas, janelas nevadas, arandelas e brasão */
export function renderTavernNorthWall25D(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  timeSec: number,
  panoramic = false,
): void {
  const wallH = 52
  ctx.save()
  ctx.imageSmoothingEnabled = false

  // Base em pedra talhada alpina + lambris de carvalho quente
  ctx.fillStyle = '#1c110a'
  ctx.fillRect(x, y, width, wallH)
  ctx.fillStyle = '#3b3532'
  ctx.fillRect(x + 2, y + 2, width - 4, 28)
  // Blocos de pedra esculpida
  ctx.fillStyle = '#4f4843'
  for (let bx = x + 6; bx < x + width - 18; bx += 22) {
    ctx.fillRect(bx, y + 4, 18, 10)
    ctx.fillRect(bx + 8, y + 16, 16, 10)
  }
  // Lambris de madeira quente na metade inferior
  ctx.fillStyle = '#4a2a17'
  ctx.fillRect(x + 2, y + 30, width - 4, 20)
  ctx.fillStyle = '#6b3e22'
  for (let px = x + 6; px < x + width - 10; px += 14) {
    ctx.fillRect(px, y + 32, 10, 16)
  }
  // Vigas verticais escuras de carvalho + friso superior
  ctx.fillStyle = '#29150b'
  ctx.fillRect(x, y, width, 4)
  ctx.fillRect(x, y + 28, width, 3)
  ctx.fillRect(x, y + wallH - 3, width, 3)
  for (let vx = x + 8; vx < x + width - 8; vx += 96) {
    ctx.fillRect(vx, y, 8, wallH)
  }

  // Janelas quadriculadas aquecidas mostrando o crepúsculo nevado lá fora
  const winCount = panoramic ? 4 : 2
  const winW = panoramic ? 76 : 52
  for (let i = 0; i < winCount; i++) {
    const wx = Math.round(x + (width / (winCount + 1)) * (i + 1) - winW / 2)
    const wy = y + 6
    ctx.fillStyle = '#1c110a'
    ctx.fillRect(wx - 2, wy - 2, winW + 4, 26)
    // Céu crepuscular nevado lá fora
    ctx.fillStyle = '#1e3a5f'
    ctx.fillRect(wx, wy, winW, 22)
    ctx.fillStyle = '#93c5fd'
    ctx.fillRect(wx, wy + 15, winW, 7)
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(wx + 2, wy + 17, winW - 4, 4)
    // Flocos caindo do lado de fora da vidraça
    const snowShift = Math.floor(timeSec * 8 + i * 7) % 14
    ctx.fillStyle = '#e0f2fe'
    ctx.fillRect(wx + 8, wy + snowShift, 2, 2)
    ctx.fillRect(wx + winW - 14, wy + ((snowShift + 6) % 14), 2, 2)
    // Caixilhos de madeira & brilho âmbar no parapeito
    ctx.fillStyle = '#3b2112'
    ctx.fillRect(wx + Math.round(winW / 2) - 1, wy, 2, 22)
    ctx.fillRect(wx, wy + 10, winW, 2)
    ctx.fillStyle = '#f59e0b'
    ctx.fillRect(wx - 2, wy + 22, winW + 4, 3)
  }

  // Brasão entalhado dos Três Caldeirões centralizado
  const cx = Math.round(x + width / 2)
  ctx.fillStyle = '#1c110a'
  ctx.fillRect(cx - 20, y + 6, 40, 24)
  ctx.fillStyle = '#78350f'
  ctx.fillRect(cx - 18, y + 8, 36, 20)
  ctx.fillStyle = '#fbbf24'
  ctx.fillRect(cx - 16, y + 9, 32, 2)
  // 3 mini caldeirões dourados no brasão
  for (const ox of [-10, 0, 10]) {
    ctx.fillStyle = '#1e293b'
    ctx.fillRect(cx + ox - 3, y + 15, 6, 6)
    ctx.fillStyle = '#fef08a'
    ctx.fillRect(cx + ox - 2, y + 13, 4, 2)
  }

  // Arandelas de ferro forjado com velas oscilantes
  const flicker = Math.sin(timeSec * 6.5) > 0 ? 1 : 0
  for (const sx of [x + 36, x + width - 44]) {
    ctx.fillStyle = '#0f172a'
    ctx.fillRect(sx, y + 18, 6, 12)
    ctx.fillStyle = '#f59e0b'
    ctx.fillRect(sx + 1, y + 13 - flicker, 4, 6)
    ctx.fillStyle = '#fef08a'
    ctx.fillRect(sx + 2, y + 14 - flicker, 2, 3)
  }

  ctx.restore()
}

/** Estante de fundo de bar + Balcão esculpido em mogno/latão com Clara posicionada ATRÁS do balcão */
export function renderTavernBarAndMerchant(
  ctx: CanvasRenderingContext2D,
  bounds: Rect,
  timeSec: number,
): void {
  const { x, y, width, height } = bounds
  ctx.save()
  ctx.imageSmoothingEnabled = false

  // 1. Estante de fundo de bar à esquerda (encostada na parede oeste interna, atrás da Estalajadeira Clara)
  const shelfX = x - 28
  const shelfY = y - 4
  ctx.fillStyle = '#1c110a'
  ctx.fillRect(shelfX, shelfY, 20, height + 6)
  ctx.fillStyle = '#4a2a17'
  ctx.fillRect(shelfX + 2, shelfY + 2, 16, height + 2)
  // Barris de carvalho com aros de ferro & garrafas coloridas
  const bottleColors = ['#f59e0b', '#10b981', '#ef4444', '#38bdf8']
  for (let i = 0; i < 4; i++) {
    const by = shelfY + 6 + i * 22
    ctx.fillStyle = '#6b3e22'
    ctx.fillRect(shelfX + 3, by, 14, 14)
    ctx.fillStyle = '#94a3b8'
    ctx.fillRect(shelfX + 3, by + 3, 14, 2)
    ctx.fillRect(shelfX + 3, by + 10, 14, 2)
    ctx.fillStyle = bottleColors[i]
    ctx.fillRect(shelfX + 7, by + 5, 5, 5)
  }

  // 2. Estalajadeira Clara posicionada atrás do balcão (nunca cortada pela parede nem em cima do balcão!)
  drawVillageMerchantSprite(ctx, 'tres_caldeiroes', x - 4, y + height / 2 - 2, timeSec)

  // 3. Balcão esculpido em mogno & carvalho com apoio de pés em latão e canecas espumantes
  ctx.fillStyle = 'rgba(10, 6, 4, 0.48)'
  ctx.fillRect(x + 4, y + 6, width, height)
  ctx.fillStyle = '#1c110a'
  ctx.fillRect(x, y, width, height)
  ctx.fillStyle = '#5c2d1e'
  ctx.fillRect(x + 2, y + 2, width - 4, height - 4)
  // Tampo polido de carvalho
  ctx.fillStyle = '#8c4b32'
  ctx.fillRect(x + 3, y + 3, width - 10, height - 6)
  ctx.fillStyle = '#b5674c'
  ctx.fillRect(x + 4, y + 4, 6, height - 8)
  // Apoio de pés em latão à frente (leste)
  ctx.fillStyle = '#d97706'
  ctx.fillRect(x + width - 3, y + 4, 3, height - 8)
  ctx.fillStyle = '#fef08a'
  ctx.fillRect(x + width - 2, y + 8, 1, height - 16)
  // Canecas de hidromel espumante + prato de torta sobre o balcão
  for (const my of [y + 18, y + height - 28]) {
    ctx.fillStyle = '#b45309'
    ctx.fillRect(x + 12, my, 8, 9)
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(x + 12, my - 2, 8, 3)
  }
  ctx.fillStyle = '#fef3c7'
  ctx.fillRect(x + 10, y + Math.round(height / 2) - 5, 12, 10)
  ctx.fillStyle = '#ea580c'
  ctx.fillRect(x + 12, y + Math.round(height / 2) - 3, 8, 6)

  ctx.restore()
}

/** Mesa de carvalho 2.5D com tábuas visíveis, pernas torneadas, vela acesa, canecas, tortas e ensopado */
function getTavernTableSprite(variant: number): HTMLCanvasElement | null {
  return getCached(`tavern_table_v2_${variant}`, 64, 48, ctx => {
    // Sombra de contato
    ctx.fillStyle = 'rgba(10, 6, 4, 0.5)'
    ctx.fillRect(6, 12, 54, 34)
    // Pernas torneadas
    ctx.fillStyle = '#1c110a'
    ctx.fillRect(10, 34, 6, 10)
    ctx.fillRect(48, 34, 6, 10)
    // Tampo de carvalho com tábuas e borda 2.5D
    ctx.fillStyle = '#1c110a'
    ctx.fillRect(4, 4, 56, 34)
    ctx.fillStyle = '#5c341d'
    ctx.fillRect(6, 28, 52, 8)
    ctx.fillStyle = '#854d27'
    ctx.fillRect(6, 6, 52, 22)
    ctx.fillStyle = '#a16236'
    ctx.fillRect(7, 7, 50, 5)
    // Juntas das tábuas
    ctx.fillStyle = '#4a2814'
    ctx.fillRect(6, 15, 52, 1)
    ctx.fillRect(6, 22, 52, 1)

    // Castiçal de latão com vela derretida no centro
    ctx.fillStyle = '#d97706'
    ctx.fillRect(28, 17, 8, 4)
    ctx.fillStyle = '#fef3c7'
    ctx.fillRect(30, 12, 4, 6)

    // Itens variados conforme variante da mesa
    if (variant % 3 === 0) {
      // Canecas espumantes
      ctx.fillStyle = '#b45309'
      ctx.fillRect(14, 14, 6, 8)
      ctx.fillRect(44, 15, 6, 8)
      ctx.fillStyle = '#ffffff'
      ctx.fillRect(14, 12, 6, 2)
      ctx.fillRect(44, 13, 6, 2)
    } else if (variant % 3 === 1) {
      // Torta de abóbora assada
      ctx.fillStyle = '#e2e8f0'
      ctx.fillRect(12, 13, 12, 10)
      ctx.fillStyle = '#ea580c'
      ctx.fillRect(14, 15, 8, 6)
      ctx.fillStyle = '#fbbf24'
      ctx.fillRect(43, 14, 6, 7)
    } else {
      // Tigela de ensopado quente das montanhas
      ctx.fillStyle = '#334155'
      ctx.fillRect(40, 13, 12, 10)
      ctx.fillStyle = '#b91c1c'
      ctx.fillRect(42, 15, 8, 6)
      ctx.fillStyle = '#fde047'
      ctx.fillRect(44, 16, 4, 3)
    }
  })
}

export function renderTavernTable25D(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  variant: number,
  timeSec: number,
): void {
  const sp = getTavernTableSprite(variant)
  if (!sp) return
  ctx.save()
  ctx.imageSmoothingEnabled = false
  ctx.drawImage(sp, Math.round(x), Math.round(y), w, h)
  // Chama animada da vela central
  const flick = Math.sin(timeSec * 7 + variant * 2) > 0 ? 1 : 0
  const cx = Math.round(x + w * 0.5)
  const cy = Math.round(y + h * 0.22)
  ctx.fillStyle = '#f59e0b'
  ctx.fillRect(cx - 2, cy - 3 - flick, 4, 5)
  ctx.fillStyle = '#fef08a'
  ctx.fillRect(cx - 1, cy - 2 - flick, 2, 3)
  ctx.restore()
}

/** Cadeira de madeira 2.5D com encosto esculpido e almofada de veludo carmesim/esmeralda */
export function renderTavernChair25D(
  ctx: CanvasRenderingContext2D,
  bounds: Rect,
  emeraldCushion = false,
): void {
  const sp = getCached(`tavern_chair_${emeraldCushion ? 'em' : 'cr'}`, 28, 28, c => {
    // Sombra de contato
    c.fillStyle = 'rgba(10, 6, 4, 0.45)'
    c.fillRect(4, 8, 20, 18)
    // Pernas & moldura
    c.fillStyle = '#1c110a'
    c.fillRect(5, 3, 18, 22)
    // Encosto de carvalho esculpido no topo
    c.fillStyle = '#6b3e22'
    c.fillRect(6, 4, 16, 7)
    c.fillStyle = '#9c6038'
    c.fillRect(7, 5, 14, 2)
    // Assento estofado em veludo carmesim ou esmeralda
    c.fillStyle = emeraldCushion ? '#047857' : '#991b1b'
    c.fillRect(7, 11, 14, 11)
    c.fillStyle = emeraldCushion ? '#10b981' : '#dc2626'
    c.fillRect(8, 12, 12, 5)
    // Detalhe dourado nas tachas
    c.fillStyle = '#fbbf24'
    c.fillRect(7, 11, 2, 2)
    c.fillRect(19, 11, 2, 2)
  })
  if (!sp) return
  ctx.save()
  ctx.imageSmoothingEnabled = false
  ctx.drawImage(sp, Math.round(bounds.x), Math.round(bounds.y), bounds.width, bounds.height)
  ctx.restore()
}

/** Lareira Monumental de Pedra & Os Três Caldeirões Borbulhando com Vapor Animado */
export function renderTavernHearthAndThreeCauldrons(
  ctx: CanvasRenderingContext2D,
  bounds: Rect,
  timeSec: number,
): void {
  const frame = (Math.floor(timeSec * 5) % 2) as 0 | 1
  const sp = getCached(`tavern_hearth_cauldrons_${frame}`, 76, 52, c => {
    c.fillStyle = 'rgba(8, 6, 4, 0.55)'
    c.fillRect(2, 42, 72, 8)
    // Pedra rústica e cornija de carvalho
    c.fillStyle = '#1c110a'
    c.fillRect(4, 4, 68, 40)
    c.fillStyle = '#57534e'
    c.fillRect(6, 6, 64, 36)
    c.fillStyle = '#78716c'
    c.fillRect(8, 8, 12, 10)
    c.fillRect(56, 8, 12, 10)
    c.fillStyle = '#6b3e22'
    c.fillRect(2, 2, 72, 7)
    c.fillStyle = '#d97706'
    c.fillRect(4, 2, 68, 2)
    // Fornalha + chamas em 3 camadas (ouro, âmbar e núcleo esmeralda da Rede de Lareiras)
    c.fillStyle = '#0f0a08'
    c.fillRect(16, 14, 44, 24)
    c.fillStyle = '#f59e0b'
    c.fillRect(20, frame === 0 ? 20 : 22, 36, 14)
    c.fillStyle = '#fbbf24'
    c.fillRect(24, frame === 0 ? 17 : 19, 28, 13)
    c.fillStyle = '#10b981'
    c.fillRect(30, frame === 0 ? 22 : 21, 16, 10)
    c.fillStyle = '#fef08a'
    c.fillRect(34, 24, 8, 5)
    // Os Três Caldeirões de ferro/cobre borbulhando em frente/sobre o braseiro
    for (const cx of [20, 34, 48]) {
      c.fillStyle = '#0f172a'
      c.fillRect(cx, 31, 10, 10)
      c.fillStyle = cx === 34 ? '#b45309' : '#334155'
      c.fillRect(cx + 1, 32, 8, 7)
      c.fillStyle = cx === 34 ? '#fde047' : '#34d399'
      c.fillRect(cx + 2, 31, 6, 2)
    }
    // Pilha de lenha à esquerda
    c.fillStyle = '#4a2814'
    c.fillRect(6, 30, 9, 10)
    c.fillStyle = '#854d27'
    c.fillRect(7, 31, 7, 3)
    c.fillRect(7, 35, 7, 3)
  })
  if (!sp) return
  ctx.save()
  ctx.imageSmoothingEnabled = false
  ctx.drawImage(sp, Math.round(bounds.x - 10), Math.round(bounds.y - 12), bounds.width + 20, bounds.height + 16)
  // Vapor animado subindo dos 3 caldeirões
  for (let i = 0; i < 3; i++) {
    const cycle = (timeSec * 1.1 + i * 0.33) % 1
    const sx = Math.round(bounds.x + 12 + i * 16 + Math.sin(timeSec * 3 + i) * 3)
    const sy = Math.round(bounds.y + 8 - cycle * 20)
    ctx.fillStyle = `rgba(240, 253, 244, ${((1 - cycle) * 0.7).toFixed(2)})`
    ctx.fillRect(sx, sy, 3, 3)
  }
  ctx.restore()
}

/** Escada interna de madeira encaixada rente à parede norte, com corrimão torneado e postes */
export function renderTavernStaircase25D(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
): void {
  ctx.save()
  ctx.imageSmoothingEnabled = false
  ctx.fillStyle = '#1c110a'
  ctx.fillRect(x, y, w, h)
  // Degraus sombreados de carvalho
  const steps = 6
  const stepH = Math.floor((h - 4) / steps)
  for (let i = 0; i < steps; i++) {
    const sy = y + 2 + i * stepH
    ctx.fillStyle = i % 2 === 0 ? '#854d27' : '#6b3e22'
    ctx.fillRect(x + 4, sy, w - 8, stepH - 1)
    ctx.fillStyle = '#a16236'
    ctx.fillRect(x + 4, sy, w - 8, 2)
  }
  // Corrimãos laterais torneados + postes de madeira com topo dourado
  for (const rx of [x + 1, x + w - 5]) {
    ctx.fillStyle = '#4a2814'
    ctx.fillRect(rx, y, 4, h)
    ctx.fillStyle = '#d97706'
    ctx.fillRect(rx, y, 4, 4)
    ctx.fillRect(rx, y + h - 4, 4, 4)
  }
  ctx.restore()
}

/** Cenário 2.5D completo do 2º Andar da Taverna (bruma_alta_tavern_2f) */
export function renderTavern2fScenery(
  ctx: CanvasRenderingContext2D,
  room: RoomDefinition,
  timeSec: number,
): void {
  const halfW = room.size.width / 2
  const halfH = room.size.height / 2
  ctx.save()
  ctx.imageSmoothingEnabled = false

  // 1. Parede norte elevada 2.5D com janelas panorâmicas nevadas
  renderTavernNorthWall25D(ctx, -halfW + 24, -halfH + 24, room.size.width - 48, timeSec, true)

  // 2. Tapetes celtas tecidos sob as cabines VIP e corredor central
  renderTavernWovenRug(ctx, -370, -210, 170, 140)
  renderTavernWovenRug(ctx, 200, -210, 170, 140)
  renderTavernWovenRug(ctx, -120, -40, 240, 150)

  // 3. Guarda-corpo de madeira da varanda interna com vista para o salão térreo
  ctx.fillStyle = '#1c110a'
  ctx.fillRect(-160, 160, 320, 14)
  ctx.fillStyle = '#6b3e22'
  ctx.fillRect(-158, 162, 316, 10)
  ctx.fillStyle = '#a16236'
  ctx.fillRect(-158, 162, 316, 3)
  for (let bx = -148; bx <= 148; bx += 24) {
    ctx.fillStyle = '#4a2814'
    ctx.fillRect(bx, 172, 6, 16)
    ctx.fillStyle = '#fbbf24'
    ctx.fillRect(bx + 1, 163, 4, 2)
  }

  // 4. Escada descendo para o térreo no canto sudeste
  renderTavernStaircase25D(ctx, 372, 268, 64, 48)

  ctx.restore()
}
