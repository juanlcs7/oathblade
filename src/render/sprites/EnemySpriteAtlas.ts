import type { RivalDuelistState } from '../../core/ai/DuelistTypes'
import type { BossEntityState } from '../../core/bosses/BossTypes'
import { WIZARD_SPRITE_HEIGHT, WIZARD_SPRITE_MATRICES, WIZARD_SPRITE_WIDTH } from './PixelSpriteAtlas'
import type { WizardAnimState } from './WizardAnimator'

export const DUMMY_SPRITE_WIDTH = WIZARD_SPRITE_WIDTH
export const DUMMY_SPRITE_HEIGHT = WIZARD_SPRITE_HEIGHT
export const BOSS_SPRITE_WIDTH = 32
export const BOSS_SPRITE_HEIGHT = 36

export type DummySpriteVariant = 'standard' | 'armored'
export type BossAnimState = 'idle' | 'telegraph' | 'enraged'

export interface RivalSpritePalette {
  cloakMain: string
  cloakTrim: string
  accentColor: string
}

type SpriteMatrix = readonly string[]

// Boneco de treino medieval/arcano (20x24): elmo com visor rúnico, ombreiras, tronco acolchoado e poste.
const TRAINING_DUMMY_MATRIX: SpriteMatrix = [
  '.......OOOOOO.......',
  '......OAAAAAOO......',
  '.....OAAVVVVAAO.....',
  '.....OAVCCCCVAO.....',
  '.....OAAVVVVAAO.....',
  '......OAAAAAAO......',
  '........OAAO........',
  '..OOOOO.OAAO.OOOOO..',
  '.OAAAATOOAAOOTAAAAO.',
  '.OAATTPPPPPPPPTAAAO.',
  '..OOOTPPGGGGPPTOOO..',
  '....OTPPGVVGPPTO....',
  '....OTPPGGGGPPTO....',
  '....OTPPPPPPPPTO....',
  '.....OTPPPPPPTO.....',
  '.....OOTTTTTTOO.....',
  '.......OOWWOO.......',
  '........OWWO........',
  '........OWWO........',
  '........OWWO........',
  '......OOOWWOOO......',
  '.....OOWWWWWWO......',
  '.....OOOOOOOOO......',
  '....................',
]

const DUMMY_PALETTES: Record<DummySpriteVariant, Record<string, string>> = {
  standard: {
    O: '#0f172a',
    W: '#7c4f2b',
    T: '#926745',
    A: '#b07a49',
    P: '#d2b28a',
    V: '#433328',
    G: '#d97706',
    C: '#f59e0b',
  },
  armored: {
    O: '#0f172a',
    W: '#475569',
    T: '#64748b',
    A: '#94a3b8',
    P: '#1e3a8a',
    V: '#172554',
    G: '#cbd5e1',
    C: '#38bdf8',
  },
}

// Boss Archon Vael (32x36): coroa rúnica, ombreiras largas, manto longo flutuante e cajado arcano.
const BOSS_IDLE_0: SpriteMatrix = [
  '...........OO..OO..OO...........',
  '..........OGGOOGGOOGGO..........',
  '..........OGCGGGGGGCGO..........',
  '..........OOGGGGGGGGOO......OO..',
  '...........OORRRRRROO......OCCO.',
  '..........OORGGGGGGROO....OCGGCO',
  '..........ORSSSOOSSRO.....OCCCO.',
  '..........ORSEEOOEERO......OGGO.',
  '..........ORSSSSSSSSO.......OWO.',
  '...........OORRRRRROO.......OWO.',
  '......OOOOOORRGGRRROOOOO....OWO.',
  '....OOGGGGTTRRGGRRTTGGGGOO..OWO.',
  '...OGGTTTTRRRRGGRRRRTTTTGGO.OWO.',
  '...OGTTRRRRRRGGGGGRRRRRRTGO.OWO.',
  '....OORRRRRRGGCCGGGRRRRRROOOWWO.',
  '.....ORRRTTTRRGGGRRRTTTRRROOWO..',
  '.....ORRRTTTRRRRRRRRTTTRRROOWO..',
  '.....ORRRTTTRRGGGGGRTTTRRROOWO..',
  '.....ORRRRRRGGCCCCGGRRRRRRO.OWO.',
  '.....ORRRRRRGGGGGGGGRRRRRRO.OWO.',
  '....ORRRTTTRRRRRRRRRRTTTRRROOWO.',
  '....ORRRTTTRRRRRRRRRRTTTRRROOWO.',
  '....ORRRTTTRRTRRRRTRRTTTRRROOWO.',
  '...ORRRRTRRRRTRRRRTRRRRTRRRROWO.',
  '...ORRRRTRRRRTRRRRTRRRRTRRRROWO.',
  '...ORRRRRRRRRTRRRRTRRRRRRRRROWO.',
  '..ORRRRTTRRRRTRRRRTRRRRTTRRRROO.',
  '..ORRRRTTRRRRRRRRRRRRRRTTRRRRO..',
  '..ORRRRRRGGGGGGGGGGGGGGRRRRRRO..',
  '...OORRRGGRRRGGRRRGGRRRGGRROO...',
  '...ORRRRRRRRRRRRRRRRRRRRRRRRO...',
  '....ORRRRO..ORRRRRRO..ORRRRO....',
  '.....OORO....ORRRRO....OROO.....',
  '......OO......OOOO......OO......',
  '................................',
  '................................',
]

