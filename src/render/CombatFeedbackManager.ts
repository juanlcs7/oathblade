import type { CombatVisualEvent } from '../core/combat/Projectile'
import type { Vector2D } from '../shared/types'

interface FloatingText {
  position: Vector2D
  born: number
  text: string
  color: string
  size: number
}

export class CombatFeedbackManager {
  hitstopUntil = -Infinity
  private trauma = 0
  private lastAegisText = -Infinity
  private texts: FloatingText[] = []

  clear() {
    this.hitstopUntil = -Infinity
    this.trauma = 0
    this.texts = []
  }

  private add(position: Vector2D, text: string, color: string, size: number, now: number) {
    const x = position.x
    let y = position.y - 30
    for (const entry of this.texts) {
      const currentY = entry.position.y - 40 * (now - entry.born) / 750
      if (Math.abs(x - entry.position.x) < 76 && Math.abs(y - currentY) < 19) y = currentY - 19
    }
    this.texts.push({ position: { x, y }, text, color, size, born: now })
  }

  update(events: CombatVisualEvent[], now: number, dt: number) {
    this.texts = this.texts.filter(t => now - t.born < 750)
    this.trauma = Math.max(0, this.trauma - 1.8 * dt)
    let impulse = 0
    let pause = 0
    for (const event of events) {
      const pos = event.position
      switch (event.type) {
        case 'hit': {
          impulse = Math.max(impulse, 0.18)
          const amount = Number(event.amount.toFixed(2))
          this.add(pos, String(amount) + (event.isCritical ? '!' : ''), event.isCritical ? '#fbbf24' : '#f8fafc', event.isCritical ? 16 : 13, now)
          if (event.magicRestored && event.magicRestored > 0) this.add(pos, '+' + Number(event.magicRestored.toFixed(1)) + ' Magia', '#86efda', 13, now)
          break
        }
        case 'mirror_aegis':
          if (now - this.lastAegisText > 750) {
            this.add(pos, 'ÉGIDE REFLEXIVA (Use Parry ou Combo!)', '#6ee7b7', 12, now)
            this.lastAegisText = now
          }
          break
        case 'boss_enrage':
          impulse = 0.65
          pause = 50
          this.add(pos, 'FASE DE FÚRIA', '#fbbf24', 18, now)
          break
        case 'boss_eruption':
          impulse = Math.max(impulse, 0.3)
          break
        case 'coins_earned':
          this.add(pos, '+' + event.amount + ' Moedas', '#ffe395', 15, now)
          break
        case 'parry':
        case 'guard_break':
          impulse = Math.max(impulse, 0.42)
          pause = Math.max(pause, event.type === 'parry' ? 50 : 40)
          if (event.type === 'parry') this.add(pos, 'PARRY! +15 Magia', '#38bdf8', 15, now)
          else this.add(pos, 'QUEBRA DE GUARDA!', '#f97316', 15, now)
          break
        case 'elemental_reaction': {
          impulse = Math.max(impulse, 0.48)
          pause = Math.max(pause, 40)
          const color =
            event.reaction === 'scalding_steam'
              ? '#bae6fd'
              : event.reaction === 'crystalline_prison'
                ? '#c084fc'
                : '#ddd6fe'
          this.add(pos, event.label ?? 'REAÇÃO!', color, 15, now)
          break
        }
        case 'meteor_impact':
          impulse = Math.max(impulse, 0.42)
          break
        case 'phoenix_wave':
          impulse = Math.max(impulse, 0.5)
          this.add(pos, 'ÉGIDE DA FÊNIX!', '#fde047', 16, now)
          break
        case 'ultimate_beam':
        case 'clash_burst':
          impulse = 0.75
          if (event.type === 'ultimate_beam' || (event.type === 'clash_burst' && event.wizardWon)) pause = 70
          break
      }
    }
    this.trauma = Math.min(1, this.trauma + impulse)
    if (pause > 0) this.hitstopUntil = Math.max(this.hitstopUntil, now + pause)
  }

  shake(ctx: CanvasRenderingContext2D) {
    if (this.trauma <= 0) return
    const amplitude = Math.min(6, 10 * this.trauma ** 2)
    ctx.translate(Math.round((Math.random() * 2 - 1) * amplitude), Math.round((Math.random() * 2 - 1) * amplitude))
  }

  draw(ctx: CanvasRenderingContext2D, now: number) {
    ctx.save()
    ctx.textAlign = 'center'
    ctx.lineJoin = 'round'
    ctx.lineWidth = 3
    ctx.strokeStyle = '#101522'
    for (const entry of this.texts) {
      const phase = (now - entry.born) / 750
      const y = entry.position.y - 40 * phase
      ctx.globalAlpha = 1 - phase
      ctx.font = 'bold ' + entry.size + 'px system-ui'
      ctx.fillStyle = entry.color
      ctx.strokeText(entry.text, entry.position.x, y)
      ctx.fillText(entry.text, entry.position.x, y)
    }
    ctx.restore()
  }
}
