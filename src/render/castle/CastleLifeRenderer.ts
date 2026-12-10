import { ACADEMY_HOUSES } from '../../core/character/HouseSystem'
import { getWizardSpriteFrame } from '../sprites/PixelSpriteAtlas'
import type { AmbientStudentEntity, RoomArchitecturalDecor } from './CastleLifeSystem'

export function renderFloorLightBeams(
  ctx: CanvasRenderingContext2D,
  decor: RoomArchitecturalDecor,
  timeSec: number,
): void {
  if (decor.stainedGlassBeams.length === 0) return
  ctx.save()
  ctx.globalCompositeOperation = 'lighter'
  for (let i = 0; i < decor.stainedGlassBeams.length; i++) {
    const beam = decor.stainedGlassBeams[i]
    const pulse = 0.85 + 0.15 * Math.sin(timeSec * 1.4 + i)
    const grad = ctx.createLinearGradient(beam.x, beam.y, beam.x, beam.y + beam.height)
    grad.addColorStop(0, beam.color)
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)')
    ctx.globalAlpha = beam.alpha * pulse
    ctx.fillStyle = grad
    ctx.beginPath()
    ctx.moveTo(beam.x + 12, beam.y)
    ctx.lineTo(beam.x + beam.width - 12, beam.y)
    ctx.lineTo(beam.x + beam.width, beam.y + beam.height)
    ctx.lineTo(beam.x, beam.y + beam.height)
    ctx.closePath()
    ctx.fill()
  }
  ctx.restore()
}

export function renderWallArchitecturalDetails(
  ctx: CanvasRenderingContext2D,
  decor: RoomArchitecturalDecor,
  timeSec: number,
): void {
  ctx.save()
  ctx.imageSmoothingEnabled = false

  // Retratos mágicos animados: moldura dourada ornamentada, fundo escuro e busto nítido
  const robeColors = ['#b91c1c', '#1d4ed8', '#047857']
  const hairColors = ['#1e1b18', '#9a3412', '#cbd5e1']
  const bgColors = ['#161c2b', '#1d1730', '#10201f']
  for (let i = 0; i < decor.animatedPortraits.length; i++) {
    const p = decor.animatedPortraits[i]
    const waveFrame = Math.floor(timeSec * 2.2 + p.phase) % 2
    const blink = Math.floor(timeSec * 1.3 + p.phase * 3) % 6 === 0
    const x = Math.round(p.x - 16)
    const y = Math.round(p.y - 6)
    const v = p.frameVariant

    // Moldura: base escura + aro dourado + realces
    ctx.fillStyle = '#2d1911'
    ctx.fillRect(x, y, 32, 22)
    ctx.fillStyle = '#92400e'
    ctx.fillRect(x + 1, y + 1, 30, 20)
    ctx.fillStyle = '#fbbf24'
    ctx.fillRect(x + 1, y + 1, 30, 1)
    ctx.fillRect(x + 1, y + 1, 1, 20)
    ctx.fillStyle = '#b45309'
    ctx.fillRect(x + 1, y + 20, 30, 1)
    ctx.fillRect(x + 30, y + 1, 1, 20)
    ctx.fillStyle = '#fde68a'
    for (const [cx, cy] of [[x + 2, y + 2], [x + 28, y + 2], [x + 2, y + 18], [x + 28, y + 18]]) {
      ctx.fillRect(cx, cy, 2, 2)
    }
    ctx.fillStyle = '#5c3622'
    ctx.fillRect(x + 3, y + 3, 26, 16)

    // Tela interna escura com leve vinheta
    ctx.fillStyle = bgColors[v]
    ctx.fillRect(x + 4, y + 4, 24, 14)
    ctx.fillStyle = 'rgba(0, 0, 0, 0.28)'
    ctx.fillRect(x + 4, y + 14, 24, 4)

    // Busto: ombros/manto, gola, pescoço, cabeça, cabelo e olhos
    ctx.fillStyle = robeColors[v]
    ctx.fillRect(x + 8, y + 13, 16, 5)
    ctx.fillRect(x + 10, y + 12, 12, 2)
    ctx.fillStyle = '#e2e8f0'
    ctx.fillRect(x + 14, y + 12, 4, 2)
    ctx.fillStyle = '#d9a066'
    ctx.fillRect(x + 15, y + 11, 2, 2)
    ctx.fillStyle = '#f1c27d'
    ctx.fillRect(x + 13, y + 6, 6, 6)
    ctx.fillStyle = hairColors[v]
    ctx.fillRect(x + 12, y + 5, 8, 3)
    ctx.fillRect(x + 12, y + 8, 1, 3)
    ctx.fillRect(x + 19, y + 8, 1, 3)
    ctx.fillStyle = blink ? '#d9a066' : '#0f172a'
    ctx.fillRect(x + 14, y + 9, 1, 1)
    ctx.fillRect(x + 17, y + 9, 1, 1)
    ctx.fillStyle = '#9a3412'
    ctx.fillRect(x + 15, y + 11, 2, 1)

    // Mão acenando alternando quadro
    ctx.fillStyle = '#f1c27d'
    if (waveFrame === 0) {
      ctx.fillRect(x + 22, y + 11, 3, 3)
    } else {
      ctx.fillRect(x + 23, y + 8, 3, 3)
    }
  }

  // Tochas de parede animadas
  for (let i = 0; i < decor.wallTorches.length; i++) {
    const t = decor.wallTorches[i]
    const flicker = Math.floor(timeSec * 6 + t.phase) % 2
    const x = Math.round(t.x)
    const y = Math.round(t.y)

    ctx.fillStyle = '#334155'
    ctx.fillRect(x - 3, y - 2, 6, 10)
    ctx.fillStyle = flicker === 0 ? '#f97316' : '#fbbf24'
    ctx.fillRect(x - 4, y - 9, 8, 7)
    ctx.fillStyle = '#fef08a'
    ctx.fillRect(x - 2, y - 7 + flicker, 4, 4)
  }

  ctx.restore()
}

