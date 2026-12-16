import type { DayNightSnapshot } from '../../core/world/DayNightCycleSystem'
import {
  getConnectedPeripheralLandings,
  type MovingStaircaseState,
  type MovingStairFlight,
  type StairLanding,
} from '../../core/world/MovingStaircaseSystem'
import type { RoomDefinition } from '../../core/world/RoomTypes'
import type { Vector2D } from '../../shared/types'
import { drawStaircaseGalleryDecor, STAIRCASE_ABYSS_CANDLES } from './StaircaseFurnitureAtlas'

const DOCK_GAP_HALF = 56

function drawGothicTowerAbyss(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  timeSec: number,
  cameraPosition: Vector2D,
  dayNight?: DayNightSnapshot,
) {
  const halfW = width / 2
  const halfH = height / 2

  ctx.save()
  ctx.imageSmoothingEnabled = false

  // 1. Profundidade vertical da Torre Gótica em camadas (#080c17 -> #161c2e)
  const abyssGrad = ctx.createRadialGradient(0, 0, 50, 0, 0, halfW * 1.12)
  abyssGrad.addColorStop(0, '#080c17')
  abyssGrad.addColorStop(0.45, '#0d1323')
  abyssGrad.addColorStop(0.82, '#131b2e')
  abyssGrad.addColorStop(1, '#1b243b')
  ctx.fillStyle = abyssGrad
  ctx.fillRect(-halfW, -halfH, width, height)

  // 2. Camada profunda da torre (-12% paralaxe): alvenaria curva, contrafortes e arcos ogivais
  const pxDeep = Math.round(-cameraPosition.x * 0.12)
  const pyDeep = Math.round(-cameraPosition.y * 0.12)
  ctx.save()
  ctx.translate(pxDeep, pyDeep)

  // Anéis concêntricos de alvenaria descendo na torre
  for (const ring of [
    { r: 440, color: 'rgba(30, 41, 66, 0.52)', blocks: 24 },
    { r: 340, color: 'rgba(22, 31, 52, 0.58)', blocks: 20 },
    { r: 240, color: 'rgba(15, 23, 42, 0.65)', blocks: 16 },
  ]) {
    ctx.fillStyle = ring.color
    for (let i = 0; i < ring.blocks; i++) {
      const ang = (i * Math.PI * 2) / ring.blocks
      ctx.save()
      ctx.rotate(ang)
      ctx.fillRect(-26, -ring.r, 52, 16)
      ctx.fillStyle = 'rgba(71, 85, 105, 0.14)'
      ctx.fillRect(-24, -ring.r, 48, 2)
      ctx.fillStyle = ring.color
      ctx.restore()
    }
  }

  // Grandes arcos ogivais góticos e contrafortes nas paredes internas do poço
  for (let i = 0; i < 8; i++) {
    ctx.save()
    ctx.rotate((i * Math.PI) / 4 + Math.PI / 8)
    // Contrafortes verticais
    ctx.fillStyle = 'rgba(26, 35, 58, 0.78)'
    ctx.fillRect(-48, -460, 14, 150)
    ctx.fillRect(34, -460, 14, 150)
    // Verga ogival em degraus
    ctx.fillStyle = 'rgba(38, 50, 78, 0.65)'
    ctx.fillRect(-44, -460, 88, 18)
    ctx.fillRect(-34, -442, 68, 12)
    ctx.fillRect(-22, -430, 44, 8)
    // Vitral distante embutido no arco
    ctx.fillStyle = 'rgba(56, 189, 248, 0.08)'
    ctx.fillRect(-24, -420, 48, 72)
    ctx.fillStyle = 'rgba(15, 23, 42, 0.65)'
    ctx.fillRect(-2, -420, 4, 72)
    ctx.fillRect(-24, -388, 48, 4)
    ctx.restore()
  }

  // Silhuetas de patamares e escadas muito abaixo
  const deepAngles = [0.46, 2.02, 3.6, 5.16]
  for (let i = 0; i < deepAngles.length; i++) {
    ctx.save()
    ctx.rotate(deepAngles[i] + Math.sin(timeSec * 0.14 + i * 1.5) * 0.03)
    ctx.fillStyle = 'rgba(15, 23, 42, 0.9)'
    ctx.fillRect(92, -24, 218, 48)
    ctx.fillStyle = 'rgba(71, 85, 105, 0.22)'
    for (let sx = 100; sx < 302; sx += 16) {
      ctx.fillRect(sx, -20, 6, 40)
    }
    ctx.restore()
  }
  ctx.restore()

  // 3. Camada intermediária (-6% paralaxe): escadas e patamares do andar logo abaixo
  const pxMid = Math.round(-cameraPosition.x * 0.06)
  const pyMid = Math.round(-cameraPosition.y * 0.06)
  ctx.save()
  ctx.translate(pxMid, pyMid)

  // Patamar central distante no andar inferior
  ctx.fillStyle = 'rgba(20, 29, 48, 0.78)'
  ctx.fillRect(-104, -104, 208, 208)
  ctx.fillStyle = 'rgba(148, 163, 184, 0.12)'
  ctx.fillRect(-98, -98, 196, 4)
  ctx.fillRect(-98, 94, 196, 4)

  const midAngles = [0.78, 2.35, 3.92, 5.5]
  for (let i = 0; i < midAngles.length; i++) {
    ctx.save()
    ctx.rotate(midAngles[i] + Math.cos(timeSec * 0.16 + i) * 0.02)
    ctx.fillStyle = 'rgba(25, 36, 58, 0.84)'
    ctx.fillRect(108, -28, 236, 56)
    ctx.fillStyle = 'rgba(100, 116, 139, 0.28)'
    for (let sx = 116; sx < 336; sx += 18) {
      ctx.fillRect(sx, -23, 7, 46)
    }
    ctx.fillStyle = 'rgba(217, 119, 6, 0.22)'
    ctx.fillRect(108, -28, 236, 4)
    ctx.fillRect(108, 24, 236, 4)
    ctx.restore()
  }
  ctx.restore()

  // 4. Feixes diagonais de luz de vitrais altos reagindo ao ciclo Dia/Noite
  const lightColor = dayNight?.windowLightColor ?? '#93c5fd'
  ctx.save()
  ctx.globalAlpha = 0.085
  ctx.fillStyle = lightColor
  for (const beamX of [-340, -60, 220]) {
    ctx.beginPath()
    ctx.moveTo(beamX, -halfH)
    ctx.lineTo(beamX + 115, -halfH)
    ctx.lineTo(beamX + 275, halfH)
    ctx.lineTo(beamX + 145, halfH)
    ctx.closePath()
    ctx.fill()
  }
  ctx.restore()

  // 5. Velas Flutuantes Encantadas no espaço aberto do abismo
  for (const candle of STAIRCASE_ABYSS_CANDLES) {
    const bobY = Math.round(Math.sin(timeSec * 2.1 + candle.phase) * 5)
    const cx = Math.round(candle.x)
    const cy = Math.round(candle.y + bobY)
    const flick = 0.72 + 0.28 * Math.sin(timeSec * 8.5 + candle.phase * 2)

    // Reflexo dourado suave no abismo
    const glow = ctx.createRadialGradient(cx, cy - 6, 1, cx, cy - 6, 26 * candle.scale)
    glow.addColorStop(0, `rgba(253, 224, 71, ${(0.32 * flick).toFixed(3)})`)
    glow.addColorStop(0.5, `rgba(245, 158, 11, ${(0.12 * flick).toFixed(3)})`)
    glow.addColorStop(1, 'rgba(245, 158, 11, 0)')
    ctx.fillStyle = glow
    ctx.fillRect(cx - 28, cy - 34, 56, 56)

    // Corpo da vela de cera creme
    ctx.fillStyle = '#e7dcc8'
    ctx.fillRect(cx - 2, cy - 3, 4, 10)
    ctx.fillStyle = '#fef3c7'
    ctx.fillRect(cx - 1, cy - 3, 2, 8)
    // Chama animada
    ctx.fillStyle = '#f97316'
    ctx.fillRect(cx - 2, cy - 8, 4, 5)
    ctx.fillStyle = '#fde047'
    ctx.fillRect(cx - 1, cy - 9, 2, 5)
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(cx, cy - 7, 1, 2)
  }

  ctx.restore()
}

