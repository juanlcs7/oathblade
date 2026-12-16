import {
  isValidHairColorId,
  isValidHairStyleId,
  isValidSkinToneId,
  type AcademyHouseId,
  type HairColorId,
  type HairStyleId,
  type SkinToneId,
  type WizardAppearance,
} from '../character/HouseSystem'
import type { VillageShopId } from '../economy/VillageShopsSystem'

export type BodyTypeId = 'male' | 'female'

/** Alias canônico unificado com SkinToneId de HouseSystem */
export type WardrobeSkinToneId = SkinToneId

/** Alias canônico unificado com HairStyleId de HouseSystem */
export type WardrobeHairStyleId = HairStyleId

/** Alias canônico unificado com HairColorId de HouseSystem */
export type WardrobeHairColorId = HairColorId

export type WardrobeEyeColorId = 'brown' | 'emerald' | 'sapphire' | 'amber' | 'violet' | 'silver'

export type FaceAccessoryId =
  | 'none'
  | 'round_glasses'
  | 'half_moon_glasses'
  | 'brass_monocle'
  | 'rune_scar'
  | 'duelist_eyepatch'
  | 'arcane_mask'

export type UniformTrimMetalId = 'gold' | 'silver' | 'bronze' | 'arcane'

export type FacialExpressionId = 'determined' | 'serene' | 'confident' | 'mysterious'

export type WardrobeSlot = 'hat' | 'robe' | 'cloak_scarf' | 'aura'

export type WardrobeRarity = 'starter' | 'rare' | 'epic' | 'legendary' | 'mythic'

export interface WardrobeBaseAppearance {
  bodyType: BodyTypeId
  skinTone: WardrobeSkinToneId
  hairStyle: WardrobeHairStyleId
  hairColor: WardrobeHairColorId
  eyeColor: WardrobeEyeColorId
  faceAccessory: FaceAccessoryId
  trimMetal: UniformTrimMetalId
  expression: FacialExpressionId
}

export interface WardrobeItemDefinition {
  id: string
  slot: WardrobeSlot | 'face_accessory'
  name: string
  rarity: WardrobeRarity
  primaryColor: string
  secondaryColor: string
  accentColor: string
  starter?: boolean
  unlockSourceLabel: string
  description: string
}

export interface WardrobeUnlockNotice {
  id: number
  itemId: string
  itemName: string
  timestampMs: number
}

export interface WardrobeState {
  base: WardrobeBaseAppearance
  equipped: {
    hat: string
    robe: string
    cloak_scarf: string
    aura: string
  }
  unlockedItemIds: string[]
  purchasedShopIds: VillageShopId[]
  lastUnlockedItem: WardrobeUnlockNotice | null
}

export const WARDROBE_SKIN_TONES: ReadonlyArray<{
  id: WardrobeSkinToneId
  label: string
  base: string
  shadow: string
  highlight: string
}> = [
  { id: 'fair', label: 'Porcelana', base: '#f8d5b8', shadow: '#d6a485', highlight: '#ffebd9' },
  { id: 'warm', label: 'Dourada', base: '#f1c27d', shadow: '#c99352', highlight: '#ffe0a8' },
  { id: 'olive', label: 'Oliva', base: '#d4a373', shadow: '#a6764c', highlight: '#e8bf92' },
  { id: 'tan', label: 'Bronzeada', base: '#bc8458', shadow: '#8c5a37', highlight: '#d6a074' },
  { id: 'brown', label: 'Castanha', base: '#965f3d', shadow: '#6b3e24', highlight: '#b57b56' },
  { id: 'deep', label: 'Ébano', base: '#663d24', shadow: '#452614', highlight: '#875436' },
]

export const WARDROBE_HAIR_STYLES: ReadonlyArray<{ id: WardrobeHairStyleId; label: string }> = [
  { id: 'short_messy', label: 'Arrepiado Rebelde' },
  { id: 'long_flowing', label: 'Longo Ondulado' },
  { id: 'side_braid', label: 'Trança Lateral' },
  { id: 'side_part', label: 'Curto Clássico' },
  { id: 'tied_bun', label: 'Coque Arcano' },
  { id: 'asym_fringe', label: 'Franja Assimétrica' },
  { id: 'curly_volume', label: 'Cacheado Volumoso' },
  { id: 'styled_buzz', label: 'Raspado Estilizado' },
]

