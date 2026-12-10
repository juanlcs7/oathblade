const spriteCache = new Map<string, HTMLCanvasElement>()

type Draw = (c: CanvasRenderingContext2D) => void

function buildSprite(key: string, width: number, height: number, draw: Draw): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null
  const cached = spriteCache.get(key)
  if (cached) return cached
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const c = canvas.getContext('2d')
  if (!c) return null
  c.imageSmoothingEnabled = false
  draw(c)
  spriteCache.set(key, canvas)
  return canvas
}

function rect(c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, color: string) {
  c.fillStyle = color
  c.fillRect(x, y, w, h)
}

function dot(c: CanvasRenderingContext2D, x: number, y: number, color: string) {
  c.fillStyle = color
  c.fillRect(Math.round(x), Math.round(y), 1, 1)
}

function ring(
  c: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  rot: number,
  color: string,
  from = 0,
  to = Math.PI * 2,
) {
  const cos = Math.cos(rot)
  const sin = Math.sin(rot)
  for (let t = from; t <= to; t += 0.025) {
    const ex = rx * Math.cos(t)
    const ey = ry * Math.sin(t)
    dot(c, cx + ex * cos - ey * sin, cy + ex * sin + ey * cos, color)
  }
}

function fillCircle(
  c: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  colorAt: (dx: number, dy: number, dist: number) => string | null,
) {
  const r = Math.ceil(radius)
  for (let dy = -r; dy <= r; dy++) {
    for (let dx = -r; dx <= r; dx++) {
      const dist = Math.hypot(dx, dy)
      if (dist > radius) continue
      const color = colorAt(dx, dy, dist)
      if (color) dot(c, cx + dx, cy + dy, color)
    }
  }
}

function drawMahoganyPedestal(c: CanvasRenderingContext2D) {
  rect(c, 8, 32, 12, 4, '#3a2314')
  rect(c, 8, 32, 12, 1, '#7c4a2a')
  rect(c, 10, 28, 8, 4, '#5c3622')
  rect(c, 12, 21, 4, 8, '#7c4a2a')
  rect(c, 12, 21, 1, 8, '#a16c36')
  rect(c, 9, 32, 10, 1, '#b45309')
  rect(c, 11, 27, 6, 1, '#b45309')
}

/** Tapete real bordô & ouro com franjas, borda dupla e medalhão rúnico central (310x72). */
export function getLibraryCarpetSprite(): HTMLCanvasElement | null {
  return buildSprite('library_carpet', 310, 72, c => {
    const W = 310
    const H = 72
    // Franjas douradas nas pontas
    for (let y = 3; y < H - 3; y += 3) {
      rect(c, 0, y, 4, 2, '#f59e0b')
      rect(c, W - 4, y, 4, 2, '#f59e0b')
    }
    const bx = 4
    const bw = W - 8
    rect(c, bx, 2, bw, H - 4, '#d97706')
    rect(c, bx + 2, 4, bw - 4, H - 8, '#3f0d1a')
    rect(c, bx + 4, 6, bw - 8, H - 12, '#b45309')
    rect(c, bx + 5, 7, bw - 10, H - 14, '#5b1a2a')
    // Segunda linha geométrica interna
    rect(c, bx + 10, 11, bw - 20, 1, '#d97706')
    rect(c, bx + 10, H - 12, bw - 20, 1, '#d97706')

    // Losangos decorativos ao longo das bordas
    const diamond = (cx: number, cy: number) => {
      fillCircle(c, cx, cy, 3, (dx, dy) => (Math.abs(dx) + Math.abs(dy) <= 3 ? '#8a2a42' : null))
      dot(c, cx, cy, '#fbbf24')
    }
    for (let x = bx + 18; x < bx + bw - 18; x += 14) {
      if (Math.abs(x - 149) < 30) continue
      diamond(x, 17)
      diamond(x, H - 18)
    }

    // Medalhão rúnico central (sob o Atril do Grimório)
    const cx = 149
    const cy = 36
    fillCircle(c, cx, cy, 22, (_dx, _dy, d) => {
      if (d > 21) return null
      if (d > 19) return '#d97706'
      if (d > 17) return '#3f0d1a'
      if (d > 13.5) return '#8a2a42'
      if (d > 12) return '#f59e0b'
      if (d > 9) return '#4a1220'
      return '#2b0a13'
    })
    // Runa de quatro pontas
    rect(c, cx - 1, cy - 8, 2, 17, '#fbbf24')
    rect(c, cx - 8, cy - 1, 17, 2, '#fbbf24')
    for (let i = 1; i <= 4; i++) {
      dot(c, cx + i, cy - i, '#f59e0b')
      dot(c, cx - i, cy - i, '#f59e0b')
      dot(c, cx + i, cy + i, '#f59e0b')
      dot(c, cx - i, cy + i, '#f59e0b')
    }
    dot(c, cx, cy, '#fef08a')
    // Marcas ao redor do aro
    for (let a = 0; a < 12; a++) {
      const ang = (a * Math.PI) / 6
      dot(c, cx + Math.cos(ang) * 15.5, cy + Math.sin(ang) * 15.5, '#fbbf24')
    }
  })
}

