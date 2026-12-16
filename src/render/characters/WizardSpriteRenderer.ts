import { ACADEMY_HOUSES, type AcademyHouseId } from '../../core/character/HouseSystem'
import type { Facing8Dir, WizardVisualActionState } from '../../core/entities/Wizard'
import type { WandState, WandWoodId } from '../../core/progression/WandSystem'
import type { WardrobeItemDefinition, WardrobeState } from '../../core/appearance/WardrobeSystem'
import type { CharacterVisualDescriptor } from '../../core/appearance/VisualDescriptor'
import { getPlayerSpriteCell, type TrimmedPlayerCell } from './PlayerSpriteSheetLoader'
import { sharedPaperDollComposer } from './paperdoll/PaperDollComposer'
import type { PaperDollAction } from './paperdoll/PaperDollTypes'

export type CharacterDirection = 'front' | 'left' | 'right' | 'back'
export type CharacterPose = 'idle' | 'walk' | 'combat' | 'cast' | 'shield' | 'sit'

/** player_male_idle.png (2 linhas × 4 colunas) */
const IDLE_2X4_COORDS: Record<Facing8Dir, { row: number; col: number }> = {
  down: { row: 0, col: 0 },
  down_left: { row: 0, col: 1 },
  left: { row: 0, col: 2 },
  up_left: { row: 0, col: 3 },
  up: { row: 1, col: 0 },
  up_right: { row: 1, col: 1 },
  right: { row: 1, col: 2 },
  down_right: { row: 1, col: 3 },
}

/** player_male_walk.png (8×4), player_male_protego.png (8×2) e player_male_cast.png (8×2) */
const WALK_8X4_ROW: Record<Facing8Dir, number> = {
  down: 0,
  down_left: 1,
  left: 2,
  up_left: 3,
  up: 4,
  up_right: 5,
  right: 6,
  down_right: 7,
}

interface CastWandAnchor {
  dx: number
  dy: number
  dirSign: -1 | 1
  slopeY: number
}

/**
 * Offsets individuais do ponto de encaixe da varinha durante a conjuração (player_male_cast.png),
 * relativos ao pivô local (40, 72) de cada célula 80×80:
 * [0] = Coluna 0 (preparação / recuo do braço), [1] = Coluna 1 (liberação do feitiço à frente).
 */
const CAST_WAND_OFFSETS: Record<Facing8Dir, readonly [CastWandAnchor, CastWandAnchor]> = {
  down: [
    { dx: -18, dy: -36, dirSign: -1, slopeY: 0.85 },
    { dx: -14, dy: -28, dirSign: -1, slopeY: -0.2 },
  ],
  down_left: [
    { dx: 17, dy: -34, dirSign: 1, slopeY: 0.85 },
    { dx: -23, dy: -29, dirSign: -1, slopeY: 0.15 },
  ],
  left: [
    { dx: 16, dy: -35, dirSign: 1, slopeY: 0.85 },
    { dx: -25, dy: -30, dirSign: -1, slopeY: 0.1 },
  ],
  up_left: [
    { dx: 16, dy: -34, dirSign: 1, slopeY: 0.85 },
    { dx: -24, dy: -30, dirSign: -1, slopeY: 0.35 },
  ],
  up: [
    { dx: 17, dy: -36, dirSign: 1, slopeY: 0.9 },
    { dx: 15, dy: -32, dirSign: 1, slopeY: 0.45 },
  ],
  up_right: [
    { dx: -17, dy: -34, dirSign: -1, slopeY: 0.85 },
    { dx: 23, dy: -30, dirSign: 1, slopeY: 0.35 },
  ],
  right: [
    { dx: -18, dy: -35, dirSign: -1, slopeY: 0.85 },
    { dx: 21, dy: -29, dirSign: 1, slopeY: 0.1 },
  ],
  down_right: [
    { dx: -18, dy: -34, dirSign: -1, slopeY: 0.85 },
    { dx: 21, dy: -29, dirSign: 1, slopeY: -0.15 },
  ],
}

export function resolveCastSpriteCoord(
  facing8Dir: Facing8Dir,
  frameIndex: number,
): { row: number; col: number } {
  return {
    row: WALK_8X4_ROW[facing8Dir],
    col: Math.max(0, Math.min(1, frameIndex)),
  }
}

/**
 * Offsets do ponto de encaixe da varinha na mão estendida durante o Protego,
 * em pixels locais relativos ao pivô (32, 72) de cada célula 64×80, por direção e frame (0 ou 1).
 */
