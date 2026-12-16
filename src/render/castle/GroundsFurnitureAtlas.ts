import type { DayNightSnapshot } from '../../core/world/DayNightCycleSystem'

const spriteCache = new Map<string, HTMLCanvasElement>()

function buildCachedCanvas(
  key: string,
  width: number,
  height: number,
  draw: (ctx: CanvasRenderingContext2D) => void,
): HTMLCanvasElement | null {
  const existing = spriteCache.get(key)
  if (existing) return existing
  if (typeof document === 'undefined') return null
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  if (!ctx) return null
  ctx.imageSmoothingEnabled = false
  draw(ctx)
  spriteCache.set(key, canvas)
  return canvas
}

export const GROUNDS_LUNAR_FLOWER_POSITIONS: ReadonlyArray<{ x: number; y: number }> = [
  { x: -268, y: -181 },
  { x: 268, y: -181 },
  { x: -268, y: 181 },
  { x: 268, y: 181 },
]

export const GROUNDS_MENHIR_CENTER = { x: -485, y: 298 } as const
export const GROUNDS_PERGOLA_LANTERNS: ReadonlyArray<{ x: number; y: number }> = [
  { x: -600, y: -340 },
  { x: -460, y: -340 },
  { x: -600, y: -248 },
  { x: -460, y: -248 },
]
export const GROUNDS_NORTH_BRAZIERS: ReadonlyArray<{ x: number; y: number }> = [
  { x: -92, y: -676 },
  { x: 92, y: -676 },
]

function getAncientTreeSprite(variant: 'oak' | 'willow'): HTMLCanvasElement | null {
  // 68 x 72 -> escalado 2x = 136 x 144 (centrado sobre hitbox 104-108)
  return buildCachedCanvas(`grounds_tree_${variant}_v2`, 68, 72, ctx => {
    // Sombra oval ampla no gramado
    ctx.fillStyle = 'rgba(5, 14, 9, 0.42)'
    ctx.beginPath()
    ctx.ellipse(35, 58, 29, 12, 0, 0, Math.PI * 2)
    ctx.fill()

    // Raízes aparentes e tronco retorcido
    ctx.fillStyle = '#2d1a0f'
    ctx.fillRect(28, 42, 12, 18)
    ctx.fillRect(23, 56, 7, 4)
    ctx.fillRect(38, 56, 8, 4)
    ctx.fillRect(30, 58, 8, 3)
    ctx.fillStyle = '#5c3a23'
    ctx.fillRect(30, 43, 8, 15)
    ctx.fillRect(25, 56, 5, 2)
    ctx.fillRect(38, 56, 5, 2)
    ctx.fillStyle = '#7c5335'
    ctx.fillRect(31, 44, 3, 12)

    const layers =
      variant === 'oak'
        ? ['#0e2b1a', '#184a2c', '#266b3e', '#439453']
        : ['#103025', '#1b5241', '#2c7a5f', '#52a882']

    // Camada 1: contorno escuro orgânico da copa
    ctx.fillStyle = layers[0]
    ctx.beginPath()
    ctx.arc(34, 29, 25, 0, Math.PI * 2)
    ctx.arc(18, 34, 15, 0, Math.PI * 2)
    ctx.arc(50, 34, 15, 0, Math.PI * 2)
    ctx.arc(34, 18, 17, 0, Math.PI * 2)
    ctx.fill()

    // Camada 2: massa de folhagem média
    ctx.fillStyle = layers[1]
    ctx.beginPath()
    ctx.arc(33, 27, 22, 0, Math.PI * 2)
    ctx.arc(19, 32, 12, 0, Math.PI * 2)
    ctx.arc(49, 32, 12, 0, Math.PI * 2)
    ctx.arc(33, 16, 14, 0, Math.PI * 2)
    ctx.fill()

    // Camada 3: folhagem iluminada
    ctx.fillStyle = layers[2]
    ctx.beginPath()
    ctx.arc(30, 22, 15, 0, Math.PI * 2)
    ctx.arc(20, 27, 9, 0, Math.PI * 2)
    ctx.arc(43, 25, 10, 0, Math.PI * 2)
    ctx.fill()

    // Camada 4: luz no topo da copa
    ctx.fillStyle = layers[3]
    ctx.fillRect(22, 11, 8, 4)
    ctx.fillRect(32, 13, 9, 4)
    ctx.fillRect(16, 21, 6, 3)
    ctx.fillRect(39, 18, 6, 3)

    // Ramos pendentes para o Salgueiro
    if (variant === 'willow') {
      ctx.fillStyle = '#2c7a5f'
      for (const vx of [12, 18, 25, 42, 49, 55]) {
        ctx.fillRect(vx, 36, 2, 14 + (vx % 5))
      }
    }
  })
}

