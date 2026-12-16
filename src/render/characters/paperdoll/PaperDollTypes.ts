import type { DyeChannelId } from '../../../core/appearance/DyeCatalog'
import type { HairOcclusionRule, VisualSlotId } from '../../../core/appearance/TransmogSystem'
import type { CharacterVisualDescriptor } from '../../../core/appearance/VisualDescriptor'
import type { BodyTypeId } from '../../../core/appearance/WardrobeSystem'
import type { Facing8Dir } from '../../../core/entities/Wizard'
import type { TrimmedPlayerCell } from '../PlayerSpriteSheetLoader'

export const PAPER_DOLL_ACTIONS = ['idle', 'walk', 'protego', 'cast', 'dash'] as const
export type PaperDollAction = (typeof PAPER_DOLL_ACTIONS)[number]

export const PAPER_DOLL_LAYER_IDS = [
  'hair_back',
  'cloak_back',
  'robe_back',
  'body_base',
  'face',
  'eyes',
  'eyebrows',
  'legs',
  'boots',
  'shirt',
  'gloves',
  'robe_front',
  'scarf_back',
  'scarf_front',
  'hair_front',
  'face_accessory',
  'headwear',
] as const

export type PaperDollLayerId = (typeof PAPER_DOLL_LAYER_IDS)[number]

export type PaperDollRenderMode = 'legacy' | 'modular' | 'auto'

export type PaperDollHairVariant = 'normal' | 'clipped_top' | 'partial' | 'hidden'

export const PAPER_DOLL_ANCHOR_IDS = [
  'head',
  'hair',
  'forehead',
  'eyes',
  'face',
  'neck',
  'chest',
  'waist',
  'leftHand',
  'rightHand',
  'leftFoot',
  'rightFoot',
  'ground',
] as const

export type PaperDollAnchorId = (typeof PAPER_DOLL_ANCHOR_IDS)[number]

export interface PaperDollGridDefinition {
  cellWidth: number
  cellHeight: number
  columns: number
  rows: number
  sheetWidth: number
  sheetHeight: number
  pivotX: number
  pivotY: number
  framesPerDirection: number
  /**
   * 'grid_4x2': Idle (Linha 0: down, down_left, left, up_left; Linha 1: up, up_right, right, down_right)
   * 'rows_8dir': Linhas 0..7 = down, down_left, left, up_left, up, up_right, right, down_right
   */
  layout: 'grid_4x2' | 'rows_8dir'
}

export const OFFICIAL_PAPER_DOLL_GRIDS: Readonly<Record<PaperDollAction, PaperDollGridDefinition>> = {
  idle: {
    cellWidth: 64,
    cellHeight: 80,
    columns: 4,
    rows: 2,
    sheetWidth: 256,
    sheetHeight: 160,
    pivotX: 32,
    pivotY: 72,
    framesPerDirection: 1,
    layout: 'grid_4x2',
  },
  walk: {
    cellWidth: 64,
    cellHeight: 80,
    columns: 4,
    rows: 8,
    sheetWidth: 256,
    sheetHeight: 640,
    pivotX: 32,
    pivotY: 72,
    framesPerDirection: 4,
    layout: 'rows_8dir',
  },
  protego: {
    cellWidth: 64,
    cellHeight: 80,
    columns: 2,
    rows: 8,
    sheetWidth: 128,
    sheetHeight: 640,
    pivotX: 32,
    pivotY: 72,
    framesPerDirection: 2,
    layout: 'rows_8dir',
  },
  cast: {
    cellWidth: 80,
    cellHeight: 80,
    columns: 2,
    rows: 8,
    sheetWidth: 160,
    sheetHeight: 640,
    pivotX: 40,
    pivotY: 72,
    framesPerDirection: 2,
    layout: 'rows_8dir',
  },
  dash: {
    cellWidth: 80,
    cellHeight: 80,
    columns: 2,
    rows: 8,
    sheetWidth: 160,
    sheetHeight: 640,
    pivotX: 40,
    pivotY: 72,
    framesPerDirection: 2,
    layout: 'rows_8dir',
  },
}

export const PAPER_DOLL_DIR_ROW_ORDER: Readonly<Record<Facing8Dir, number>> = {
  down: 0,
  down_left: 1,
  left: 2,
  up_left: 3,
  up: 4,
  up_right: 5,
  right: 6,
  down_right: 7,
}

export const PAPER_DOLL_IDLE_4X2_COORDS: Readonly<Record<Facing8Dir, { row: number; col: number }>> = {
  down: { row: 0, col: 0 },
  down_left: { row: 0, col: 1 },
  left: { row: 0, col: 2 },
  up_left: { row: 0, col: 3 },
  up: { row: 1, col: 0 },
  up_right: { row: 1, col: 1 },
  right: { row: 1, col: 2 },
  down_right: { row: 1, col: 3 },
}

export interface PaperDollFrame {
  action: PaperDollAction
  direction: Facing8Dir
  frameIndex: number
  row: number
  col: number
  grid: PaperDollGridDefinition
}

export interface PaperDollLayerDefinition {
  id: PaperDollLayerId
  required: boolean
  visualSlot?: VisualSlotId
  description: string
}

export interface PaperDollAttachmentPoint {
  anchor: PaperDollAnchorId
  offsetX: number
  offsetY: number
  rotationRad?: number
  visible?: boolean
  zOffset?: number
}

