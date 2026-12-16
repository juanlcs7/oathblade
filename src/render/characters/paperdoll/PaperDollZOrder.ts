import type { HairOcclusionRule } from '../../../core/appearance/TransmogSystem'
import type { Facing8Dir } from '../../../core/entities/Wizard'
import type {
  PaperDollAction,
  PaperDollAnchorId,
  PaperDollAssetDefinition,
  PaperDollAttachmentPoint,
  PaperDollFrameAnchors,
  PaperDollHairVariant,
  PaperDollLayerId,
} from './PaperDollTypes'

/**
 * Ordem de renderização para vistas frontais (`down`, `down_left`, `down_right`):
 * Capas/cabelo traseiro atrás do corpo; tronco/pernas/veste ao centro; cachecol/franja/óculos/chapéu por cima.
 */
const FRONT_Z_ORDER: readonly PaperDollLayerId[] = [
  'cloak_back',
  'robe_back',
  'hair_back',
  'scarf_back',
  'body_base',
  'face',
  'eyes',
  'eyebrows',
  'legs',
  'boots',
  'shirt',
  'robe_front',
  'gloves',
  'scarf_front',
  'hair_front',
  'face_accessory',
  'headwear',
]

/**
 * Ordem de renderização para vistas laterais (`left`, `right`):
 * Mantém capas/cauda do cachecol atrás e garante luvas/braço da frente legíveis sobre a veste.
 */
const SIDE_Z_ORDER: readonly PaperDollLayerId[] = [
  'cloak_back',
  'robe_back',
  'hair_back',
  'scarf_back',
  'body_base',
  'face',
  'eyes',
  'eyebrows',
  'legs',
  'boots',
  'shirt',
  'robe_front',
  'scarf_front',
  'gloves',
  'hair_front',
  'face_accessory',
  'headwear',
]

/**
 * Ordem de renderização para vistas de costas (`up`, `up_left`, `up_right`):
 * Corpo e vestes dianteiras vão atrás; costas da veste, cabelo traseiro, capa e cauda do cachecol ficam por cima.
 */
const BACK_Z_ORDER: readonly PaperDollLayerId[] = [
  'body_base',
  'face',
  'eyes',
  'eyebrows',
  'face_accessory',
  'legs',
  'boots',
  'shirt',
  'robe_front',
  'gloves',
  'scarf_front',
  'robe_back',
  'cloak_back',
  'hair_front',
  'hair_back',
  'scarf_back',
  'headwear',
]

export const PAPER_DOLL_Z_ORDER_BY_DIRECTION: Readonly<Record<Facing8Dir, readonly PaperDollLayerId[]>> = {
  down: FRONT_Z_ORDER,
  down_left: FRONT_Z_ORDER,
  down_right: FRONT_Z_ORDER,
  left: SIDE_Z_ORDER,
  right: SIDE_Z_ORDER,
  up: BACK_Z_ORDER,
  up_left: BACK_Z_ORDER,
  up_right: BACK_Z_ORDER,
}

export function resolveLayerZOrder(
  direction: Facing8Dir,
  _action: PaperDollAction,
  customOverrides?: Partial<Record<PaperDollLayerId, number>>,
): PaperDollLayerId[] {
  const baseOrder = [...PAPER_DOLL_Z_ORDER_BY_DIRECTION[direction]]
  if (!customOverrides || Object.keys(customOverrides).length === 0) {
    return baseOrder
  }
  const indexMap = new Map(baseOrder.map((layer, idx) => [layer, idx]))
  return baseOrder.sort((a, b) => {
    const scoreA = (indexMap.get(a) ?? 0) + (customOverrides[a] ?? 0)
    const scoreB = (indexMap.get(b) ?? 0) + (customOverrides[b] ?? 0)
    return scoreA - scoreB
  })
}

/**
 * Converte a regra de oclusão do chapéu (`HairOcclusionRule` da Fase 1)
 * para a variante de cabelo usada no carregamento de `hair_front` e `hair_back`.
 */
export function resolveHairVariantForRule(rule?: HairOcclusionRule | null): {
  frontVariant: PaperDollHairVariant
  backVariant: PaperDollHairVariant
} {
  switch (rule) {
    case 'hide_all':
      return { frontVariant: 'hidden', backVariant: 'hidden' }
    case 'clip_top':
      return { frontVariant: 'clipped_top', backVariant: 'normal' }
    case 'show_all':
    default:
      return { frontVariant: 'normal', backVariant: 'normal' }
  }
}

/**
 * Determina se uma camada específica deve ser omitida nesta direção
 * (ex.: acessórios frontais ou feições ocultas na direção `up`, ou regra explícita do equipamento).
 */
export function isLayerOccludedInDirection(
  layer: PaperDollLayerId,
  direction: Facing8Dir,
  asset?: PaperDollAssetDefinition | null,
): boolean {
  if (asset?.hiddenDirections?.includes(direction)) {
    return true
  }
  if (direction === 'up' && (layer === 'face' || layer === 'eyes' || layer === 'eyebrows' || layer === 'face_accessory')) {
    return true
  }
  return false
}

/**
 * Sistema extensível de pontos de encaixe (Anchors) por ação, direção e frame,
 * em coordenadas locais da célula original (antes do Auto-Trim).
 * Não inventa coordenadas para assets futuros; permite registrar anchors quando novos assets forem criados.
 */
const frameAnchorsRegistry = new Map<string, PaperDollFrameAnchors>()

function buildAnchorKey(action: PaperDollAction, direction: Facing8Dir, frameIndex: number): string {
  return `${action}|${direction}|${frameIndex}`
}

export function registerFrameAnchors(
  action: PaperDollAction,
  direction: Facing8Dir,
  frameIndex: number,
  anchors: PaperDollFrameAnchors,
): void {
  const key = buildAnchorKey(action, direction, frameIndex)
  const existing = frameAnchorsRegistry.get(key)
  frameAnchorsRegistry.set(key, existing ? { ...existing, ...anchors } : { ...anchors })
}

export function getFrameAnchor(
  action: PaperDollAction,
  direction: Facing8Dir,
  frameIndex: number,
  anchorId: PaperDollAnchorId,
): PaperDollAttachmentPoint | undefined {
  return frameAnchorsRegistry.get(buildAnchorKey(action, direction, frameIndex))?.[anchorId]
}

export function clearRegisteredFrameAnchors(): void {
  frameAnchorsRegistry.clear()
}