function getFlowerbedSprite(glowLunar: boolean): HTMLCanvasElement | null {
  // 56 x 34 -> escalado 2x = 112 x 68
  return buildCachedCanvas(`grounds_flowerbed_${glowLunar ? 'night' : 'day'}_v2`, 56, 34, ctx => {
    // Sombra no gramado
    ctx.fillStyle = 'rgba(5, 12, 8, 0.38)'
    ctx.fillRect(2, 4, 54, 30)

    // Mureta de pedra talhada
    ctx.fillStyle = '#47423c'
    ctx.fillRect(1, 2, 54, 30)
    ctx.fillStyle = '#78716c'
    ctx.fillRect(2, 3, 52, 4)
    ctx.fillRect(2, 3, 4, 28)
    ctx.fillRect(50, 3, 4, 28)
    ctx.fillRect(2, 27, 52, 4)
    ctx.fillStyle = '#a8a29e'
    ctx.fillRect(2, 3, 52, 2)

    // Solo fértil + arbustos densos transbordando
    ctx.fillStyle = '#2d1e14'
    ctx.fillRect(6, 7, 44, 20)
    ctx.fillStyle = '#14452b'
    ctx.fillRect(5, 6, 46, 20)
    ctx.fillStyle = '#1f633d'
    ctx.fillRect(7, 8, 42, 16)
    ctx.fillStyle = '#2e8552'
    ctx.fillRect(9, 9, 14, 7)
    ctx.fillRect(26, 11, 18, 8)
    ctx.fillRect(14, 17, 16, 6)

    // Rosas vermelhas
    ctx.fillStyle = '#dc2626'
    for (const [rx, ry] of [[10, 10], [14, 15], [40, 11], [44, 18]] as const) {
      ctx.fillRect(rx, ry, 3, 3)
      ctx.fillStyle = '#fca5a5'
      ctx.fillRect(rx, ry, 1, 1)
      ctx.fillStyle = '#dc2626'
    }

    // Lavandas roxas
    ctx.fillStyle = '#9333ea'
    for (const [lx, ly] of [[20, 9], [23, 12], [32, 18], [35, 20]] as const) {
      ctx.fillRect(lx, ly, 2, 4)
      ctx.fillStyle = '#d8b4fe'
      ctx.fillRect(lx, ly, 1, 2)
      ctx.fillStyle = '#9333ea'
    }

    // Girassóis dourados
    for (const [gx, gy] of [[12, 20], [36, 9]] as const) {
      ctx.fillStyle = '#facc15'
      ctx.fillRect(gx, gy, 4, 4)
      ctx.fillStyle = '#78350f'
      ctx.fillRect(gx + 1, gy + 1, 2, 2)
    }

    // Flores Lunares bioluminescentes no centro
    for (const [mx, my] of [[26, 14], [30, 13], [28, 17]] as const) {
      ctx.fillStyle = glowLunar ? '#7dd3fc' : '#bae6fd'
      ctx.fillRect(mx, my, 3, 3)
      ctx.fillStyle = '#ffffff'
      ctx.fillRect(mx + 1, my + 1, 1, 1)
    }
  })
}

