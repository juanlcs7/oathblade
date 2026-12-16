import type { CombatVisualEvent, ProjectileEntity } from '../core/combat/Projectile'

import type { BeamClashState } from '../core/combat/BeamClashSystem'
import type { PendingMeteorStrike } from '../core/combat/UltimateSystem'
import type { Vector2D } from '../shared/types'

function beam(ctx: CanvasRenderingContext2D, start: Vector2D, end: Vector2D, color: string, width: number) {
  ctx.save()
  ctx.strokeStyle = ctx.shadowColor = color
  ctx.shadowBlur = 14
  ctx.lineWidth = width
  ctx.beginPath()
  ctx.moveTo(start.x, start.y)
  ctx.lineTo(end.x, end.y)
  ctx.stroke()
  ctx.lineWidth = width / 3
  ctx.strokeStyle = '#ecffff'
  ctx.stroke()
  ctx.restore()
}

import type { WizardState } from '../core/entities/Wizard'

interface Burst {
  event: CombatVisualEvent
  startedAt: number
}

export class ProjectileRenderer {
  private bursts: Burst[] = []

  clear(): void { this.bursts.length = 0 }

  draw(
    ctx: CanvasRenderingContext2D,
    shots: ProjectileEntity[],
    events: CombatVisualEvent[],
    now: number,
    clash: BeamClashState | null,
    wizard: WizardState,
    pendingMeteors: readonly PendingMeteorStrike[] = [],
  ) {
    for (const event of events) this.bursts.push({ event, startedAt: now })
    ctx.save()
    for (const meteor of pendingMeteors) {
      const progress = 1 - Math.max(0, meteor.delayRemaining) / Math.max(0.01, meteor.totalDelay)
      ctx.save()
      ctx.fillStyle = 'rgba(249, 115, 22, 0.16)'
      ctx.strokeStyle = '#fb923c'
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.arc(meteor.x, meteor.y, meteor.radius, 0, Math.PI * 2)
      ctx.fill()
      ctx.stroke()
      ctx.strokeStyle = '#fde047'
      ctx.beginPath()
      ctx.arc(meteor.x, meteor.y, Math.max(8, meteor.radius * (1 - progress * 0.85)), 0, Math.PI * 2)
      ctx.stroke()
      // Núcleo ígneo em queda
      const dropY = meteor.y - (1 - progress) * 90
      ctx.fillStyle = '#fb923c'
      ctx.beginPath()
      ctx.arc(meteor.x, dropY, 10, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = '#fef08a'
      ctx.beginPath()
      ctx.arc(meteor.x, dropY, 5, 0, Math.PI * 2)
      ctx.fill()
      ctx.restore()
    }
    if (clash?.active) {
      const { wizardOrigin: a, opponentOrigin: b, progress } = clash
      const center = { x: a.x + (b.x - a.x) * progress, y: a.y + (b.y - a.y) * progress }
      beam(ctx, a, center, '#55ecff', 16)
      beam(ctx, b, center, '#e64df4', 16)
      const radius = 38 + 6 * Math.sin(now / 43)
      const glow = ctx.createRadialGradient(center.x, center.y, 0, center.x, center.y, radius)
      glow.addColorStop(0, '#ffffff')
      glow.addColorStop(0.45, '#fff4c9')
      glow.addColorStop(0.72, '#bc93fd')
      glow.addColorStop(1, '#ac8dff00')
      ctx.fillStyle = glow
      ctx.fillRect(center.x - radius, center.y - radius, radius * 2, radius * 2)
    }
    for (const shot of shots) {
      ctx.save()
      ctx.translate(shot.position.x, shot.position.y)
      ctx.rotate(Math.atan2(shot.velocity.y, shot.velocity.x))
      const trail = ctx.createLinearGradient(-28, 0, 0, 0)
      const fire = shot.kind === 'ignis_bolt'
      trail.addColorStop(0, fire ? '#ff780000' : '#62dedb00')
      const theme = !fire && shot.ownerId === wizard.id ? wizard.wandVisualTheme : undefined
      trail.addColorStop(1, theme?.trailColor ?? (fire ? '#ff9a42' : '#abfff4'))
      ctx.fillStyle = trail
      ctx.beginPath()
      ctx.moveTo(-28, 0)
      ctx.lineTo(0, -4)
      ctx.lineTo(0, 4)
      ctx.fill()
      ctx.shadowColor = theme?.trailColor ?? (fire ? '#ff760c' : '#8bfff0')
      ctx.shadowBlur = shot.deflected ? 17 : 9
      ctx.fillStyle = theme?.primaryColor ?? '#fff1bd'
      ctx.beginPath()
      ctx.arc(0, 0, shot.radius * (shot.deflected ? 1.15 : 0.7), 0, 2 * Math.PI)
      ctx.fill()
      ctx.restore()
    }
    this.bursts = this.bursts.filter(({ event, startedAt }) =>
      now - startedAt < (
        event.type === 'elemental_reaction' ? 900 :
        event.type === 'fast_travel' ? 650 :
        event.type === 'meteor_impact' || event.type === 'phoenix_wave' ? 460 :
        event.type === 'beam_fire' ? 160 : 210
      ))
    for (const { event, startedAt } of this.bursts) {
      if (event.type === 'fast_travel') {
        const phase = (now - startedAt) / 650
        ctx.save()
        ctx.translate(event.position.x, event.position.y)
        ctx.globalAlpha = 1 - phase
        ctx.shadowColor = '#10b981'
        ctx.shadowBlur = 18
        ctx.strokeStyle = '#10b981'
        ctx.lineWidth = 3.5 * (1 - phase)
        ctx.beginPath()
        ctx.arc(0, 0, 14 + 48 * phase, 0, Math.PI * 2)
        ctx.stroke()
        ctx.strokeStyle = '#fbbf24'
        ctx.lineWidth = 2.2 * (1 - phase)
        ctx.beginPath()
        ctx.arc(0, 0, 8 + 32 * phase, 0, Math.PI * 2)
        ctx.stroke()
        for (let i = 0; i < 10; i++) {
          const angle = i * (Math.PI / 5) + phase * 1.6
          const dist = 10 + phase * 34
          ctx.fillStyle = i % 2 === 0 ? '#10b981' : '#fbbf24'
          ctx.beginPath()
          ctx.arc(Math.cos(angle) * dist, Math.sin(angle) * dist - phase * 24, 4.5 * (1 - phase), 0, Math.PI * 2)
          ctx.fill()
        }
        ctx.restore()
        continue
      }
      if (event.type === 'meteor_impact') {
        const phase = (now - startedAt) / 460
        const r = event.radius ?? 85
        ctx.save()
        ctx.translate(event.position.x, event.position.y)
        ctx.globalAlpha = 1 - phase
        ctx.fillStyle = 'rgba(251, 146, 60, 0.34)'
        ctx.beginPath()
        ctx.arc(0, 0, r * (0.45 + 0.55 * phase), 0, Math.PI * 2)
        ctx.fill()
        ctx.strokeStyle = '#fde047'
        ctx.lineWidth = 5 * (1 - phase)
        ctx.beginPath()
        ctx.arc(0, 0, r * (0.55 + 0.55 * phase), 0, Math.PI * 2)
        ctx.stroke()
        ctx.restore()
        continue
      }
      if (event.type === 'phoenix_wave') {
        const phase = (now - startedAt) / 460
        const r = event.radius ?? 175
        ctx.save()
        ctx.translate(event.position.x, event.position.y)
        ctx.globalAlpha = 1 - phase
        ctx.strokeStyle = '#fbbf24'
        ctx.lineWidth = 6 * (1 - phase)
        ctx.beginPath()
        ctx.arc(0, 0, 18 + (r - 18) * phase, 0, Math.PI * 2)
        ctx.stroke()
        ctx.strokeStyle = '#fef08a'
        ctx.lineWidth = 3 * (1 - phase)
        ctx.beginPath()
        ctx.arc(0, 0, 10 + (r * 0.72) * phase, 0, Math.PI * 2)
        ctx.stroke()
        ctx.restore()
        continue
      }
      if (event.type === 'elemental_reaction' && event.reaction) {
        const phase = (now - startedAt) / 900
        const color = {
          shatter: '#9be7ff',
          ballistic_impact: '#fff8dd',
          blazing_pyre: '#ff974c',
          overload: '#ca9aff',
          scalding_steam: '#e2e8f0',
          crystalline_prison: '#67e8f9',
        }[event.reaction]
        ctx.save()
        ctx.translate(event.position.x, event.position.y)
        ctx.globalAlpha = 1 - phase
        ctx.strokeStyle = color
        ctx.lineWidth = 2.5
        ctx.beginPath()
        ctx.arc(0, 0, 8 + (event.radius ?? 72) * phase, 0, Math.PI * 2)
        ctx.stroke()
        if (event.reaction === 'scalding_steam' || event.reaction === 'crystalline_prison') {
          ctx.strokeStyle = event.reaction === 'scalding_steam' ? '#38bdf8' : '#a855f7'
          ctx.lineWidth = 2
          ctx.beginPath()
          ctx.arc(0, 0, 4 + (event.radius ?? 72) * 0.65 * phase, 0, Math.PI * 2)
          ctx.stroke()
        }
        ctx.restore()
        continue
      }
      const phase = (now - startedAt) / 210
      ctx.globalAlpha = 1 - phase
      if (event.type === 'ultimate_beam' || event.type === 'enemy_beam') {
        ctx.save()
        ctx.translate(event.position.x, event.position.y)
        ctx.rotate(event.angle ?? 0)
        const range = event.range ?? 0
        const ultimate = event.type === 'ultimate_beam'
        beam(ctx, { x: 0, y: 0 }, { x: range, y: 0 }, ultimate ? '#ffca64' : '#ef65db', ultimate ? 42 : 24)
        if (ultimate) {
          ctx.strokeStyle = '#8df7ff'
          ctx.lineWidth = 3
          for (let x = (phase * 120) % 70; x < range; x += 70) {
            ctx.beginPath()
            ctx.ellipse(x, 0, 8, 24, 0, 0, Math.PI * 2)
            ctx.stroke()
          }
        }
        ctx.restore()
        continue
      }
      if (event.type === 'clash_burst') {
        ctx.strokeStyle = '#ffe7ac'
        ctx.lineWidth = 8 * (1 - phase)
        ctx.beginPath()
        ctx.arc(event.position.x, event.position.y, 12 + 72 * phase, 0, Math.PI * 2)
        ctx.stroke()
      }
      if (event.type === 'spell_cast' || event.type === 'dash') continue
      if (event.type === 'cone_wave' || event.type === 'beam_fire') {
        ctx.save()
        ctx.translate(event.position.x, event.position.y)
        ctx.rotate(event.angle ?? 0)
        const reach = event.range ?? 0
        ctx.beginPath()
        if (event.type === 'beam_fire') {
          ctx.strokeStyle = '#cbfffc'
          ctx.shadowColor = '#4fefff'
          ctx.shadowBlur = 10
          ctx.lineWidth = 3
          ctx.moveTo(0, 0)
          for (let i = 1; i <= 12; i++) {
            const x = reach * i / 12
            const y = Math.sin(i * 9) * 5
            ctx.lineTo(x, y)
            if (i % 3 === 0) { ctx.lineTo(x - 10, y + 12); ctx.moveTo(x, y) }
          }
        } else {
          const ice = event.spell === 'glacius'
          const arc = (ice ? 42 : 36) * Math.PI / 180
          ctx.strokeStyle = ice ? '#afeaff' : '#e1c9ff'
          ctx.lineWidth = 2
          for (const fraction of [0.6, 0.8, 1]) {
            const r = reach * (0.25 + 0.75 * phase) * fraction
            ctx.moveTo(r * Math.cos(arc), -r * Math.sin(arc))
            ctx.arc(0, 0, r, -arc, arc)
          }
        }
        ctx.stroke()
        ctx.restore()
        continue
      }
      if (event.type === 'guard_break' || event.type === 'shield_shatter') {
        ctx.save()
        ctx.translate(event.position.x, event.position.y)
        ctx.fillStyle = '#ffc66b'
        for (let i = 0; i < 10; i++) {
          ctx.rotate(Math.PI / 5)
          const r = 19 + phase * (20 + i % 3 * 5)
          ctx.beginPath()
          ctx.moveTo(r, -3)
          ctx.lineTo(r + 8, 0)
          ctx.lineTo(r - 2, 2)
          ctx.fill()
        }
        ctx.restore()
        continue
      }
      ctx.strokeStyle = event.type === 'hit' ? '#aefff2' : '#efc896'
      if (event.type === 'shield_block') ctx.strokeStyle = '#7aeadb'
      if (event.type === 'parry') ctx.strokeStyle = '#fff0b3'
      ctx.lineWidth = 2 - phase
      ctx.beginPath()
      for (let i = 0; i < 7; i++) {
        const angle = i * 2 * Math.PI / 7 + event.position.x
        const x = Math.cos(angle)
        const y = Math.sin(angle)
        const radius = 3 + phase * (12 + i % 3 * 4)
        ctx.moveTo(event.position.x + radius * x, event.position.y + radius * y)
        ctx.lineTo(event.position.x + (radius + 4) * x, event.position.y + (radius + 4) * y)
      }
      ctx.stroke()
    }
    ctx.restore()
  }
}
