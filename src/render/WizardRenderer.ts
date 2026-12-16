import type { WallCollider } from '../core/physics/Collision'
import {
  facing8DirFromVector,
  resolveWizardVisualActionState,
  type WizardState,
} from '../core/entities/Wizard'
import { resolveCharacterVisualDescriptor } from '../core/appearance/VisualDescriptor'
import { SHIELD_HALF_ARC_RAD, SHIELD_RADIUS_OFFSET } from '../core/combat/ShieldSystem'
import { drawPixelWandInHand } from './weapons/WandVisualRenderer'
import type { Vector2D } from '../shared/types'
import {
  DUMMY_SPRITE_HEIGHT,
  DUMMY_SPRITE_WIDTH,
  getTrainingDummySprite,
  type DummySpriteVariant,
} from './sprites/EnemySpriteAtlas'
import {
  getWizardAfterimageFrame,
  WIZARD_SPRITE_HEIGHT,
  WIZARD_SPRITE_WIDTH,
} from './sprites/PixelSpriteAtlas'
import {
  drawHouseCharacterBottomCenter,
  drawPaperDollProtegoShield,
  drawWardrobeAura,
} from './characters/WizardSpriteRenderer'
import type { WizardAnimationSnapshot } from './sprites/WizardAnimator'

const AFTERIMAGE_STEPS = [
  { offset: 12, alpha: 0.35 },
  { offset: 24, alpha: 0.22 },
  { offset: 36, alpha: 0.1 },
] as const

const SPRITE_SCALE = 2
const SPRITE_DRAW_WIDTH = WIZARD_SPRITE_WIDTH * SPRITE_SCALE
const SPRITE_DRAW_HEIGHT = WIZARD_SPRITE_HEIGHT * SPRITE_SCALE