function getSundialPlazaSprite(): HTMLCanvasElement | null {
  // 156 x 156 -> escalado 2x = 312 x 312 (centrado em 0, 0)
  return buildCachedCanvas('grounds_sundial_plaza_v2', 156, 156, ctx => {
    const cx = 78
    const cy = 78

    // Borda de pedra musgosa
    ctx.fillStyle = '#3f5241'
    ctx.beginPath()
    ctx.arc(cx, cy, 76, 0, Math.PI * 2)
    ctx.fill()

    // Base circular de pedra clara
    ctx.fillStyle = '#6b655c'
    ctx.beginPath()
    ctx.arc(cx, cy, 73, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = '#8b8377'
    ctx.beginPath()
    ctx.arc(cx, cy, 69, 0, Math.PI * 2)
    ctx.fill()

    // Anel concêntrico em pedra polida
    ctx.strokeStyle = '#57524b'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.arc(cx, cy, 52, 0, Math.PI * 2)
    ctx.stroke()

    // Linhas radiais das lajes
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4
      ctx.beginPath()
      ctx.moveTo(cx + Math.cos(a) * 26, cy + Math.sin(a) * 26)
      ctx.lineTo(cx + Math.cos(a) * 69, cy + Math.sin(a) * 69)
      ctx.stroke()
    }

    // Relógio de Sol / Rosa-dos-Ventos Arcana em bronze e ouro no centro
    ctx.fillStyle = '#44403c'
    ctx.beginPath()
    ctx.arc(cx, cy, 26, 0, Math.PI * 2)
    ctx.fill()
    ctx.strokeStyle = '#d97706'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.arc(cx, cy, 24, 0, Math.PI * 2)
    ctx.stroke()

    // Pontas da rosa-dos-ventos
    for (let i = 0; i < 8; i++) {
      ctx.save()
      ctx.translate(cx, cy)
      ctx.rotate((i * Math.PI) / 4)
      ctx.fillStyle = i % 2 === 0 ? '#f59e0b' : '#b45309'
      ctx.beginPath()
      ctx.moveTo(0, i % 2 === 0 ? -21 : -15)
      ctx.lineTo(3, -5)
      ctx.lineTo(-3, -5)
      ctx.closePath()
      ctx.fill()
      ctx.restore()
    }
    // Gnomon central de bronze
    ctx.fillStyle = '#78350f'
    ctx.fillRect(cx - 4, cy - 4, 8, 8)
    ctx.fillStyle = '#fbbf24'
    ctx.fillRect(cx - 2, cy - 2, 4, 4)
    ctx.fillStyle = '#fef08a'
    ctx.fillRect(cx - 1, cy - 1, 2, 2)

    // 4 Bancos de madeira e ferro forjado nos cantos diagonais da praça
    const benches: ReadonlyArray<[number, number, boolean]> = [
      [34, 34, true],
      [122, 34, true],
      [34, 122, true],
      [122, 122, true],
    ]
    for (const [bx, by] of benches) {
      ctx.fillStyle = 'rgba(5, 8, 12, 0.35)'
      ctx.fillRect(bx - 12, by - 4, 24, 10)
      ctx.fillStyle = '#1e293b'
      ctx.fillRect(bx - 12, by - 5, 3, 9)
      ctx.fillRect(bx + 9, by - 5, 3, 9)
      ctx.fillStyle = '#6b4429'
      ctx.fillRect(bx - 10, by - 4, 20, 7)
      ctx.fillStyle = '#8b5e3c'
      ctx.fillRect(bx - 10, by - 4, 20, 2)
    }
  })
}

