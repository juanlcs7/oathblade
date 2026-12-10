import type { BossEntityState } from '../core/bosses/BossTypes'
import type { CombatVisualEvent } from '../core/combat/Projectile'

export class BossRenderer {
  private eruptions: { x: number; y: number; radius: number; born: number }[] = []

  draw(ctx: CanvasRenderingContext2D, boss: BossEntityState | null, events: CombatVisualEvent[], now: number) {
    if (!boss) { this.eruptions = []; return }
    for (const event of events) {
      if (event.type === 'boss_eruption') this.eruptions.push({ ...event.position, radius: event.radius ?? 62, born: now })
    }
    this.eruptions = this.eruptions.filter(e => now - e.born < 400)
    ctx.save()
    for (const zone of boss.hazardZones) {
      if (zone.detonated) continue
      const progress = 1 - zone.telegraphRemaining / zone.totalTelegraph
      ctx.fillStyle = '#ef74462a'
      ctx.strokeStyle = '#ffbb71'
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.arc(zone.center.x, zone.center.y, zone.radius, 0, Math.PI * 2)
      ctx.fill()
      ctx.stroke()
      ctx.fillStyle = '#f59e0b55'
      ctx.beginPath()
      ctx.arc(zone.center.x, zone.center.y, zone.radius * progress, 0, Math.PI * 2)
      ctx.fill()
      ctx.font = 'bold 12px system-ui'
      ctx.textAlign = 'center'
      ctx.fillStyle = '#ffe3b8'
      ctx.fillText('ERUPÇÃO', zone.center.x, zone.center.y + 4)
    }
    for (const e of this.eruptions) {
      const phase = (now - e.born) / 400
      ctx.globalAlpha = 1 - phase
      ctx.strokeStyle = '#ffe5a0'
      ctx.fillStyle = '#ff684666'
      ctx.lineWidth = 5 * (1 - phase)
      ctx.beginPath()
      ctx.arc(e.x, e.y, e.radius * (0.7 + phase * 0.4), 0, Math.PI * 2)
      ctx.fill()
      ctx.stroke()
    }
    ctx.globalAlpha = 1
    if (boss.hp <= 0) { ctx.restore(); return }
    ctx.translate(boss.position.x, boss.position.y)
    const color = boss.enraged ? '#f9bc51' : '#83cbff'
    if (boss.activePattern === 'arcane_fan' || boss.activePattern === 'sovereign_beam') {
      const fan = boss.activePattern === 'arcane_fan'
      const count = fan ? (boss.enraged ? 7 : 5) : 1
      ctx.strokeStyle = fan ? '#90d9ffb0' : '#ffbaec'
      ctx.lineWidth = fan ? 2 : 24
      ctx.setLineDash(fan ? [10, 9] : [24, 8])
      ctx.globalAlpha = fan ? 0.8 : 0.2 + 0.3 * (1 - boss.telegraphRemaining / 0.95)
      for (let i = 0; i < count; i++) {
        const angle = boss.telegraphTargetAngle + (i - (count - 1) / 2) * 14 * Math.PI / 180
        ctx.beginPath()
        ctx.moveTo(Math.cos(angle) * 42, Math.sin(angle) * 42)
        ctx.lineTo(Math.cos(angle) * 640, Math.sin(angle) * 640)
        ctx.stroke()
      }
      ctx.setLineDash([])
      ctx.globalAlpha = 1
    }
    const pulse = Math.sin(now / 170)
    const aura = ctx.createRadialGradient(0, 0, 20, 0, 0, 66 + pulse * 4)
    aura.addColorStop(0, boss.enraged ? '#e7406655' : '#4594d855')
    aura.addColorStop(1, '#00000000')
    ctx.fillStyle = aura
    ctx.fillRect(-75, -75, 150, 150)
    ctx.save()
    ctx.rotate(now / 1400)
    ctx.strokeStyle = color
    ctx.lineWidth = 1.5
    for (let i = 0; i < 8; i++) {
      const angle = i * Math.PI / 4
      ctx.beginPath()
      ctx.arc(0, 0, 44 + (boss.enraged ? pulse * 3 : 0), angle, angle + 0.54)
      ctx.stroke()
      ctx.save()
      ctx.rotate(angle)
      ctx.strokeRect(49, -3, 6, 6)
      ctx.restore()
    }
    ctx.restore()
    ctx.fillStyle = boss.hitFlashTimer > 0 ? '#fff' : boss.enraged ? '#872840' : '#283d6a'
    ctx.strokeStyle = color
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(0, -32)
    ctx.lineTo(22, -14)
    ctx.lineTo(34, 32)
    ctx.lineTo(0, 25)
    ctx.lineTo(-34, 32)
    ctx.lineTo(-22, -14)
    ctx.closePath()
    ctx.fill()
    ctx.stroke()
    ctx.fillStyle = '#e8ddbd'
    ctx.beginPath()
    ctx.arc(0, -13, 10, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = color
    ctx.fillRect(-15, -31, 30, 5)
    for (const x of [-12, 0, 12]) ctx.fillRect(x - 2, -38, 4, 9)
    ctx.rotate(boss.facingAngle)
    ctx.strokeStyle = '#e4c596'
    ctx.lineWidth = 4
    ctx.beginPath()
    ctx.moveTo(18, 12)
    ctx.lineTo(48, 12)
    ctx.stroke()
    ctx.shadowColor = color
    ctx.shadowBlur = 12
    ctx.fillStyle = color
    ctx.beginPath()
    ctx.arc(49, 12, 5, 0, Math.PI * 2)
    ctx.fill()
    ctx.restore()
  }
}