function drawDynamicPixelWand(
  ctx: CanvasRenderingContext2D,
  wizard: WizardState,
  now: number,
  castFlashRemaining: number,
) {
  const castBoost = castFlashRemaining > 0 ? 1 : 0

  ctx.save()
  ctx.rotate(wizard.facingAngle)
  ctx.imageSmoothingEnabled = false

  drawPixelWandInHand(ctx, wizard.wand, now, castBoost)

  // Seta sutil de mira à frente da ponta esguia da varinha
  ctx.beginPath()
  ctx.moveTo(29, -3.5)
  ctx.lineTo(33, 0)
  ctx.lineTo(29, 3.5)
  ctx.strokeStyle = '#c3afcf'
  ctx.lineWidth = 1.1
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
  isSitting = false,
  inCombatStance = false,
) {
  const anim: WizardAnimationSnapshot = animation ?? {
    state: wizard.dashTimer > 0 ? 'dash' : wizard.shieldActive ? 'shield' : 'idle',
    frameIndex: 0,
    flipX: Math.cos(wizard.facingAngle) < -0.15,
    castFlashRemaining: 0,
  }

  ctx.save()
  ctx.translate(wizard.position.x, wizard.position.y)

  // Aura rúnica suave em verde-esmeralda e ouro sob os pés quando a Varinha das Varinhas estiver equipada
  if (wizard.wand?.wandOfWandsEquipped) {
    ctx.save()
    const pulse = 0.5 + 0.25 * Math.sin(now / 260)
    // Halo difuso verde-esmeralda sob os pés
    ctx.fillStyle = 'rgba(16, 185, 129, 0.25)'
    ctx.beginPath()
    ctx.ellipse(0, wizard.radius * 0.74, wizard.radius * 1.24, wizard.radius * 0.6, 0, 0, Math.PI * 2)
    ctx.fill()
    // Anel dourado fino pulsante
    ctx.strokeStyle = '#fbbf24'
    ctx.shadowColor = '#10b981'
    ctx.shadowBlur = 10
    ctx.lineWidth = 1.5
    ctx.globalAlpha = pulse
    ctx.beginPath()
    ctx.ellipse(0, wizard.radius * 0.74, wizard.radius * 1.16, wizard.radius * 0.55, 0, 0, Math.PI * 2)
    ctx.stroke()
    // Micro-faíscas douradas e esmeraldas subindo ao caminhar/conjurar
    ctx.shadowBlur = 0
    for (let i = 0; i < 4; i++) {
      const cycle = ((now / 1100) + i * 0.25) % 1
      const sx = Math.round(Math.cos(now / 380 + i * 1.6) * 15)
      const sy = Math.round(12 - cycle * 30)
      ctx.fillStyle = i % 2 === 0 ? '#fef08a' : '#6ee7b7'
      ctx.globalAlpha = (1 - cycle) * 0.9
      ctx.fillRect(sx, sy, 2, 2)
    }
    ctx.restore()
  }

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

  // Resolve direção 8-way e estado de ação visual para o sprite pixel-art nativo 16×22 (escala inteira 2x)
  const dir8 = wizard.dashTimer > 0
    ? facing8DirFromVector(wizard.dashDirection.x, wizard.dashDirection.y, wizard.facingAngle)
    : facing8DirFromVector(wizard.velocity.x, wizard.velocity.y, wizard.facingAngle)
  const actionState = resolveWizardVisualActionState(
    wizard,
    anim.state === 'cast' || anim.castFlashRemaining > 0,
    inCombatStance,
  )
  const footY = wizard.radius * 0.78
  const visualDescriptor = resolveCharacterVisualDescriptor({
    appearance: wizard.appearance,
    wardrobe: wizard.wardrobe,
    transmog: wizard.transmog,
    wand: wizard.wand,
  })

  // 2 rastros fantasma translúcidos durante a esquiva/dash nas 8 direções
  if (wizard.dashTimer > 0) {
    for (const { offset, alpha } of AFTERIMAGE_STEPS.slice(0, 2)) {
      const gx = -wizard.dashDirection.x * offset
      const gy = -wizard.dashDirection.y * offset
      ctx.save()
      ctx.translate(gx, gy)
      ctx.globalAlpha = alpha
      if (
        !drawHouseCharacterBottomCenter(
          ctx,
          wizard.appearance.houseId,
          dir8,
          'dodging',
          anim.frameIndex,
          0,
          footY,
          undefined,
          false,
          wizard.wardrobe,
          wizard.wand,
          now / 1000,
          visualDescriptor,
        )
      ) {
        const ghost = getWizardAfterimageFrame(anim.state, anim.frameIndex, wizard.wandVisualTheme.trailColor)
        if (ghost) ctx.drawImage(ghost, -24, -44, 48, 48)
      }
      ctx.restore()
    }
  }

  // Aura cosmética equipada sob os pés
  if (wizard.wardrobe?.equipped.aura) {
    drawWardrobeAura(ctx, wizard.appearance.houseId, wizard.wardrobe.equipped.aura, now / 1000, 1)
  }

  // Bruxo (PaperDollComposer em modo 'auto' com fallback automático para os sprites completos)
  const drewNative = drawHouseCharacterBottomCenter(
    ctx,
    wizard.appearance.houseId,
    dir8,
    actionState,
    anim.frameIndex,
    0,
    footY,
    undefined,
    isSitting,
    wizard.wardrobe,
    wizard.wand,
    now / 1000,
    visualDescriptor,
  )
  if (!drewNative) {
    ctx.fillStyle = '#1e293b'
    ctx.beginPath()
    ctx.arc(0, 0, wizard.radius, 0, Math.PI * 2)
    ctx.fill()
  }

  // Fallback se fora do browser (Node/Vitest)
  if (!drewNative) {
    drawDynamicPixelWand(ctx, wizard, now, anim.castFlashRemaining)
  }

  // Arco protetor pixel-art Protego à frente do bruxo quando defendendo
  if (wizard.shieldActive) {
    drawPaperDollProtegoShield(ctx, wizard.facingAngle, wizard.appearance.houseId, now / 1000)
  }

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