/** Estrado octogonal de madeira com degrau iluminado (44x34). */
export function getLecternDaisSprite(): HTMLCanvasElement | null {
  return buildSprite('library_dais', 44, 34, c => {
    const octagon = (inset: number, color: string, topPad = 0) => {
      const h = 34 - topPad * 2
      for (let y = 0; y < h; y++) {
        const chamfer = Math.max(0, 6 - Math.min(y, h - 1 - y))
        rect(c, inset + chamfer, topPad + y, 44 - 2 * inset - 2 * chamfer, 1, color)
      }
    }
    octagon(0, '#3b2415')
    octagon(1, '#5c3622', 1)
    octagon(4, '#7c4a2a', 4)
    octagon(6, '#6b3a1f', 6)
    // Degrau frontal iluminado
    rect(c, 8, 31, 28, 1, '#f59e0b')
    rect(c, 10, 32, 24, 1, '#fde68a')
    rect(c, 8, 3, 28, 1, '#a16c36')
  })
}

/** Mesa de estudo com bancos (48x30): tampo de carvalho, livro, tinteiro, pergaminho e candelabro. */
export function getStudyTableSprite(): HTMLCanvasElement | null {
  return buildSprite('library_study_table', 48, 30, c => {
    const bench = (y: number) => {
      rect(c, 2, y, 44, 5, '#5c3622')
      rect(c, 2, y, 44, 1, '#7c4a2a')
      rect(c, 2, y + 4, 44, 1, '#3b2415')
      rect(c, 4, y + 5, 2, 1, '#2d1911')
      rect(c, 42, y + 5, 2, 1, '#2d1911')
    }
    bench(0)
    bench(25)
    // Tampo de carvalho polido
    rect(c, 0, 6, 48, 14, '#8b5a2b')
    rect(c, 0, 6, 48, 1, '#b07a3f')
    for (const gy of [9, 13, 16]) rect(c, 3, gy, 42, 1, '#7a4d22')
    rect(c, 0, 19, 48, 3, '#5c3622')
    rect(c, 0, 21, 48, 1, '#3b2415')
    rect(c, 2, 22, 3, 2, '#2d1911')
    rect(c, 43, 22, 3, 2, '#2d1911')

    // Candelabro de latão
    rect(c, 5, 16, 7, 2, '#b45309')
    rect(c, 7, 11, 2, 6, '#d97706')
    rect(c, 4, 10, 8, 1, '#f59e0b')
    rect(c, 4, 8, 1, 3, '#fef3c7')
    rect(c, 11, 8, 1, 3, '#fef3c7')
    rect(c, 7, 7, 2, 4, '#fef3c7')

    // Livro aberto de páginas amareladas
    rect(c, 15, 8, 16, 10, '#7f1d1d')
    rect(c, 16, 9, 7, 8, '#f5e6b8')
    rect(c, 23, 9, 7, 8, '#ecd69a')
    rect(c, 22, 9, 1, 8, '#a16207')
    for (const ty of [11, 13, 15]) {
      rect(c, 17, ty, 5, 1, '#9a6b2e')
      rect(c, 24, ty, 5, 1, '#9a6b2e')
    }

    // Tinteiro com pena branca
    rect(c, 34, 14, 4, 4, '#111827')
    rect(c, 35, 14, 1, 1, '#475569')
    dot(c, 37, 13, '#f8fafc')
    dot(c, 38, 12, '#f8fafc')
    dot(c, 39, 11, '#f8fafc')
    dot(c, 40, 10, '#e2e8f0')
    dot(c, 41, 9, '#e2e8f0')
    dot(c, 37, 12, '#cbd5e1')

    // Pergaminho desenrolado
    rect(c, 40, 12, 7, 7, '#f0e0b0')
    rect(c, 40, 12, 7, 1, '#d6b97a')
    rect(c, 40, 18, 7, 1, '#d6b97a')
    rect(c, 41, 14, 4, 1, '#92400e')
    rect(c, 41, 16, 5, 1, '#92400e')
  })
}

/** Esfera Armilar Dourada sobre base torneada de mogno (28x36). */
export function getArmillarySphereSprite(): HTMLCanvasElement | null {
  return buildSprite('library_armillary', 28, 36, c => {
    drawMahoganyPedestal(c)
    rect(c, 13, 1, 2, 22, '#b45309') // eixo
    ring(c, 14, 13, 12, 12, 0, '#f59e0b')
    ring(c, 14, 13, 11, 3.5, 0, '#fbbf24')
    ring(c, 14, 13, 3.5, 11, 0, '#d97706')
    ring(c, 14, 13, 10, 4, -0.55, '#f59e0b')
    // Realces em ouro claro
    ring(c, 14, 13, 12, 12, 0, '#fde68a', Math.PI * 1.05, Math.PI * 1.45)
    rect(c, 13, 12, 2, 2, '#38bdf8')
    dot(c, 13, 12, '#e0f2fe')
  })
}

