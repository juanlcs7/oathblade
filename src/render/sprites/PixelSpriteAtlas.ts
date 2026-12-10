import {
  ACADEMY_HOUSES,
  createDefaultWizardAppearance,
  getHairColorHex,
  getSkinToneHex,
  type WizardAppearance,
} from '../../core/character/HouseSystem'
import type { WizardAnimState } from './WizardAnimator'

export const WIZARD_SPRITE_WIDTH = 20
export const WIZARD_SPRITE_HEIGHT = 24

const STATIC_PALETTE: Record<string, string> = {
  O: '#0f172a',
  R: '#1e293b',
  T: '#334155',
  S: '#f1c27d',
  H: '#1e1b18',
  G: '#f59e0b',
}

type SpriteMatrix = readonly string[]

const IDLE_0: SpriteMatrix = [
  '........OO..........',
  '.......ORRO.........',
  '......ORRRRO........',
  '.....ORRTRRRO.......',
  '....OGGGGGCGGO......',
  '..OORRRRRRRRRROO....',
  '.OORRRRRRRRRRRROO...',
  '....OHHHHHHHHHO.....',
  '....OHHSSSSSSHO.....',
  '....OHSSSOSOSHO.....',
  '....OHHSSSSSSHO.....',
  '.....OORRGGRRO......',
  '....ORRRGGRRRRO.....',
  '...ORRTTRRRTTROO....',
  '...ORRTTRRRTRSSO....',
  '...ORRTRRRRTRSSO....',
  '...OORGGGGGGROO.....',
  '....ORRRTRRRRO......',
  '....ORRRTTRRRO......',
  '...ORRRTTTRRRRO.....',
  '...ORRRTTTRRRRO.....',
  '....OOGGGGGGGO......',
  '.....OHO..OHO.......',
  '.....OOO..OOO.......',
]

const IDLE_1: SpriteMatrix = [
  '....................',
  '........OO..........',
  '.......ORRO.........',
  '......ORRRRO........',
  '.....ORRTRRRO.......',
  '....OGGGGCCGGO......',
  '..OORRRRRRRRRROO....',
  '.OORRRRRRRRRRRROO...',
  '....OHHHHHHHHHO.....',
  '....OHHSSSSSSHO.....',
  '....OHSSSOSOSHO.....',
  '....OHHSSSSSSHO.....',
  '.....OORRGGRRO......',
  '....ORRRGGRRRRO.....',
  '...ORRTTRRRTTROO....',
  '...ORRTTRRRTRSSO....',
  '...OORGGGGGGROO.....',
  '....ORRRTRRRRO......',
  '....ORRRTTRRRO......',
  '...ORRRTTTRRRRO.....',
  '...ORRRTTTRRRRO.....',
  '....OOGGGGGGGO......',
  '.....OHO..OHO.......',
  '.....OOO..OOO.......',
]

const RUN_0: SpriteMatrix = [
  '.......OO...........',
  '......ORRO..........',
  '.....ORRRRO.........',
  '....ORRTRRRO........',
  '...OGGGGGCGGO.......',
  '.OORRRRRRRRRROO.....',
  'OORRRRRRRRRRRRRO....',
  '.....OHHHHHHHHHO....',
  '.....OHHSSSSSSHO....',
  '.....OHSSSOSOSHO....',
  '.....OHHSSSSSSHO....',
  '....OORRRGGRRO......',
  '...ORRRTGGRRRRO.....',
  '..ORRTTRRRRTTRSO....',
  '..ORRTRRRRRTRSSO....',
  '.ORRTRRGGGGGROO.....',
  '..OORRRTRRRRRO......',
  '...ORRRTTTRRRRO.....',
  '..ORRRTTTRRRRRRO....',
  '..ORRRTT..ORRRRO....',
  '...OOGG....OOGGO....',
  '..OHO........OHO....',
  '..OOO........OOO....',
  '....................',
]

const RUN_1: SpriteMatrix = [
  '....................',
  '........OO..........',
  '.......ORRO.........',
  '......ORRRRO........',
  '.....ORRTRRRO.......',
  '....OGGGGGCGGO......',
  '..OORRRRRRRRRROO....',
  '.OORRRRRRRRRRRROO...',
  '.....OHHHHHHHHHO....',
  '.....OHHSSSSSSHO....',
  '.....OHSSSOSOSHO....',
  '.....OHHSSSSSSHO....',
  '....OORRRGGRRO......',
  '...ORRRRGGRRRRO.....',
  '...ORRTTRRRTTROO....',
  '...ORRTRRRRTRSSO....',
  '...OORGGGGGGROO.....',
  '....ORRRTRRRRO......',
  '...ORRRTTTRRRRO.....',
  '...ORRRTTTRRRRO.....',
  '....OOGGGGGGGO......',
  '.....OHO.OHO........',
  '.....OOO.OOO........',
  '....................',
]

