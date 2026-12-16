import type { DayNightSnapshot } from '../../core/world/DayNightCycleSystem'
import type { RoomId } from '../../core/world/RoomTypes'
import type { Size, Vector2D } from '../../shared/types'
import type { RoomEnclosureKind } from '../tiles/RoomThemeConfig'

function renderDriftingCloudShadows(
  ctx: CanvasRenderingContext2D,
  viewport: Size,
  cameraPosition: Vector2D,
  dayNight: DayNightSnapshot,
  timeSec: number,
): void {
  if (dayNight.phase === 'night') return
  const { width, height } = viewport
  const shadowAlpha = dayNight.phase === 'day' ? 0.11 : 0.08
  ctx.save()
  ctx.fillStyle = '#060c18'
  ctx.globalAlpha = shadowAlpha
  for (let i = 0; i < 4; i++) {
    const spanX = width + 480
    const spanY = height + 360
    const cx = ((((i * 340 + timeSec * (14 + i * 3) - cameraPosition.x * 0.35) % spanX) + spanX) % spanX) - 240
    const cy = ((((i * 220 + timeSec * (7 + i * 2) - cameraPosition.y * 0.35) % spanY) + spanY) % spanY) - 180
    ctx.beginPath()
    ctx.ellipse(cx, cy, 160 + (i % 2) * 55, 78 + (i % 3) * 22, -0.3, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.restore()
}

function renderTopDownBlackLake(
  ctx: CanvasRenderingContext2D,
  viewport: Size,
  cameraPosition: Vector2D,
  dayNight: DayNightSnapshot,
  timeSec: number,
): void {
  const { width, height } = viewport
  const isNight = dayNight.phase === 'night'
  const isWarm = dayNight.phase === 'dawn' || dayNight.phase === 'dusk'

  // Gradiente rico azul-abissal / petróleo contínuo com os tiles do Lago Negro (#071324 -> #0d223d)
  const grad = ctx.createRadialGradient(width * 0.5, height * 0.5, 40, width * 0.5, height * 0.5, Math.hypot(width, height) * 0.65)
  grad.addColorStop(0, isNight ? '#071324' : isWarm ? '#102844' : '#0d223d')
  grad.addColorStop(0.55, isNight ? '#06101e' : '#091b31')
  grad.addColorStop(1, '#040b16')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, width, height)

  // Pedras submersas profundas em paralaxe com a cÃ¢mera
  const tile = 96
  const ox = -(((cameraPosition.x * 0.7) % tile) + tile) % tile
  const oy = -(((cameraPosition.y * 0.7) % tile) + tile) % tile
  ctx.fillStyle = isNight ? 'rgba(15, 34, 54, 0.45)' : 'rgba(18, 48, 70, 0.45)'
  for (let y = oy - tile; y < height + tile; y += tile) {
    for (let x = ox - tile; x < width + tile; x += tile) {
      const hash = Math.abs(Math.round((x - ox) * 13 + (y - oy) * 29)) % 7
      if (hash === 0 || hash === 3) {
        ctx.beginPath()
        ctx.ellipse(x + 36, y + 42, 22, 14, 0.4, 0, Math.PI * 2)
        ctx.fill()
      }
    }
  }

  // Ondas pixel-art animadas em camadas
  const waveShift = Math.floor(timeSec * 14)
  ctx.imageSmoothingEnabled = false
  for (let row = 0; row < height + 32; row += 28) {
    const wy = row + (Math.sin(timeSec * 1.3 + row * 0.05) * 3)
    const offset = ((row * 37 + waveShift - Math.round(cameraPosition.x * 0.6)) % 120 + 120) % 120
    ctx.fillStyle = isNight ? '#16324f' : isWarm ? '#2b4d6b' : '#1d4b6e'
    ctx.globalAlpha = 0.42
    for (let x = offset - 120; x < width + 120; x += 120) {
      ctx.fillRect(Math.round(x), Math.round(wy), 34, 3)
      ctx.fillRect(Math.round(x + 54), Math.round(wy + 12), 24, 2)
    }
  }

  // Reflexos da luz do dia / luar e estrelas na Ã¡gua
  ctx.fillStyle = isNight ? '#bae6fd' : isWarm ? '#fed7aa' : '#7dd3fc'
  ctx.globalAlpha = isNight ? 0.32 : 0.2
  for (let i = 0; i < 26; i++) {
    const shimmer = 0.4 + 0.6 * Math.sin(timeSec * 2.6 + i * 1.1)
    const sx = (((i * 97 - cameraPosition.x * 0.5) % width) + width) % width
    const sy = (((i * 61 - cameraPosition.y * 0.5) % height) + height) % height
    ctx.globalAlpha = (isNight ? 0.34 : 0.18) * shimmer
    ctx.fillRect(Math.round(sx), Math.round(sy), isNight ? 3 : 10, 2)
  }
  ctx.globalAlpha = 1

  // Silhueta distante de penhascos e pinheiros na margem oposta (norte/leste)
  ctx.save()
  ctx.fillStyle = isNight ? 'rgba(9, 18, 28, 0.72)' : 'rgba(15, 32, 44, 0.55)'
  const cliffShift = -((cameraPosition.x * 0.25) % 160)
  for (let cx = cliffShift - 160; cx < width + 160; cx += 160) {
    ctx.beginPath()
    ctx.moveTo(cx, 0)
    ctx.lineTo(cx + 160, 0)
    ctx.lineTo(cx + 140, 26)
    ctx.lineTo(cx + 84, 18)
    ctx.lineTo(cx + 38, 32)
    ctx.closePath()
    ctx.fill()
  }
  // Névoa baixa flutuando sobre a água
  ctx.fillStyle = isNight ? 'rgba(186, 230, 253, 0.07)' : 'rgba(224, 242, 254, 0.05)'
  for (let i = 0; i < 4; i++) {
    const mx = (((i * 320 + timeSec * (12 + i * 2) - cameraPosition.x * 0.35) % (width + 380)) + (width + 380)) % (width + 380) - 190
    const my = (i * 170 + 70) % height
    ctx.beginPath()
    ctx.ellipse(mx, my, 175, 36, 0, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.restore()

  renderDriftingCloudShadows(ctx, viewport, cameraPosition, dayNight, timeSec)
}

function renderTopDownForestMeadow(
  ctx: CanvasRenderingContext2D,
  viewport: Size,
  cameraPosition: Vector2D,
  dayNight: DayNightSnapshot,
  timeSec: number,
): void {
  const { width, height } = viewport
  // Gramado contÃ­nuo rico visto de cima
  ctx.fillStyle = '#183022'
  ctx.fillRect(0, 0, width, height)

  const cell = 64
  const ox = -(((cameraPosition.x * 0.85) % cell) + cell) % cell
  const oy = -(((cameraPosition.y * 0.85) % cell) + cell) % cell

  for (let y = oy - cell; y < height + cell; y += cell) {
    for (let x = ox - cell; x < width + cell; x += cell) {
      const gx = Math.round((x - ox + cameraPosition.x * 0.85) / cell)
      const gy = Math.round((y - oy + cameraPosition.y * 0.85) / cell)
      const h = Math.abs(gx * 31 + gy * 17) % 11

      // VariaÃ§Ãµes sutis de relva e musgo
      if (h < 4) {
        ctx.fillStyle = '#1e3c2a'
        ctx.fillRect(Math.round(x + 6), Math.round(y + 8), 28, 22)
      } else if (h === 4 || h === 5) {
        ctx.fillStyle = '#14291d'
        ctx.fillRect(Math.round(x + 14), Math.round(y + 18), 32, 24)
      }

      // Copas densas da Floresta Proibida ao redor da clareira
      if (h === 1 || h === 6 || h === 9) {
        const cx = x + 32
        const cy = y + 32
        ctx.fillStyle = 'rgba(5, 12, 10, 0.38)'
        ctx.beginPath()
        ctx.ellipse(cx + 5, cy + 8, 24, 18, 0, 0, Math.PI * 2)
        ctx.fill()
        ctx.fillStyle = '#0f2b1d'
        ctx.beginPath()
        ctx.arc(cx, cy, 24, 0, Math.PI * 2)
        ctx.fill()
        ctx.fillStyle = '#19452e'
        ctx.beginPath()
        ctx.arc(cx - 4, cy - 4, 17, 0, Math.PI * 2)
        ctx.fill()
        ctx.fillStyle = '#245e3f'
        ctx.beginPath()
        ctx.arc(cx - 7, cy - 7, 9, 0, Math.PI * 2)
        ctx.fill()
      } else if (h === 7) {
        // Pedra natural + arbusto
        ctx.fillStyle = '#334155'
        ctx.fillRect(Math.round(x + 20), Math.round(y + 24), 12, 9)
        ctx.fillStyle = '#22c55e'
        ctx.fillRect(Math.round(x + 30), Math.round(y + 28), 6, 5)
      }
    }
  }

  renderDriftingCloudShadows(ctx, viewport, cameraPosition, dayNight, timeSec)
}

function roofHash(gx: number, gy: number): number {
  return (Math.imul(gx, 73856093) ^ Math.imul(gy, 19349663)) >>> 0
}

function drawSlateOrTerracottaRoof(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  terracotta: boolean,
  horizontalRidge: boolean,
) {
  const base = terracotta ? '#8a4a32' : '#3a4a63'
  const light = terracotta ? '#a85d40' : '#4b5f7e'
  const dark = terracotta ? '#6b3825' : '#2b374b'
  ctx.fillStyle = 'rgba(4, 6, 12, 0.45)'
  ctx.fillRect(x + 8, y + 10, size - 12, size - 12)
  ctx.fillStyle = base
  ctx.fillRect(x, y, size, size)
  // Fileiras de telhas texturizadas
  for (let i = 0; i < size; i += 6) {
    ctx.fillStyle = (i / 6) % 2 === 0 ? light : dark
    if (horizontalRidge) ctx.fillRect(x, y + i, size, 1)
    else ctx.fillRect(x + i, y, 1, size)
  }
  // Cumeeira central e vertente iluminada
  ctx.fillStyle = terracotta ? '#c97a52' : '#7c8fae'
  if (horizontalRidge) {
    ctx.fillRect(x, y + size / 2 - 3, size, 6)
    ctx.fillStyle = dark
    ctx.fillRect(x, y + size / 2 + 3, size, 8)
  } else {
    ctx.fillRect(x + size / 2 - 3, y, 6, size)
    ctx.fillStyle = dark
    ctx.fillRect(x + size / 2 + 3, y, 8, size)
  }
  // Beiral de pedra
  ctx.fillStyle = '#6f6a5c'
  ctx.fillRect(x, y, size, 3)
  ctx.fillRect(x, y + size - 3, size, 3)
  ctx.fillRect(x, y, 3, size)
  ctx.fillRect(x + size - 3, y, 3, size)
}

function drawRoundTower(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  windowGlow: number,
) {
  ctx.fillStyle = 'rgba(4, 6, 12, 0.5)'
  ctx.beginPath()
  ctx.arc(cx + 9, cy + 12, 52, 0, Math.PI * 2)
  ctx.fill()
  // Anel de pedra com contrafortes
  ctx.fillStyle = '#6f6a5c'
  ctx.beginPath()
  ctx.arc(cx, cy, 52, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#8a8472'
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4
    ctx.fillRect(Math.round(cx + Math.cos(a) * 50) - 4, Math.round(cy + Math.sin(a) * 50) - 4, 8, 8)
  }
  // Telhado cÃ´nico azul/ardÃ³sia em gomos
  for (let i = 0; i < 8; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#34527e' : '#2a4268'
    ctx.beginPath()
    ctx.moveTo(cx, cy)
    ctx.arc(cx, cy, 43, (i * Math.PI) / 4, ((i + 1) * Math.PI) / 4)
    ctx.closePath()
    ctx.fill()
  }
  ctx.fillStyle = '#5d7fb0'
  ctx.beginPath()
  ctx.moveTo(cx, cy)
  ctx.arc(cx, cy, 43, -Math.PI * 0.85, -Math.PI * 0.35)
  ctx.closePath()
  ctx.fill()
  ctx.fillStyle = '#d4a24c'
  ctx.beginPath()
  ctx.arc(cx, cy, 5, 0, Math.PI * 2)
  ctx.fill()
  // Janelinhas gÃ³ticas com brilho Ã¢mbar
  ctx.fillStyle = `rgba(251, 191, 36, ${(0.35 + windowGlow * 0.6).toFixed(2)})`
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2 + Math.PI / 4
    ctx.fillRect(Math.round(cx + Math.cos(a) * 47) - 2, Math.round(cy + Math.sin(a) * 47) - 3, 4, 6)
  }
}

function drawSquareTower(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  windowGlow: number,
) {
  const s = 88
  const x = cx - s / 2
  const y = cy - s / 2
  ctx.fillStyle = 'rgba(4, 6, 12, 0.5)'
  ctx.fillRect(x + 9, y + 11, s, s)
  ctx.fillStyle = '#6f6a5c'
  ctx.fillRect(x, y, s, s)
  // Ameias (parapeito medieval)
  ctx.fillStyle = '#9a927f'
  for (let i = 0; i < s; i += 16) {
    ctx.fillRect(x + i, y, 10, 8)
    ctx.fillRect(x + i, y + s - 8, 10, 8)
    ctx.fillRect(x, y + i, 8, 10)
    ctx.fillRect(x + s - 8, y + i, 8, 10)
  }
  // Telhado piramidal (4 faces)
  const faces: [number, number, number, number, number, number, string][] = [
    [x + 10, y + 10, x + s - 10, y + 10, cx, cy, '#3e5a86'],
    [x + s - 10, y + 10, x + s - 10, y + s - 10, cx, cy, '#2d4568'],
    [x + s - 10, y + s - 10, x + 10, y + s - 10, cx, cy, '#243a58'],
    [x + 10, y + s - 10, x + 10, y + 10, cx, cy, '#34507a'],
  ]
  for (const [ax, ay, bx, by, px, py, color] of faces) {
    ctx.fillStyle = color
    ctx.beginPath()
    ctx.moveTo(ax, ay)
    ctx.lineTo(bx, by)
    ctx.lineTo(px, py)
    ctx.closePath()
    ctx.fill()
  }
  ctx.fillStyle = '#d4a24c'
  ctx.fillRect(cx - 3, cy - 3, 6, 6)
  ctx.fillStyle = `rgba(251, 191, 36, ${(0.35 + windowGlow * 0.6).toFixed(2)})`
  ctx.fillRect(x + 4, cy - 3, 4, 6)
  ctx.fillRect(x + s - 8, cy - 3, 4, 6)
}

function drawGardenPatch(ctx: CanvasRenderingContext2D, x: number, y: number, size: number, seed: number) {
  ctx.fillStyle = '#1e3a29'
  ctx.fillRect(x, y, size, size)
  ctx.fillStyle = '#264934'
  ctx.fillRect(x + 6, y + 8, size - 20, size - 24)
  for (let i = 0; i < 3; i++) {
    const tx = x + 28 + ((seed >> (i * 3)) % 70)
    const ty = y + 28 + ((seed >> (i * 2 + 1)) % 60)
    ctx.fillStyle = 'rgba(4, 8, 6, 0.4)'
    ctx.beginPath()
    ctx.arc(tx + 6, ty + 8, 26, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = '#14391f'
    ctx.beginPath()
    ctx.arc(tx, ty, 26, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = '#1f5a30'
    ctx.beginPath()
    ctx.arc(tx - 3, ty - 3, 18, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = '#4a9a52'
    ctx.beginPath()
    ctx.arc(tx - 8, ty - 8, 8, 0, Math.PI * 2)
    ctx.fill()
  }
}

function drawCrenellatedWalkway(ctx: CanvasRenderingContext2D, x: number, y: number, size: number, vertical: boolean) {
  ctx.fillStyle = '#6a6455'
  ctx.fillRect(x, y, size, size)
  ctx.fillStyle = '#857e6b'
  if (vertical) ctx.fillRect(x + 28, y, size - 56, size)
  else ctx.fillRect(x, y + 28, size, size - 56)
  ctx.fillStyle = '#a39a86'
  for (let i = 4; i < size; i += 18) {
    if (vertical) {
      ctx.fillRect(x + 6, y + i, 12, 10)
      ctx.fillRect(x + size - 18, y + i, 12, 10)
    } else {
      ctx.fillRect(x + i, y + 6, 10, 12)
      ctx.fillRect(x + i, y + size - 18, 10, 12)
    }
  }
}

function renderTopDownCastleRoofs(
  ctx: CanvasRenderingContext2D,
  viewport: Size,
  cameraPosition: Vector2D,
  dayNight: DayNightSnapshot,
  timeSec: number,
): void {
  const { width, height } = viewport
  // Panorama de Hogwarts visto de cima: telhados, torres, ameias, passarelas e jardins externos
  ctx.fillStyle = '#4a463d'
  ctx.fillRect(0, 0, width, height)

  const cell = 144
  const pad = 18
  const windowGlow = Math.max(0, Math.min(1, (dayNight.artificialLightBoost - 1) / 0.85))
  const ox = -(((cameraPosition.x * 0.75) % cell) + cell) % cell
  const oy = -(((cameraPosition.y * 0.75) % cell) + cell) % cell

  for (let y = oy - cell; y < height + cell; y += cell) {
    for (let x = ox - cell; x < width + cell; x += cell) {
      const gx = Math.round((x - ox + cameraPosition.x * 0.75) / cell)
      const gy = Math.round((y - oy + cameraPosition.y * 0.75) / cell)
      const h = roofHash(gx, gy)
      const kind = h % 10
      const ix = Math.round(x + pad)
      const iy = Math.round(y + pad)
      const inner = cell - pad * 2

      // Base de pedra dos pÃ¡tios entre os edifÃ­cios
      ctx.fillStyle = (h >> 4) % 2 === 0 ? '#59544a' : '#524d44'
      ctx.fillRect(Math.round(x), Math.round(y), cell, cell)

      if (kind <= 3) {
        drawSlateOrTerracottaRoof(ctx, ix, iy, inner, false, (h >> 8) % 2 === 0)
      } else if (kind <= 5) {
        drawSlateOrTerracottaRoof(ctx, ix, iy, inner, true, (h >> 8) % 2 === 0)
      } else if (kind === 6) {
        drawRoundTower(ctx, Math.round(x + cell / 2), Math.round(y + cell / 2), windowGlow)
      } else if (kind === 7) {
        drawSquareTower(ctx, Math.round(x + cell / 2), Math.round(y + cell / 2), windowGlow)
      } else if (kind === 8) {
        drawGardenPatch(ctx, Math.round(x), Math.round(y), cell, h >> 6)
      } else {
        drawCrenellatedWalkway(ctx, Math.round(x), Math.round(y), cell, (h >> 8) % 2 === 0)
      }
    }
  }

  renderDriftingCloudShadows(ctx, viewport, cameraPosition, dayNight, timeSec)
}

function renderInteriorArchitecturalCutaway(
  ctx: CanvasRenderingContext2D,
  viewport: Size,
): void {
  const { width, height } = viewport
  // Alvenaria escura de corte arquitetÃ´nico (#0b0e17) â€” nunca cÃ©u lateral fora de salas internas
  ctx.fillStyle = '#0b0e17'
  ctx.fillRect(0, 0, width, height)
}

function renderSubterraneanRockBackdrop(
  ctx: CanvasRenderingContext2D,
  viewport: Size,
  cameraPosition: Vector2D,
  timeSec: number,
): void {
  const { width, height } = viewport
  // Rocha subterrÃ¢nea profunda e veios aquÃ¡ticos escuros vistos de cima
  ctx.fillStyle = '#080f14'
  ctx.fillRect(0, 0, width, height)

  const cell = 84
  const ox = -(((cameraPosition.x * 0.7) % cell) + cell) % cell
  const oy = -(((cameraPosition.y * 0.7) % cell) + cell) % cell
  for (let y = oy - cell; y < height + cell; y += cell) {
    for (let x = ox - cell; x < width + cell; x += cell) {
      const gx = Math.round((x - ox + cameraPosition.x * 0.7) / cell)
      const gy = Math.round((y - oy + cameraPosition.y * 0.7) / cell)
      const h = Math.abs(gx * 29 + gy * 13) % 7
      ctx.fillStyle = h % 2 === 0 ? '#0d1921' : '#0a141b'
      ctx.fillRect(Math.round(x + 4), Math.round(y + 4), cell - 8, cell - 8)
      if (h === 1 || h === 5) {
        const glow = 0.14 + 0.08 * Math.sin(timeSec * 1.8 + gx + gy)
        ctx.fillStyle = `rgba(16, 185, 129, ${glow.toFixed(3)})`
        ctx.fillRect(Math.round(x + 18), Math.round(y + 36), 34, 4)
      }
    }
  }
}

function renderForbiddenForestBackdrop(
  ctx: CanvasRenderingContext2D,
  viewport: Size,
  cameraPosition: Vector2D,
  dayNight: DayNightSnapshot,
  timeSec: number,
): void {
  const { width, height } = viewport
  const isNight = dayNight.phase === 'night' || dayNight.phase === 'dusk'

  // Base densa da Floresta Proibida
  ctx.fillStyle = isNight ? '#0c1f16' : '#122c1e'
  ctx.fillRect(0, 0, width, height)

  const cell = 76
  const ox = -(((cameraPosition.x * 0.8) % cell) + cell) % cell
  const oy = -(((cameraPosition.y * 0.8) % cell) + cell) % cell

  // Camada de copas sobrepostas de pinheiros e carvalhos em múltiplos tons + rochas
  for (let y = oy - cell; y < height + cell; y += cell) {
    for (let x = ox - cell; x < width + cell; x += cell) {
      const gx = Math.round((x - ox + cameraPosition.x * 0.8) / cell)
      const gy = Math.round((y - oy + cameraPosition.y * 0.8) / cell)
      const h = roofHash(gx, gy)
      const kind = h % 5
      const cx = Math.round(x + 24 + (h % 28))
      const cy = Math.round(y + 24 + ((h >> 4) % 28))

      if (kind === 0 || kind === 2) {
        // Pinheiro pontiagudo da Floresta Proibida (vista top-down estrelada)
        ctx.fillStyle = 'rgba(4, 10, 8, 0.45)'
        ctx.beginPath()
        ctx.arc(cx + 6, cy + 8, 30, 0, Math.PI * 2)
        ctx.fill()
        ctx.fillStyle = '#0b2216'
        ctx.beginPath()
        ctx.arc(cx, cy, 30, 0, Math.PI * 2)
        ctx.fill()
        ctx.fillStyle = '#133a25'
        ctx.beginPath()
        ctx.arc(cx - 2, cy - 2, 22, 0, Math.PI * 2)
        ctx.fill()
        ctx.fillStyle = '#1e5436'
        ctx.beginPath()
        ctx.arc(cx - 5, cy - 5, 13, 0, Math.PI * 2)
        ctx.fill()
      } else if (kind === 1 || kind === 3) {
        // Carvalho frondoso multi-camada
        ctx.fillStyle = 'rgba(4, 10, 8, 0.4)'
        ctx.beginPath()
        ctx.ellipse(cx + 5, cy + 7, 28, 22, 0.3, 0, Math.PI * 2)
        ctx.fill()
        ctx.fillStyle = '#102d1d'
        ctx.beginPath()
        ctx.arc(cx, cy, 26, 0, Math.PI * 2)
        ctx.arc(cx + 12, cy + 4, 16, 0, Math.PI * 2)
        ctx.fill()
        ctx.fillStyle = '#1b4b30'
        ctx.beginPath()
        ctx.arc(cx - 3, cy - 3, 18, 0, Math.PI * 2)
        ctx.fill()
        ctx.fillStyle = '#2d6e45'
        ctx.beginPath()
        ctx.arc(cx - 7, cy - 6, 9, 0, Math.PI * 2)
        ctx.fill()
      } else {
        // Rochas musgosas na orla da floresta
        ctx.fillStyle = '#1f2937'
        ctx.fillRect(cx - 12, cy - 8, 24, 16)
        ctx.fillStyle = '#374151'
        ctx.fillRect(cx - 10, cy - 6, 18, 10)
        ctx.fillStyle = '#15803d'
        ctx.fillRect(cx - 8, cy - 6, 10, 5)
      }
    }
  }

  // Silhueta das muralhas e torres do Castelo ao norte quando a câmera se aproxima do topo
  if (cameraPosition.y < -180) {
    const wallHeight = Math.min(84, Math.max(0, Math.round((-cameraPosition.y - 180) * 0.18)))
    if (wallHeight > 4) {
      ctx.fillStyle = '#2b2926'
      ctx.fillRect(0, 0, width, wallHeight)
      ctx.fillStyle = '#44403c'
      for (let bx = 0; bx < width; bx += 42) {
        ctx.fillRect(bx, wallHeight - 10, 26, 10)
      }
    }
  }

  // Névoa baixa noturna deslizando sobre a floresta
  if (isNight) {
    ctx.save()
    ctx.fillStyle = 'rgba(148, 163, 184, 0.08)'
    for (let i = 0; i < 4; i++) {
      const mx = (((i * 310 + timeSec * (10 + i * 2) - cameraPosition.x * 0.3) % (width + 360)) + (width + 360)) % (width + 360) - 180
      const my = (i * 190 + 60) % height
      ctx.beginPath()
      ctx.ellipse(mx, my, 180, 44, 0, 0, Math.PI * 2)
      ctx.fill()
    }
    ctx.restore()
  }

  renderDriftingCloudShadows(ctx, viewport, cameraPosition, dayNight, timeSec)
}

export function renderExteriorBackdrop(
  ctx: CanvasRenderingContext2D,
  viewport: Size,
  cameraPosition: Vector2D,
  enclosureKind: RoomEnclosureKind,
  dayNight: DayNightSnapshot,
  timeSec: number,
  roomId?: RoomId,
): void {
  ctx.save()
  if (enclosureKind === 'open_exterior') {
    if (roomId === 'black_lake_bridge') {
      renderTopDownBlackLake(ctx, viewport, cameraPosition, dayNight, timeSec)
    } else if (roomId === 'castle_grounds') {
      renderForbiddenForestBackdrop(ctx, viewport, cameraPosition, dayNight, timeSec)
    } else {
      renderTopDownForestMeadow(ctx, viewport, cameraPosition, dayNight, timeSec)
    }
  } else if (enclosureKind === 'open_courtyard') {
    renderTopDownCastleRoofs(ctx, viewport, cameraPosition, dayNight, timeSec)
  } else if (enclosureKind === 'subterranean_aquatic') {
    renderSubterraneanRockBackdrop(ctx, viewport, cameraPosition, timeSec)
  } else {
    renderInteriorArchitecturalCutaway(ctx, viewport)
  }
  ctx.restore()
}
