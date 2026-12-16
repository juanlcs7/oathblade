import { ACADEMY_HOUSES, type AcademyHouseId } from '../../core/character/HouseSystem'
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

export const GREAT_HALL_CANDELABRA_POSITIONS: ReadonlyArray<{ x: number; y: number }> = [
  // 3 candelabros por mesa longa (4 mesas)
  { x: -412, y: -120 }, { x: -412, y: 10 }, { x: -412, y: 140 },
  { x: -172, y: -120 }, { x: -172, y: 10 }, { x: -172, y: 140 },
  { x: 172, y: -120 }, { x: 172, y: 10 }, { x: 172, y: 140 },
  { x: 412, y: -120 }, { x: 412, y: 10 }, { x: 412, y: 140 },
  // 2 candelabros na Mesa dos Professores
  { x: -170, y: -372 }, { x: 170, y: -372 },
]

function getCeremonialCarpetSprite(): HTMLCanvasElement | null {
  // 54 x 382 em pixel-art -> escalado 2x = 108 x 764
  return buildCachedCanvas('great_hall_carpet_v2', 54, 382, ctx => {
    // Franjas douradas nas extremidades norte e sul
    ctx.fillStyle = '#d97706'
    for (let x = 2; x < 52; x += 2) {
      ctx.fillRect(x, 0, 1, 4)
      ctx.fillRect(x, 378, 1, 4)
    }
    // Corpo principal carmesim profundo
    ctx.fillStyle = '#5c1118'
    ctx.fillRect(1, 4, 52, 374)
    ctx.fillStyle = '#7f1d1d'
    ctx.fillRect(3, 6, 48, 370)

    // Borda dupla em filigrana dourada
    ctx.fillStyle = '#f59e0b'
    ctx.fillRect(3, 6, 2, 370)
    ctx.fillRect(49, 6, 2, 370)
    ctx.fillRect(3, 6, 48, 2)
    ctx.fillRect(3, 374, 48, 2)

    ctx.fillStyle = '#fde68a'
    ctx.fillRect(7, 10, 1, 362)
    ctx.fillRect(46, 10, 1, 362)
    ctx.fillRect(7, 10, 40, 1)
    ctx.fillRect(7, 371, 40, 1)

    // Pontos de bordado nas laterais
    ctx.fillStyle = '#d97706'
    for (let y = 14; y < 368; y += 8) {
      ctx.fillRect(5, y, 1, 3)
      ctx.fillRect(48, y, 1, 3)
    }

    // Medalhões rúnicos tecidos no centro
    for (let cy = 34; cy <= 350; cy += 44) {
      ctx.fillStyle = '#991b1b'
      ctx.fillRect(18, cy - 10, 18, 20)
      ctx.fillStyle = '#b45309'
      ctx.fillRect(21, cy - 8, 12, 16)
      ctx.fillRect(19, cy - 4, 16, 8)
      ctx.fillStyle = '#fbbf24'
      ctx.fillRect(25, cy - 6, 4, 12)
      ctx.fillRect(21, cy - 2, 12, 4)
      ctx.fillStyle = '#fef3c7'
      ctx.fillRect(26, cy - 1, 2, 2)
    }
  })
}