function drawOrganicStonePath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
) {
  // Meio-fio de pedra musgosa
  ctx.fillStyle = '#2d4434'
  ctx.fillRect(x - 6, y - 6, width + 12, height + 12)
  // Base de terra/cascalho entre as lajes
  ctx.fillStyle = '#47423a'
  ctx.fillRect(x, y, width, height)

  // Lajes irregulares encaixadas
  const stepX = 36
  const stepY = 30
  for (let py = y + 4; py < y + height - 6; py += stepY) {
    const rowShift = ((Math.floor(py / stepY) % 2) * 14)
    for (let px = x + 4 - rowShift; px < x + width - 6; px += stepX) {
      const sx = Math.max(x + 4, px)
      const ex = Math.min(x + width - 4, px + stepX - 5)
      const sy = py
      const ey = Math.min(y + height - 4, py + stepY - 5)
      if (ex - sx < 8 || ey - sy < 8) continue
      const tone = Math.abs(Math.floor(px * 7 + py * 13)) % 3
      ctx.fillStyle = tone === 0 ? '#78716c' : tone === 1 ? '#68625d' : '#857d75'
      ctx.fillRect(sx, sy, ex - sx, ey - sy)
      ctx.fillStyle = '#9c948b'
      ctx.fillRect(sx, sy, ex - sx, 2)
      ctx.fillStyle = '#44403c'
      ctx.fillRect(sx, ey - 2, ex - sx, 2)
    }
  }
}

function drawDirectionalSignpost(ctx: CanvasRenderingContext2D, x: number, y: number) {
  ctx.save()
  ctx.imageSmoothingEnabled = false
  // Sombra
  ctx.fillStyle = 'rgba(5, 10, 8, 0.4)'
  ctx.beginPath()
  ctx.ellipse(x + 2, y + 18, 12, 4, 0, 0, Math.PI * 2)
  ctx.fill()
  // Poste de madeira
  ctx.fillStyle = '#3b2416'
  ctx.fillRect(x - 3, y - 18, 6, 36)
  ctx.fillStyle = '#6b4429'
  ctx.fillRect(x - 2, y - 17, 4, 34)
  // 3 placas apontando (Estufas ←, Castelo ↑, Lago Negro →)
  ctx.fillStyle = '#7c5335'
  ctx.fillRect(x - 20, y - 16, 22, 6)
  ctx.fillRect(x - 2, y - 8, 22, 6)
  ctx.fillStyle = '#fef3c7'
  ctx.fillRect(x - 16, y - 14, 12, 2)
  ctx.fillRect(x + 3, y - 6, 12, 2)
  ctx.restore()
}