export const WARDROBE_HAIR_COLORS: ReadonlyArray<{
  id: WardrobeHairColorId
  label: string
  base: string
  shadow: string
  highlight: string
}> = [
  { id: 'black', label: 'Preto Corvo', base: '#1e1b24', shadow: '#0e0c14', highlight: '#3f3b4d' },
  { id: 'chestnut', label: 'Castanho Escuro', base: '#5c3a21', shadow: '#3a2212', highlight: '#855836' },
  { id: 'auburn', label: 'Ruivo Cobre', base: '#b44418', shadow: '#7c280c', highlight: '#ea6c2e' },
  { id: 'blonde', label: 'Loiro Dourado', base: '#d9a441', shadow: '#a67521', highlight: '#fde078' },
  { id: 'silver', label: 'Prata Ancestral', base: '#cbd5e1', shadow: '#8596ab', highlight: '#f8fafc' },
  { id: 'midnight_blue', label: 'Azul Meia-Noite', base: '#1e3a8a', shadow: '#0f1f4d', highlight: '#3b82f6' },
  { id: 'emerald_green', label: 'Verde Esmeralda', base: '#065f46', shadow: '#023828', highlight: '#10b981' },
  { id: 'burgundy', label: 'Borgonha', base: '#881337', shadow: '#4c0519', highlight: '#e11d48' },
]

export const WARDROBE_EYE_COLORS: ReadonlyArray<{ id: WardrobeEyeColorId; label: string; hex: string }> = [
  { id: 'brown', label: 'Castanho', hex: '#78350f' },
  { id: 'emerald', label: 'Esmeralda', hex: '#10b981' },
  { id: 'sapphire', label: 'Safira', hex: '#38bdf8' },
  { id: 'amber', label: 'Âmbar', hex: '#f59e0b' },
  { id: 'violet', label: 'Violeta', hex: '#a855f7' },
  { id: 'silver', label: 'Prata', hex: '#cbd5e1' },
]

export const UNIFORM_TRIM_METALS: ReadonlyArray<{ id: UniformTrimMetalId; label: string; hex: string }> = [
  { id: 'gold', label: 'Ouro', hex: '#fbbf24' },
  { id: 'silver', label: 'Prata', hex: '#e2e8f0' },
  { id: 'bronze', label: 'Bronze', hex: '#d97706' },
  { id: 'arcane', label: 'Cristal Arcano', hex: '#38bdf8' },
]

export const FACIAL_EXPRESSIONS: ReadonlyArray<{ id: FacialExpressionId; label: string }> = [
  { id: 'determined', label: 'Determinado' },
  { id: 'serene', label: 'Sereno' },
  { id: 'confident', label: 'Confiante' },
  { id: 'mysterious', label: 'Misterioso' },
]

export const FACE_ACCESSORY_OPTIONS: ReadonlyArray<{
  id: FaceAccessoryId
  label: string
  requiredUnlockId?: string
  unlockHint?: string
}> = [
  { id: 'none', label: 'Nenhum' },
  { id: 'round_glasses', label: 'Óculos Redondos' },
  { id: 'half_moon_glasses', label: 'Óculos Meia-Lua' },
  {
    id: 'brass_monocle',
    label: 'Monóculo de Latão',
    requiredUnlockId: 'accessory_brass_monocle',
    unlockHint: 'Compre na Oficina Engrenagem & Runa',
  },
  {
    id: 'rune_scar',
    label: 'Cicatriz Rúnica',
    requiredUnlockId: 'robe_oathbound',
    unlockHint: 'Conclua a Missão Secreta • Juramento Oculto',
  },
  {
    id: 'duelist_eyepatch',
    label: 'Tapa-Olho de Duelista',
    requiredUnlockId: 'robe_sovereign_duelist',
    unlockHint: 'Vença um duelo ranqueado no Clube de Duelos',
  },
  {
    id: 'arcane_mask',
    label: 'Máscara Arcana',
    requiredUnlockId: 'hat_shadow_hood',
    unlockHint: 'Compre na Estalagem do Javali Caolho',
  },
]