const PROTEGO_WAND_OFFSETS: Record<
  Facing8Dir,
  readonly [
    { dx: number; dy: number; dirSign: -1 | 1 },
    { dx: number; dy: number; dirSign: -1 | 1 },
  ]
> = {
  down: [
    { dx: -14, dy: -30, dirSign: -1 },
    { dx: -14, dy: -29, dirSign: -1 },
  ],
  down_left: [
    { dx: -21, dy: -30, dirSign: -1 },
    { dx: -22, dy: -29, dirSign: -1 },
  ],
  left: [
    { dx: -21, dy: -30, dirSign: -1 },
    { dx: -22, dy: -29, dirSign: -1 },
  ],
  up_left: [
    { dx: -21, dy: -29, dirSign: -1 },
    { dx: -23, dy: -29, dirSign: -1 },
  ],
  up: [
    { dx: 17, dy: -32, dirSign: 1 },
    { dx: 16, dy: -32, dirSign: 1 },
  ],
  up_right: [
    { dx: 22, dy: -30, dirSign: 1 },
    { dx: 22, dy: -29, dirSign: 1 },
  ],
  right: [
    { dx: 22, dy: -30, dirSign: 1 },
    { dx: 22, dy: -29, dirSign: 1 },
  ],
  down_right: [
    { dx: 22, dy: -30, dirSign: 1 },
    { dx: 21, dy: -29, dirSign: 1 },
  ],
}

export function resolveProtegoSpriteCoord(
  facing8Dir: Facing8Dir,
  frameIndex: number,
): { row: number; col: number } {
  return {
    row: WALK_8X4_ROW[facing8Dir],
    col: ((frameIndex % 2) + 2) % 2,
  }
}

export function facing8DirFromCharacterDirection(dir: CharacterDirection): Facing8Dir {
  switch (dir) {
    case 'front':
      return 'down'
    case 'left':
      return 'left'
    case 'right':
      return 'right'
    case 'back':
      return 'up'
  }
}

export function directionFromAngle(angle: number): CharacterDirection {
  const cos = Math.cos(angle)
  const sin = Math.sin(angle)
  if (Math.abs(cos) >= Math.abs(sin)) {
    return cos < 0 ? 'left' : 'right'
  }
  return sin < -0.25 ? 'back' : 'front'
}

function resolveWandColors(wand?: WandState): { shaft: string; ring: string; tip: string; isElder: boolean } {
  if (!wand) return { shaft: '#734326', ring: '#e39a24', tip: '#fef08a', isElder: false }
  if (wand.wandOfWandsEquipped) {
    return { shaft: '#047857', ring: '#fbbf24', tip: '#6ee7b7', isElder: true }
  }
  const woodColors: Record<WandWoodId, string> = {
    holly: '#734326',
    elder: '#94a3b8',
    yew: '#e2e8f0',
    hawthorn: '#7c2d12',
    vine: '#ca8a04',
    ebony: '#1e293b',
    english_oak: '#854d27',
    willow: '#a16207',
  }
  const coreTip: Record<string, string> = {
    phoenix_feather: '#facc15',
    dragon_heartstring: '#f87171',
    unicorn_hair: '#67e8f9',
    thestral_hair: '#c084fc',
    veela_hair: '#f472b6',
  }
  return {
    shaft: woodColors[wand.woodId] ?? '#734326',
    ring: '#e39a24',
    tip: coreTip[wand.coreId] ?? '#facc15',
    isElder: false,
  }
}

function resolvePlayerCell(
  houseId: AcademyHouseId,
  facing8Dir: Facing8Dir,
  actionState: WizardVisualActionState,
  frameIndex: number,
): TrimmedPlayerCell | null {
  if (actionState === 'shielding') {
    const { row, col } = resolveProtegoSpriteCoord(facing8Dir, frameIndex)
    const protegoCell = getPlayerSpriteCell('protego', houseId, col, row)
    if (protegoCell) return protegoCell
    // Fallback para Idle caso player_male_protego.png ainda esteja carregando
    const idleCoord = IDLE_2X4_COORDS[facing8Dir]
    return getPlayerSpriteCell('idle', houseId, idleCoord.col, idleCoord.row)
  }
  if (actionState === 'attacking') {
    const { row, col } = resolveCastSpriteCoord(facing8Dir, frameIndex)
    const castCell = getPlayerSpriteCell('cast', houseId, col, row)
    if (castCell) return castCell
    // Fallback para Idle caso player_male_cast.png ainda esteja carregando
    const idleCoord = IDLE_2X4_COORDS[facing8Dir]
    return getPlayerSpriteCell('idle', houseId, idleCoord.col, idleCoord.row)
  }
  if (actionState === 'walking') {
    const row = WALK_8X4_ROW[facing8Dir]
    const col = ((frameIndex % 4) + 4) % 4
    return getPlayerSpriteCell('walk', houseId, col, row)
  }
  if (actionState === 'dodging') {
    // Passada aberta na direção da esquiva
    const row = WALK_8X4_ROW[facing8Dir]
    const col = frameIndex % 2 === 0 ? 1 : 3
    return getPlayerSpriteCell('walk', houseId, col, row)
  }
  // idle, combat_stance -> frame exato de player_male_idle.png
  const { row, col } = IDLE_2X4_COORDS[facing8Dir]
  return getPlayerSpriteCell('idle', houseId, col, row)
}

