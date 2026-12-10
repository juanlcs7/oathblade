import type { BossEntityState } from '../core/bosses/BossTypes'
import type { CombatVisualEvent } from '../core/combat/Projectile'
import {
  BOSS_SPRITE_HEIGHT,
  BOSS_SPRITE_WIDTH,
  getBossSpriteFrame,
  resolveBossAnimState,
} from './sprites/EnemySpriteAtlas'

const BOSS_SPRITE_SCALE = 2.5
const BOSS_DRAW_WIDTH = BOSS_SPRITE_WIDTH * BOSS_SPRITE_SCALE
const BOSS_DRAW_HEIGHT = BOSS_SPRITE_HEIGHT * BOSS_SPRITE_SCALE

export class BossRenderer {
  private eruptions: { x: number; y: number; radius: number; born: number }[] = []

  draw(ctx: CanvasRenderingContext2D, boss: BossEntityState | null, events: CombatVisualEvent[], now: number) {
    if (!boss) {
      this.eruptions = []
      return
    }
    for (const event of events) {
      if (event.type === 'boss_eruption') {
        this.eruptions.push({ ...event.position, radius: event.radius ?? 62, born: now })
      }
    }
    this.eruptions = this.eruptions.filter(e => now - e.born < 400)
    ctx.save()

    // 1. Telégrafos de chão (runic_eruption e explosões) desenhados antes do Boss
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
    if (boss.hp <= 0) {
      ctx.restore()
      return
    }

    ctx.translate(boss.position.x, boss.position.y)
    const color = boss.enraged ? '#f9bc51' : '#83cbff'

    // 2. Linhas de telégrafo (arcane_fan e sovereign_beam) abaixo do sprite do Boss
    if (boss.activePattern === 'arcane_fan' || boss.activePattern === 'sovereign_beam') {
      const fan = boss.activePattern === 'arcane_fan'
      const count = fan ? (boss.enraged ? 7 : 5) : 1
      ctx.strokeStyle = fan ? '#90d9ffb0' : '#ffbaec'
      ctx.lineWidth = fan ? 2 : 24
      ctx.setLineDash(fan ? [10, 9] : [24, 8])
      ctx.globalAlpha = fan ? 0.8 : 0.2 + 0.3 * (1 - boss.telegraphRemaining / 0.95)
      for (let i = 0; i < count; i++) {
        const angle = boss.telegraphTargetAngle + ((i - (count - 1) / 2) * 14 * Math.PI) / 180
        ctx.beginPath()
        ctx.moveTo(Math.cos(angle) * 42, Math.sin(angle) * 42)
        ctx.lineTo(Math.cos(angle) * 640, Math.sin(angle) * 640)
        ctx.stroke()
      }
      ctx.setLineDash([])
      ctx.globalAlpha = 1
    }

    // 3. Aura, sombra no chão e anel rúnico giratório na base (radius = 30)
    const pulse = Math.sin(now / 170)
    const aura = ctx.createRadialGradient(0, 0, 20, 0, 0, 68 + pulse * 4)
    aura.addColorStop(0, boss.enraged ? '#e7406655' : '#4594d855')
    aura.addColorStop(1, '#00000000')
    ctx.fillStyle = aura
    ctx.fillRect(-76, -76, 152, 152)

    ctx.fillStyle = 'rgba(8, 12, 22, 0.56)'
    ctx.beginPath()
    ctx.ellipse(0, boss.radius * 0.9, boss.radius * 1.15, boss.radius * 0.5, 0, 0, Math.PI * 2)
    ctx.fill()

    ctx.save()
    ctx.rotate(now / 1400)
    ctx.strokeStyle = color
    ctx.lineWidth = 1.5
    const ringRadius = boss.radius + 14 + (boss.enraged ? pulse * 3 : 0)
    for (let i = 0; i < 8; i++) {
      const angle = (i * Math.PI) / 4
      ctx.beginPath()
      ctx.arc(0, 0, ringRadius, angle, angle + 0.54)
      ctx.stroke()
      ctx.save()
      ctx.rotate(angle)
      ctx.strokeRect(ringRadius + 5, -3, 6, 6)
      ctx.restore()
    }
    ctx.restore()

    // 4. Sprite pixel-art 32x36 do Boss em escala nítida (scale = 2.5 -> 80x90 px)
    const animState = resolveBossAnimState(boss)
    const frameIntervalMs = animState === 'idle' ? 380 : 190
    const frameIndex = Math.floor(now / frameIntervalMs) % 2
    const sprite = getBossSpriteFrame(animState, frameIndex, boss.hitFlashTimer > 0)

    ctx.save()
    ctx.imageSmoothingEnabled = false
    if (sprite) {
      ctx.drawImage(
        sprite,
        -BOSS_DRAW_WIDTH / 2,
        -BOSS_DRAW_HEIGHT / 2 - 8,
        BOSS_DRAW_WIDTH,
        BOSS_DRAW_HEIGHT,
      )
    } else {
      ctx.fillStyle = boss.hitFlashTimer > 0 ? '#ffffff' : boss.enraged ? '#7f1d1d' : '#1e3a5f'
      ctx.beginPath()
      ctx.arc(0, 0, boss.radius, 0, Math.PI * 2)
      ctx.fill()
    }
    ctx.restore()

    ctx.restore()
  }
}