export const WARDROBE_CATALOG: readonly WardrobeItemDefinition[] = [
  // === CHAPÉUS ===
  {
    id: 'none',
    slot: 'hat',
    name: 'Sem Chapéu',
    rarity: 'starter',
    primaryColor: '#334155',
    secondaryColor: '#64748b',
    accentColor: '#cbd5e1',
    starter: true,
    unlockSourceLabel: 'Disponível desde o início',
    description: 'Exibe seu penteado livremente sem cobertura.',
  },
  {
    id: 'apprentice_hat',
    slot: 'hat',
    name: 'Chapéu de Aprendiz Clássico',
    rarity: 'starter',
    primaryColor: '#1e293b',
    secondaryColor: '#334155',
    accentColor: '#f59e0b',
    starter: true,
    unlockSourceLabel: 'Disponível desde o início',
    description: 'Chapéu pontudo tradicional dos estudantes da Academia.',
  },
  {
    id: 'hat_astral_tiara',
    slot: 'hat',
    name: 'Tiara Estelar de Aethelgard',
    rarity: 'epic',
    primaryColor: '#38bdf8',
    secondaryColor: '#1d4ed8',
    accentColor: '#fef08a',
    unlockSourceLabel: 'Conclua a missão: O Mistério do Observatório',
    description: 'Diadema de prata astral com gema celeste brilhante.',
  },
  {
    id: 'hat_champion_crown',
    slot: 'hat',
    name: 'Coroa Dourada da Arena',
    rarity: 'legendary',
    primaryColor: '#f59e0b',
    secondaryColor: '#b45309',
    accentColor: '#fef08a',
    unlockSourceLabel: 'Vença um duelo ranqueado no Clube de Duelos',
    description: 'Símbolo reluzente de supremacia no Clube de Duelos.',
  },
  {
    id: 'hat_winter_beanie',
    slot: 'hat',
    name: 'Gorro de Inverno de Bruma-Alta',
    rarity: 'rare',
    primaryColor: '#be185d',
    secondaryColor: '#f472b6',
    accentColor: '#fef3c7',
    unlockSourceLabel: 'Compre na Confeitaria Lua de Mel (Bruma-Alta)',
    description: 'Gorro de lã felpudo com pompom branco aquecido por encantos.',
  },
  {
    id: 'hat_shadow_hood',
    slot: 'hat',
    name: 'Capuz Sombrio do Javali',
    rarity: 'epic',
    primaryColor: '#18181b',
    secondaryColor: '#3f3f46',
    accentColor: '#ef4444',
    unlockSourceLabel: 'Compre na Estalagem do Javali Caolho (Bruma-Alta)',
    description: 'Capuz pesado usado por caçadores de contratos clandestinos.',
  },

  // === VESTES ===
  {
    id: 'house_uniform',
    slot: 'robe',
    name: 'Uniforme Escolar Oficial',
    rarity: 'starter',
    primaryColor: '#1e293b',
    secondaryColor: '#334155',
    accentColor: '#f59e0b',
    starter: true,
    unlockSourceLabel: 'Disponível desde o início',
    description: 'Veste oficial que adapta automaticamente às cores e brasão da sua Casa.',
  },
  {
    id: 'casual_tunic',
    slot: 'robe',
    name: 'Túnica de Treino do Pátio',
    rarity: 'starter',
    primaryColor: '#3f332a',
    secondaryColor: '#5c4b3c',
    accentColor: '#d97706',
    starter: true,
    unlockSourceLabel: 'Disponível desde o início',
    description: 'Túnica leve de couro e linho ideal para prática de feitiços.',
  },
  {
    id: 'robe_duelist_apprentice',
    slot: 'robe',
    name: 'Túnica Tática de Protego',
    rarity: 'rare',
    primaryColor: '#1e3a5f',
    secondaryColor: '#2563eb',
    accentColor: '#38bdf8',
    unlockSourceLabel: 'Conclua Reflexos de Protego ou Alquimista de Combos',
    description: 'Ombreiras reforçadas e costuras condutoras de mana defensiva.',
  },
  {
    id: 'robe_oathbound',
    slot: 'robe',
    name: 'Manto Arcano do Juramento Oculto',
    rarity: 'legendary',
    primaryColor: '#111827',
    secondaryColor: '#065f46',
    accentColor: '#fbbf24',
    unlockSourceLabel: 'Conclua a Missão Secreta • Juramento Oculto',
    description: 'Manto ancestral tecido com fios de ouro e esmeralda rúnica.',
  },
  {
    id: 'robe_sovereign_duelist',
    slot: 'robe',
    name: 'Veste de Duelista Soberano',
    rarity: 'legendary',
    primaryColor: '#450a0a',
    secondaryColor: '#991b1b',
    accentColor: '#fbbf24',
    unlockSourceLabel: 'Vença duelos ranqueados no Clube de Duelos',
    description: 'Casaco cerimonial bordado a ouro dos grandes campeões.',
  },
  {
    id: 'robe_runic_artisan',
    slot: 'robe',
    name: 'Veste do Artífice Rúnico',
    rarity: 'epic',
    primaryColor: '#172554',
    secondaryColor: '#0f766e',
    accentColor: '#38bdf8',
    unlockSourceLabel: 'Compre na Oficina Engrenagem & Runa (Bruma-Alta)',
    description: 'Avental de latão e couro equipado com engrenagens brilhantes.',
  },
  {
    id: 'robe_shadow_stalker',
    slot: 'robe',
    name: 'Sobretudo Clandestino',
    rarity: 'epic',
    primaryColor: '#18181b',
    secondaryColor: '#27272a',
    accentColor: '#dc2626',
    unlockSourceLabel: 'Compre na Estalagem do Javali Caolho (Bruma-Alta)',
    description: 'Sobretudo escuro de gola alta com broche rubi.',
  },
  {
    id: 'robe_ancestral_relic',
    slot: 'robe',
    name: 'Veste Suprema da Relíquia',
    rarity: 'mythic',
    primaryColor: '#042f2e',
    secondaryColor: '#065f46',
    accentColor: '#fef08a',
    unlockSourceLabel: 'Forje a Varinha das Varinhas (100 Fragmentos)',
    description: 'Regalia mítica reservada apenas aos portadores da Varinha das Varinhas.',
  },

  // === CAPAS & CACHECÓIS ===
  {
    id: 'none_cloak',
    slot: 'cloak_scarf',
    name: 'Sem Capa/Cachecol',
    rarity: 'starter',
    primaryColor: '#334155',
    secondaryColor: '#475569',
    accentColor: '#94a3b8',
    starter: true,
    unlockSourceLabel: 'Disponível desde o início',
    description: 'Ombros livres para máxima agilidade.',
  },
  {
    id: 'house_scarf',
    slot: 'cloak_scarf',
    name: 'Cachecol Listrado da Casa',
    rarity: 'starter',
    primaryColor: '#b91c1c',
    secondaryColor: '#f59e0b',
    accentColor: '#fef3c7',
    starter: true,
    unlockSourceLabel: 'Disponível desde o início',
    description: 'Cachecol aconchegante nas cores oficiais da sua Casa.',
  },
  {
    id: 'cloak_mountain_traveler',
    slot: 'cloak_scarf',
    name: 'Capa de Viajante das Montanhas',
    rarity: 'epic',
    primaryColor: '#14532d',
    secondaryColor: '#166534',
    accentColor: '#d97706',
    unlockSourceLabel: 'Conclua a missão: Encomenda Secreta de Bruma-Alta',
    description: 'Capa espessa forrada de pele para cruzar a neve do vale.',
  },
  {
    id: 'cloak_crimson_gold',
    slot: 'cloak_scarf',
    name: 'Manto de Campeão do Clube',
    rarity: 'legendary',
    primaryColor: '#991b1b',
    secondaryColor: '#7f1d1d',
    accentColor: '#fbbf24',
    unlockSourceLabel: 'Vença um duelo ranqueado no Clube de Duelos',
    description: 'Manto majestoso com fecho dourado que ondula ao caminhar.',
  },
  {
    id: 'scarf_honeymoon_festive',
    slot: 'cloak_scarf',
    name: 'Cachecol Festivo Lua de Mel',
    rarity: 'rare',
    primaryColor: '#db2777',
    secondaryColor: '#fbbf24',
    accentColor: '#fef3c7',
    unlockSourceLabel: 'Compre na Confeitaria Lua de Mel (Bruma-Alta)',
    description: 'Cachecol vibrante em framboesa e ouro com aroma de caramelo.',
  },

  // === AURAS ===
  {
    id: 'none_aura',
    slot: 'aura',
    name: 'Sem Aura',
    rarity: 'starter',
    primaryColor: '#334155',
    secondaryColor: '#475569',
    accentColor: '#94a3b8',
    starter: true,
    unlockSourceLabel: 'Disponível desde o início',
    description: 'Presença discreta sem partículas contínuas.',
  },
  {
    id: 'house_sparks',
    slot: 'aura',
    name: 'Centelhas da Casa',
    rarity: 'starter',
    primaryColor: '#f59e0b',
    secondaryColor: '#38bdf8',
    accentColor: '#fef08a',
    starter: true,
    unlockSourceLabel: 'Disponível desde o início',
    description: 'Pequenas faíscas cintilantes nas cores da sua Casa.',
  },
  {
    id: 'aura_occult_runes',
    slot: 'aura',
    name: 'Aura das Runas Ocultas',
    rarity: 'legendary',
    primaryColor: '#a855f7',
    secondaryColor: '#10b981',
    accentColor: '#e9d5ff',
    unlockSourceLabel: 'Conclua a Missão Secreta • Juramento Oculto',
    description: 'Círculo de runas violetas e esmeraldas orbitando sob seus pés.',
  },
  {
    id: 'aura_ancestral_emerald_gold',
    slot: 'aura',
    name: 'Aura Soberana Esmeralda & Ouro',
    rarity: 'mythic',
    primaryColor: '#10b981',
    secondaryColor: '#fbbf24',
    accentColor: '#fef08a',
    unlockSourceLabel: 'Forje a Varinha das Varinhas (100 Fragmentos)',
    description: 'Resplendor duplo esmeralda e ouro antigo irradiando poder absoluto.',
  },

  // === ACESSÓRIO DESBLOQUEÁVEL ===
  {
    id: 'accessory_brass_monocle',
    slot: 'face_accessory',
    name: 'Monóculo de Artífice',
    rarity: 'rare',
    primaryColor: '#d97706',
    secondaryColor: '#38bdf8',
    accentColor: '#fef08a',
    unlockSourceLabel: 'Compre na Oficina Engrenagem & Runa (Bruma-Alta)',
    description: 'Lente encantada de latão que revela fluxos de mana.',
  },
]