function getNorthDaisSprite(): HTMLCanvasElement | null {
  // 368 x 82 em pixel-art -> escalado 2x = 736 x 164 (cobre x: -368..368, y: -460..-296)
  return buildCachedCanvas('great_hall_dais_v2', 368, 82, ctx => {
    // Sombra de projeção do estrado no piso
    ctx.fillStyle = 'rgba(6, 5, 4, 0.45)'
    ctx.fillRect(4, 72, 360, 8)

    // Plataforma elevada de pedra polida
    ctx.fillStyle = '#3f3a35'
    ctx.fillRect(4, 2, 360, 68)
    ctx.fillStyle = '#524b44'
    ctx.fillRect(6, 4, 356, 60)

    // Lajes claras alternadas do estrado
    for (let ty = 6; ty < 62; ty += 14) {
      for (let tx = 8; tx < 358; tx += 22) {
        const light = (Math.floor(tx / 22) + Math.floor(ty / 14)) % 2 === 0
        ctx.fillStyle = light ? '#615950' : '#4d463f'
        ctx.fillRect(tx, ty, 20, 12)
        ctx.fillStyle = '#736a60'
        ctx.fillRect(tx, ty, 20, 1)
      }
    }

    // Face frontal 2.5D do estrado (degrau elevado)
    ctx.fillStyle = '#292524'
    ctx.fillRect(4, 66, 360, 6)
    ctx.fillStyle = '#d97706'
    ctx.fillRect(6, 64, 356, 2)

    // Degraus centrais chanfrados alinhados ao tapete vermelho
    const centerX = 184
    ctx.fillStyle = '#787065'
    ctx.fillRect(centerX - 38, 66, 76, 5)
    ctx.fillStyle = '#575049'
    ctx.fillRect(centerX - 38, 70, 76, 2)
    ctx.fillStyle = '#8b8276'
    ctx.fillRect(centerX - 34, 72, 68, 5)
    ctx.fillStyle = '#44403c'
    ctx.fillRect(centerX - 34, 76, 68, 2)
    // Passadeira vermelha subindo os degraus
    ctx.fillStyle = '#7f1d1d'
    ctx.fillRect(centerX - 24, 64, 48, 14)
    ctx.fillStyle = '#fbbf24'
    ctx.fillRect(centerX - 25, 64, 2, 14)
    ctx.fillRect(centerX + 23, 64, 2, 14)

    // Balaustradas douradas nas extremidades esquerda e direita do estrado
    for (const [bx, bw] of [[8, 128], [232, 128]] as const) {
      ctx.fillStyle = '#292524'
      ctx.fillRect(bx, 63, bw, 5)
      ctx.fillStyle = '#b45309'
      ctx.fillRect(bx, 64, bw, 3)
      for (let px = bx + 2; px <= bx + bw - 6; px += 18) {
        ctx.fillStyle = '#78350f'
        ctx.fillRect(px, 61, 5, 8)
        ctx.fillStyle = '#fbbf24'
        ctx.fillRect(px + 1, 62, 3, 5)
        ctx.fillStyle = '#fef08a'
        ctx.fillRect(px + 1, 62, 1, 2)
      }
    }
  })
}