const BOSS_IDLE_1: SpriteMatrix = [
  '................................',
  '...........OO..OO..OO...........',
  '..........OGGOOGGOOGGO......OO..',
  '..........OGCCGGGGCCGO.....OCCO.',
  '..........OOGGGGGGGGOO....OCGGCO',
  '...........OORRRRRROO.....OCCCO.',
  '..........OORGGGGGGROO.....OGGO.',
  '..........ORSSSOOSSRO.......OWO.',
  '..........ORSEEOOEERO.......OWO.',
  '..........ORSSSSSSSSO.......OWO.',
  '...........OORRRRRROO.......OWO.',
  '......OOOOOORRGGRRROOOOO....OWO.',
  '....OOGGGGTTRRGGRRTTGGGGOO..OWO.',
  '...OGGTTTTRRRRGGRRRRTTTTGGO.OWO.',
  '...OGTTRRRRRRGGGGGRRRRRRTGO.OWO.',
  '....OORRRRRRGGCCGGGRRRRRROOOWWO.',
  '.....ORRRTTTRRGGGRRRTTTRRROOWO..',
  '.....ORRRTTTRRRRRRRRTTTRRROOWO..',
  '.....ORRRTTTRRGGGGGRTTTRRROOWO..',
  '.....ORRRRRRGGCCCCGGRRRRRRO.OWO.',
  '.....ORRRRRRGGGGGGGGRRRRRRO.OWO.',
  '....ORRRTTTRRRRRRRRRRTTTRRROOWO.',
  '....ORRRTTTRRRRRRRRRRTTTRRROOWO.',
  '....ORRRTTTRRTRRRRTRRTTTRRROOWO.',
  '...ORRRRTRRRRTRRRRTRRRRTRRRROWO.',
  '...ORRRRTRRRRTRRRRTRRRRTRRRROWO.',
  '..ORRRRTTRRRRTRRRRTRRRRTTRRROWO.',
  '..ORRRRTTRRRRRRRRRRRRRRTTRRRROO.',
  '..ORRRRRRGGGGGGGGGGGGGGRRRRRRO..',
  '..OORRRRGGRRRGGRRRGGRRRGGRRROO..',
  '....ORRRRO..ORRRRRRO..ORRRRO....',
  '....ORRRRO...ORRRRO...ORRRRO....',
  '.....OORO.....OOOO.....OROO.....',
  '......OO................OO......',
  '................................',
  '................................',
]

const BOSS_TELEGRAPH_0: SpriteMatrix = [
  '...........................CC...',
  '..........................CCCC..',
  '...........OO..OO..OO....CCGGCC.',
  '..........OGGOOGGOOGGO...CCGGCC.',
  '..........OGCCGGGGCCGO....CCCC..',
  '..........OOGGGGGGGGOO....OGGO..',
  '...........OORRRRRROO.....OWO...',
  '..........OORGGGGGGROO....OWO...',
  '..........ORSSSOOSSRO.....OWO...',
  '..........ORSEEOOEERO....OOWO...',
  '..........ORSSSSSSSSO...ORWWO...',
  '......OOOOOORRGGRRROOO.ORRWOO...',
  '....OOGGGGTTRRGGRRTTGGGOORRO....',
  '...OGGTTTTRRRRGGRRRRTTTTGGO.....',
  '...OGTTRRRRRRGGGGGRRRRRRTGO.....',
  '....OORRRRRRGGCCGGGRRRRRRO......',
  '.....ORRRTTTRRGGGRRRTTTRRO......',
  '.....ORRRTTTRRRRRRRRTTTRRO......',
  '.....ORRRTTTRRGGGGGRTTTRRO......',
  '.....ORRRRRRGGCCCCGGRRRRRO......',
  '.....ORRRRRRGGGGGGGGRRRRRO......',
  '....ORRRTTTRRRRRRRRRRTTTRRO.....',
  '....ORRRTTTRRRRRRRRRRTTTRRO.....',
  '....ORRRTTTRRTRRRRTRRTTTRRO.....',
  '...ORRRRTRRRRTRRRRTRRRRTRRRO....',
  '...ORRRRTRRRRTRRRRTRRRRTRRRO....',
  '..ORRRRTTRRRRTRRRRTRRRRTTRRRO...',
  '..ORRRRTTRRRRRRRRRRRRRRTTRRRO...',
  '..ORRRRRRGGGGGGGGGGGGGGRRRRRO...',
  '...OORRRGGRRRGGRRRGGRRRGGRRO....',
  '...ORRRRRRRRRRRRRRRRRRRRRRRO....',
  '....ORRRRO..ORRRRRRO..ORRRRO....',
  '.....OORO....ORRRRO....OROO.....',
  '......OO......OOOO......OO......',
  '................................',
  '................................',
]