function drawRoyalCarpet(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
) {
  ctx.save()
  ctx.imageSmoothingEnabled = false
  // Borda sombreada
  ctx.fillStyle = 'rgba(28, 12, 14, 0.45)'
  ctx.fillRect(x - 1, y - 1, width + 2, height + 2)
  // Tecido bordô real
  ctx.fillStyle = '#6f1820'
  ctx.fillRect(x, y, width, height)
  ctx.fillStyle = '#8b1e28'
  ctx.fillRect(x + 4, y + 4, Math.max(0, width - 8), Math.max(0, height - 8))
  // Filigrana dourada dupla nas bordas
  ctx.fillStyle = '#d97706'
  ctx.fillRect(x + 3, y + 3, Math.max(0, width - 6), 2)
  ctx.fillRect(x + 3, y + height - 5, Math.max(0, width - 6), 2)
  ctx.fillRect(x + 3, y + 3, 2, Math.max(0, height - 6))
  ctx.fillRect(x + width - 5, y + 3, 2, Math.max(0, height - 6))

  // Losangos dourados discretos ao longo do eixo principal
  ctx.fillStyle = 'rgba(251, 191, 36, 0.35)'
  if (height > width) {
    const cx = Math.round(x + width / 2)
    for (let cy = y + 24; cy < y + height - 20; cy += 36) {
      ctx.fillRect(cx - 4, cy - 2, 8, 4)
      ctx.fillRect(cx - 2, cy - 4, 4, 8)
    }
  } else {
    const cy = Math.round(y + height / 2)
    for (let cx = x + 24; cx < x + width - 20; cx += 36) {
      ctx.fillRect(cx - 4, cy - 2, 8, 4)
      ctx.fillRect(cx - 2, cy - 4, 4, 8)
    }
  }
  ctx.restore()
}