function getHeadTableSprite(): HTMLCanvasElement | null {
  // 264 x 42 em pixel-art -> escalado 2x = 528 x 84 (cobre cadeiras atrás + mesa 520x56)
  return buildCachedCanvas('great_hall_head_table_v2', 264, 42, ctx => {
    // Cadeiras de espaldar alto atrás da mesa dos professores
    const chairXs = [18, 46, 74, 102, 132, 162, 190, 218, 246]
    for (let i = 0; i < chairXs.length; i++) {
      const cx = chairXs[i]
      const isHeadmaster = i === 4
      const cw = isHeadmaster ? 18 : 14
      const ch = isHeadmaster ? 14 : 11
      const cy = isHeadmaster ? 0 : 3
      ctx.fillStyle = '#1c120c'
      ctx.fillRect(cx - cw / 2, cy, cw, ch)
      ctx.fillStyle = isHeadmaster ? '#b45309' : '#5c3a23'
      ctx.fillRect(cx - cw / 2 + 1, cy + 1, cw - 2, ch - 2)
      ctx.fillStyle = isHeadmaster ? '#fbbf24' : '#7c5335'
      ctx.fillRect(cx - cw / 2 + 2, cy + 1, cw - 4, 2)
      ctx.fillStyle = isHeadmaster ? '#7f1d1d' : '#4c1d95'
      ctx.fillRect(cx - cw / 2 + 3, cy + 4, cw - 6, ch - 5)
    }

    // Sombra da mesa principal
    ctx.fillStyle = 'rgba(5, 4, 3, 0.48)'
    ctx.fillRect(4, 14, 258, 28)

    // Tampo de carvalho esculpido (corresponde ao collider 520x56 -> 260x28 em 1x)
    ctx.fillStyle = '#2a180f'
    ctx.fillRect(2, 12, 260, 28)
    ctx.fillStyle = '#5c3a23'
    ctx.fillRect(3, 13, 258, 24)
    ctx.fillStyle = '#7c5335'
    ctx.fillRect(4, 14, 256, 3)

    // Toalha púrpura real com franjas douradas
    ctx.fillStyle = '#3b0764'
    ctx.fillRect(7, 15, 250, 20)
    ctx.fillStyle = '#581c87'
    ctx.fillRect(9, 16, 246, 16)
    ctx.fillStyle = '#f59e0b'
    ctx.fillRect(7, 15, 250, 1)
    ctx.fillRect(7, 34, 250, 2)
    // Franjas douradas na frente
    ctx.fillStyle = '#fde68a'
    for (let fx = 8; fx < 256; fx += 4) {
      ctx.fillRect(fx, 36, 2, 2)
    }

    // Pratos dourados, cálices e pergaminhos dos professores
    for (const cx of chairXs) {
      if (cx === 132) continue
      // Prato dourado
      ctx.fillStyle = '#d97706'
      ctx.fillRect(cx - 4, 20, 8, 6)
      ctx.fillStyle = '#fef3c7'
      ctx.fillRect(cx - 2, 21, 4, 4)
      // Cálice
      ctx.fillStyle = '#fbbf24'
      ctx.fillRect(cx + 6, 19, 3, 4)
      // Pergaminho alternado
      if (cx % 28 < 14) {
        ctx.fillStyle = '#f5e6c8'
        ctx.fillRect(cx - 10, 22, 5, 5)
      }
    }

    // Candelabros de latão na mesa principal
    for (const lx of [47, 217]) {
      ctx.fillStyle = '#b45309'
      ctx.fillRect(lx - 4, 22, 9, 3)
      ctx.fillStyle = '#fbbf24'
      ctx.fillRect(lx - 1, 20, 3, 6)
      ctx.fillStyle = '#fef3c7'
      ctx.fillRect(lx - 4, 19, 2, 3)
      ctx.fillRect(lx, 18, 2, 3)
      ctx.fillRect(lx + 4, 19, 2, 3)
    }

    // Púlpito Central com Coruja/Fênix Dourada
    ctx.fillStyle = '#78350f'
    ctx.fillRect(122, 16, 20, 22)
    ctx.fillStyle = '#b45309'
    ctx.fillRect(124, 17, 16, 18)
    // Asas abertas da Coruja/Fênix dourada
    ctx.fillStyle = '#fbbf24'
    ctx.fillRect(120, 20, 24, 6)
    ctx.fillRect(125, 18, 14, 10)
    ctx.fillStyle = '#fef08a'
    ctx.fillRect(129, 19, 6, 6)
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(131, 20, 2, 2)
  })
}