function mapActionStateToPaperDollAction(actionState: WizardVisualActionState): PaperDollAction {
  switch (actionState) {
    case 'shielding':
      return 'protego'
    case 'attacking':
      return 'cast'
    case 'walking':
      return 'walk'
    case 'dodging':
      return 'dash'
    case 'combat_stance':
    case 'idle':
    default:
      return 'idle'
  }
}

/**
 * Renderiza o bruxo usando o PaperDollComposer (modo 'auto' com fallback automático
 * para player_male_idle/walk/protego/cast.png) em escala inteira nítida
 * (pixelScale = cellSize >= 64 ? 1 : 2, ou escala customizada no preview),
 * proporção 1:1 original ancorada exatamente no pivô dos pés.
 */
export function drawHouseCharacterBottomCenter(
  ctx: CanvasRenderingContext2D,
  houseId: AcademyHouseId,
  facing8Dir: Facing8Dir,
  actionState: WizardVisualActionState,
  frameIndex: number,
  footX: number,
  footY: number,
  scaleOverride?: number,
  isSitting = false,
  _wardrobe?: WardrobeState,
  wand?: WandState,
  timeSec = 0,
  visualDescriptor?: CharacterVisualDescriptor,
): boolean {
  const cell = visualDescriptor
    ? sharedPaperDollComposer.compose({
        descriptor: visualDescriptor,
        action: mapActionStateToPaperDollAction(actionState),
        direction: facing8Dir,
        frameIndex,
      })?.cell ?? null
    : resolvePlayerCell(houseId, facing8Dir, actionState, frameIndex)
  if (!cell) return false

  const baseScale = cell.cellSize >= 64 ? 1 : 2
  const pixelScale = scaleOverride ?? baseScale
  const drawW = cell.trimW * pixelScale
  const drawH = cell.trimH * pixelScale
  const footOffsetXScaled = Math.round(cell.footOffsetX * pixelScale)
  const footOffsetYScaled = Math.round(cell.footOffsetY * pixelScale)
  const drawX = Math.round(footX - drawW / 2 - footOffsetXScaled)
  const drawY = Math.round(footY - drawH + footOffsetYScaled)

  ctx.save()
  ctx.imageSmoothingEnabled = false
  if (isSitting) {
    const visibleH = Math.round(drawH * 0.88)
    ctx.drawImage(
      cell.canvas,
      0,
      0,
      cell.trimW,
      Math.round(cell.trimH * 0.88),
      drawX,
      Math.round(footY - visibleH + 2 + footOffsetYScaled),
      drawW,
      visibleH,
    )
  } else {
    ctx.drawImage(cell.canvas, drawX, drawY, drawW, drawH)
  }

  // Varinha equipada na mão em combate / ataque / escudo (ou quando Varinha das Varinhas está equipada)
  const showCombatWand =
    actionState === 'combat_stance' ||
    actionState === 'attacking' ||
    actionState === 'shielding' ||
    !!wand?.wandOfWandsEquipped
  const isBack = facing8Dir === 'up'
  if (showCombatWand && (!isBack || actionState === 'shielding' || actionState === 'attacking')) {
    const wandCols = resolveWandColors(wand)
    const u = Math.max(1, Math.round(pixelScale * (cell.cellSize >= 64 ? 2 : 1)))
    let dirSign: -1 | 1
    let handX: number
    let handY: number
    let slopeY = 0.65
    let castCol: 0 | 1 = 0

    if (actionState === 'shielding') {
      const fIdx = (((frameIndex % 2) + 2) % 2) as 0 | 1
      const anchor = PROTEGO_WAND_OFFSETS[facing8Dir][fIdx]
      dirSign = anchor.dirSign
      handX = Math.round(footX + anchor.dx * pixelScale)
      handY = Math.round(footY + anchor.dy * pixelScale)
    } else if (actionState === 'attacking') {
      castCol = (Math.max(0, Math.min(1, frameIndex)) === 1 ? 1 : 0) as 0 | 1
      const anchor = CAST_WAND_OFFSETS[facing8Dir][castCol]
      dirSign = anchor.dirSign
      handX = Math.round(footX + anchor.dx * pixelScale)
      handY = Math.round(footY + anchor.dy * pixelScale)
      slopeY = anchor.slopeY
    } else {
      const facingLeft = facing8Dir === 'left' || facing8Dir === 'down_left' || facing8Dir === 'up_left'
      dirSign = facingLeft ? -1 : 1
      handX = Math.round(footX + dirSign * (drawW * 0.38))
      handY = Math.round(footY - drawH * 0.4)
    }

    for (let i = 0; i < 5; i++) {
      const wx = handX + i * dirSign * u
      const wy = handY - Math.round(i * slopeY * u)
      ctx.fillStyle = wandCols.isElder && (i === 1 || i === 3) ? wandCols.ring : wandCols.shaft
      ctx.fillRect(wx, wy, u, u)
    }

    const tipX = handX + 4 * dirSign * u
    const tipY = handY - Math.round(4 * slopeY * u)
    const pulse = 0.7 + 0.3 * Math.sin(timeSec * 8)
    ctx.globalAlpha = pulse
    if (actionState === 'attacking') {
      if (castCol === 0) {
        // Coluna 0 (preparação): concentração de energia mágica na ponta da varinha
        ctx.fillStyle = wandCols.tip
        ctx.fillRect(tipX - u, tipY, u * 3, u)
        ctx.fillRect(tipX, tipY - u, u, u * 3)
        ctx.fillStyle = '#ffffff'
        ctx.fillRect(tipX, tipY, u, u)
      } else {
        // Coluna 1 (liberação): explosão de feitiço sincronizada à ponta estendida da varinha
        ctx.globalAlpha = 0.92
        ctx.fillStyle = '#67e8f9'
        ctx.fillRect(tipX, tipY - u * 2, u, u * 5)
        ctx.fillRect(tipX - u * 2, tipY, u * 5, u)
        ctx.fillStyle = wandCols.tip
        ctx.fillRect(tipX - u, tipY - u, u * 3, u * 3)
        ctx.fillStyle = '#ffffff'
        ctx.fillRect(tipX, tipY, u, u)
        // Centelhas frontais de disparo saindo da ponta
        ctx.fillStyle = '#fef08a'
        ctx.fillRect(tipX + dirSign * u * 3, tipY - u, u, u)
        ctx.fillRect(tipX + dirSign * u * 3, tipY + u, u, u)
      }
    } else {
      ctx.fillStyle = wandCols.tip
      ctx.fillRect(tipX, tipY, u, u)
    }
  }

  ctx.restore()
  return true
}

