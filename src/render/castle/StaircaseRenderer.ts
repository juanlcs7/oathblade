import type { MovingStaircaseState, MovingStairFlight, StairLanding } from '../../core/world/MovingStaircaseSystem'
import type { RoomDefinition } from '../../core/world/RoomTypes'

function drawAbyssAndLowerStairs(ctx: CanvasRenderingContext2D, width: number, height: number, timeSec: number) {
  const halfW = width / 2
  const halfH = height / 2

  // 1. Vão profundo da torre com gradiente radial abissal
  const abyssGrad = ctx.createRadialGradient(0, 0, 80, 0, 0, halfW)
  abyssGrad.addColorStop(0, '#070a12')
  abyssGrad.addColorStop(0.55, '#0c111e')
  abyssGrad.addColorStop(1, '#121828')
  ctx.fillStyle = abyssGrad
  ctx.fillRect(-halfW, -halfH, width, height)

  // 2. Arcos arquitetônicos profundos em perspectiva nas camadas inferiores
  ctx.save()
  ctx.strokeStyle = 'rgba(71, 85, 105, 0.28)'
  ctx.lineWidth = 4
  for (const r of [210, 290, 370]) {
    ctx.beginPath()
    ctx.arc(0, 0, r, 0, Math.PI * 2)
    ctx.stroke()
  }

  // 3. Lances de escada distantes em camadas inferiores (sensação de altura vertical)
  const lowerAngles = [0.65, 2.25, 3.85, 5.45]
  for (let i = 0; i < lowerAngles.length; i++) {
    ctx.save()
    ctx.rotate(lowerAngles[i] + Math.sin(timeSec * 0.2 + i) * 0.03)
    ctx.fillStyle = 'rgba(26, 33, 50, 0.65)'
    ctx.fillRect(110, -28, 220, 56)
    ctx.fillStyle = 'rgba(51, 65, 85, 0.35)'
    for (let sx = 120; sx < 320; sx += 16) {
      ctx.fillRect(sx, -24, 6, 48)
    }
    ctx.restore()
  }
  ctx.restore()
}

function drawMarbleLanding(ctx: CanvasRenderingContext2D, landing: StairLanding) {
  const { x, y, width, height } = landing.bounds
  ctx.save()

  // Sombra profunda sob o patamar sobre o abismo
  ctx.fillStyle = 'rgba(3, 5, 12, 0.68)'
  ctx.fillRect(x + 8, y + 12, width, height)

  // Base de mármore polido
  ctx.fillStyle = '#2d3345'
  ctx.fillRect(x, y, width, height)

  // Lajes de mármore alternadas sutis
  ctx.fillStyle = '#363d52'
  const step = 40
  for (let ty = y + 8; ty < y + height - 8; ty += step) {
    for (let tx = x + 8; tx < x + width - 8; tx += step) {
      if ((Math.floor(tx / step) + Math.floor(ty / step)) % 2 === 0) {
        ctx.fillRect(tx, ty, Math.min(step - 2, x + width - tx - 8), Math.min(step - 2, y + height - ty - 8))
      }
    }
  }

  // Borda chanfrada clara em pedra de calcário/mármore
  ctx.fillStyle = '#64748b'
  ctx.fillRect(x, y, width, 6)
  ctx.fillRect(x, y + height - 6, width, 6)
  ctx.fillRect(x, y, 6, height)
  ctx.fillRect(x + width - 6, y, 6, height)

  // Filete dourado ornamental interno
  ctx.strokeStyle = 'rgba(217, 119, 6, 0.45)'
  ctx.lineWidth = 2
  ctx.strokeRect(x + 12, y + 12, width - 24, height - 24)

  // Rosa-dos-ventos dourada no Patamar Central
  if (landing.id === 'center_hub') {
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.5)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.arc(0, 0, 86, 0, Math.PI * 2)
    ctx.stroke()
    ctx.beginPath()
    ctx.arc(0, 0, 62, 0, Math.PI * 2)
    ctx.stroke()
    ctx.fillStyle = 'rgba(251, 191, 36, 0.25)'
    for (let i = 0; i < 8; i++) {
      ctx.save()
      ctx.rotate((i * Math.PI) / 4)
      ctx.beginPath()
      ctx.moveTo(0, -84)
      ctx.lineTo(8, -28)
      ctx.lineTo(-8, -28)
      ctx.closePath()
      ctx.fill()
      ctx.restore()
    }
  }

  ctx.restore()
}