function getHouseBanquetTableSprite(houseId: AcademyHouseId): HTMLCanvasElement | null {
  const house = ACADEMY_HOUSES[houseId]
  // 64 x 226 em pixel-art -> escalado 2x = 128 x 452 (mesa 96x440 centralizada + bancos laterais 14px de cada lado)
  return buildCachedCanvas(`great_hall_house_table_${houseId}_v2`, 64, 226, ctx => {
    // Bancos de madeira encostados nos lados esquerdo e direito com sombra de contato
    for (const bx of [1, 57]) {
      ctx.fillStyle = 'rgba(6, 5, 4, 0.42)'
      ctx.fillRect(bx + 1, 10, 6, 208)
      ctx.fillStyle = '#2d1a0f'
      ctx.fillRect(bx, 8, 6, 206)
      ctx.fillStyle = '#6b4429'
      ctx.fillRect(bx + 1, 9, 4, 204)
      ctx.fillStyle = '#8b5e3c'
      ctx.fillRect(bx + 1, 9, 2, 204)
      // Divisórias/pés dos bancos
      ctx.fillStyle = '#3b2416'
      for (let py = 24; py < 204; py += 36) {
        ctx.fillRect(bx, py, 6, 2)
      }
    }

    // Sombra de contato da mesa principal
    ctx.fillStyle = 'rgba(5, 4, 3, 0.5)'
    ctx.fillRect(10, 5, 48, 220)

    // Tampo de carvalho nobre (x: 8..56 = 48px -> 96px em 2x, y: 2..222 = 220px -> 440px em 2x)
    ctx.fillStyle = '#24140c'
    ctx.fillRect(8, 2, 48, 220)
    ctx.fillStyle = '#5c3a23'
    ctx.fillRect(9, 3, 46, 218)
    ctx.fillStyle = '#7c5335'
    ctx.fillRect(10, 4, 44, 3)
    ctx.fillRect(10, 4, 2, 216)

    // Trilho central na cor da Casa
    ctx.fillStyle = house.primaryColor
    ctx.fillRect(18, 6, 28, 212)
    ctx.fillStyle = house.secondaryColor
    ctx.fillRect(18, 6, 2, 212)
    ctx.fillRect(44, 6, 2, 212)
    ctx.fillRect(18, 6, 28, 2)
    ctx.fillRect(18, 216, 28, 2)

    // Pratos dourados e taças alinhados dos dois lados
    for (let gy = 14; gy < 208; gy += 18) {
      // Pratos esquerdo e direito
      ctx.fillStyle = '#b45309'
      ctx.fillRect(11, gy, 6, 6)
      ctx.fillRect(47, gy, 6, 6)
      ctx.fillStyle = '#fef3c7'
      ctx.fillRect(12, gy + 1, 4, 4)
      ctx.fillRect(48, gy + 1, 4, 4)
      // Taças douradas
      ctx.fillStyle = '#fbbf24'
      ctx.fillRect(14, gy + 8, 2, 3)
      ctx.fillRect(48, gy + 8, 2, 3)
    }

    // Travessas de banquete (assados, pães dourados, frutas) ao longo do trilho central
    const platterYs = [24, 62, 100, 138, 176, 198]
    for (let i = 0; i < platterYs.length; i++) {
      const py = platterYs[i]
      // Travessa oval de prata/ouro
      ctx.fillStyle = '#cbd5e1'
      ctx.fillRect(24, py, 16, 10)
      ctx.fillStyle = '#f8fafc'
      ctx.fillRect(25, py + 1, 14, 2)
      if (i % 3 === 0) {
        // Assado dourado
        ctx.fillStyle = '#9a3412'
        ctx.fillRect(26, py + 2, 12, 6)
        ctx.fillStyle = '#ea580c'
        ctx.fillRect(28, py + 3, 8, 3)
        ctx.fillStyle = '#fef3c7'
        ctx.fillRect(25, py + 4, 2, 2)
      } else if (i % 3 === 1) {
        // Pães e tortas douradas
        ctx.fillStyle = '#d97706'
        ctx.fillRect(26, py + 2, 5, 6)
        ctx.fillRect(33, py + 2, 5, 6)
        ctx.fillStyle = '#fde68a'
        ctx.fillRect(27, py + 3, 3, 2)
        ctx.fillRect(34, py + 3, 3, 2)
      } else {
        // Frutas coloridas (uvas, maçãs, peras)
        ctx.fillStyle = '#dc2626'
        ctx.fillRect(26, py + 3, 4, 4)
        ctx.fillStyle = '#16a34a'
        ctx.fillRect(31, py + 2, 4, 4)
        ctx.fillStyle = '#a855f7'
        ctx.fillRect(34, py + 4, 4, 4)
        ctx.fillStyle = '#facc15'
        ctx.fillRect(29, py + 5, 4, 3)
      }
    }

    // 3 Candelabros de latão espaçados (alinhados com y = -120, +10, +140)
    for (const cy of [47, 112, 177]) {
      ctx.fillStyle = '#78350f'
      ctx.fillRect(27, cy - 3, 10, 6)
      ctx.fillStyle = '#fbbf24'
      ctx.fillRect(28, cy - 2, 8, 4)
      ctx.fillStyle = '#fef3c7'
      ctx.fillRect(28, cy - 5, 2, 3)
      ctx.fillRect(31, cy - 6, 2, 4)
      ctx.fillRect(34, cy - 5, 2, 3)
    }
  })
}