export const STARTER_WARDROBE_IDS: readonly string[] = WARDROBE_CATALOG.filter(i => i.starter).map(i => i.id)

let unlockNoticeSerial = 1

export function getWardrobeItemById(id: string): WardrobeItemDefinition | undefined {
  return WARDROBE_CATALOG.find(i => i.id === id)
}

export function getWardrobeItemsBySlot(slot: WardrobeSlot): WardrobeItemDefinition[] {
  return WARDROBE_CATALOG.filter(i => i.slot === slot)
}

export function toWizardAppearanceFromWardrobe(
  base: WardrobeBaseAppearance,
  meta: { studentName: string; houseId: AcademyHouseId },
): WizardAppearance {
  return {
    studentName: meta.studentName.trim() || 'Aprendiz',
    houseId: meta.houseId,
    skinToneId: base.skinTone,
    hairStyleId: base.hairStyle,
    hairColorId: base.hairColor,
  }
}

export function mergeWizardAppearanceIntoBase(
  base: WardrobeBaseAppearance,
  appearance?: Partial<WizardAppearance> | null,
): WardrobeBaseAppearance {
  if (!appearance) return { ...base }
  return {
    ...base,
    skinTone: isValidSkinToneId(appearance.skinToneId) ? appearance.skinToneId : base.skinTone,
    hairStyle: isValidHairStyleId(appearance.hairStyleId) ? appearance.hairStyleId : base.hairStyle,
    hairColor: isValidHairColorId(appearance.hairColorId) ? appearance.hairColorId : base.hairColor,
  }
}

