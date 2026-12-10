import type { WallCollider } from '../core/physics/Collision'
import type { WizardState } from '../core/entities/Wizard'
import { SHIELD_HALF_ARC_RAD, SHIELD_RADIUS_OFFSET } from '../core/combat/ShieldSystem'
import type { Vector2D } from '../shared/types'

export function drawTrainingDummy(ctx: CanvasRenderingContext2D, position: Vector2D, locked: boolean, flash: boolean) {
  ctx.save()
  ctx.translate(position.x, position.y)
  ctx.fillStyle = '#302a2c'
  ctx.beginPath()
  ctx.ellipse(0, 8, 17, 10, 0, 0, 2 * Math.PI)
  ctx.fill()
  ctx.fillStyle = flash ? '#fff8ee' : '#937053'
  ctx.fillRect(-3, -6, 6, 23)
  ctx.fillRect(-18, -5, 36, 5)
  ctx.fillStyle = flash ? '#ffffff' : '#aa8464'
  ctx.beginPath()
  ctx.ellipse(0, -2, 10, 12, 0, 0, 2 * Math.PI)
  ctx.fill()
  ctx.fillStyle = flash ? '#ffffff' : '#d2b28a'
  ctx.fillRect(-7, -5, 14, 2)
  ctx.beginPath()
  ctx.arc(0, -15, 6, 0, Math.PI * 2)
  ctx.fill()
  if (locked) {
    ctx.strokeStyle = '#b19b70'
    ctx.lineWidth = 1.5
    ctx.setLineDash([28, 8])
    ctx.beginPath()
    ctx.arc(0, 0, 23, 0, Math.PI * 2)
    ctx.stroke()
  }
  ctx.restore()
}

export function drawWalls(ctx: CanvasRenderingContext2D, walls: WallCollider[], stone: string, edge: string) {
  for (const { bounds: { x, y, width, height } } of walls) {
    ctx.fillStyle = '#101725'
    ctx.fillRect(x + 3, y + 5, width, height)
    ctx.fillStyle = stone
    ctx.fillRect(x, y, width, height)
    ctx.strokeStyle = edge
    ctx.lineWidth = 1
    ctx.strokeRect(x + 0.5, y + 0.5, width - 1, height - 1)
    ctx.strokeStyle = '#38455c'
    ctx.strokeRect(x + 4.5, y + 4.5, width - 9, height - 9)
    ctx.fillStyle = '#8690a4'
    ctx.fillRect(x + 5, y + 4, Math.min(width - 10, 15), 1)
  }
}

export function drawWizard(ctx: CanvasRenderingContext2D, wizard: WizardState, now: number) {
  ctx.save()
  ctx.translate(wizard.position.x, wizard.position.y)
  if (wizard.wandVisualTheme.hasUltimateAura) {
    ctx.save()
    ctx.strokeStyle = ctx.shadowColor = wizard.wandVisualTheme.trailColor
    ctx.shadowBlur = 10
    ctx.globalAlpha = 0.55 + 0.2 * Math.sin(now / 220)
    ctx.beginPath()
    ctx.arc(0, 0, wizard.radius + 8 + 3 * Math.sin(now / 220), 0, Math.PI * 2)
    ctx.stroke()
    ctx.restore()
  }
  if (wizard.dashTimer > 0) {
    for (const offset of [36, 24, 12]) {
      ctx.fillStyle = `rgba(158,196,245,${0.34 - offset / 160})`
      ctx.beginPath()
      ctx.arc(-wizard.dashDirection.x * offset, -wizard.dashDirection.y * offset, wizard.radius * 0.8, 0, Math.PI * 2)
      ctx.fill()
    }
  }
  ctx.rotate(wizard.facingAngle)
  if (wizard.shieldActive) {
    ctx.save()
    const parry = wizard.parryWindowRemaining > 0
    ctx.strokeStyle = wizard.wandVisualTheme.shieldColor
    ctx.shadowColor = ctx.strokeStyle
    ctx.shadowBlur = parry ? 12 : 5
    ctx.lineWidth = parry ? 4 : 2.5
    ctx.beginPath()
    ctx.arc(0, 0, wizard.radius + SHIELD_RADIUS_OFFSET, -SHIELD_HALF_ARC_RAD, SHIELD_HALF_ARC_RAD)
    ctx.stroke()
    ctx.restore()
  }
  ctx.scale(wizard.radius / 18, wizard.radius / 18)
  ctx.fillStyle = '#0b101f'
  ctx.beginPath()
  ctx.ellipse(-2, 2, 18, 13, 0, 0, 2 * Math.PI)
  ctx.fill()

  // A gola e as dobras acompanham a direção da varinha.
  ctx.beginPath()
  ctx.moveTo(10, 0)
  ctx.bezierCurveTo(9, -10, -3, -14, -18, -12)
  ctx.quadraticCurveTo(-13, -5, -20, 0)
  ctx.quadraticCurveTo(-14, 5, -17, 13)
  ctx.bezierCurveTo(-5, 15, 8, 10, 10, 0)
  ctx.fillStyle = '#604b83'
  ctx.fill()
  ctx.strokeStyle = '#ad99bf'
  ctx.lineWidth = 1
  ctx.stroke()
  ctx.beginPath()
  ctx.moveTo(-15, -8)
  ctx.lineTo(1, -4)
  ctx.lineTo(-14, 0)
  ctx.moveTo(-14, 9)
  ctx.lineTo(1, 4)
  ctx.strokeStyle = '#392f53'
  ctx.stroke()
  ctx.beginPath()
  ctx.ellipse(1, 0, 9, 8, 0, 0, 2 * Math.PI)
  ctx.fillStyle = '#9882b0'
  ctx.fill()
  ctx.beginPath()
  ctx.ellipse(5, 0, 4.5, 5.5, 0, 0, 2 * Math.PI)
  ctx.fillStyle = '#29243d'
  ctx.fill()

  ctx.beginPath()
  ctx.moveTo(41, -4)
  ctx.lineTo(45, 0)
  ctx.lineTo(41, 4)
  ctx.strokeStyle = '#c3afcf'
  ctx.stroke()
  ctx.beginPath()
  ctx.moveTo(7, 8)
  ctx.lineTo(31, 0)
  ctx.lineWidth = 2
  ctx.strokeStyle = '#c1a278'
  ctx.stroke()
  ctx.beginPath()
  ctx.moveTo(31, -4)
  ctx.lineTo(32, -1)
  ctx.lineTo(36, 0)
  ctx.lineTo(32, 1)
  ctx.lineTo(31, 4)
  ctx.lineTo(30, 1)
  ctx.lineTo(26, 0)
  ctx.lineTo(30, -1)
  ctx.closePath()
  ctx.shadowColor = wizard.wandVisualTheme.trailColor
  ctx.shadowBlur = 6
  ctx.fillStyle = wizard.wandVisualTheme.primaryColor
  ctx.fill()
  ctx.restore()
}