function drawHouseWallBanner(
  ctx: CanvasRenderingContext2D,
  cx: number,
  topY: number,
  houseId: AcademyHouseId,
  timeSec: number,
) {
  const house = ACADEMY_HOUSES[houseId]
  const sway = Math.round(Math.sin(timeSec * 1.6 + cx * 0.01))
  ctx.save()
  ctx.imageSmoothingEnabled = false

  // Haste dourada
  ctx.fillStyle = '#78350f'
  ctx.fillRect(cx - 24, topY + 2, 48, 4)
  ctx.fillStyle = '#fbbf24'
  ctx.fillRect(cx - 26, topY + 1, 4, 6)
  ctx.fillRect(cx + 22, topY + 1, 4, 6)
  ctx.fillRect(cx - 22, topY + 3, 44, 2)

  // Corpo do estandarte vertical
  ctx.fillStyle = house.primaryColor
  ctx.fillRect(cx - 20, topY + 6, 40, 44)
  // Ponta em cauda de andorinha
  ctx.fillRect(cx - 20 + sway, topY + 50, 14, 10)
  ctx.fillRect(cx + 6 + sway, topY + 50, 14, 10)
  ctx.fillRect(cx - 14 + sway, topY + 50, 28, 5)

  // Faixas secundárias verticais e borda
  ctx.fillStyle = house.secondaryColor
  ctx.fillRect(cx - 16, topY + 6, 4, 46)
  ctx.fillRect(cx + 12, topY + 6, 4, 46)
  ctx.fillRect(cx - 20, topY + 46, 40, 3)

  // Brasão pixel-art simplificado no centro do estandarte
  ctx.fillStyle = '#0f172a'
  ctx.fillRect(cx - 8, topY + 18, 16, 18)
  ctx.fillStyle = house.secondaryColor
  ctx.fillRect(cx - 6, topY + 20, 12, 14)
  ctx.fillStyle = house.primaryColor
  ctx.fillRect(cx - 4, topY + 22, 8, 10)
  ctx.fillStyle = '#fef3c7'
  ctx.fillRect(cx - 2, topY + 24, 4, 6)

  ctx.restore()
}

export function renderGreatHallNorthWall(
  ctx: CanvasRenderingContext2D,
  topY: number,
  timeSec: number,
  dayNight?: DayNightSnapshot,
): void {
  const skyTop = dayNight?.skyTopColor ?? '#1e3a8a'
  const skyHorizon = dayNight?.skyHorizonColor ?? '#38bdf8'
  const winColor = dayNight?.windowLightColor ?? '#fde047'
  const winAlpha = Math.max(0.08, dayNight?.windowLightAlpha ?? 0.14)

  ctx.save()
  ctx.imageSmoothingEnabled = false

  // 5 Grandes Janelões Ogivais Góticos na parede norte
  const windowXs = [-460, -230, 0, 230, 460]
  for (let i = 0; i < windowXs.length; i++) {
    const wx = windowXs[i]
    // Moldura de pedra gótica
    ctx.fillStyle = '#292524'
    ctx.fillRect(wx - 40, topY - 4, 80, 32)
    ctx.fillStyle = '#57534e'
    ctx.fillRect(wx - 36, topY, 72, 26)

    // Vidro refletindo o céu do ciclo Dia/Noite
    const glassGrad = ctx.createLinearGradient(0, topY + 2, 0, topY + 24)
    glassGrad.addColorStop(0, skyTop)
    glassGrad.addColorStop(1, skyHorizon)
    ctx.fillStyle = glassGrad
    ctx.fillRect(wx - 32, topY + 2, 64, 22)

    // Rosácea / gradeado dourado ogival
    ctx.fillStyle = '#b45309'
    ctx.fillRect(wx - 2, topY + 2, 4, 22)
    ctx.fillRect(wx - 17, topY + 2, 2, 22)
    ctx.fillRect(wx + 15, topY + 2, 2, 22)
    ctx.fillRect(wx - 32, topY + 12, 64, 2)
    ctx.fillStyle = '#fbbf24'
    ctx.fillRect(wx - 6, topY + 6, 12, 8)
    ctx.fillStyle = winColor
    ctx.fillRect(wx - 4, topY + 8, 8, 4)

    // Feixe diagonal de luz projetado sobre o estrado e o piso
    ctx.save()
    ctx.globalCompositeOperation = 'lighter'
    const beamGrad = ctx.createLinearGradient(wx, topY + 24, wx + 64, topY + 240)
    beamGrad.addColorStop(0, winColor)
    beamGrad.addColorStop(1, 'rgba(0, 0, 0, 0)')
    ctx.globalAlpha = winAlpha * (0.9 + 0.1 * Math.sin(timeSec * 1.2 + i))
    ctx.fillStyle = beamGrad
    ctx.beginPath()
    ctx.moveTo(wx - 30, topY + 24)
    ctx.lineTo(wx + 30, topY + 24)
    ctx.lineTo(wx + 96, topY + 240)
    ctx.lineTo(wx + 16, topY + 240)
    ctx.closePath()
    ctx.fill()
    ctx.restore()
  }

  // 4 Estandartes Verticais Grandes das Casas entre os vitrais (sem sobrepor as janelas)
  const banners: ReadonlyArray<[number, AcademyHouseId]> = [
    [-345, 'ignisval'],
    [-115, 'aethelgard'],
    [115, 'viperion'],
    [345, 'terravale'],
  ]
  for (const [bx, houseId] of banners) {
    drawHouseWallBanner(ctx, bx, topY + 18, houseId, timeSec)
  }

  ctx.restore()
}