function drawSculptedBalustradeSegment(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  gapCenter?: number,
) {
  const horizontal = Math.abs(y1 - y2) < 1
  if (horizontal) {
    const minX = Math.min(x1, x2)
    const maxX = Math.max(x1, x2)
    const segments: Array<[number, number]> =
      gapCenter !== undefined
        ? [
            [minX, Math.max(minX, gapCenter - DOCK_GAP_HALF)],
            [Math.min(maxX, gapCenter + DOCK_GAP_HALF), maxX],
          ]
        : [[minX, maxX]]

    for (const [sx, ex] of segments) {
      const len = ex - sx
      if (len < 12) continue
      // Base de pedra esculpida da balaustrada
      ctx.fillStyle = '#292524'
      ctx.fillRect(sx, y1 - 6, len, 12)
      ctx.fillStyle = '#57534e'
      ctx.fillRect(sx + 1, y1 - 5, len - 2, 10)
      // Colunas torneadas internas (balaústres)
      for (let bx = sx + 12; bx <= ex - 12; bx += 14) {
        ctx.fillStyle = '#78716c'
        ctx.fillRect(bx - 2, y1 - 4, 4, 8)
        ctx.fillStyle = '#d6cab5'
        ctx.fillRect(bx - 1, y1 - 3, 2, 6)
      }
      // Corrimão contínuo de mármore e bronze/ouro
      ctx.fillStyle = '#b45309'
      ctx.fillRect(sx, y1 - 3, len, 5)
      ctx.fillStyle = '#f59e0b'
      ctx.fillRect(sx + 1, y1 - 2, len - 2, 2)
      ctx.fillStyle = '#fef3c7'
      ctx.fillRect(sx + 2, y1 - 2, len - 4, 1)

      // Pilares ornamentais terminais com esfera dourada ladeando a passagem
      for (const endX of [sx, ex - 10]) {
        ctx.fillStyle = '#292524'
        ctx.fillRect(endX, y1 - 8, 10, 16)
        ctx.fillStyle = '#a89b84'
        ctx.fillRect(endX + 1, y1 - 7, 8, 14)
        ctx.fillStyle = '#d97706'
        ctx.fillRect(endX + 2, y1 - 5, 6, 10)
        ctx.fillStyle = '#fde047'
        ctx.fillRect(endX + 3, y1 - 4, 4, 4)
      }
    }
  } else {
    const minY = Math.min(y1, y2)
    const maxY = Math.max(y1, y2)
    const segments: Array<[number, number]> =
      gapCenter !== undefined
        ? [
            [minY, Math.max(minY, gapCenter - DOCK_GAP_HALF)],
            [Math.min(maxY, gapCenter + DOCK_GAP_HALF), maxY],
          ]
        : [[minY, maxY]]

    for (const [sy, ey] of segments) {
      const len = ey - sy
      if (len < 12) continue
      ctx.fillStyle = '#292524'
      ctx.fillRect(x1 - 6, sy, 12, len)
      ctx.fillStyle = '#57534e'
      ctx.fillRect(x1 - 5, sy + 1, 10, len - 2)
      for (let by = sy + 12; by <= ey - 12; by += 14) {
        ctx.fillStyle = '#78716c'
        ctx.fillRect(x1 - 4, by - 2, 8, 4)
        ctx.fillStyle = '#d6cab5'
        ctx.fillRect(x1 - 3, by - 1, 6, 2)
      }
      ctx.fillStyle = '#b45309'
      ctx.fillRect(x1 - 3, sy, 5, len)
      ctx.fillStyle = '#f59e0b'
      ctx.fillRect(x1 - 2, sy + 1, 2, len - 2)
      ctx.fillStyle = '#fef3c7'
      ctx.fillRect(x1 - 2, sy + 2, 1, len - 4)

      for (const endY of [sy, ey - 10]) {
        ctx.fillStyle = '#292524'
        ctx.fillRect(x1 - 8, endY, 16, 10)
        ctx.fillStyle = '#a89b84'
        ctx.fillRect(x1 - 7, endY + 1, 14, 8)
        ctx.fillStyle = '#d97706'
        ctx.fillRect(x1 - 5, endY + 2, 10, 6)
        ctx.fillStyle = '#fde047'
        ctx.fillRect(x1 - 4, endY + 3, 4, 4)
      }
    }
  }
}

