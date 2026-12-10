import type { WallCollider } from '../core/physics/Collision'
import type { WizardState } from '../core/entities/Wizard'
import { SHIELD_HALF_ARC_RAD, SHIELD_RADIUS_OFFSET } from '../core/combat/ShieldSystem'
import { WAND_SLOTS, type EquippedWandState, type WandRarity } from '../core/wand/WandTypes'
import type { Vector2D } from '../shared/types'
import {
  DUMMY_SPRITE_HEIGHT,
  DUMMY_SPRITE_WIDTH,
  getTrainingDummySprite,
  type DummySpriteVariant,
} from './sprites/EnemySpriteAtlas'
import {
  getWizardAfterimageFrame,
  getWizardSpriteFrame,
  WIZARD_SPRITE_HEIGHT,
  WIZARD_SPRITE_WIDTH,
} from './sprites/PixelSpriteAtlas'
import type { WizardAnimationSnapshot } from './sprites/WizardAnimator'

const RARITY_RANK: Record<WandRarity, number> = {
  common: 0,
  uncommon: 1,
  rare: 2,
  epic: 3,
  legendary: 4,
  ultimate: 5,
}

const AFTERIMAGE_STEPS = [
  { offset: 12, alpha: 0.35 },
  { offset: 24, alpha: 0.22 },
  { offset: 36, alpha: 0.1 },
] as const

const SPRITE_SCALE = 2
const SPRITE_DRAW_WIDTH = WIZARD_SPRITE_WIDTH * SPRITE_SCALE
const SPRITE_DRAW_HEIGHT = WIZARD_SPRITE_HEIGHT * SPRITE_SCALE

function getHighestEquippedRarity(wand: EquippedWandState): WandRarity {
  let best: WandRarity = 'common'
  for (const slot of WAND_SLOTS) {
    const rarity = wand[slot].rarity
    if (RARITY_RANK[rarity] > RARITY_RANK[best]) best = rarity
  }
  return best
}

function drawDynamicPixelWand(
  ctx: CanvasRenderingContext2D,
  wizard: WizardState,
  now: number,
  castFlashRemaining: number,
) {
  const rarity = getHighestEquippedRarity(wizard.equippedWand)
  const rank = RARITY_RANK[rarity]
  const { primaryColor, trailColor } = wizard.wandVisualTheme
  const castBoost = castFlashRemaining > 0 ? 1 : 0

  ctx.save()
  ctx.rotate(wizard.facingAngle)
  ctx.imageSmoothingEnabled = false

  // Origem na mão do bruxo com leve avanço durante o disparo.
  const startX = 8 + castBoost * 2
  const startY = 3

  // Empunhadura e haste pixel-art
  if (rank >= RARITY_RANK.legendary) {
    // Lendário / Ultimate: empunhadura ornamentada em ouro (#fbbf24)
    ctx.fillStyle = '#0f172a'
    ctx.fillRect(startX - 1, startY - 3, 10, 6)
    ctx.fillStyle = '#fbbf24'
    ctx.fillRect(startX, startY - 2, 8, 4)
    ctx.fillStyle = '#f59e0b'
    ctx.fillRect(startX + 2, startY - 2, 2, 4)
    ctx.fillRect(startX + 6, startY - 3, 2, 6)

    // Haste arcana escura com filigrana dourada
    ctx.fillStyle = '#1e293b'
    ctx.fillRect(startX + 8, startY - 2, 14, 4)
    ctx.fillStyle = '#fbbf24'
    ctx.fillRect(startX + 12, startY - 1, 2, 2)
    ctx.fillRect(startX + 18, startY - 2, 2, 4)

    // Cristal flutuante na ponta
    const floatOffset = Math.sin(now / 180) * 1.6
    const tipX = startX + 25 + floatOffset
    ctx.save()
    ctx.shadowColor = trailColor
    ctx.shadowBlur = 8 + castBoost * 6
    ctx.fillStyle = primaryColor
    ctx.fillRect(tipX - 2, startY - 3, 4, 6)
    ctx.fillRect(tipX - 3, startY - 1, 6, 2)
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(tipX - 1, startY - 1, 2, 2)
    ctx.restore()

    // Partículas orbitais sutis
    for (let i = 0; i < 3; i++) {
      const orbitAngle = now / 320 + (i * Math.PI * 2) / 3
      const ox = tipX + Math.cos(orbitAngle) * 7
      const oy = startY + Math.sin(orbitAngle) * 5
      ctx.fillStyle = i === 0 ? '#fde68a' : trailColor
      ctx.fillRect(Math.round(ox), Math.round(oy), 2, 2)
    }
  } else if (rank >= RARITY_RANK.rare) {
    // Raro / Épico: haste reforçada com anel metálico e núcleo brilhante
    ctx.fillStyle = '#473026'
    ctx.fillRect(startX, startY - 2, 20, 4)
    ctx.fillStyle = '#6d4c3d'
    ctx.fillRect(startX + 2, startY - 1, 16, 2)
    // Anéis metálicos
    ctx.fillStyle = '#cbd5e1'
    ctx.fillRect(startX + 5, startY - 2, 2, 4)
    ctx.fillRect(startX + 17, startY - 2, 3, 4)
    // Núcleo brilhante em primaryColor
    ctx.save()
    ctx.shadowColor = trailColor
    ctx.shadowBlur = 6 + castBoost * 5
    ctx.fillStyle = primaryColor
    ctx.fillRect(startX + 20, startY - 2, 5, 4)
    ctx.fillRect(startX + 21, startY - 3, 3, 6)
    ctx.fillStyle = '#f8fafc'
    ctx.fillRect(startX + 22, startY - 1, 1, 2)
    ctx.restore()
  } else {
    // Comum / Incomum: haste de madeira pixelada com ponta luminosa simples
    ctx.fillStyle = '#6e4728'
    ctx.fillRect(startX, startY - 1, 19, 3)
    ctx.fillStyle = '#a47148'
    ctx.fillRect(startX + 2, startY - 1, 15, 1)
    ctx.save()
    ctx.shadowColor = trailColor
    ctx.shadowBlur = 4 + castBoost * 4
    ctx.fillStyle = primaryColor
    ctx.fillRect(startX + 19, startY - 2, 4, 4)
    ctx.restore()
  }

  // Seta sutil de mira à frente da ponta
  ctx.beginPath()
  ctx.moveTo(39, -4)
  ctx.lineTo(43, 0)
  ctx.lineTo(39, 4)
  ctx.strokeStyle = '#c3afcf'
  ctx.lineWidth = 1.2
  ctx.stroke()

  ctx.restore()
}