export function renderGreatHallFloorAndDais(
  ctx: CanvasRenderingContext2D,
  timeSec: number,
  topY: number,
  dayNight?: DayNightSnapshot,
): void {
  ctx.save()
  ctx.imageSmoothingEnabled = false

  // 1. Tapete cerimonial bordado (x: -54..54, y: -300..464)
  const carpet = getCeremonialCarpetSprite()
  if (carpet) {
    ctx.drawImage(carpet, -54, -300, carpet.width * 2, carpet.height * 2)
  }

  // 2. Estrado elevado de pedra norte com degraus e balaustradas
  const dais = getNorthDaisSprite()
  if (dais) {
    ctx.drawImage(dais, -368, -460, dais.width * 2, dais.height * 2)
  }

  // 3. Vitrais góticos e estandartes das 4 Casas na parede norte
  renderGreatHallNorthWall(ctx, topY, timeSec, dayNight)

  ctx.restore()
}

export function renderGreatHallTable(
  ctx: CanvasRenderingContext2D,
  bounds: { x: number; y: number; width: number; height: number },
  tag: string,
  timeSec: number,
): boolean {
  ctx.save()
  ctx.imageSmoothingEnabled = false
  const flicker = Math.floor(timeSec * 7 + bounds.x * 0.05) % 2

  if (tag === 'head_table') {
    const sprite = getHeadTableSprite()
    if (sprite) {
      // Alinha o tampo da mesa exatamente em bounds (-260, -400, 520, 56), com cadeiras atrás
      ctx.drawImage(sprite, bounds.x - 4, bounds.y - 24, sprite.width * 2, sprite.height * 2)
      // Chamas vivas nos 2 candelabros da Mesa dos Professores
      for (const fx of [bounds.x + 90, bounds.x + 430]) {
        const fy = bounds.y + 12
        ctx.fillStyle = flicker === 0 ? '#f59e0b' : '#fbbf24'
        ctx.fillRect(fx - 7, fy - 2, 3, 5)
        ctx.fillRect(fx, fy - 4 - flicker, 4, 6)
        ctx.fillRect(fx + 8, fy - 2, 3, 5)
        ctx.fillStyle = '#fef08a'
        ctx.fillRect(fx + 1, fy - 3 - flicker, 2, 3)
      }
      ctx.restore()
      return true
    }
  }

  if (tag.startsWith('house_table_')) {
    const houseId = tag.replace('house_table_', '') as AcademyHouseId
    const sprite = getHouseBanquetTableSprite(houseId)
    if (sprite) {
      // Sprite 128x452 centralizado sobre bounds 96x440 -> offset (-16, -4)
      ctx.drawImage(sprite, bounds.x - 16, bounds.y - 4, sprite.width * 2, sprite.height * 2)
      // Chamas animadas dos 3 candelabros da mesa
      const cx = bounds.x + bounds.width / 2
      for (const offsetY of [90, 220, 350]) {
        const fy = bounds.y + offsetY - 12
        ctx.fillStyle = flicker === 0 ? '#f59e0b' : '#fbbf24'
        ctx.fillRect(cx - 7, fy, 3, 4)
        ctx.fillRect(cx - 1, fy - 2 - flicker, 3, 5)
        ctx.fillRect(cx + 5, fy, 3, 4)
        ctx.fillStyle = '#fef08a'
        ctx.fillRect(cx, fy - 1 - flicker, 2, 3)
      }
      ctx.restore()
      return true
    }
  }

  ctx.restore()
  return false
}