/** Escudo Protego translúcido pixel-art em azul-ciano à frente do bruxo */
export function drawPaperDollProtegoShield(
  ctx: CanvasRenderingContext2D,
  facingAngle: number,
  houseId: AcademyHouseId,
  timeSec: number,
): void {
  const house = ACADEMY_HOUSES[houseId]
  const pulse = 0.78 + 0.22 * Math.sin(timeSec * 6.5)
  const ox = Math.round(Math.cos(facingAngle) * 18)
  const oy = Math.round(Math.sin(facingAngle) * 12 - 14)

  ctx.save()
  ctx.imageSmoothingEnabled = false
  ctx.translate(ox, oy)
  ctx.rotate(facingAngle)
  ctx.fillStyle = 'rgba(34, 211, 238, 0.45)'
  ctx.globalAlpha = pulse
  ctx.fillRect(-2, -16, 6, 32)
  ctx.fillRect(4, -12, 2, 24)
  ctx.fillStyle = '#e0f2fe'
  ctx.fillRect(4, -14, 2, 2)
  ctx.fillRect(6, -12, 2, 24)
  ctx.fillRect(4, 12, 2, 2)
  ctx.fillStyle = house.secondaryColor
  ctx.fillRect(2, -16, 2, 2)
  ctx.fillRect(2, 14, 2, 2)
  ctx.restore()
}