const RUN_2: SpriteMatrix = [
  '.......OO...........',
  '......ORRO..........',
  '.....ORRRRO.........',
  '....ORRTRRRO........',
  '...OGGGGCCGGO.......',
  '.OORRRRRRRRRROO.....',
  'OORRRRRRRRRRRRRO....',
  '.....OHHHHHHHHHO....',
  '.....OHHSSSSSSHO....',
  '.....OHSSSOSOSHO....',
  '.....OHHSSSSSSHO....',
  '....OORRRGGRRO......',
  '...ORRRTGGRRRRO.....',
  '..ORRTTRRRRTTRSO....',
  '..ORRTRRRRRTRSSO....',
  '.ORRTRRGGGGGROO.....',
  '..OORRRTRRRRRO......',
  '...ORRRTTTRRRRO.....',
  '...ORRRTTTRRRRRO....',
  '....ORRR...ORRR.....',
  '....OOGG...OOGG.....',
  '....OHO.....OHO.....',
  '....OOO.....OOO.....',
  '....................',
]

const RUN_3: SpriteMatrix = [
  '....................',
  '........OO..........',
  '.......ORRO.........',
  '......ORRRRO........',
  '.....ORRTRRRO.......',
  '....OGGGGGCGGO......',
  '..OORRRRRRRRRROO....',
  '.OORRRRRRRRRRRROO...',
  '.....OHHHHHHHHHO....',
  '.....OHHSSSSSSHO....',
  '.....OHSSSOSOSHO....',
  '.....OHHSSSSSSHO....',
  '....OORRRGGRRO......',
  '...ORRRRGGRRRRO.....',
  '...ORRTTRRRTTROO....',
  '...ORRTRRRRTRSSO....',
  '...OORGGGGGGROO.....',
  '....ORRRTRRRRO......',
  '...ORRRTTTRRRRO.....',
  '...ORRRTTTRRRRO.....',
  '....OOGGGGGGGO......',
  '......OHO.OHO.......',
  '......OOO.OOO.......',
  '....................',
]

const CAST_0: SpriteMatrix = [
  '........OO..........',
  '.......ORRO.........',
  '......ORRRRO........',
  '.....ORRTRRRO.......',
  '....OGGGGCCGGO......',
  '..OORRRRRRRRRROO....',
  '.OORRRRRRRRRRRROO...',
  '.....OHHHHHHHHHO....',
  '.....OHHSSSSSSHO....',
  '.....OHSSSOSOSHO....',
  '.....OHHSSSSSSHO....',
  '....OORRRGGRRO..CO..',
  '...ORRRTGGRRRRROCCO.',
  '..ORRTTRRRRRTTTSSCO.',
  '..ORRTRRRRRRTRRSOO..',
  '...OORGGGGGGROO.....',
  '....ORRRTRRRRO......',
  '...ORRRTTTRRRRO.....',
  '...ORRRTTTRRRRRO....',
  '...ORRRTTTRRRRRO....',
  '....OOGGGGGGGO......',
  '.....OHO...OHO......',
  '.....OOO...OOO......',
  '....................',
]

const CAST_1: SpriteMatrix = [
  '.........OO.........',
  '........ORRO........',
  '.......ORRRRO.......',
  '......ORRTRRRO......',
  '.....OGGGCCGGGO.....',
  '...OORRRRRRRRRROO...',
  '..OORRRRRRRRRRRROO..',
  '.....OHHHHHHHHHO....',
  '.....OHHSSSSSSHO....',
  '.....OHSSSOSOSHO.CC.',
  '.....OHHSSSSSSHOCGC.',
  '....OORRRGGRROOOCC..',
  '...ORRRTGGRRRRRSSCO.',
  '..ORRTTRRRRRTTTSSOO.',
  '..ORRTRRRRRRTRROO...',
  '...OORGGGGGGROO.....',
  '....ORRRTRRRRO......',
  '...ORRRTTTRRRRO.....',
  '...ORRRTTTRRRRRO....',
  '...ORRRTTTRRRRRO....',
  '....OOGGGGGGGO......',
  '....OHO.....OHO.....',
  '....OOO.....OOO.....',
  '....................',
]