function drawLandingSupportWall25D(ctx: CanvasRenderingContext2D, landing: StairLanding) {
  const { x, y, width, height } = landing.bounds
  const wallDepth = 38

  // Sombra profunda lançada no abismo abaixo da estrutura
  ctx.fillStyle = 'rgba(2, 4, 12, 0.72)'
  ctx.fillRect(x + 8, y + height + 10, width, wallDepth + 8)

  // Parede vertical de alvenaria de pedra esculpida sob a borda sul do patamar
  ctx.fillStyle = '#292524'
  ctx.fillRect(x, y + height - 2, width, wallDepth)
  ctx.fillStyle = '#3f3a36'
  ctx.fillRect(x + 2, y + height, width - 4, 12)
  ctx.fillStyle = '#322e2b'
  ctx.fillRect(x + 2, y + height + 12, width - 4, 12)
  ctx.fillStyle = '#221f1d'
  ctx.fillRect(x + 2, y + height + 24, width - 4, wallDepth - 26)

  // Arcos de sustentação e colunas descendo para o abismo
  const archSpacing = 64
  for (let ax = x + 16; ax <= x + width - 48; ax += archSpacing) {
    // Vão sombreado do arco de sustentação
    ctx.fillStyle = '#0f131f'
    ctx.fillRect(ax + 8, y + height + 10, 32, wallDepth - 12)
    ctx.fillRect(ax + 12, y + height + 6, 24, 6)
    // Pedra de fecho no topo do arco
    ctx.fillStyle = '#6b655e'
    ctx.fillRect(ax + 20, y + height + 2, 8, 6)
    // Coluna vertical de sustentação entre os arcos
    ctx.fillStyle = '#57534e'
    ctx.fillRect(ax - 4, y + height, 10, wallDepth)
    ctx.fillStyle = '#78716c'
    ctx.fillRect(ax - 2, y + height, 3, wallDepth - 4)
  }

  // Contraforte lateral escuro à direita (volume 2.5D)
  ctx.fillStyle = 'rgba(12, 14, 22, 0.55)'
  ctx.fillRect(x + width, y + 6, 10, height + wallDepth - 8)
}