/** Aura da Casa ou da Varinha das Varinhas sob os pés */
export function drawWardrobeAura(
  ctx: CanvasRenderingContext2D,
  houseId: AcademyHouseId,
  auraId: string,
  timeSec: number,
  radiusScale = 1,
): void {
  if (auraId === 'none_aura' || !auraId) return
  const house = ACADEMY_HOUSES[houseId]
  ctx.save()
  ctx.imageSmoothingEnabled = false
  const pulse = 0.72 + 0.28 * Math.sin(timeSec * 3.4)

  if (auraId === 'house_sparks') {
    for (let i = 0; i < 4; i++) {
      const a = timeSec * 1.8 + (i * Math.PI) / 2
      const pxPos = Math.round(Math.cos(a) * 16 * radiusScale)
      const pyPos = Math.round(Math.sin(a) * 7 * radiusScale + 10 * radiusScale)
      ctx.fillStyle = i % 2 === 0 ? house.secondaryColor : house.primaryColor
      ctx.fillRect(pxPos - 1, pyPos - 1, 2, 2)
    }
  } else if (auraId === 'aura_occult_runes') {
    ctx.strokeStyle = `rgba(168, 85, 247, ${(0.5 * pulse).toFixed(2)})`
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.ellipse(0, 11 * radiusScale, 18 * radiusScale, 7 * radiusScale, 0, 0, Math.PI * 2)
    ctx.stroke()
  } else if (auraId === 'aura_ancestral_emerald_gold') {
    ctx.strokeStyle = `rgba(16, 185, 129, ${(0.58 * pulse).toFixed(2)})`
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.ellipse(0, 11 * radiusScale, 20 * radiusScale, 8 * radiusScale, 0, 0, Math.PI * 2)
    ctx.stroke()
    ctx.strokeStyle = `rgba(251, 191, 36, ${(0.52 * pulse).toFixed(2)})`
    ctx.lineWidth = 1.2
    ctx.beginPath()
    ctx.ellipse(0, 11 * radiusScale, 14 * radiusScale, 5 * radiusScale, 0, 0, Math.PI * 2)
    ctx.stroke()
  }
  ctx.restore()
}

/** Miniatura pixel-art para os cards do Guarda-Roupa */
export function drawWardrobeItemPreview(
  ctx: CanvasRenderingContext2D,
  item: WardrobeItemDefinition,
  houseId: AcademyHouseId,
): void {
  const w = ctx.canvas.width
  const h = ctx.canvas.height
  ctx.clearRect(0, 0, w, h)
  ctx.imageSmoothingEnabled = false

  const house = ACADEMY_HOUSES[houseId]
  const p = item.id === 'house_uniform' || item.id === 'house_scarf' ? house.primaryColor : item.primaryColor
  const s = item.id === 'house_uniform' || item.id === 'house_scarf' ? house.secondaryColor : item.secondaryColor
  const u = Math.max(1, Math.floor(w / 16))
  const rect = (x: number, y: number, rw: number, rh: number, col: string) => {
    ctx.fillStyle = col
    ctx.fillRect(x, y, rw, rh)
  }

  if (item.slot === 'hat') {
    if (item.id === 'none') {
      rect(4 * u, 7 * u, 8 * u, 2 * u, '#64748b')
    } else if (item.id === 'hat_champion_crown') {
      rect(3 * u, 9 * u, 10 * u, 4 * u, '#b45309')
      rect(3 * u, 6 * u, 2 * u, 5 * u, '#fbbf24')
      rect(7 * u, 4 * u, 2 * u, 7 * u, '#fef08a')
      rect(11 * u, 6 * u, 2 * u, 5 * u, '#fbbf24')
    } else {
      rect(2 * u, 11 * u, 12 * u, 2 * u, '#18141c')
      rect(4 * u, 5 * u, 8 * u, 6 * u, '#18141c')
      rect(5 * u, 6 * u, 6 * u, 4 * u, p)
      rect(4 * u, 9 * u, 8 * u, 2 * u, item.accentColor)
    }
  } else if (item.slot === 'robe') {
    rect(3 * u, 2 * u, 10 * u, 12 * u, '#18141c')
    rect(4 * u, 3 * u, 8 * u, 10 * u, p)
    rect(6 * u, 3 * u, 4 * u, 4 * u, s)
    rect(4 * u, 8 * u, 8 * u, 2 * u, item.accentColor)
  } else if (item.slot === 'cloak_scarf') {
    rect(3 * u, 4 * u, 10 * u, 3 * u, p)
    rect(5 * u, 4 * u, 2 * u, 3 * u, s)
    rect(4 * u, 7 * u, 3 * u, 6 * u, p)
    rect(4 * u, 9 * u, 3 * u, 2 * u, s)
  } else {
    rect(5 * u, 5 * u, 6 * u, 6 * u, p)
    rect(7 * u, 3 * u, 2 * u, 2 * u, item.accentColor)
    rect(7 * u, 11 * u, 2 * u, 2 * u, item.accentColor)
    rect(3 * u, 7 * u, 2 * u, 2 * u, item.accentColor)
    rect(11 * u, 7 * u, 2 * u, 2 * u, item.accentColor)
  }
}