const SHIELD_0: SpriteMatrix = [
  '........OO..........',
  '.......ORRO.........',
  '......ORRRRO........',
  '.....ORRTRRRO.......',
  '....OGGGGCCGGO......',
  '..OORRRRRRRRRROO....',
  '.OORRRRRRRRRRRROO...',
  '....OHHHHHHHHHO..C..',
  '....OHHSSSSSSHO..CC.',
  '....OHSSSOSOSHO...C.',
  '....OHHSSSSSSHO...C.',
  '....OORRRGGRROO...C.',
  '...ORRRRGGRRRRSO..C.',
  '...ORRTTRRRTRSSO..C.',
  '...ORRTRRRRTRRRO..C.',
  '...OORGGGGGGROO..CC.',
  '....ORRRTRRRRO...C..',
  '....ORRRTTRRRO......',
  '...ORRRTTTRRRRO.....',
  '...ORRRTTTRRRRO.....',
  '....OOGGGGGGGO......',
  '....OHO...OHO.......',
  '....OOO...OOO.......',
  '....................',
]

const SHIELD_1: SpriteMatrix = [
  '........OO..........',
  '.......ORRO.........',
  '......ORRRRO........',
  '.....ORRTRRRO.......',
  '....OGGCCCCGGO......',
  '..OORRRRRRRRRROO....',
  '.OORRRRRRRRRRRROOC..',
  '....OHHHHHHHHHO..CC.',
  '....OHHSSSSSSHO...C.',
  '....OHSSSOSOSHO...CC',
  '....OHHSSSSSSHO...CC',
  '....OORRRGGRROO...CC',
  '...ORRRRGGRRRRSO..CC',
  '...ORRTTRRRTRSSO..CC',
  '...ORRTRRRRTRRRO..C.',
  '...OORGGGGGGROO..CC.',
  '....ORRRTRRRRO..CC..',
  '....ORRRTTRRRO..C...',
  '...ORRRTTTRRRRO.....',
  '...ORRRTTTRRRRO.....',
  '....OOGGGGGGGO......',
  '....OHO...OHO.......',
  '....OOO...OOO.......',
  '....................',
]

const DASH_0: SpriteMatrix = [
  '....................',
  '....................',
  '......OOO...........',
  '....OORRRO..........',
  '...ORRRTRRO.........',
  '..OGGGGGCGGO........',
  'OORRRRRRRRRRROO.....',
  '.OORRRRRRRRRRRRO....',
  '.....OHHHHHHHHHO....',
  '.....OHHSSSSSSHO....',
  '..CC.OHSSSOSOSHO....',
  '.C..OORRRGGRRRRO....',
  'CC.ORRRRGGRRRRRSO...',
  '..ORRTTRRRRRTRSSO...',
  '.ORRRTRRGGGGGROO....',
  'OORRRRTRRRRRRO......',
  '.OORRRTTTRRRRRO.....',
  '..OORRRTTTRRRRRO....',
  '...OOGGGGGGGGO......',
  '....OHO....OHO......',
  '....OOO....OOO......',
  '....................',
  '....................',
  '....................',
]

export const WIZARD_SPRITE_MATRICES: Record<WizardAnimState, readonly SpriteMatrix[]> = {
  idle: [IDLE_0, IDLE_1],
  run: [RUN_0, RUN_1, RUN_2, RUN_3],
  cast: [CAST_0, CAST_1],
  shield: [SHIELD_0, SHIELD_1],
  dash: [DASH_0],
}

const spriteCache = new Map<string, HTMLCanvasElement>()

function resolveMatrix(state: WizardAnimState, frameIndex: number): { matrix: SpriteMatrix; safeIndex: number } {
  const frames = WIZARD_SPRITE_MATRICES[state]
  const safeIndex = ((Math.floor(frameIndex) % frames.length) + frames.length) % frames.length
  return { matrix: frames[safeIndex], safeIndex }
}

export function getSpriteMatrixDimensions(
  state: WizardAnimState,
  frameIndex: number,
): { width: number; height: number; nonEmptyPixels: number } {
  const { matrix } = resolveMatrix(state, frameIndex)
  const height = matrix.length
  const width = height > 0 ? matrix[0].length : 0
  let nonEmptyPixels = 0
  for (const row of matrix) {
    for (let i = 0; i < row.length; i++) {
      if (row[i] !== '.') nonEmptyPixels++
    }
  }
  return { width, height, nonEmptyPixels }
}