export function createInitialWardrobeState(appearance?: Partial<WizardAppearance>): WardrobeState {
  const skinTone: WardrobeSkinToneId =
    appearance?.skinToneId && WARDROBE_SKIN_TONES.some(s => s.id === appearance.skinToneId)
      ? (appearance.skinToneId as WardrobeSkinToneId)
      : 'warm'
  const hairStyle: WardrobeHairStyleId =
    appearance?.hairStyleId && WARDROBE_HAIR_STYLES.some(s => s.id === appearance.hairStyleId)
      ? (appearance.hairStyleId as WardrobeHairStyleId)
      : 'short_messy'
  const hairColor: WardrobeHairColorId =
    appearance?.hairColorId && WARDROBE_HAIR_COLORS.some(s => s.id === appearance.hairColorId)
      ? (appearance.hairColorId as WardrobeHairColorId)
      : 'black'

  return {
    base: {
      bodyType: 'male',
      skinTone,
      hairStyle,
      hairColor,
      eyeColor: 'emerald',
      faceAccessory: 'none',
      trimMetal: 'gold',
      expression: 'determined',
    },
    equipped: {
      hat: 'none',
      robe: 'house_uniform',
      cloak_scarf: 'house_scarf',
      aura: 'house_sparks',
    },
    unlockedItemIds: [...STARTER_WARDROBE_IDS],
    purchasedShopIds: [],
    lastUnlockedItem: null,
  }
}