export type PaperDollFrameAnchors = Partial<Record<PaperDollAnchorId, PaperDollAttachmentPoint>>

export interface PaperDollAssetDefinition {
  id: string
  /** Identificador visual (ex.: 'body_base', 'eyes_standard', 'short_messy', 'house_uniform', 'apprentice_hat') */
  visualId: string
  layer: PaperDollLayerId
  compatibleBodyTypes: readonly BodyTypeId[]
  actions: readonly PaperDollAction[]
  /** URLs resolvidas pelo Vite ou registradas em runtime por ação */
  sheetUrls: Partial<Record<PaperDollAction, string>>
  /** URLs opcionais das máscaras RGB de tintura (R=Primary, G=Secondary, B=Detail) */
  maskUrls?: Partial<Record<PaperDollAction, string>>
  gridOverrides?: Partial<Record<PaperDollAction, PaperDollGridDefinition>>
  hairOcclusionRule?: HairOcclusionRule
  hairVariant?: PaperDollHairVariant
  /** Direções onde esta peça deve ser ocultada (ex.: acessório frontal em 'up') */
  hiddenDirections?: readonly Facing8Dir[]
  dyeChannels?: readonly DyeChannelId[]
  dependencies?: readonly string[]
  /** Se definido, permite reutilizar uma folha compacta ancorada por frame em vez de folha por ação */
  anchor?: PaperDollAttachmentPoint
  version: number
}

export interface PaperDollRenderRequest {
  descriptor: CharacterVisualDescriptor
  action: PaperDollAction
  direction: Facing8Dir
  frameIndex: number
  mode?: PaperDollRenderMode
}

export interface PaperDollCompositionResult {
  cell: TrimmedPlayerCell
  source: 'modular' | 'legacy'
  cacheKey: string
  descriptorId: string
  fromCache: boolean
  appliedLayers: PaperDollLayerId[]
}

/** Buffer RGBA puro usado para fatiamento, tintura e composição determinística (Browser + Vitest) */
export interface RgbaPixelBuffer {
  width: number
  height: number
  data: Uint8ClampedArray
}

export const PAPER_DOLL_LAYER_DEFINITIONS: Readonly<Record<PaperDollLayerId, PaperDollLayerDefinition>> = {
  hair_back: { id: 'hair_back', required: false, description: 'Camada traseira do cabelo atrás dos ombros.' },
  cloak_back: { id: 'cloak_back', required: false, visualSlot: 'cloak_scarf', description: 'Parte traseira de capas/mantos.' },
  robe_back: { id: 'robe_back', required: false, visualSlot: 'robe', description: 'Parte traseira da veste/manto.' },
  body_base: { id: 'body_base', required: true, description: 'Corpo base do personagem (pele e silhueta).' },
  face: { id: 'face', required: false, description: 'Expressão facial / detalhes do rosto.' },
  eyes: { id: 'eyes', required: false, description: 'Íris/olhos tingíveis.' },
  eyebrows: { id: 'eyebrows', required: false, description: 'Sobrancelhas acompanhando a expressão.' },
  legs: { id: 'legs', required: false, visualSlot: 'legs', description: 'Calças ou saias.' },
  boots: { id: 'boots', required: false, visualSlot: 'boots', description: 'Botas e sapatos.' },
  shirt: { id: 'shirt', required: false, visualSlot: 'shirt', description: 'Camisa ou túnica interna.' },
  gloves: { id: 'gloves', required: false, visualSlot: 'gloves', description: 'Luvas ou manoplas.' },
  robe_front: { id: 'robe_front', required: false, visualSlot: 'robe', description: 'Parte dianteira da veste/manto.' },
  scarf_back: { id: 'scarf_back', required: false, visualSlot: 'cloak_scarf', description: 'Cauda traseira do cachecol.' },
  scarf_front: { id: 'scarf_front', required: false, visualSlot: 'cloak_scarf', description: 'Parte dianteira do cachecol.' },
  hair_front: { id: 'hair_front', required: false, description: 'Franja e topo do cabelo.' },
  face_accessory: { id: 'face_accessory', required: false, visualSlot: 'face_accessory', description: 'Óculos, monóculo, cicatriz, máscara.' },
  headwear: { id: 'headwear', required: false, visualSlot: 'hat', description: 'Chapéus, coroas, tiaras, gorros e capuzes.' },
}

export function resolvePaperDollFrame(
  action: PaperDollAction,
  direction: Facing8Dir,
  frameIndex: number,
  gridOverride?: PaperDollGridDefinition,
): PaperDollFrame {
  const grid = gridOverride ?? OFFICIAL_PAPER_DOLL_GRIDS[action]
  if (grid.layout === 'grid_4x2') {
    const coord = PAPER_DOLL_IDLE_4X2_COORDS[direction]
    return {
      action,
      direction,
      frameIndex: 0,
      row: coord.row,
      col: coord.col,
      grid,
    }
  }

  const row = PAPER_DOLL_DIR_ROW_ORDER[direction]
  const safeFrames = Math.max(1, grid.framesPerDirection)
  const col =
    action === 'cast'
      ? Math.max(0, Math.min(safeFrames - 1, frameIndex))
      : ((frameIndex % safeFrames) + safeFrames) % safeFrames

  return {
    action,
    direction,
    frameIndex: col,
    row,
    col,
    grid,
  }
}