function renderMatrixToCanvas(matrix: SpriteMatrix, resolveColor: (token: string) => string | null): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null
  const canvas = document.createElement('canvas')
  canvas.width = WIZARD_SPRITE_WIDTH
  canvas.height = WIZARD_SPRITE_HEIGHT
  const ctx = canvas.getContext('2d')
  if (!ctx) return null
  ctx.imageSmoothingEnabled = false
  for (let y = 0; y < matrix.length; y++) {
    const row = matrix[y]
    for (let x = 0; x < row.length; x++) {
      const token = row[x]
      if (token === '.') continue
      const color = resolveColor(token)
      if (!color) continue
      ctx.fillStyle = color
      ctx.fillRect(x, y, 1, 1)
    }
  }
  return canvas
}

const DEFAULT_APPEARANCE = createDefaultWizardAppearance()

function drawHairStyleOverlay(
  ctx: CanvasRenderingContext2D,
  appearance: WizardAppearance,
  hairColor: string,
  outlineColor: string,
  accentColor: string,
): void {
  ctx.fillStyle = hairColor
  switch (appearance.hairStyleId) {
    case 'short_messy':
      ctx.fillRect(4, 7, 2, 1)
      ctx.fillRect(13, 7, 2, 1)
      break
    case 'side_part':
      ctx.fillRect(5, 7, 8, 1)
      ctx.fillRect(12, 8, 2, 2)
      break
    case 'long_flowing':
      ctx.fillStyle = outlineColor
      ctx.fillRect(2, 8, 1, 7)
      ctx.fillStyle = hairColor
      ctx.fillRect(3, 8, 2, 7)
      ctx.fillRect(4, 10, 1, 5)
      break
    case 'tied_bun':
      ctx.fillStyle = outlineColor
      ctx.fillRect(1, 7, 3, 4)
      ctx.fillStyle = hairColor
      ctx.fillRect(2, 8, 2, 2)
      ctx.fillStyle = accentColor
      ctx.fillRect(3, 8, 1, 2)
      break
  }
}

function drawHouseScarfOverlay(
  ctx: CanvasRenderingContext2D,
  primaryColor: string,
  secondaryColor: string,
): void {
  // Cachecol escolar no pescoço/gola (linhas 11-12) e ponta pendente (linhas 13-15)
  ctx.fillStyle = primaryColor
  ctx.fillRect(6, 11, 8, 2)
  ctx.fillStyle = secondaryColor
  ctx.fillRect(7, 11, 2, 2)
  ctx.fillRect(11, 11, 2, 2)
  // Ponta do cachecol sobre o peito
  ctx.fillStyle = primaryColor
  ctx.fillRect(7, 13, 3, 3)
  ctx.fillStyle = secondaryColor
  ctx.fillRect(7, 14, 3, 1)
}

export function getWizardSpriteFrame(
  state: WizardAnimState,
  frameIndex: number,
  primaryColor: string,
  appearance: WizardAppearance = DEFAULT_APPEARANCE,
): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null
  const { matrix, safeIndex } = resolveMatrix(state, frameIndex)
  const key = `${state}_${safeIndex}_${primaryColor}_${appearance.skinToneId}_${appearance.hairStyleId}_${appearance.hairColorId}_${appearance.houseId}`
  const cached = spriteCache.get(key)
  if (cached) return cached

  const skinHex = getSkinToneHex(appearance.skinToneId)
  const hairHex = getHairColorHex(appearance.hairColorId)
  const house = ACADEMY_HOUSES[appearance.houseId]

  const canvas = renderMatrixToCanvas(matrix, token => {
    if (token === 'C') return primaryColor
    if (token === 'S') return skinHex
    if (token === 'H') return hairHex
    if (token === 'G') return house.secondaryColor
    return STATIC_PALETTE[token] ?? null
  })
  if (canvas) {
    const ctx = canvas.getContext('2d')
    if (ctx) {
      ctx.imageSmoothingEnabled = false
      drawHairStyleOverlay(ctx, appearance, hairHex, STATIC_PALETTE.O, house.secondaryColor)
      drawHouseScarfOverlay(ctx, house.primaryColor, house.secondaryColor)
    }
    spriteCache.set(key, canvas)
  }
  return canvas
}

export function getWizardAfterimageFrame(
  state: WizardAnimState,
  frameIndex: number,
  tintColor: string,
): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null
  const { matrix, safeIndex } = resolveMatrix(state, frameIndex)
  const key = `afterimage_${state}_${safeIndex}_${tintColor}`
  const cached = spriteCache.get(key)
  if (cached) return cached
  const canvas = renderMatrixToCanvas(matrix, () => tintColor)
  if (canvas) spriteCache.set(key, canvas)
  return canvas
}