export function normalizeWardrobeState(
  raw?: Partial<WardrobeState> | null,
  fallbackAppearance?: Partial<WizardAppearance>,
): WardrobeState {
  const baseDefault = createInitialWardrobeState(fallbackAppearance)
  if (!raw || typeof raw !== 'object') return baseDefault

  const unlockedSet = new Set<string>(STARTER_WARDROBE_IDS)
  if (Array.isArray(raw.unlockedItemIds)) {
    for (const id of raw.unlockedItemIds) {
      if (typeof id === 'string' && WARDROBE_CATALOG.some(item => item.id === id)) {
        unlockedSet.add(id)
      }
    }
  }

  const rawBase = raw.base
  const base: WardrobeBaseAppearance = {
    bodyType: rawBase?.bodyType === 'female' ? 'female' : 'male',
    skinTone:
      rawBase?.skinTone && WARDROBE_SKIN_TONES.some(s => s.id === rawBase.skinTone)
        ? rawBase.skinTone
        : baseDefault.base.skinTone,
    hairStyle:
      rawBase?.hairStyle && WARDROBE_HAIR_STYLES.some(s => s.id === rawBase.hairStyle)
        ? rawBase.hairStyle
        : baseDefault.base.hairStyle,
    hairColor:
      rawBase?.hairColor && WARDROBE_HAIR_COLORS.some(s => s.id === rawBase.hairColor)
        ? rawBase.hairColor
        : baseDefault.base.hairColor,
    eyeColor:
      rawBase?.eyeColor && WARDROBE_EYE_COLORS.some(s => s.id === rawBase.eyeColor)
        ? rawBase.eyeColor
        : baseDefault.base.eyeColor,
    faceAccessory:
      rawBase?.faceAccessory && FACE_ACCESSORY_OPTIONS.some(s => s.id === rawBase.faceAccessory)
        ? rawBase.faceAccessory
        : 'none',
    trimMetal:
      rawBase?.trimMetal && UNIFORM_TRIM_METALS.some(s => s.id === rawBase.trimMetal)
        ? rawBase.trimMetal
        : 'gold',
    expression:
      rawBase?.expression && FACIAL_EXPRESSIONS.some(s => s.id === rawBase.expression)
        ? rawBase.expression
        : 'determined',
  }

  const pickEquipped = (slot: WardrobeSlot, candidate: unknown, fallback: string): string => {
    if (typeof candidate === 'string' && unlockedSet.has(candidate)) {
      const def = getWardrobeItemById(candidate)
      if (def && def.slot === slot) return candidate
    }
    return fallback
  }

  const purchasedShopIds: VillageShopId[] = []
  if (Array.isArray(raw.purchasedShopIds)) {
    for (const sid of raw.purchasedShopIds) {
      if (
        sid === 'tres_caldeiroes' ||
        sid === 'confeitaria_lua_de_mel' ||
        sid === 'oficina_engrenagem_runa' ||
        sid === 'estalagem_javali_caolho'
      ) {
        if (!purchasedShopIds.includes(sid)) purchasedShopIds.push(sid)
      }
    }
  }

  return {
    base,
    equipped: {
      hat: pickEquipped('hat', raw.equipped?.hat, 'none'),
      robe: pickEquipped('robe', raw.equipped?.robe, 'house_uniform'),
      cloak_scarf: pickEquipped('cloak_scarf', raw.equipped?.cloak_scarf, 'house_scarf'),
      aura: pickEquipped('aura', raw.equipped?.aura, 'house_sparks'),
    },
    unlockedItemIds: [...unlockedSet],
    purchasedShopIds,
    lastUnlockedItem: null,
  }
}

