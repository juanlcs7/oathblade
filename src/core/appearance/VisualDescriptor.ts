import type {
  AcademyHouseId,
  HairColorId,
  HairStyleId,
  SkinToneId,
  WizardAppearance,
} from '../character/HouseSystem'
import type { RelicGearState } from '../progression/RelicAndPowerSystem'
import type { WandState } from '../progression/WandSystem'
import {
  DYE_CHANNEL_IDS,
  resolveSlotDyeRamps,
  type ResolvedSlotDyeRamps,
} from './DyeCatalog'
import {
  getAppearanceById,
  resolveFinalSlotAppearance,
  resolveFunctionalSlotAppearanceId,
  VISUAL_SLOT_IDS,
  type TransmogState,
  type VisualSlotId,
} from './TransmogSystem'
import type {
  BodyTypeId,
  FaceAccessoryId,
  FacialExpressionId,
  UniformTrimMetalId,
  WardrobeEyeColorId,
  WardrobeState,
} from './WardrobeSystem'

export interface CharacterVisualDescriptor {
  bodyType: BodyTypeId
  skinTone: SkinToneId
  hairStyle: HairStyleId
  hairColor: HairColorId
  eyeColor: WardrobeEyeColorId
  expression: FacialExpressionId
  houseId: AcademyHouseId
  faceAccessory: FaceAccessoryId
  trimMetal: UniformTrimMetalId
  visualSlots: Record<VisualSlotId, string | null>
  dyes: Record<VisualSlotId, ResolvedSlotDyeRamps>
  hiddenSlots: VisualSlotId[]
}

export interface ResolveCharacterVisualInput {
  appearance: Pick<WizardAppearance, 'houseId'>
  wardrobe: WardrobeState
  transmog: TransmogState
  relicGear?: RelicGearState | null
  wand?: WandState | null
}

/**
 * Resolve de forma 100% pura e determinística a aparência visual final do personagem
 * a partir dos sistemas existentes (sem depender de React, Canvas, DOM ou imagens).
 */
export function resolveCharacterVisualDescriptor(
  input: ResolveCharacterVisualInput,
): CharacterVisualDescriptor {
  const { appearance, wardrobe, transmog, relicGear, wand } = input
  const houseId = appearance.houseId
  const base = wardrobe.base

  const visualSlots = {} as Record<VisualSlotId, string | null>
  const dyes = {} as Record<VisualSlotId, ResolvedSlotDyeRamps>

  for (const slot of VISUAL_SLOT_IDS) {
    let defaultFallback: string | null | undefined

    if (slot === 'hat' || slot === 'robe' || slot === 'cloak_scarf' || slot === 'aura') {
      const legacyEquipped = wardrobe.equipped[slot]
      if (
        legacyEquipped &&
        legacyEquipped !== 'none' &&
        legacyEquipped !== 'none_cloak' &&
        legacyEquipped !== 'none_aura'
      ) {
        defaultFallback = legacyEquipped
      }
    } else if (slot === 'face_accessory') {
      defaultFallback = base.faceAccessory !== 'none' ? `face_${base.faceAccessory}` : null
    } else if (slot === 'wand' && wand?.wandOfWandsEquipped) {
      defaultFallback = 'wand_visual_elder_arcane'
    }

    const functionalId = resolveFunctionalSlotAppearanceId(slot, relicGear)
    const resolvedId = resolveFinalSlotAppearance(slot, transmog, functionalId, defaultFallback)
    visualSlots[slot] = resolvedId

    const def = getAppearanceById(resolvedId)
    const fallbackToHousePalette = Boolean(def?.usesHousePalette)
    dyes[slot] = resolveSlotDyeRamps(transmog.dyesBySlot[slot], houseId, {
      fallbackToHousePalette,
      trimMetal: base.trimMetal,
    })
  }

  // Sincroniza faceAccessory de topo com o slot visual resolvido (respeitando ocultação/transmog)
  const resolvedFaceSlot = visualSlots.face_accessory
  const resolvedFaceAccessory: FaceAccessoryId =
    resolvedFaceSlot && resolvedFaceSlot.startsWith('face_')
      ? (resolvedFaceSlot.slice('face_'.length) as FaceAccessoryId)
      : resolvedFaceSlot === 'accessory_brass_monocle'
        ? 'brass_monocle'
        : 'none'

  const hiddenSlots = VISUAL_SLOT_IDS.filter(slot => transmog.hiddenSlots.includes(slot))

  return {
    bodyType: base.bodyType,
    skinTone: base.skinTone,
    hairStyle: base.hairStyle,
    hairColor: base.hairColor,
    eyeColor: base.eyeColor,
    expression: base.expression,
    houseId,
    faceAccessory: resolvedFaceAccessory,
    trimMetal: base.trimMetal,
    visualSlots,
    dyes,
    hiddenSlots,
  }
}

/**
 * Serializa o descritor em string canônica com ordem fixa de campos,
 * garantindo total independência da ordem de inserção das chaves nos objetos JS.
 */
export function serializeVisualDescriptorCanonical(descriptor: CharacterVisualDescriptor): string {
  const parts: string[] = [
    `bt=${descriptor.bodyType}`,
    `sk=${descriptor.skinTone}`,
    `hs=${descriptor.hairStyle}`,
    `hc=${descriptor.hairColor}`,
    `ec=${descriptor.eyeColor}`,
    `ex=${descriptor.expression}`,
    `ho=${descriptor.houseId}`,
    `fa=${descriptor.faceAccessory}`,
    `tm=${descriptor.trimMetal}`,
  ]

  const hiddenSet = new Set(descriptor.hiddenSlots)
  const canonicalHidden = VISUAL_SLOT_IDS.filter(slot => hiddenSet.has(slot))
  parts.push(`hd=${canonicalHidden.join(',')}`)

  for (const slot of VISUAL_SLOT_IDS) {
    const item = descriptor.visualSlots[slot] ?? '-'
    const slotDyes = descriptor.dyes[slot]
    const dyeSig = DYE_CHANNEL_IDS.map(ch => {
      const ramp = slotDyes?.[ch]
      return ramp ? `${ramp.deep}/${ramp.shadow}/${ramp.base}/${ramp.highlight}` : '-'
    }).join('~')
    parts.push(`${slot}:${item}|${dyeSig}`)
  }

  return parts.join(';')
}

/**
 * Gera um identificador determinístico estável (FNV-1a 32-bit em hex + versão)
 * para uso futuro em chaves de cache de composição Paper-Doll,
 * completamente independente da ordem das propriedades dos objetos.
 */
export function computeVisualDescriptorId(descriptor: CharacterVisualDescriptor): string {
  const canonical = serializeVisualDescriptorCanonical(descriptor)
  let hash = 0x811c9dc5
  for (let i = 0; i < canonical.length; i++) {
    hash ^= canonical.charCodeAt(i)
    hash = Math.imul(hash, 0x01000193)
  }
  const hex = (hash >>> 0).toString(16).padStart(8, '0')
  return `vd1_${descriptor.bodyType}_${descriptor.houseId}_${hex}`
}