function drawPergolaLandmark(ctx: CanvasRenderingContext2D, bounds: { x: number; y: number; width: number; height: number }, timeSec: number) {
  const { x, y, width, height } = bounds
  const pulse = 0.7 + 0.3 * Math.sin(timeSec * 3.5)
  ctx.save()
  ctx.imageSmoothingEnabled = false

  // Sombra da pérgola
  ctx.fillStyle = 'rgba(5, 12, 8, 0.45)'
  ctx.fillRect(x + 8, y + 10, width, height)

  // Piso de pedra clara sob o coreto
  ctx.fillStyle = '#78716c'
  ctx.fillRect(x, y, width, height)
  ctx.fillStyle = '#a8a29e'
  ctx.fillRect(x + 6, y + 6, width - 12, height - 12)

  // Bancos internos de madeira
  ctx.fillStyle = '#5c3a23'
  ctx.fillRect(x + 28, y + 16, width - 56, 14)
  ctx.fillRect(x + 28, y + height - 30, width - 56, 14)
  ctx.fillStyle = '#8b5e3c'
  ctx.fillRect(x + 30, y + 18, width - 60, 4)
  ctx.fillRect(x + 30, y + height - 28, width - 60, 4)

  // Vigas da pérgola de pedra e madeira cobertas de trepadeiras floridas
  ctx.fillStyle = '#47423c'
  ctx.fillRect(x, y, width, 10)
  ctx.fillRect(x, y + height - 10, width, 10)
  for (let bx = x + 20; bx < x + width - 10; bx += 28) {
    ctx.fillStyle = '#5c3a23'
    ctx.fillRect(bx, y + 6, 8, height - 12)
  }

  // Trepadeiras verdes e flores sobre as vigas
  ctx.fillStyle = '#15803d'
  ctx.fillRect(x + 6, y - 4, width - 12, 12)
  ctx.fillRect(x + 6, y + height - 8, width - 12, 10)
  ctx.fillStyle = '#22c55e'
  for (let vx = x + 14; vx < x + width - 18; vx += 24) {
    ctx.fillRect(vx, y - 2, 14, 8)
    ctx.fillRect(vx + 6, y + height - 6, 12, 6)
    ctx.fillStyle = '#f472b6'
    ctx.fillRect(vx + 4, y, 4, 4)
    ctx.fillStyle = '#fde047'
    ctx.fillRect(vx + 10, y + height - 4, 3, 3)
    ctx.fillStyle = '#22c55e'
  }

  // 4 Pilares de pedra nos cantos com lanternas douradas penduradas
  for (const [px, py] of [[x, y], [x + width - 14, y], [x, y + height - 14], [x + width - 14, y + height - 14]] as const) {
    ctx.fillStyle = '#57534e'
    ctx.fillRect(px, py, 14, 14)
    ctx.fillStyle = '#d6d3d1'
    ctx.fillRect(px + 2, py + 2, 10, 6)
    ctx.fillStyle = `rgba(251, 191, 36, ${pulse.toFixed(2)})`
    ctx.fillRect(px + 4, py + 4, 6, 6)
  }

  ctx.restore()
}

