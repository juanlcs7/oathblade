import { useEffect, useRef } from 'react'
import {
  ACADEMY_HOUSES,
  getHairColorHex,
  getSkinToneHex,
  type WizardAppearance,
} from '../../core/character/HouseSystem'

function shadeHex(hex: string, factor: number): string {
  const clean = hex.replace('#', '')
  if (clean.length !== 6) return hex
  const r = Math.max(0, Math.min(255, Math.round(parseInt(clean.slice(0, 2), 16) * factor)))
  const g = Math.max(0, Math.min(255, Math.round(parseInt(clean.slice(2, 4), 16) * factor)))
  const b = Math.max(0, Math.min(255, Math.round(parseInt(clean.slice(4, 6), 16) * factor)))
  return `rgb(${r}, ${g}, ${b})`
}

function drawPortraitFrame(
  ctx: CanvasRenderingContext2D,
  appearance: WizardAppearance,
  tick: number,
) {
  const house = ACADEMY_HOUSES[appearance.houseId]
  const skin = getSkinToneHex(appearance.skinToneId)
  const skinShadow = shadeHex(skin, 0.82)
  const skinLight = shadeHex(skin, 1.09)
  const hair = getHairColorHex(appearance.hairColorId)
  const hairShadow = shadeHex(hair, 0.72)
  const hairHighlight = shadeHex(hair, 1.32)

  ctx.imageSmoothingEnabled = false
  ctx.clearRect(0, 0, 32, 32)

  // Fundo estrelado na cor da Casa
  const bgDark = shadeHex(house.primaryColor, 0.24)
  const bgMid = shadeHex(house.primaryColor, 0.42)
  ctx.fillStyle = bgDark
  ctx.fillRect(0, 0, 32, 32)
  ctx.fillStyle = bgMid
  ctx.fillRect(2, 2, 28, 26)
  ctx.fillStyle = shadeHex(house.primaryColor, 0.56)
  ctx.fillRect(4, 4, 24, 18)

  // Estrelas cintilantes
  const stars: ReadonlyArray<[number, number, number]> = [
    [4, 5, 0],
    [27, 4, 2],
    [6, 14, 4],
    [26, 12, 1],
    [24, 7, 3],
    [5, 9, 5],
  ]
  for (const [sx, sy, phase] of stars) {
    const bright = (tick + phase) % 6 < 3
    ctx.fillStyle = bright ? '#fef3c7' : house.secondaryColor
    ctx.fillRect(sx, sy, 1, 1)
  }

  // Halo sutil dourado atrás da cabeça
  ctx.fillStyle = house.secondaryColor
  ctx.globalAlpha = 0.22
  ctx.fillRect(8, 5, 16, 16)
  ctx.globalAlpha = 1

  // Cabelo longo (camada traseira)
  if (appearance.hairStyleId === 'long_flowing') {
    ctx.fillStyle = hairShadow
    ctx.fillRect(7, 8, 18, 17)
    ctx.fillStyle = hair
    ctx.fillRect(8, 9, 16, 15)
  } else if (appearance.hairStyleId === 'tied_bun') {
    ctx.fillStyle = hairShadow
    ctx.fillRect(12, 2, 8, 5)
    ctx.fillStyle = hair
    ctx.fillRect(13, 3, 6, 3)
    ctx.fillStyle = house.secondaryColor
    ctx.fillRect(13, 6, 6, 1)
  }

  // Capa/túnica escolar e ombros
  ctx.fillStyle = '#0f172a'
  ctx.fillRect(4, 23, 24, 9)
  ctx.fillStyle = '#1e293b'
  ctx.fillRect(6, 24, 20, 8)
  ctx.fillStyle = '#0f172a'
  ctx.fillRect(11, 24, 10, 8)

  // Gola branca + gravata/cachecol da Casa
  ctx.fillStyle = '#f8fafc'
  ctx.fillRect(12, 23, 8, 3)
  ctx.fillStyle = house.primaryColor
  ctx.fillRect(9, 23, 14, 3)
  ctx.fillStyle = house.secondaryColor
  ctx.fillRect(11, 23, 2, 3)
  ctx.fillRect(19, 23, 2, 3)
  // Ponta do cachecol descendo no peito
  ctx.fillStyle = house.primaryColor
  ctx.fillRect(17, 26, 4, 6)
  ctx.fillStyle = house.secondaryColor
  ctx.fillRect(17, 28, 4, 1)
  ctx.fillRect(17, 30, 4, 1)

  // Mini brasão da Casa no peito esquerdo
  ctx.fillStyle = house.secondaryColor
  ctx.fillRect(9, 27, 4, 4)
  ctx.fillStyle = house.primaryColor
  ctx.fillRect(10, 28, 2, 2)

  // Pescoço
  ctx.fillStyle = skinShadow
  ctx.fillRect(14, 20, 4, 4)
  ctx.fillStyle = skin
  ctx.fillRect(15, 20, 2, 3)

  // Orelhas
  ctx.fillStyle = skinShadow
  ctx.fillRect(9, 14, 2, 3)
  ctx.fillRect(21, 14, 2, 3)

  // Rosto
  ctx.fillStyle = skin
  ctx.fillRect(10, 9, 12, 11)
  ctx.fillRect(11, 20, 10, 1)
  // Iluminação e sombra no rosto
  ctx.fillStyle = skinLight
  ctx.fillRect(12, 10, 8, 3)
  ctx.fillStyle = skinShadow
  ctx.fillRect(10, 18, 12, 2)
  ctx.fillRect(11, 19, 10, 1)

  // Olhos com piscar sutil
  const blinking = tick % 22 === 0
  if (blinking) {
    ctx.fillStyle = '#1e293b'
    ctx.fillRect(12, 15, 3, 1)
    ctx.fillRect(17, 15, 3, 1)
  } else {
    ctx.fillStyle = '#f8fafc'
    ctx.fillRect(12, 14, 3, 2)
    ctx.fillRect(17, 14, 3, 2)
    ctx.fillStyle = '#0f172a'
    ctx.fillRect(13, 14, 2, 2)
    ctx.fillRect(18, 14, 2, 2)
    // Brilho nos olhos
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(13, 14, 1, 1)
    ctx.fillRect(18, 14, 1, 1)
  }

  // Sobrancelhas
  ctx.fillStyle = hairShadow
  ctx.fillRect(12, 12, 3, 1)
  ctx.fillRect(17, 12, 3, 1)

  // Expressão confiante (sorriso sutil)
  ctx.fillStyle = skinShadow
  ctx.fillRect(14, 18, 4, 1)

  // Cabelo frontal conforme hairStyleId
  ctx.fillStyle = hair
  if (appearance.hairStyleId === 'short_messy') {
    ctx.fillRect(9, 6, 14, 5)
    ctx.fillRect(8, 8, 2, 6)
    ctx.fillRect(22, 8, 2, 6)
    ctx.fillRect(11, 5, 10, 2)
    // Mechas despojadas
    ctx.fillRect(10, 10, 3, 2)
    ctx.fillRect(15, 9, 3, 2)
    ctx.fillRect(20, 10, 2, 2)
    ctx.fillStyle = hairHighlight
    ctx.fillRect(12, 6, 4, 1)
    ctx.fillRect(17, 7, 3, 1)
  } else if (appearance.hairStyleId === 'side_part') {
    ctx.fillRect(9, 6, 14, 4)
    ctx.fillRect(9, 9, 2, 5)
    ctx.fillRect(21, 9, 2, 5)
    ctx.fillRect(10, 9, 8, 2)
    ctx.fillStyle = hairHighlight
    ctx.fillRect(11, 7, 6, 1)
    ctx.fillStyle = hairShadow
    ctx.fillRect(18, 7, 1, 3)
  } else if (appearance.hairStyleId === 'long_flowing') {
    ctx.fillRect(8, 6, 16, 4)
    ctx.fillRect(8, 9, 3, 13)
    ctx.fillRect(21, 9, 3, 13)
    ctx.fillRect(11, 9, 3, 2)
    ctx.fillRect(18, 9, 3, 2)
    ctx.fillStyle = hairHighlight
    ctx.fillRect(11, 7, 7, 1)
    ctx.fillRect(9, 13, 1, 5)
    ctx.fillRect(22, 13, 1, 5)
  } else {
    // tied_bun
    ctx.fillRect(9, 6, 14, 4)
    ctx.fillRect(9, 9, 2, 5)
    ctx.fillRect(21, 9, 2, 5)
    ctx.fillStyle = hairHighlight
    ctx.fillRect(12, 7, 8, 1)
  }

  // Borda interna dourada sutil
  ctx.strokeStyle = 'rgba(251, 191, 36, 0.35)'
  ctx.lineWidth = 1
  ctx.strokeRect(0.5, 0.5, 31, 31)
}

export function WizardPortraitCanvas({
  appearance,
  size = 56,
  className = '',
}: {
  appearance: WizardAppearance
  size?: number
  className?: string
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let tick = 0
    drawPortraitFrame(ctx, appearance, tick)

    const reducedMotion =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches

    if (reducedMotion) return

    const timer = window.setInterval(() => {
      tick = (tick + 1) % 66
      drawPortraitFrame(ctx, appearance, tick)
    }, 240)

    return () => window.clearInterval(timer)
  }, [appearance])

  return (
    <canvas
      ref={canvasRef}
      width={32}
      height={32}
      style={{ width: size, height: size, imageRendering: 'pixelated' }}
      className={`wizard-portrait-canvas ${className}`.trim()}
      aria-label={`Retrato de ${appearance.studentName}`}
    />
  )
}
