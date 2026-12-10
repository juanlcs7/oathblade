import type { RivalDuelistState } from '../core/ai/DuelistTypes'
import { SHIELD_HALF_ARC_RAD, SHIELD_RADIUS_OFFSET } from '../core/combat/ShieldSystem'
import { getRivalSpriteFrame, resolveRivalSpritePalette } from './sprites/EnemySpriteAtlas'
import { WIZARD_SPRITE_HEIGHT, WIZARD_SPRITE_WIDTH } from './sprites/PixelSpriteAtlas'
import { WizardAnimatorController } from './sprites/WizardAnimator'

const SPRITE_SCALE = 2
const DRAW_WIDTH = WIZARD_SPRITE_WIDTH * SPRITE_SCALE
const DRAW_HEIGHT = WIZARD_SPRITE_HEIGHT * SPRITE_SCALE

interface RivalAnimEntry {
  animator: WizardAnimatorController
  lastNow: number
  lastPrimaryCd: number
  lastSpellCdSum: number
}

const rivalAnimators = new Map<string, RivalAnimEntry>()

function sumSpellCooldowns(d: RivalDuelistState): number {
  let sum = 0
  for (const val of Object.values(d.spellCooldowns)) sum += val
  return sum
}

function stepRivalAnimation(d: RivalDuelistState, now: number) {
  let entry = rivalAnimators.get(d.id)
  const spellSum = sumSpellCooldowns(d)
  if (!entry) {
    entry = {
      animator: new WizardAnimatorController(),
      lastNow: now,
      lastPrimaryCd: d.primaryCooldownRemaining,
      lastSpellCdSum: spellSum,
    }
    rivalAnimators.set(d.id, entry)
  }
  const dt = Math.min(0.1, Math.max(0, (now - entry.lastNow) / 1000))
  const justCast =
    d.primaryCooldownRemaining > entry.lastPrimaryCd + 0.1 ||
    spellSum > entry.lastSpellCdSum + 0.2
  entry.lastNow = now
  entry.lastPrimaryCd = d.primaryCooldownRemaining
  entry.lastSpellCdSum = spellSum

  return entry.animator.update(
    {
      dashTimer: 0,
      shieldActive: d.shieldActive,
      velocity: d.velocity,
      facingAngle: d.facingAngle,
    },
    justCast,
    dt,
  )
}

export function drawRival(ctx: CanvasRenderingContext2D, d: RivalDuelistState, now: number) {
  if (d.hp <= 0) return
  const snap = stepRivalAnimation(d, now)
  const palette = resolveRivalSpritePalette(d)
  const flash = d.hitFlashTimer > 0

  ctx.save()
  ctx.translate(d.position.x, d.position.y)

  // Sombra suave no chão
  ctx.fillStyle = 'rgba(8, 12, 24, 0.5)'
  ctx.beginPath()
  ctx.ellipse(0, d.radius * 0.78, d.radius * 0.92, d.radius * 0.44, 0, 0, Math.PI * 2)
  ctx.fill()

  // Escudo hexagonal da Égide Reflexiva (Vesper)
  if (d.isMirrorOathTrial) {
    ctx.save()
    ctx.rotate(now / 5000)
    ctx.fillStyle = '#10b98124'
    ctx.strokeStyle = '#e6c56e'
    ctx.lineWidth = 1.5
    ctx.beginPath()
    for (let i = 0; i < 6; i++) {
      const angle = (i * Math.PI) / 3
      const x = Math.cos(angle) * 34
      const y = Math.sin(angle) * 34
      if (i === 0) ctx.moveTo(x, y)
      else ctx.lineTo(x, y)
    }
    ctx.closePath()
    ctx.fill()
    ctx.stroke()
    ctx.restore()
  }

  // Sprite pixel-art do rival (scale = 2, espelhamento horizontal e transparência espectral para Vesper)
  const sprite = getRivalSpriteFrame(snap.state, snap.frameIndex, palette, flash)
  ctx.save()
  if (d.isMirrorOathTrial) ctx.globalAlpha = 0.86
  ctx.imageSmoothingEnabled = false
  if (snap.flipX) ctx.scale(-1, 1)
  if (sprite) {
    ctx.drawImage(sprite, -DRAW_WIDTH / 2, -DRAW_HEIGHT / 2 - 4, DRAW_WIDTH, DRAW_HEIGHT)
  } else {
    ctx.fillStyle = flash ? '#ffffff' : palette.cloakMain
    ctx.beginPath()
    ctx.arc(0, 0, d.radius, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.restore()

  // Varinha pixel-art apontada para duelist.facingAngle
  ctx.save()
  if (d.isMirrorOathTrial) ctx.globalAlpha = 0.9
  ctx.rotate(d.facingAngle)
  ctx.imageSmoothingEnabled = false
  const castPush = snap.castFlashRemaining > 0 ? 2 : 0
  ctx.fillStyle = '#473026'
  ctx.fillRect(8 + castPush, 2, 18, 3)
  ctx.fillStyle = palette.accentColor
  ctx.fillRect(12 + castPush, 2, 2, 3)
  ctx.save()
  ctx.shadowColor = palette.accentColor
  ctx.shadowBlur = 5 + castPush * 2
  ctx.fillStyle = flash ? '#ffffff' : palette.accentColor
  ctx.fillRect(26 + castPush, 1, 4, 5)
  ctx.restore()

  // Arco frontal de Protego
  if (d.shieldActive) {
    ctx.strokeStyle = d.parryWindowRemaining > 0 ? '#ffda80' : '#da76bb'
    ctx.lineWidth = d.parryWindowRemaining > 0 ? 4 : 3
    ctx.beginPath()
    ctx.arc(0, 0, d.radius + SHIELD_RADIUS_OFFSET, -SHIELD_HALF_ARC_RAD, SHIELD_HALF_ARC_RAD)
    ctx.stroke()
  }
  ctx.restore()

  // Indicadores de status elementais / atordoamento
  const colors = [
    d.statuses.chilled && '#9bdfff',
    d.statuses.burning && '#ff985c',
    (d.guardBrokenTimer || d.statuses.stunned || d.statuses.paralyzed) && '#e7bf76',
  ].filter(Boolean)
  colors.forEach((color, i) => {
    ctx.strokeStyle = String(color)
    ctx.beginPath()
    ctx.arc(0, 0, 22 + 3 * i, now / 400 + i, now / 400 + i + Math.PI * 1.5)
    ctx.stroke()
  })

  // Barras compactas de HP e Estabilidade
  ctx.fillStyle = '#151922'
  ctx.fillRect(-23, -36, 46, 9)
  ctx.fillStyle = '#e78899'
  ctx.fillRect(-22, -35, (44 * d.hp) / d.maxHp, 4)
  ctx.fillStyle = '#f5b948'
  ctx.fillRect(-22, -30, (44 * d.stability) / d.maxStability, 2)
  ctx.restore()
}