function drawOrnamentalPondLandmark(ctx: CanvasRenderingContext2D, bounds: { x: number; y: number; width: number; height: number }, timeSec: number) {
  const { x, y, width, height } = bounds
  const cx = x + width / 2
  const cy = y + height / 2
  const wave = Math.round(Math.sin(timeSec * 2.2) * 3)
  ctx.save()
  ctx.imageSmoothingEnabled = false

  // Borda de pedras musgosas
  ctx.fillStyle = '#2d4a36'
  ctx.beginPath()
  ctx.ellipse(cx, cy, width * 0.52, height * 0.52, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#57534e'
  ctx.beginPath()
  ctx.ellipse(cx, cy, width * 0.49, height * 0.49, 0, 0, Math.PI * 2)
  ctx.fill()

  // Água azul animada em camadas
  ctx.fillStyle = '#0c4a6e'
  ctx.beginPath()
  ctx.ellipse(cx, cy, width * 0.44, height * 0.43, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#0284c7'
  ctx.beginPath()
  ctx.ellipse(cx - 4, cy - 3, width * 0.36, height * 0.34, 0, 0, Math.PI * 2)
  ctx.fill()

  // Ondinhas cintilantes
  ctx.fillStyle = '#7dd3fc'
  ctx.fillRect(cx - 42 + wave, cy - 18, 22, 2)
  ctx.fillRect(cx + 12 - wave, cy + 14, 24, 2)
  ctx.fillRect(cx - 16 + wave, cy + 26, 16, 2)

  // Vitórias-régias com flores cor-de-rosa
  for (const [lx, ly] of [[cx - 46, cy + 8], [cx + 42, cy - 16], [cx + 28, cy + 22]] as const) {
    ctx.fillStyle = '#15803d'
    ctx.beginPath()
    ctx.arc(lx, ly, 10, 0.2, Math.PI * 1.9)
    ctx.fill()
    ctx.fillStyle = '#fbcfe8'
    ctx.fillRect(lx - 2, ly - 2, 4, 4)
  }

  // Pequena ponte arqueada de madeira atravessando o lago
  ctx.fillStyle = '#3b2416'
  ctx.fillRect(cx - 18, y + 6, 36, height - 12)
  ctx.fillStyle = '#7c5335'
  for (let py = y + 10; py < y + height - 12; py += 10) {
    ctx.fillRect(cx - 15, py, 30, 7)
  }
  ctx.fillStyle = '#5c3a23'
  ctx.fillRect(cx - 18, y + 6, 4, height - 12)
  ctx.fillRect(cx + 14, y + 6, 4, height - 12)

  ctx.restore()
}

function drawMenhirCircleLandmark(
  ctx: CanvasRenderingContext2D,
  bounds: { x: number; y: number; width: number; height: number },
  timeSec: number,
  isDark: boolean,
) {
  const cx = bounds.x + bounds.width / 2
  const cy = bounds.y + bounds.height / 2
  const glow = isDark ? 0.75 + 0.25 * Math.sin(timeSec * 2.8) : 0.35 + 0.15 * Math.sin(timeSec * 2.0)

  ctx.save()
  ctx.imageSmoothingEnabled = false

  // Círculo gravado na relva/pedra
  ctx.fillStyle = 'rgba(56, 189, 248, 0.14)'
  ctx.beginPath()
  ctx.arc(cx, cy, 52, 0, Math.PI * 2)
  ctx.fill()
  ctx.strokeStyle = `rgba(56, 189, 248, ${(0.45 * glow).toFixed(2)})`
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.arc(cx, cy, 46, 0, Math.PI * 2)
  ctx.stroke()

  // 5 Menires de pedra antiga ao redor do círculo com runas celestes
  for (let i = 0; i < 5; i++) {
    const a = (i * Math.PI * 2) / 5 - Math.PI / 2
    const mx = Math.round(cx + Math.cos(a) * 38)
    const my = Math.round(cy + Math.sin(a) * 34)
    ctx.fillStyle = 'rgba(4, 8, 12, 0.45)'
    ctx.fillRect(mx - 6, my + 8, 16, 6)
    ctx.fillStyle = '#334155'
    ctx.fillRect(mx - 8, my - 14, 16, 24)
    ctx.fillStyle = '#64748b'
    ctx.fillRect(mx - 6, my - 12, 12, 16)
    ctx.fillStyle = '#94a3b8'
    ctx.fillRect(mx - 5, my - 12, 10, 3)
    // Runas celestes brilhantes
    ctx.fillStyle = `rgba(125, 211, 252, ${glow.toFixed(2)})`
    ctx.fillRect(mx - 2, my - 6, 4, 2)
    ctx.fillRect(mx - 1, my - 4, 2, 7)
    ctx.fillRect(mx - 3, my + 1, 6, 2)
  }

  ctx.restore()
}

function drawSoutheastOrchardGrove(ctx: CanvasRenderingContext2D, timeSec: number) {
  ctx.save()
  ctx.imageSmoothingEnabled = false

  // Pedras cobertas de musgo e arbustos de frutas silvestres no quadrante sudeste
  const rocks: ReadonlyArray<[number, number]> = [
    [420, 260],
    [520, 320],
    [390, 380],
  ]
  for (const [rx, ry] of rocks) {
    ctx.fillStyle = '#334155'
    ctx.fillRect(rx, ry, 28, 18)
    ctx.fillStyle = '#64748b'
    ctx.fillRect(rx + 2, ry + 2, 22, 10)
    ctx.fillStyle = '#15803d'
    ctx.fillRect(rx + 4, ry, 14, 6)
  }

  const bushes: ReadonlyArray<[number, number]> = [
    [460, 230],
    [560, 270],
    [450, 350],
    [540, 380],
  ]
  for (const [bx, by] of bushes) {
    ctx.fillStyle = '#14452b'
    ctx.beginPath()
    ctx.arc(bx, by, 16, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = '#1f633d'
    ctx.beginPath()
    ctx.arc(bx - 2, by - 2, 11, 0, Math.PI * 2)
    ctx.fill()
    // Frutas silvestres vermelhas e roxas
    ctx.fillStyle = '#ef4444'
    ctx.fillRect(bx - 6, by - 4, 3, 3)
    ctx.fillRect(bx + 4, by + 2, 3, 3)
    ctx.fillStyle = '#a855f7'
    ctx.fillRect(bx + 1, by - 5, 3, 3)
  }

  // Vaga-lumes dourados concentrados no bosque sudeste
  for (let i = 0; i < 10; i++) {
    const fx = 380 + ((i * 67) % 240) + Math.sin(timeSec * 1.4 + i) * 14
    const fy = 220 + ((i * 49) % 200) + Math.cos(timeSec * 1.7 + i * 1.3) * 10
    const alpha = 0.45 + 0.55 * Math.sin(timeSec * 4.2 + i * 1.9)
    ctx.fillStyle = `rgba(253, 224, 71, ${alpha.toFixed(2)})`
    ctx.fillRect(Math.round(fx), Math.round(fy), 3, 3)
  }

  ctx.restore()
}

export function renderCastleGroundsScenery(
  ctx: CanvasRenderingContext2D,
  timeSec: number,
  dayNight?: DayNightSnapshot,
): void {
  ctx.save()
  ctx.imageSmoothingEnabled = false

  // 1. Trilhas orgânicas de lajes de pedra ligando Norte, Leste, Oeste e mirante Sul
  drawOrganicStonePath(ctx, -64, -696, 128, 1260)
  drawOrganicStonePath(ctx, -936, -64, 1872, 128)

  // 2. Praça Circular de Pedra Clara com Relógio de Sol e 4 bancos
  const plaza = getSundialPlazaSprite()
  if (plaza) {
    ctx.drawImage(plaza, -156, -156, plaza.width * 2, plaza.height * 2)
  }

  // 3. Placa direcional de madeira no cruzamento
  drawDirectionalSignpost(ctx, 102, -98)

  // 4. Pomar & Bosque de Vaga-lumes no quadrante sudeste
  drawSoutheastOrchardGrove(ctx, timeSec)

  void dayNight
  ctx.restore()
}

export function renderCastleGroundsCollider(
  ctx: CanvasRenderingContext2D,
  wallId: string,
  tag: string | undefined,
  bounds: { x: number; y: number; width: number; height: number },
  timeSec: number,
  dayNight?: DayNightSnapshot,
): boolean {
  const isDark = dayNight?.phase === 'night' || dayNight?.phase === 'dusk'

  if (wallId.startsWith('tree-')) {
    const variant = wallId.endsWith('-2') ? 'willow' : 'oak'
    const sprite = getAncientTreeSprite(variant)
    if (sprite) {
      ctx.save()
      ctx.imageSmoothingEnabled = false
      const cx = bounds.x + bounds.width / 2
      const cy = bounds.y + bounds.height / 2
      ctx.drawImage(sprite, Math.round(cx - sprite.width), Math.round(cy - sprite.height - 8), sprite.width * 2, sprite.height * 2)
      ctx.restore()
      return true
    }
  }

  if (wallId.startsWith('bed-')) {
    const sprite = getFlowerbedSprite(isDark)
    if (sprite) {
      ctx.save()
      ctx.imageSmoothingEnabled = false
      const cx = bounds.x + bounds.width / 2
      const cy = bounds.y + bounds.height / 2
      ctx.drawImage(sprite, Math.round(cx - sprite.width), Math.round(cy - sprite.height), sprite.width * 2, sprite.height * 2)
      ctx.restore()
      return true
    }
  }

  if (tag === 'grounds_pergola') {
    drawPergolaLandmark(ctx, bounds, timeSec)
    return true
  }

  if (tag === 'grounds_pond') {
    drawOrnamentalPondLandmark(ctx, bounds, timeSec)
    return true
  }

  if (tag === 'grounds_menhirs') {
    drawMenhirCircleLandmark(ctx, bounds, timeSec, isDark)
    return true
  }

  return false
}
