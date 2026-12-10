import type { RivalDuelistState } from '../core/ai/DuelistTypes'
import { SHIELD_HALF_ARC_RAD, SHIELD_RADIUS_OFFSET } from '../core/combat/ShieldSystem'

export function drawRival(ctx: CanvasRenderingContext2D, d: RivalDuelistState, now: number) {
  if (d.hp <= 0) return
  ctx.save()
  ctx.translate(d.position.x, d.position.y)
  if (d.isMirrorOathTrial) {
    ctx.save()
    ctx.rotate(now / 5000)
    ctx.fillStyle = '#10b98124'
    ctx.strokeStyle = '#e6c56e'
    ctx.lineWidth = 1.5
    ctx.beginPath()
    for (let i = 0; i < 6; i++) {
      const angle = i * Math.PI / 3
      const x = Math.cos(angle) * 34, y = Math.sin(angle) * 34
      if (i === 0) ctx.moveTo(x, y)
      else ctx.lineTo(x, y)
    }
    ctx.closePath()
    ctx.fill()
    ctx.stroke()
    ctx.restore()
  }
  ctx.save()
  ctx.rotate(d.facingAngle)
  ctx.fillStyle = d.isMirrorOathTrial ? '#10886dcc' : '#922d4a'
  ctx.strokeStyle = d.isMirrorOathTrial ? '#fbbf24' : '#d3c4ce'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(10, -6)
  ctx.quadraticCurveTo(-2, -18, -21, -14)
  ctx.lineTo(-17, 0)
  ctx.lineTo(-22, 15)
  ctx.quadraticCurveTo(-2, 17, 10, 6)
  ctx.closePath()
  ctx.fill()
  ctx.stroke()
  ctx.fillStyle = d.hitFlashTimer > 0 ? '#fff' : d.isMirrorOathTrial ? '#91efd5' : '#472535'
  ctx.beginPath()
  ctx.arc(4, 0, 9, 0, Math.PI * 2)
  ctx.fill()
  ctx.beginPath()
  ctx.moveTo(7, 8)
  ctx.lineTo(31, 0)
  ctx.stroke()
  if (d.shieldActive) {
    ctx.strokeStyle = d.parryWindowRemaining > 0 ? '#ffda80' : '#da76bb'
    ctx.lineWidth = 3
    ctx.beginPath()
    ctx.arc(0, 0, d.radius + SHIELD_RADIUS_OFFSET, -SHIELD_HALF_ARC_RAD, SHIELD_HALF_ARC_RAD)
    ctx.stroke()
  }
  ctx.restore()
  const colors = [d.statuses.chilled && '#9bdfff', d.statuses.burning && '#ff985c',
    (d.guardBrokenTimer || d.statuses.stunned || d.statuses.paralyzed) && '#e7bf76'].filter(Boolean)
  colors.forEach((color, i) => {
    ctx.strokeStyle = String(color)
    ctx.beginPath()
    ctx.arc(0, 0, 22 + 3 * i, now / 400 + i, now / 400 + i + Math.PI * 1.5)
    ctx.stroke()
  })
  ctx.fillStyle = '#151922'
  ctx.fillRect(-23, -35, 46, 9)
  ctx.fillStyle = '#e78899'
  ctx.fillRect(-22, -34, 44 * d.hp / d.maxHp, 4)
  ctx.fillStyle = '#f5b948'
  ctx.fillRect(-22, -29, 44 * d.stability / d.maxStability, 2)
  ctx.restore()
}
