import { useEffect, useRef } from 'react'
import { ACADEMY_HOUSES, type WizardAppearance } from '../../core/character/HouseSystem'
import type { EquippedWandState } from '../../core/wand/WandTypes'
import { getWizardSpriteFrame } from '../../render/sprites/PixelSpriteAtlas'

export function WizardFullBodyStage({
  appearance,
  equippedWand,
  wandPrimaryColor,
  width = 160,
  height = 172,
}: {
  appearance: WizardAppearance
  equippedWand: EquippedWandState
  wandPrimaryColor: string
  width?: number
  height?: number
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const house = ACADEMY_HOUSES[appearance.houseId]
    const wandLevel = equippedWand.wood.level + equippedWand.core.level + equippedWand.tip.level
    const reducedMotion =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches

    let rafId = 0
    const startMs = performance.now()

    const render = (now: number) => {
      const timeSec = reducedMotion ? 0 : (now - startMs) / 1000
      ctx.imageSmoothingEnabled = false
      ctx.clearRect(0, 0, width, height)

      const cx = Math.round(width / 2)
      const pedestalY = height - 30

      // 1. Halo radial arcano atrás do bruxo nas cores da Casa
      const halo = ctx.createRadialGradient(cx, pedestalY - 56, 8, cx, pedestalY - 56, 74)
      halo.addColorStop(0, `${house.primaryColor}55`)
      halo.addColorStop(0.55, `${house.secondaryColor}22`)
      halo.addColorStop(1, 'rgba(10, 15, 28, 0)')
      ctx.fillStyle = halo
      ctx.fillRect(0, 0, width, height)

      // 2. Pedestal de pedra esculpida sob os pés
      ctx.fillStyle = 'rgba(2, 6, 16, 0.72)'
      ctx.beginPath()
      ctx.ellipse(cx, pedestalY + 12, 54, 16, 0, 0, Math.PI * 2)
      ctx.fill()

      ctx.fillStyle = '#292524'
      ctx.beginPath()
      ctx.ellipse(cx, pedestalY + 6, 48, 14, 0, 0, Math.PI * 2)
      ctx.fill()

      ctx.fillStyle = '#44403c'
      ctx.beginPath()
      ctx.ellipse(cx, pedestalY + 2, 46, 13, 0, 0, Math.PI * 2)
      ctx.fill()

      ctx.strokeStyle = house.secondaryColor
      ctx.lineWidth = 1.5
      ctx.beginPath()
      ctx.ellipse(cx, pedestalY + 2, 43, 11.5, 0, 0, Math.PI * 2)
      ctx.stroke()

      // 3. Círculo rúnico giratório no pedestal
      ctx.save()
      ctx.translate(cx, pedestalY + 2)
      ctx.scale(1, 0.28)
      ctx.rotate(timeSec * 0.65)
      ctx.strokeStyle = `${house.secondaryColor}aa`
      ctx.lineWidth = 3
      ctx.beginPath()
      ctx.arc(0, 0, 34, 0, Math.PI * 2)
      ctx.stroke()
      ctx.fillStyle = house.secondaryColor
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4
        ctx.fillRect(Math.round(Math.cos(a) * 32) - 3, Math.round(Math.sin(a) * 32) - 3, 6, 6)
      }
      ctx.restore()

      // 4. Sombra de contato dos pés no pedestal
      ctx.fillStyle = 'rgba(4, 8, 16, 0.55)'
      ctx.beginPath()
      ctx.ellipse(cx, pedestalY + 1, 22, 6, 0, 0, Math.PI * 2)
      ctx.fill()

      // 5. Sprite de corpo inteiro do bruxo (idle animado, 4.5x = 90x108)
      const frameIdx = Math.floor(timeSec * 2.2) % 2
      const breatheY = Math.round(Math.sin(timeSec * 2.6) * 1.5)
      const sprite = getWizardSpriteFrame('idle', frameIdx, wandPrimaryColor, appearance)
      const drawW = 90
      const drawH = 108
      const drawX = Math.round(cx - drawW / 2)
      const drawY = Math.round(pedestalY - drawH + 8 + breatheY)

      if (sprite) {
        ctx.drawImage(sprite, drawX, drawY, drawW, drawH)
      }

      // 6. Varinha visual equipada na mão direita com brilho arcano na ponta
      const handX = cx + 26
      const handY = drawY + 66
      const tipX = handX + 18
      const tipY = handY - 16
      ctx.strokeStyle = '#5c3a23'
      ctx.lineWidth = 4
      ctx.beginPath()
      ctx.moveTo(handX, handY)
      ctx.lineTo(tipX, tipY)
      ctx.stroke()
      ctx.strokeStyle = '#d97706'
      ctx.lineWidth = 1.5
      ctx.beginPath()
      ctx.moveTo(handX + 2, handY - 2)
      ctx.lineTo(tipX - 2, tipY + 2)
      ctx.stroke()

      // Cintilação arcana na ponta da varinha (intensidade cresce com nível da varinha)
      const sparkleRadius = 11 + Math.min(8, wandLevel * 0.5) + Math.sin(timeSec * 5.2) * 2.5
      const tipGlow = ctx.createRadialGradient(tipX, tipY, 1, tipX, tipY, sparkleRadius)
      tipGlow.addColorStop(0, '#ffffff')
      tipGlow.addColorStop(0.35, wandPrimaryColor)
      tipGlow.addColorStop(1, 'rgba(251, 191, 36, 0)')
      ctx.fillStyle = tipGlow
      ctx.fillRect(tipX - sparkleRadius, tipY - sparkleRadius, sparkleRadius * 2, sparkleRadius * 2)

      // 7. Partículas douradas subindo suavemente ao redor do bruxo
      for (let i = 0; i < 6; i++) {
        const phase = (timeSec * 0.45 + i * 0.17) % 1
        const px = Math.round(cx + Math.sin(timeSec * 1.4 + i * 2.1) * (24 + (i % 3) * 10))
        const py = Math.round(pedestalY - 6 - phase * 116)
        const alpha = Math.sin(phase * Math.PI) * 0.75
        ctx.fillStyle = i % 2 === 0 ? `rgba(253, 224, 71, ${alpha.toFixed(2)})` : `rgba(125, 211, 252, ${alpha.toFixed(2)})`
        ctx.fillRect(px, py, 2, 2)
      }

      if (!reducedMotion) {
        rafId = window.requestAnimationFrame(render)
      }
    }

    rafId = window.requestAnimationFrame(render)
    return () => window.cancelAnimationFrame(rafId)
  }, [appearance, equippedWand, wandPrimaryColor, width, height])

  return (
    <canvas
      ref={canvasRef}
      width={width}
      height={height}
      style={{ width, height, imageRendering: 'pixelated' }}
      className="wizard-fullbody-stage-canvas"
      aria-label={`Personagem ${appearance.studentName} no palco arcano`}
    />
  )
}