function drawMovingStairFlight(
  ctx: CanvasRenderingContext2D,
  flight: MovingStairFlight,
  timeSec: number,
) {
  const halfW = flight.width / 2
  const warningTremor =
    flight.state === 'warning' ? Math.sin(timeSec * 36) * 1.6 : 0
  const isGlowing = flight.state === 'warning' || flight.state === 'shifting'
  const glowPulse = 0.55 + 0.45 * Math.sin(timeSec * 8)

  ctx.save()
  ctx.translate(flight.pivotX, flight.pivotY)
  ctx.rotate(flight.currentAngleRad)
  ctx.translate(0, warningTremor)

  // Sombra projetada no abismo abaixo do lance
  ctx.fillStyle = 'rgba(2, 4, 10, 0.65)'
  ctx.fillRect(flight.innerRadius + 6, -halfW + 10, flight.length, flight.width)

  // Estrutura de pedra do lance
  ctx.fillStyle = '#333b4f'
  ctx.fillRect(flight.innerRadius, -halfW, flight.length, flight.width)

  // Degraus individuais sombreados em perspectiva 2.5D
  const stepCount = 12
  const stepLen = flight.length / stepCount
  for (let i = 0; i < stepCount; i++) {
    const sx = flight.innerRadius + i * stepLen
    const shade = i % 2 === 0 ? '#47526b' : '#3d475e'
    ctx.fillStyle = shade
    ctx.fillRect(sx + 1, -halfW + 8, stepLen - 2, flight.width - 16)
    // Borda iluminada de cada degrau
    ctx.fillStyle = '#6c7a96'
    ctx.fillRect(sx + 1, -halfW + 8, 3, flight.width - 16)
    // Sombra de riser do degrau
    ctx.fillStyle = '#1e2433'
    ctx.fillRect(sx + stepLen - 2, -halfW + 8, 2, flight.width - 16)
  }

  // Corrimãos laterais de pedra e ouro
  for (const ry of [-halfW, halfW - 8]) {
    ctx.fillStyle = '#1e2433'
    ctx.fillRect(flight.innerRadius, ry, flight.length, 8)
    ctx.fillStyle = isGlowing ? `rgba(251, 191, 36, ${glowPulse.toFixed(2)})` : '#b48a4e'
    ctx.fillRect(flight.innerRadius + 4, ry + 2, flight.length - 8, 4)
  }

  // Brilho rúnico e setas direcionais discretas durante aviso/rotação
  ctx.fillStyle = isGlowing ? `rgba(253, 224, 71, ${(0.55 * glowPulse).toFixed(2)})` : 'rgba(251, 191, 36, 0.28)'
  const midX = flight.innerRadius + flight.length * 0.5
  ctx.beginPath()
  ctx.moveTo(midX + 14, 0)
  ctx.lineTo(midX - 6, -12)
  ctx.lineTo(midX - 6, 12)
  ctx.closePath()
  ctx.fill()

  ctx.restore()
}

export function renderMovingStaircaseRoom(
  ctx: CanvasRenderingContext2D,
  room: RoomDefinition,
  state: MovingStaircaseState,
  timeSec: number,
): void {
  drawAbyssAndLowerStairs(ctx, room.size.width, room.size.height, timeSec)
  for (const flight of state.flights) {
    drawMovingStairFlight(ctx, flight, timeSec)
  }
  for (const landing of state.landings) {
    drawMarbleLanding(ctx, landing)
  }
}