const BOSS_TELEGRAPH_1: SpriteMatrix = [
  '..........................CCCC..',
  '.........................CCGGCC.',
  '...........OO..OO..OO...CCGGGGCC',
  '..........OGGOOGGOOGGO..CCGGGGCC',
  '..........OGCCCCCCCCGO...CCGGCC.',
  '..........OOGGGGGGGGOO....CCCC..',
  '...........OORRRRRROO.....OGGO..',
  '..........OORGGGGGGROO....OWO...',
  '..........ORSSSOOSSRO.....OWO...',
  '..........ORSEEOOEERO....OOWO...',
  '..........ORSSSSSSSSO...ORWWO...',
  '......OOOOOORRGGRRROOO.ORRWOO...',
  '....OOGGGGTTRRGGRRTTGGGOORRO....',
  '...OGGTTTTRRRRGGRRRRTTTTGGO.....',
  '...OGTTRRRRRRGGGGGRRRRRRTGO.....',
  '....OORRRRRRGGCCCCGRRRRRRO......',
  '.....ORRRTTTRRGGGGGRTTTRRO......',
  '.....ORRRTTTRRRRRRRRTTTRRO......',
  '.....ORRRTTTRRGGGGGRTTTRRO......',
  '.....ORRRRRRGGCCCCGGRRRRRO......',
  '.....ORRRRRRGGGGGGGGRRRRRO......',
  '....ORRRTTTRRRRRRRRRRTTTRRO.....',
  '....ORRRTTTRRRRRRRRRRTTTRRO.....',
  '....ORRRTTTRRTRRRRTRRTTTRRO.....',
  '...ORRRRTRRRRTRRRRTRRRRTRRRO....',
  '...ORRRRTRRRRTRRRRTRRRRTRRRO....',
  '..ORRRRTTRRRRTRRRRTRRRRTTRRRO...',
  '..ORRRRTTRRRRRRRRRRRRRRTTRRRO...',
  '..ORRRRRRGGGGGGGGGGGGGGRRRRRO...',
  '...OORRRGGRRRGGRRRGGRRRGGRRO....',
  '....ORRRRO..ORRRRRRO..ORRRRO....',
  '....ORRRRO...ORRRRO...ORRRRO....',
  '.....OORO.....OOOO.....OROO.....',
  '......OO................OO......',
  '................................',
  '................................',
]

const BOSS_ENRAGED_0: SpriteMatrix = BOSS_TELEGRAPH_0
const BOSS_ENRAGED_1: SpriteMatrix = BOSS_TELEGRAPH_1

export const BOSS_SPRITE_MATRICES: Record<BossAnimState, readonly SpriteMatrix[]> = {
  idle: [BOSS_IDLE_0, BOSS_IDLE_1],
  telegraph: [BOSS_TELEGRAPH_0, BOSS_TELEGRAPH_1],
  enraged: [BOSS_ENRAGED_0, BOSS_ENRAGED_1],
}

const BOSS_PALETTES: Record<BossAnimState, Record<string, string>> = {
  idle: {
    O: '#0f172a',
    R: '#1e3a5f',
    T: '#2b4f7c',
    G: '#93c5fd',
    C: '#38bdf8',
    S: '#e2d7be',
    E: '#38bdf8',
    W: '#caa87a',
  },
  telegraph: {
    O: '#0f172a',
    R: '#233b6e',
    T: '#3b5fa3',
    G: '#bae6fd',
    C: '#7dd3fc',
    S: '#ece3cd',
    E: '#7dd3fc',
    W: '#e0be8c',
  },
  enraged: {
    O: '#14090d',
    R: '#7f1d1d',
    T: '#991b1b',
    G: '#f59e0b',
    C: '#ef4444',
    S: '#e9d8c4',
    E: '#fef08a',
    W: '#f59e0b',
  },
}