function drawMonumentalLanding(
  ctx: CanvasRenderingContext2D,
  landing: StairLanding,
  connected: Set<Exclude<StairLanding['id'], 'center_hub'>>,
  timeSec: number,
) {
  const { x, y, width, height } = landing.bounds
  ctx.save()
  ctx.imageSmoothingEnabled = false

  // 1. Parede vertical de sustentação com arcos e colunas descendo para o abismo (2.5D real)
  drawLandingSupportWall25D(ctx, landing)

  // 2. Moldura externa de pedra talhada e ardósia nobre
  ctx.fillStyle = '#3f3a36'
  ctx.fillRect(x, y, width, height)

  // 3. Piso de mármore quente creme-dourado & pedra nobre
  const inset = 10
  ctx.fillStyle = '#c8ba9f'
  ctx.fillRect(x + inset, y + inset, width - inset * 2, height - inset * 2)

  const tile = 32
  for (let ty = y + inset; ty < y + height - inset; ty += tile) {
    for (let tx = x + inset; tx < x + width - inset; tx += tile) {
      const tw = Math.min(tile - 2, x + width - inset - tx)
      const th = Math.min(tile - 2, y + height - inset - ty)
      if (tw <= 0 || th <= 0) continue
      const isWarm = (Math.floor(tx / tile) + Math.floor(ty / tile)) % 2 === 0
      ctx.fillStyle = isWarm ? '#dfd3be' : '#cfc0a5'
      ctx.fillRect(tx, ty, tw, th)
      // Brilho chanfrado superior esquerdo
      ctx.fillStyle = isWarm ? '#ece3d2' : '#ddd1ba'
      ctx.fillRect(tx, ty, tw, 2)
      ctx.fillRect(tx, ty, 2, th)
      // Veio sutil de mármore
      ctx.fillStyle = 'rgba(138, 121, 95, 0.25)'
      ctx.fillRect(tx + 6, ty + Math.floor(th * 0.5), Math.max(2, tw - 12), 1)
      // Sombra de junta inferior
      ctx.fillStyle = '#9e8f77'
      ctx.fillRect(tx, ty + th - 1, tw, 1)
    }
  }

  // Borda chanfrada clara e filete dourado embutido no mármore
  ctx.fillStyle = '#78716c'
  ctx.fillRect(x + 2, y + 2, width - 4, 3)
  ctx.fillStyle = 'rgba(217, 119, 6, 0.55)'
  ctx.fillRect(x + 14, y + 14, width - 28, 2)
  ctx.fillRect(x + 14, y + height - 16, width - 28, 2)
  ctx.fillRect(x + 14, y + 14, 2, height - 28)
  ctx.fillRect(x + width - 16, y + 14, 2, height - 28)

  // 4. Tapetes Reais Bordô com Filigrana Dourada guiando até cada saída
  if (landing.id === 'west_landing') {
    // Corredor principal da Galeria Oeste ligando Biblioteca e Aethelgard
    drawRoyalCarpet(ctx, -492, -395, 76, 515)
    // Ramal leste para a escada oeste e ramal oeste para a Biblioteca
    drawRoyalCarpet(ctx, -534, -34, 182, 68)
    // Ramal para o Dormitório Aethelgard
    drawRoyalCarpet(ctx, -534, -388, 118, 64)
  } else if (landing.id === 'east_landing') {
    // Corredor principal da Galeria Leste ligando Salão Principal e Ignisval
    drawRoyalCarpet(ctx, 416, -395, 76, 515)
    drawRoyalCarpet(ctx, 352, -34, 182, 68)
    drawRoyalCarpet(ctx, 416, -388, 118, 64)
  } else if (landing.id === 'north_landing') {
    // Tapete ligando a escada norte à Sala de Feitiços
    drawRoyalCarpet(ctx, -38, -532, 76, 180)
  } else if (landing.id === 'south_landing') {
    // Tapete central ligando a escada sul ao Pátio Central
    drawRoyalCarpet(ctx, -38, 352, 76, 178)
    // Corredor leste ligando até a Masmorra de Poções
    drawRoyalCarpet(ctx, -20, 412, 384, 66)
    drawRoyalCarpet(ctx, 290, 420, 68, 108)
  }

  // 5. Centro Monumental do Patamar Central (Astrolábio + Nicho Lateral da Alavanca)
  if (landing.id === 'center_hub') {
    // Tapetes curtos apontando para as 4 entradas cardinais
    drawRoyalCarpet(ctx, -36, -152, 72, 62)
    drawRoyalCarpet(ctx, -36, 90, 72, 62)
    drawRoyalCarpet(ctx, -152, -36, 62, 72)
    drawRoyalCarpet(ctx, 90, -36, 62, 72)

    // Base de ardósia nobre sob o Astrolábio central
    ctx.fillStyle = '#292524'
    ctx.beginPath()
    ctx.arc(0, 0, 82, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = '#3c3631'
    ctx.beginPath()
    ctx.arc(0, 0, 75, 0, Math.PI * 2)
    ctx.fill()

    // Anéis concêntricos de bronze e ouro
    ctx.strokeStyle = '#b45309'
    ctx.lineWidth = 4
    ctx.beginPath()
    ctx.arc(0, 0, 76, 0, Math.PI * 2)
    ctx.stroke()

    ctx.strokeStyle = '#fbbf24'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.arc(0, 0, 58, 0, Math.PI * 2)
    ctx.stroke()

    ctx.strokeStyle = 'rgba(254, 240, 138, 0.65)'
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.arc(0, 0, 38, 0, Math.PI * 2)
    ctx.stroke()

    // Rosa-dos-Ventos de 8 pontas
    for (let i = 0; i < 8; i++) {
      ctx.save()
      ctx.rotate((i * Math.PI) / 4)
      const major = i % 2 === 0
      ctx.fillStyle = major ? '#f59e0b' : '#b45309'
      ctx.beginPath()
      ctx.moveTo(0, major ? -72 : -54)
      ctx.lineTo(major ? 9 : 5, -22)
      ctx.lineTo(major ? -9 : -5, -22)
      ctx.closePath()
      ctx.fill()
      if (major) {
        ctx.fillStyle = '#fef3c7'
        ctx.beginPath()
        ctx.moveTo(0, -68)
        ctx.lineTo(4, -26)
        ctx.lineTo(0, -26)
        ctx.closePath()
        ctx.fill()
      }
      ctx.restore()
    }

    // Marcadores giratórios sutis do astrolábio
    ctx.save()
    ctx.rotate(timeSec * 0.25)
    ctx.fillStyle = '#fde047'
    for (let i = 0; i < 4; i++) {
      const ang = (i * Math.PI) / 2 + Math.PI / 4
      ctx.fillRect(Math.round(Math.cos(ang) * 66) - 3, Math.round(Math.sin(ang) * 66) - 3, 6, 6)
    }
    ctx.restore()

    // Placa rúnica lateral ornamentada emoldurando a Alavanca Rúnica (x=74..112, y=-17..17) sem sobrepor o centro
    ctx.fillStyle = '#292524'
    ctx.fillRect(68, -24, 50, 48)
    ctx.fillStyle = '#44403c'
    ctx.fillRect(70, -22, 46, 44)
    ctx.fillStyle = '#d97706'
    ctx.fillRect(70, -22, 46, 2)
    ctx.fillRect(70, 20, 46, 2)
    ctx.fillRect(70, -22, 2, 44)
    ctx.fillRect(114, -22, 2, 44)
    ctx.fillStyle = 'rgba(56, 189, 248, 0.25)'
    ctx.fillRect(74, -18, 38, 36)

    // Balaustradas dinâmicas nas 4 bordas do patamar central (abertas APENAS onde há escada conectada)
    drawSculptedBalustradeSegment(ctx, x, y + 4, x + width, y + 4, connected.has('north_landing') ? 0 : undefined)
    drawSculptedBalustradeSegment(ctx, x, y + height - 4, x + width, y + height - 4, connected.has('south_landing') ? 0 : undefined)
    drawSculptedBalustradeSegment(ctx, x + 4, y, x + 4, y + height, connected.has('west_landing') ? 0 : undefined)
    drawSculptedBalustradeSegment(ctx, x + width - 4, y, x + width - 4, y + height, connected.has('east_landing') ? 0 : undefined)
  } else if (landing.id === 'north_landing') {
    drawSculptedBalustradeSegment(ctx, x, y + height - 4, x + width, y + height - 4, connected.has('north_landing') ? 0 : undefined)
    drawSculptedBalustradeSegment(ctx, x + 4, y, x + 4, y + height)
    drawSculptedBalustradeSegment(ctx, x + width - 4, y, x + width - 4, y + height)
  } else if (landing.id === 'south_landing') {
    drawSculptedBalustradeSegment(ctx, x, y + 4, x + width, y + 4, connected.has('south_landing') ? 0 : undefined)
    drawSculptedBalustradeSegment(ctx, x + 4, y, x + 4, y + height)
    drawSculptedBalustradeSegment(ctx, x + width - 4, y, x + width - 4, y + height)
  } else if (landing.id === 'east_landing') {
    drawSculptedBalustradeSegment(ctx, x + 4, y, x + 4, y + height, connected.has('east_landing') ? 0 : undefined)
    drawSculptedBalustradeSegment(ctx, x, y + 4, x + width, y + 4)
    drawSculptedBalustradeSegment(ctx, x, y + height - 4, x + width, y + height - 4)
  } else if (landing.id === 'west_landing') {
    drawSculptedBalustradeSegment(ctx, x + width - 4, y, x + width - 4, y + height, connected.has('west_landing') ? 0 : undefined)
    drawSculptedBalustradeSegment(ctx, x, y + 4, x + width, y + 4)
    drawSculptedBalustradeSegment(ctx, x, y + height - 4, x + width, y + height - 4)
  }

  ctx.restore()
}

function drawMonumentalStairFlight(
  ctx: CanvasRenderingContext2D,
  flight: MovingStairFlight,
  timeSec: number,
) {
  const halfW = flight.width / 2
  const warningTremor = flight.state === 'warning' ? Math.sin(timeSec * 36) * 1.8 : 0
  const isGlowing = flight.state === 'warning' || flight.state === 'shifting'
  const glowPulse = 0.55 + 0.45 * Math.sin(timeSec * 8.5)

  ctx.save()
  ctx.imageSmoothingEnabled = false
  ctx.translate(flight.pivotX, flight.pivotY)
  ctx.rotate(flight.currentAngleRad)
  ctx.translate(0, warningTremor)

  // 1. Sombra profunda projetada no abismo abaixo do lance de escada
  ctx.fillStyle = 'rgba(2, 4, 12, 0.78)'
  ctx.fillRect(flight.innerRadius + 8, -halfW + 16, flight.length, flight.width + 6)

  // 2. Estrutura lateral espessa 2.5D de pedra esculpida
  ctx.fillStyle = '#292524'
  ctx.fillRect(flight.innerRadius - 2, -halfW - 2, flight.length + 4, flight.width + 14)
  ctx.fillStyle = '#44403c'
  ctx.fillRect(flight.innerRadius, -halfW, flight.length, flight.width + 8)

  // 3. Degraus individuais em perspectiva 2.5D (piso iluminado + espelho sombreado)
  const stepCount = 12
  const stepLen = flight.length / stepCount
  for (let i = 0; i < stepCount; i++) {
    const sx = Math.round(flight.innerRadius + i * stepLen)
    const sw = Math.ceil(stepLen)
    // Espelho sombreado (riser)
    ctx.fillStyle = '#3f3a36'
    ctx.fillRect(sx, -halfW + 12, sw, flight.width - 24)
    // Piso do degrau em mármore quente
    ctx.fillStyle = i % 2 === 0 ? '#e4d8c3' : '#d5c7ae'
    ctx.fillRect(sx + 1, -halfW + 12, sw - 5, flight.width - 24)
    // Quina superior iluminada
    ctx.fillStyle = '#f5efe2'
    ctx.fillRect(sx + 1, -halfW + 12, 3, flight.width - 24)
    // Sombra de profundidade sob o degrau anterior
    ctx.fillStyle = '#24201d'
    ctx.fillRect(sx + sw - 4, -halfW + 12, 4, flight.width - 24)
  }

  // 4. Passadeira bordô central com hastes douradas em cada degrau
  ctx.fillStyle = '#7f1d1d'
  ctx.fillRect(flight.innerRadius + 3, -20, flight.length - 6, 40)
  ctx.fillStyle = '#991b1b'
  ctx.fillRect(flight.innerRadius + 3, -16, flight.length - 6, 32)
  ctx.fillStyle = '#d97706'
  ctx.fillRect(flight.innerRadius + 3, -20, flight.length - 6, 2)
  ctx.fillRect(flight.innerRadius + 3, 18, flight.length - 6, 2)
  // Hastes metálicas douradas prendendo a passadeira nos degraus
  ctx.fillStyle = '#fde68a'
  for (let i = 0; i < stepCount; i++) {
    const rodX = Math.round(flight.innerRadius + i * stepLen + stepLen - 4)
    ctx.fillRect(rodX, -21, 2, 42)
  }

  // 5. Corrimãos laterais espessos de pedra, mármore e ouro
  for (const ry of [-halfW, halfW - 12]) {
    ctx.fillStyle = '#1c1917'
    ctx.fillRect(flight.innerRadius, ry, flight.length, 12)
    ctx.fillStyle = '#78716c'
    ctx.fillRect(flight.innerRadius + 1, ry + 1, flight.length - 2, 10)
    ctx.fillStyle = '#d6cab5'
    ctx.fillRect(flight.innerRadius + 2, ry + 2, flight.length - 4, 6)
    ctx.fillStyle = isGlowing ? `rgba(253, 224, 71, ${glowPulse.toFixed(2)})` : '#d97706'
    ctx.fillRect(flight.innerRadius + 4, ry + 4, flight.length - 8, 3)

    // Mecanismo pivotante rúnico nas extremidades
    for (const px of [flight.innerRadius, flight.innerRadius + flight.length - 12]) {
      ctx.fillStyle = '#451a03'
      ctx.fillRect(px, ry - 2, 12, 16)
      ctx.fillStyle = isGlowing ? '#fde047' : '#d97706'
      ctx.fillRect(px + 2, ry, 8, 12)
      ctx.fillStyle = '#fef3c7'
      ctx.fillRect(px + 4, ry + 2, 4, 4)
    }
  }

  // 6. Aura dourada pulsante e runas nas extremidades durante 'warning' e 'shifting'
  if (isGlowing) {
    ctx.save()
    ctx.strokeStyle = `rgba(253, 224, 71, ${(0.55 + 0.4 * glowPulse).toFixed(2)})`
    ctx.lineWidth = 3
    ctx.strokeRect(flight.innerRadius - 2, -halfW - 2, flight.length + 4, flight.width + 4)

    const runeColor = `rgba(56, 189, 248, ${(0.6 + 0.35 * glowPulse).toFixed(2)})`
    for (const rx of [flight.innerRadius + 14, flight.innerRadius + flight.length - 24]) {
      ctx.fillStyle = runeColor
      ctx.fillRect(rx, -12, 10, 24)
      ctx.fillStyle = '#ffffff'
      ctx.fillRect(rx + 3, -7, 4, 14)
    }
    ctx.restore()
  }

  ctx.restore()
}

export function renderMovingStaircaseRoom(
  ctx: CanvasRenderingContext2D,
  room: RoomDefinition,
  state: MovingStaircaseState,
  timeSec: number,
  cameraPosition: Vector2D = { x: 0, y: 0 },
  dayNight?: DayNightSnapshot,
  wizardPosition?: Vector2D,
): void {
  const connected = getConnectedPeripheralLandings(state)

  // 1. Abismo Monumental da Torre, arcos profundos, vitrais e velas flutuantes
  drawGothicTowerAbyss(ctx, room.size.width, room.size.height, timeSec, cameraPosition, dayNight)

  // 2. Lances de Escada Móveis em 2.5D
  for (const flight of state.flights) {
    drawMonumentalStairFlight(ctx, flight, timeSec)
  }

  // 3. Patamares 2.5D com paredes de sustentação, mármore quente, tapetes e balaustradas abertas dinamicamente
  for (const landing of state.landings) {
    drawMonumentalLanding(ctx, landing, connected, timeSec)
  }

  // 4. Galeria viva de estátuas, armaduras, urnas, bancos, arandelas e retratos mágicos animados
  drawStaircaseGalleryDecor(ctx, timeSec, wizardPosition)
}