export function renderAmbientStudents(
  ctx: CanvasRenderingContext2D,
  students: readonly AmbientStudentEntity[],
  timeSec: number,
): void {
  if (students.length === 0) return
  ctx.save()
  ctx.imageSmoothingEnabled = false

  for (let i = 0; i < students.length; i++) {
    const s = students[i]
    const house = ACADEMY_HOUSES[s.houseId]
    const animState = s.behavior === 'strolling' ? 'run' : 'idle'
    const frameIndex =
      animState === 'run'
        ? Math.floor(timeSec * 6.5 + s.phaseOffset) % 4
        : Math.floor(timeSec * 2.2 + s.phaseOffset) % 2
    const flipX = Math.cos(s.facingAngle) < -0.15

    const sprite = getWizardSpriteFrame(animState, frameIndex, house.primaryColor, {
      studentName: s.id,
      skinToneId: s.skinToneId,
      hairStyleId: s.hairStyleId,
      hairColorId: s.hairColorId,
      houseId: s.houseId,
    })

    // Sombra elíptica no chão
    ctx.fillStyle = 'rgba(5, 8, 16, 0.36)'
    ctx.beginPath()
    ctx.ellipse(s.x, s.y + 16, 13, 6, 0, 0, Math.PI * 2)
    ctx.fill()

    if (sprite) {
      ctx.save()
      ctx.translate(Math.round(s.x), Math.round(s.y - 2))
      if (flipX) ctx.scale(-1, 1)
      ctx.drawImage(sprite, -20, -24, 40, 48)
      ctx.restore()
    } else {
      ctx.fillStyle = house.primaryColor
      ctx.fillRect(s.x - 10, s.y - 16, 20, 32)
    }

    // Livro flutuante sutil para estudantes em leitura
    if (s.behavior === 'reading') {
      const bobY = Math.sin(timeSec * 3 + s.phaseOffset) * 2
      const bx = Math.round(s.x + (flipX ? -18 : 12))
      const by = Math.round(s.y - 6 + bobY)
      ctx.fillStyle = '#5c3c29'
      ctx.fillRect(bx - 1, by - 1, 10, 8)
      ctx.fillStyle = '#fef3c7'
      ctx.fillRect(bx, by, 4, 6)
      ctx.fillRect(bx + 5, by, 3, 6)
    }
  }

  ctx.restore()
}

export function renderFloatingCandles(
  ctx: CanvasRenderingContext2D,
  decor: RoomArchitecturalDecor,
  timeSec: number,
): void {
  if (decor.floatingCandles.length === 0) return
  ctx.save()
  ctx.imageSmoothingEnabled = false

  for (let i = 0; i < decor.floatingCandles.length; i++) {
    const c = decor.floatingCandles[i]
    const y = Math.round(c.baseY + Math.sin(timeSec * 2.2 + c.phase) * c.bobAmplitude)
    const x = Math.round(c.x)
    const flicker = Math.floor(timeSec * 7 + c.phase) % 2

    // Corpo da vela pixel-art
    ctx.fillStyle = '#fef3c7'
    ctx.fillRect(x - 2, y, 4, 10)
    ctx.fillStyle = '#e2d4b7'
    ctx.fillRect(x, y, 2, 10)
    // Chama oscilante
    ctx.fillStyle = flicker === 0 ? '#f59e0b' : '#fbbf24'
    ctx.fillRect(x - 2, y - 5, 4, 5)
    ctx.fillStyle = '#fef08a'
    ctx.fillRect(x - 1, y - 4 + flicker, 2, 3)
  }

  ctx.restore()
}