export function drawTrainingDummy(
  ctx: CanvasRenderingContext2D,
  position: Vector2D,
  locked: boolean,
  flash: boolean,
  variant: DummySpriteVariant = 'standard',
  wobbleAngle = 0,
) {
  ctx.save()
  ctx.translate(position.x, position.y)
  ctx.fillStyle = 'rgba(12, 16, 26, 0.52)'
  ctx.beginPath()
  ctx.ellipse(0, 14, 17, 8, 0, 0, 2 * Math.PI)
  ctx.fill()

  const sprite = getTrainingDummySprite(variant, flash)
  const drawW = DUMMY_SPRITE_WIDTH * SPRITE_SCALE
  const drawH = DUMMY_SPRITE_HEIGHT * SPRITE_SCALE

  ctx.save()
  // Pivô próximo à base do poste para uma oscilação natural de impacto.
  ctx.translate(0, 14)
  if (wobbleAngle !== 0) ctx.rotate(wobbleAngle)
  ctx.translate(0, -14)
  ctx.imageSmoothingEnabled = false
  if (sprite) {
    ctx.drawImage(sprite, -drawW / 2, -drawH / 2 - 4, drawW, drawH)
  } else {
    ctx.fillStyle = flash ? '#ffffff' : '#aa8464'
    ctx.fillRect(-10, -16, 20, 32)
  }
  ctx.restore()

  if (locked) {
    ctx.strokeStyle = '#b19b70'
    ctx.lineWidth = 1.5
    ctx.setLineDash([28, 8])
    ctx.beginPath()
    ctx.arc(0, 0, 24, 0, Math.PI * 2)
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

export function drawWizard(
  ctx: CanvasRenderingContext2D,
  wizard: WizardState,
  now: number,
  animation?: WizardAnimationSnapshot,
) {
  const anim: WizardAnimationSnapshot = animation ?? {
    state: wizard.dashTimer > 0 ? 'dash' : wizard.shieldActive ? 'shield' : 'idle',
    frameIndex: 0,
    flipX: Math.cos(wizard.facingAngle) < -0.15,
    castFlashRemaining: 0,
  }

  ctx.save()
  ctx.translate(wizard.position.x, wizard.position.y)

  // Aura pulsante para varinhas com hasUltimateAura
  if (wizard.wandVisualTheme.hasUltimateAura) {
    ctx.save()
    ctx.strokeStyle = ctx.shadowColor = wizard.wandVisualTheme.trailColor
    ctx.shadowBlur = 10
    ctx.lineWidth = 2
    ctx.globalAlpha = 0.55 + 0.2 * Math.sin(now / 220)
    ctx.beginPath()
    ctx.arc(0, 0, wizard.radius + 8 + 3 * Math.sin(now / 220), 0, Math.PI * 2)
    ctx.stroke()
    ctx.restore()
  }

  // Anel e asas solares douradas durante Égide da Fênix
  if (wizard.phoenixAegisRemaining > 0) {
    ctx.save()
    const flap = Math.sin(now / 140) * 3
    ctx.strokeStyle = '#fbbf24'
    ctx.shadowColor = '#f59e0b'
    ctx.shadowBlur = 12
    ctx.lineWidth = 2.2
    ctx.globalAlpha = 0.72 + 0.18 * Math.sin(now / 180)
    ctx.beginPath()
    ctx.arc(0, 0, wizard.radius + 11, 0, Math.PI * 2)
    ctx.stroke()
    ctx.fillStyle = 'rgba(251, 191, 36, 0.28)'
    for (const side of [-1, 1]) {
      ctx.beginPath()
      ctx.moveTo(side * 10, -2)
      ctx.quadraticCurveTo(side * 28, -18 + flap, side * 34, -4 + flap)
      ctx.quadraticCurveTo(side * 24, 10, side * 10, 6)
      ctx.closePath()
      ctx.fill()
      ctx.stroke()
    }
    ctx.restore()
  }

  // Sombra elíptica suave alinhada ao hitbox real (wizard.radius = 18)
  ctx.fillStyle = 'rgba(8, 12, 24, 0.52)'
  ctx.beginPath()
  ctx.ellipse(0, wizard.radius * 0.78, wizard.radius * 0.94, wizard.radius * 0.44, 0, 0, Math.PI * 2)
  ctx.fill()

  // 3 silhuetas-fantasma (afterimages) atrás do bruxo durante o dash
  if (wizard.dashTimer > 0) {
    const ghostFrame = getWizardAfterimageFrame(anim.state, anim.frameIndex, wizard.wandVisualTheme.trailColor)
    for (const { offset, alpha } of AFTERIMAGE_STEPS) {
      const gx = -wizard.dashDirection.x * offset
      const gy = -wizard.dashDirection.y * offset
      ctx.save()
      ctx.translate(gx, gy)
      ctx.globalAlpha = alpha
      if (ghostFrame) {
        ctx.imageSmoothingEnabled = false
        if (anim.flipX) ctx.scale(-1, 1)
        ctx.drawImage(
          ghostFrame,
          -SPRITE_DRAW_WIDTH / 2,
          -SPRITE_DRAW_HEIGHT / 2 - 4,
          SPRITE_DRAW_WIDTH,
          SPRITE_DRAW_HEIGHT,
        )
      } else {
        ctx.fillStyle = wizard.wandVisualTheme.trailColor
        ctx.beginPath()
        ctx.arc(0, 0, wizard.radius * 0.8, 0, Math.PI * 2)
        ctx.fill()
      }
      ctx.restore()
    }
  }

  // Sprite pixel-art do bruxo em escala nítida (scale = 2 -> 40x48 px)
  const sprite = getWizardSpriteFrame(
    anim.state,
    anim.frameIndex,
    wizard.wandVisualTheme.primaryColor,
    wizard.appearance,
  )
  ctx.save()
  ctx.imageSmoothingEnabled = false
  if (anim.flipX) ctx.scale(-1, 1)
  if (sprite) {
    ctx.drawImage(
      sprite,
      -SPRITE_DRAW_WIDTH / 2,
      -SPRITE_DRAW_HEIGHT / 2 - 4,
      SPRITE_DRAW_WIDTH,
      SPRITE_DRAW_HEIGHT,
    )
  } else {
    ctx.fillStyle = '#1e293b'
    ctx.beginPath()
    ctx.arc(0, 0, wizard.radius, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.restore()

  // Varinha pixel-art dinâmica rotacionada no ângulo exato de mira
  drawDynamicPixelWand(ctx, wizard, now, anim.castFlashRemaining)

  // Arco frontal do Protego
  if (wizard.shieldActive) {
    ctx.save()
    ctx.rotate(wizard.facingAngle)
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

  ctx.restore()
}