export function unlockWardrobeItem(
  state: WardrobeState,
  itemId: string,
  nowMs = Date.now(),
): { unlockedNow: boolean; item?: WardrobeItemDefinition } {
  const item = getWardrobeItemById(itemId)
  if (!item) return { unlockedNow: false }
  if (state.unlockedItemIds.includes(itemId)) return { unlockedNow: false, item }
  state.unlockedItemIds.push(itemId)
  state.lastUnlockedItem = {
    id: unlockNoticeSerial++,
    itemId: item.id,
    itemName: item.name,
    timestampMs: nowMs,
  }
  return { unlockedNow: true, item }
}

export function equipWardrobeItem(
  state: WardrobeState,
  slot: WardrobeSlot,
  itemId: string,
): { ok: boolean; reason?: string } {
  const item = getWardrobeItemById(itemId)
  if (!item || item.slot !== slot) {
    return { ok: false, reason: 'Item incompatível com este slot.' }
  }
  if (!state.unlockedItemIds.includes(itemId)) {
    return { ok: false, reason: `Bloqueado: ${item.unlockSourceLabel}` }
  }
  state.equipped[slot] = itemId
  return { ok: true }
}

export function updateBaseAppearance(
  state: WardrobeState,
  partial: Partial<WardrobeBaseAppearance>,
): { ok: boolean; reason?: string } {
  if (partial.faceAccessory) {
    const opt = FACE_ACCESSORY_OPTIONS.find(o => o.id === partial.faceAccessory)
    if (opt?.requiredUnlockId && !state.unlockedItemIds.includes(opt.requiredUnlockId)) {
      return { ok: false, reason: `Bloqueado: ${opt.unlockHint}` }
    }
  }
  state.base = { ...state.base, ...partial }
  return { ok: true }
}

export interface WardrobeProgressSnapshot {
  secretTrialCompleted: boolean
  observatoryQuestClaimed: boolean
  brumaOrderQuestClaimed: boolean
  parryOrAlchemistClaimed: boolean
  rankedDuelWins: number
  hasWandOfWands: boolean
  purchasedShopIds: readonly VillageShopId[]
}

/** Verifica conquistas/missões/compras/relíquias do save e desbloqueia automaticamente os visuais correspondentes */
export function syncWardrobeUnlocksFromProgress(
  state: WardrobeState,
  progress: WardrobeProgressSnapshot,
  nowMs = Date.now(),
): WardrobeItemDefinition[] {
  const newlyUnlocked: WardrobeItemDefinition[] = []
  const tryUnlock = (id: string) => {
    const res = unlockWardrobeItem(state, id, nowMs)
    if (res.unlockedNow && res.item) newlyUnlocked.push(res.item)
  }

  if (progress.secretTrialCompleted) {
    tryUnlock('robe_oathbound')
    tryUnlock('aura_occult_runes')
  }
  if (progress.observatoryQuestClaimed) {
    tryUnlock('hat_astral_tiara')
  }
  if (progress.brumaOrderQuestClaimed) {
    tryUnlock('cloak_mountain_traveler')
  }
  if (progress.parryOrAlchemistClaimed) {
    tryUnlock('robe_duelist_apprentice')
  }
  if (progress.rankedDuelWins > 0) {
    tryUnlock('robe_sovereign_duelist')
    tryUnlock('hat_champion_crown')
    tryUnlock('cloak_crimson_gold')
  }
  if (progress.purchasedShopIds.includes('confeitaria_lua_de_mel')) {
    tryUnlock('hat_winter_beanie')
    tryUnlock('scarf_honeymoon_festive')
  }
  if (progress.purchasedShopIds.includes('oficina_engrenagem_runa')) {
    tryUnlock('accessory_brass_monocle')
    tryUnlock('robe_runic_artisan')
  }
  if (progress.purchasedShopIds.includes('estalagem_javali_caolho')) {
    tryUnlock('hat_shadow_hood')
    tryUnlock('robe_shadow_stalker')
  }
  if (progress.hasWandOfWands) {
    tryUnlock('aura_ancestral_emerald_gold')
    tryUnlock('robe_ancestral_relic')
  }

  return newlyUnlocked
}