const spriteCache = new Map<string, HTMLCanvasElement>()

function renderMatrixToCanvas(
  matrix: SpriteMatrix,
  width: number,
  height: number,
  resolveColor: (token: string) => string | null,
): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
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

export function getTrainingDummySprite(
  variant: DummySpriteVariant,
  flash = false,
): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null
  const key = `dummy_${variant}_${flash ? 'flash' : 'base'}`
  const cached = spriteCache.get(key)
  if (cached) return cached
  const palette = DUMMY_PALETTES[variant]
  const canvas = renderMatrixToCanvas(
    TRAINING_DUMMY_MATRIX,
    DUMMY_SPRITE_WIDTH,
    DUMMY_SPRITE_HEIGHT,
    token => (flash ? '#ffffff' : palette[token] ?? null),
  )
  if (canvas) spriteCache.set(key, canvas)
  return canvas
}

export function resolveRivalSpritePalette(
  duelist: Pick<RivalDuelistState, 'id' | 'name' | 'title' | 'isMirrorOathTrial'>,
): RivalSpritePalette {
  if (duelist.isMirrorOathTrial) {
    return {
      cloakMain: '#065f46',
      cloakTrim: '#10b981',
      accentColor: '#fde047',
    }
  }
  const descriptor = `${duelist.id} ${duelist.name} ${duelist.title}`.toLowerCase()
  if (descriptor.includes('selene') || descriptor.includes('glacial')) {
    return {
      cloakMain: '#1e3a8a',
      cloakTrim: '#172554',
      accentColor: '#38bdf8',
    }
  }
  if (descriptor.includes('draven') || descriptor.includes('cinético')) {
    return {
      cloakMain: '#4c1d95',
      cloakTrim: '#2e1065',
      accentColor: '#c084fc',
    }
  }
  if (descriptor.includes('aurelia') || descriptor.includes('campeã')) {
    return {
      cloakMain: '#701a35',
      cloakTrim: '#3f0d1e',
      accentColor: '#fde047',
    }
  }
  return {
    cloakMain: '#7f1d1d',
    cloakTrim: '#450a0a',
    accentColor: '#fbbf24',
  }
}

export function getRivalSpriteFrame(
  state: WizardAnimState,
  frameIndex: number,
  palette: RivalSpritePalette,
  flash = false,
): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null
  const frames = WIZARD_SPRITE_MATRICES[state]
  const safeIndex = ((Math.floor(frameIndex) % frames.length) + frames.length) % frames.length
  const key = `rival_${state}_${safeIndex}_${palette.cloakMain}_${palette.cloakTrim}_${palette.accentColor}_${flash ? 'flash' : 'base'}`
  const cached = spriteCache.get(key)
  if (cached) return cached

  const baseTokens: Record<string, string> = {
    O: '#0f172a',
    R: palette.cloakMain,
    T: palette.cloakTrim,
    S: '#f1c27d',
    H: '#1e1b18',
    G: palette.accentColor,
    C: palette.accentColor,
  }
  const canvas = renderMatrixToCanvas(
    frames[safeIndex],
    WIZARD_SPRITE_WIDTH,
    WIZARD_SPRITE_HEIGHT,
    token => (flash ? '#ffffff' : baseTokens[token] ?? null),
  )
  if (canvas) spriteCache.set(key, canvas)
  return canvas
}

export function resolveBossAnimState(
  boss: Pick<BossEntityState, 'enraged' | 'telegraphRemaining'>,
): BossAnimState {
  if (boss.enraged) return 'enraged'
  if (boss.telegraphRemaining > 0) return 'telegraph'
  return 'idle'
}

export function getBossSpriteFrame(
  state: BossAnimState,
  frameIndex: number,
  flash = false,
): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null
  const frames = BOSS_SPRITE_MATRICES[state]
  const safeIndex = ((Math.floor(frameIndex) % frames.length) + frames.length) % frames.length
  const key = `boss_${state}_${safeIndex}_${flash ? 'flash' : 'base'}`
  const cached = spriteCache.get(key)
  if (cached) return cached
  const palette = BOSS_PALETTES[state]
  const canvas = renderMatrixToCanvas(
    frames[safeIndex],
    BOSS_SPRITE_WIDTH,
    BOSS_SPRITE_HEIGHT,
    token => (flash ? '#ffffff' : palette[token] ?? null),
  )
  if (canvas) spriteCache.set(key, canvas)
  return canvas
}

export function getEnemyMatrixDimensions(
  kind: 'dummy' | 'boss',
): { width: number; height: number; nonEmptyPixels: number } {
  const matrix = kind === 'dummy' ? TRAINING_DUMMY_MATRIX : BOSS_IDLE_0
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