/** Globo Terrestre Arcano com meridiano de latão sobre pedestal de mogno (28x36). */
export function getArcaneGlobeSprite(): HTMLCanvasElement | null {
  return buildSprite('library_globe', 28, 36, c => {
    drawMahoganyPedestal(c)
    fillCircle(c, 14, 13, 10, (dx, dy) => {
      const shade = dx + dy
      if (shade < -5) return '#3b82f6'
      if (shade > 7) return '#1e3a8a'
      return '#1d4ed8'
    })
    // Continentes em esmeralda e ouro
    const land = (cx: number, cy: number, rx: number, ry: number, color: string) => {
      for (let y = -ry; y <= ry; y++) {
        for (let x = -rx; x <= rx; x++) {
          if ((x * x) / (rx * rx) + (y * y) / (ry * ry) <= 1 && Math.hypot(cx + x - 14, cy + y - 13) < 9.2) {
            dot(c, cx + x, cy + y, color)
          }
        }
      }
    }
    land(11, 9, 4, 3, '#047857')
    land(17, 15, 3, 4, '#059669')
    land(9, 17, 2, 2, '#047857')
    dot(c, 12, 8, '#d97706')
    dot(c, 18, 14, '#fbbf24')
    // Meridiano de latão
    ring(c, 14, 13, 12, 12, 0.35, '#f59e0b', -2.6, 1.2)
    rect(c, 13, 2, 2, 1, '#fde68a')
    dot(c, 10, 7, '#bfdbfe')
  })
}

/** Suporte de pergaminhos: cilindro de madeira cheio de rolos coloridos (24x28). */
export function getScrollRackSprite(): HTMLCanvasElement | null {
  return buildSprite('library_scroll_rack', 24, 28, c => {
    rect(c, 5, 6, 3, 7, '#e8d8b0')
    rect(c, 10, 4, 3, 9, '#b91c1c')
    rect(c, 15, 7, 3, 6, '#1d4ed8')
    rect(c, 5, 6, 3, 1, '#fff7e0')
    rect(c, 10, 4, 3, 1, '#ef4444')
    rect(c, 15, 7, 3, 1, '#60a5fa')

    rect(c, 2, 12, 20, 14, '#5c3622')
    rect(c, 2, 12, 20, 1, '#b45309')
    rect(c, 2, 25, 20, 1, '#3b2415')
    const colors = ['#e8d8b0', '#d97706', '#b91c1c', '#1d4ed8', '#e2e8f0', '#7e22ce']
    let i = 0
    for (const cy of [16, 22]) {
      for (const cx of [6, 12, 18]) {
        fillCircle(c, cx, cy, 2.6, (_dx, _dy, d) => (d > 1.8 ? '#2d1911' : colors[i % colors.length]))
        i++
      }
    }
    rect(c, 3, 26, 3, 2, '#2d1911')
    rect(c, 18, 26, 3, 2, '#2d1911')
  })
}

/** Pilha de tomos antigos em escadinha com marcadores de fita (20x16). */
export function getTomePileSprite(): HTMLCanvasElement | null {
  return buildSprite('library_tome_pile', 20, 16, c => {
    rect(c, 1, 10, 18, 5, '#7f1d1d')
    rect(c, 2, 13, 16, 1, '#f5e6b8')
    rect(c, 1, 10, 18, 1, '#a62a2a')
    rect(c, 2, 11, 2, 3, '#fbbf24')
    rect(c, 3, 6, 15, 4, '#1e3a8a')
    rect(c, 3, 6, 15, 1, '#2f56b8')
    rect(c, 5, 8, 11, 1, '#f5e6b8')
    rect(c, 4, 7, 2, 2, '#fbbf24')
    rect(c, 2, 2, 13, 4, '#047857')
    rect(c, 2, 2, 13, 1, '#10a075')
    rect(c, 4, 4, 9, 1, '#f5e6b8')
    // Fitas marcadoras
    rect(c, 17, 11, 1, 5, '#dc2626')
    rect(c, 16, 15, 3, 1, '#dc2626')
    rect(c, 14, 3, 1, 4, '#f59e0b')
  })
}

/** Escada rolante de madeira com roldana de latão (14x32). */
export function getRollingLadderSprite(): HTMLCanvasElement | null {
  return buildSprite('library_ladder', 14, 32, c => {
    rect(c, 0, 0, 2, 32, '#7c4a2a')
    rect(c, 12, 0, 2, 32, '#7c4a2a')
    rect(c, 0, 0, 1, 32, '#a16c36')
    rect(c, 13, 0, 1, 32, '#4a2c1d')
    for (const y of [4, 10, 16, 22, 28]) {
      rect(c, 2, y, 10, 2, '#a16c36')
      rect(c, 2, y + 2, 10, 1, '#4a2c1d')
    }
    rect(c, 0, 0, 2, 2, '#f59e0b')
    rect(c, 12, 0, 2, 2, '#f59e0b')
  })
}
