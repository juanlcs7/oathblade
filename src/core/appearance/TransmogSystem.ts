import type { RelicGearState, RelicSlotId } from '../progression/RelicAndPowerSystem'
import {
  createEmptySlotDyeChannels,
  hasAnySlotDye,
  isValidDyeId,
  normalizeSlotDyeChannels,
  type DyeChannelId,
  type SlotDyeChannels,
} from './DyeCatalog'
import {
  FACE_ACCESSORY_OPTIONS,
  WARDROBE_CATALOG,
  type WardrobeSlot,
  type WardrobeState,
} from './WardrobeSystem'

export const VISUAL_SLOT_IDS = [
  'hat',
  'face_accessory',
  'neck',
  'shirt',
  'robe',
  'cloak_scarf',
  'legs',
  'boots',
  'gloves',
  'wand',
  'aura',
] as const

export type VisualSlotId = (typeof VISUAL_SLOT_IDS)[number]

export type HairOcclusionRule = 'show_all' | 'clip_top' | 'hide_all'

export interface AppearanceDefinition {
  id: string
  slot: VisualSlotId
  name: string
  starter?: boolean
  dyeable?: boolean
  /** Se true, usa a paleta da Casa como fallback quando não houver tintura manual */
  usesHousePalette?: boolean
  hairRule?: HairOcclusionRule
}

export interface OutfitPreset {
  id: string
  name: string
  overridesBySlot: Partial<Record<VisualSlotId, string | null>>
  hiddenSlots: VisualSlotId[]
  dyesBySlot: Partial<Record<VisualSlotId, SlotDyeChannels>>
}

export interface TransmogState {
  unlockedAppearanceIds: string[]
  overridesBySlot: Partial<Record<VisualSlotId, string | null>>
  hiddenSlots: VisualSlotId[]
  dyesBySlot: Partial<Record<VisualSlotId, SlotDyeChannels>>
  outfitPresets: OutfitPreset[]
}

export const MAX_OUTFIT_PRESETS = 5

/**
 * Roupas básicas obrigatórias preservadas mesmo quando o jogador oculta o slot correspondente,
 * garantindo que o personagem nunca fique nu ao ocultar peças sobrepostas ou básicas.
 */
export const MANDATORY_BASE_CLOTHING_BY_SLOT: Readonly<Partial<Record<VisualSlotId, string>>> = {
  shirt: 'basic_academy_shirt',
  legs: 'basic_academy_legs',
  boots: 'basic_academy_boots',
}

/** Aparência padrão por slot quando não há ocultação, transmog nem item funcional compatível */
export const DEFAULT_VISUAL_APPEARANCE_BY_SLOT: Readonly<Record<VisualSlotId, string | null>> = {
  hat: null,
  face_accessory: null,
  neck: null,
  shirt: 'basic_academy_shirt',
  robe: 'house_uniform',
  cloak_scarf: 'house_scarf',
  legs: 'basic_academy_legs',
  boots: 'basic_academy_boots',
  gloves: null,
  wand: 'wand_visual_default',
  aura: 'house_sparks',
}

/**
 * Mapeamento explícito entre os 4 slots funcionais existentes (RelicGearState)
 * e os slots visuais compatíveis. `runic_ring` não possui slot visual dedicado.
 */
export const RELIC_TO_VISUAL_SLOT_MAP: Readonly<Partial<Record<RelicSlotId, VisualSlotId>>> = {
  wand_focus: 'wand',
  house_cloak: 'cloak_scarf',
  astral_amulet: 'neck',
}

/**
 * Mapeamento explícito dos templates de equipamentos funcionais existentes em RelicAndPowerSystem
 * para IDs de aparência visual compatíveis (sem alterar atributos, raridades ou PC).
 */
export const RELIC_TEMPLATE_TO_APPEARANCE_ID: Readonly<Record<string, string>> = {
  starter_wand_focus: 'wand_visual_default',
  wand_holly_focus: 'wand_visual_holly',
  wand_dragon_heart: 'wand_visual_dragon_heart',
  wand_phoenix_feather: 'wand_visual_phoenix_feather',
  wand_elder_arcane: 'wand_visual_elder_arcane',
  starter_house_cloak: 'house_scarf',
  cloak_velvet_student: 'cloak_visual_velvet_student',
  cloak_moonwoven: 'cloak_visual_moonwoven',
  cloak_auror_guard: 'cloak_visual_auror_guard',
  cloak_invisibility_weave: 'cloak_visual_invisibility_weave',
  starter_astral_amulet: 'neck_visual_glass_amulet',
  amulet_owl_charm: 'neck_visual_owl_charm',
  amulet_astrology_collar: 'neck_visual_astrology_collar',
  amulet_time_turner: 'neck_visual_time_turner',
  amulet_phoenix_heart: 'neck_visual_phoenix_heart',
}

const WARDROBE_SLOTS_SET: ReadonlySet<string> = new Set<WardrobeSlot>(['hat', 'robe', 'cloak_scarf', 'aura'])

function inferHairRule(hatId: string): HairOcclusionRule {
  if (hatId === 'hat_shadow_hood') return 'hide_all'
  if (hatId === 'hat_astral_tiara' || hatId === 'hat_champion_crown' || hatId === 'none') return 'show_all'
  return 'clip_top'
}

const WARDROBE_DERIVED_APPEARANCES: AppearanceDefinition[] = WARDROBE_CATALOG.filter(
  item => item.id !== 'none' && item.id !== 'none_cloak' && item.id !== 'none_aura',
).map(item => ({
  id: item.id,
  slot: item.slot === 'face_accessory' ? 'face_accessory' : item.slot,
  name: item.name,
  starter: item.starter,
  dyeable: item.slot === 'robe' || item.slot === 'cloak_scarf' || item.slot === 'hat',
  usesHousePalette: item.id === 'house_uniform' || item.id === 'house_scarf',
  ...(item.slot === 'hat' ? { hairRule: inferHairRule(item.id) } : {}),
}))

const FACE_ACCESSORY_APPEARANCES: AppearanceDefinition[] = FACE_ACCESSORY_OPTIONS.filter(
  opt => opt.id !== 'none',
).map(opt => ({
  id: `face_${opt.id}`,
  slot: 'face_accessory',
  name: opt.label,
  starter: !opt.requiredUnlockId,
  dyeable: false,
}))

const CORE_MODULAR_APPEARANCES: AppearanceDefinition[] = [
  // Roupas básicas obrigatórias (sempre desbloqueadas)
  {
    id: 'basic_academy_shirt',
    slot: 'shirt',
    name: 'Camisa Escolar Básica',
    starter: true,
    dyeable: true,
    usesHousePalette: true,
  },
  {
    id: 'basic_academy_legs',
    slot: 'legs',
    name: 'Calça Escolar Básica',
    starter: true,
    dyeable: true,
  },
  {
    id: 'basic_academy_boots',
    slot: 'boots',
    name: 'Botas de Aprendiz',
    starter: true,
    dyeable: true,
  },
  // Luvas iniciais opcionais
  {
    id: 'gloves_duelist_leather',
    slot: 'gloves',
    name: 'Luvas de Couro de Aprendiz',
    starter: true,
    dyeable: true,
  },
  // Aparências visuais correspondentes a relíquias funcionais (varinhas, mantos e amuletos)
  { id: 'wand_visual_default', slot: 'wand', name: 'Varinha de Aprendiz', starter: true },
  { id: 'wand_visual_holly', slot: 'wand', name: 'Varinha de Azevinho' },
  { id: 'wand_visual_dragon_heart', slot: 'wand', name: 'Foco de Fibra de Dragão' },
  { id: 'wand_visual_phoenix_feather', slot: 'wand', name: 'Cetro Pena de Fênix' },
  { id: 'wand_visual_elder_arcane', slot: 'wand', name: 'Varinha de Sabugueiro Arcano' },
  { id: 'cloak_visual_velvet_student', slot: 'cloak_scarf', name: 'Manto de Veludo da Academia', dyeable: true, usesHousePalette: true },
  { id: 'cloak_visual_moonwoven', slot: 'cloak_scarf', name: 'Manto Tecido à Lua', dyeable: true },
  { id: 'cloak_visual_auror_guard', slot: 'cloak_scarf', name: 'Capa de Auror de Elite', dyeable: true },
  { id: 'cloak_visual_invisibility_weave', slot: 'cloak_scarf', name: 'Manto das Relíquias Eternas', dyeable: true },
  { id: 'neck_visual_glass_amulet', slot: 'neck', name: 'Amuleto de Vidro', starter: true },
  { id: 'neck_visual_owl_charm', slot: 'neck', name: 'Talismã da Coruja' },
  { id: 'neck_visual_astrology_collar', slot: 'neck', name: 'Colar de Astrologia' },
  { id: 'neck_visual_time_turner', slot: 'neck', name: 'Vira-Tempo Encantado' },
  { id: 'neck_visual_phoenix_heart', slot: 'neck', name: 'Amuleto da Fênix' },
]

export const APPEARANCE_CATALOG: readonly AppearanceDefinition[] = [
  ...WARDROBE_DERIVED_APPEARANCES,
  ...FACE_ACCESSORY_APPEARANCES,
  ...CORE_MODULAR_APPEARANCES,
]

const APPEARANCE_BY_ID: ReadonlyMap<string, AppearanceDefinition> = new Map(
  APPEARANCE_CATALOG.map(def => [def.id, def]),
)

export const STARTER_APPEARANCE_IDS: readonly string[] = APPEARANCE_CATALOG.filter(a => a.starter).map(a => a.id)

export function isValidVisualSlotId(value: unknown): value is VisualSlotId {
  return typeof value === 'string' && (VISUAL_SLOT_IDS as readonly string[]).includes(value)
}

export function getAppearanceById(appearanceId: string | null | undefined): AppearanceDefinition | undefined {
  if (!appearanceId) return undefined
  return APPEARANCE_BY_ID.get(appearanceId)
}

export function getAppearancesBySlot(slot: VisualSlotId): AppearanceDefinition[] {
  return APPEARANCE_CATALOG.filter(def => def.slot === slot)
}

function normalizeHiddenSlots(raw: unknown): VisualSlotId[] {
  if (!Array.isArray(raw)) return []
  const set = new Set<VisualSlotId>()
  for (const item of raw) {
    if (isValidVisualSlotId(item)) set.add(item)
  }
  return VISUAL_SLOT_IDS.filter(slot => set.has(slot))
}

export function createInitialTransmogState(wardrobe?: WardrobeState): TransmogState {
  const unlocked = new Set<string>(STARTER_APPEARANCE_IDS)
  const overridesBySlot: Partial<Record<VisualSlotId, string | null>> = {}

  if (wardrobe) {
    syncWardrobeUnlockedIntoSet(wardrobe, unlocked)
    applyWardrobeEquippedIntoTransmog(wardrobe, unlocked, overridesBySlot)
  }

  return {
    unlockedAppearanceIds: [...unlocked],
    overridesBySlot,
    hiddenSlots: [],
    dyesBySlot: {},
    outfitPresets: [],
  }
}

function syncWardrobeUnlockedIntoSet(wardrobe: WardrobeState, unlocked: Set<string>): void {
  for (const id of wardrobe.unlockedItemIds) {
    if (APPEARANCE_BY_ID.has(id)) unlocked.add(id)
  }
  // Desbloqueia acessórios faciais cujos pré-requisitos já estão liberados no guarda-roupa
  for (const opt of FACE_ACCESSORY_OPTIONS) {
    if (opt.id === 'none') continue
    if (!opt.requiredUnlockId || wardrobe.unlockedItemIds.includes(opt.requiredUnlockId)) {
      unlocked.add(`face_${opt.id}`)
    }
  }
}

function applyWardrobeEquippedIntoTransmog(
  wardrobe: WardrobeState,
  unlocked: ReadonlySet<string>,
  overridesBySlot: Partial<Record<VisualSlotId, string | null>>,
): void {
  const slots: WardrobeSlot[] = ['hat', 'robe', 'cloak_scarf', 'aura']
  for (const slot of slots) {
    const equippedId = wardrobe.equipped[slot]
    if (
      equippedId &&
      equippedId !== 'none' &&
      equippedId !== 'none_cloak' &&
      equippedId !== 'none_aura' &&
      unlocked.has(equippedId)
    ) {
      const def = APPEARANCE_BY_ID.get(equippedId)
      if (def && def.slot === slot && overridesBySlot[slot] === undefined) {
        overridesBySlot[slot] = equippedId
      }
    }
  }
  if (wardrobe.base.faceAccessory && wardrobe.base.faceAccessory !== 'none') {
    const faceId = `face_${wardrobe.base.faceAccessory}`
    if (unlocked.has(faceId) && overridesBySlot.face_accessory === undefined) {
      overridesBySlot.face_accessory = faceId
    }
  }
}

export function syncTransmogFromWardrobe(state: TransmogState, wardrobe: WardrobeState): void {
  const unlocked = new Set<string>(state.unlockedAppearanceIds)
  for (const starter of STARTER_APPEARANCE_IDS) unlocked.add(starter)
  syncWardrobeUnlockedIntoSet(wardrobe, unlocked)
  state.unlockedAppearanceIds = [...unlocked]
}

export function syncTransmogFromRelicGear(state: TransmogState, relicGear: RelicGearState): void {
  for (const slotId of Object.keys(RELIC_TO_VISUAL_SLOT_MAP) as RelicSlotId[]) {
    const equipped = relicGear.equippedItems[slotId]
    if (equipped) {
      const appId = RELIC_TEMPLATE_TO_APPEARANCE_ID[equipped.templateId]
      if (appId) unlockAppearance(state, appId)
    }
  }
  for (const item of relicGear.inventory.items) {
    const appId = RELIC_TEMPLATE_TO_APPEARANCE_ID[item.templateId]
    if (appId) unlockAppearance(state, appId)
  }
}

export function normalizeTransmogState(
  raw?: Partial<TransmogState> | null,
  wardrobe?: WardrobeState,
): TransmogState {
  if (!raw || typeof raw !== 'object') {
    return createInitialTransmogState(wardrobe)
  }

  const unlocked = new Set<string>(STARTER_APPEARANCE_IDS)
  if (Array.isArray(raw.unlockedAppearanceIds)) {
    for (const id of raw.unlockedAppearanceIds) {
      if (typeof id === 'string' && APPEARANCE_BY_ID.has(id)) {
        unlocked.add(id)
      }
    }
  }
  if (wardrobe) {
    syncWardrobeUnlockedIntoSet(wardrobe, unlocked)
  }

  const overridesBySlot: Partial<Record<VisualSlotId, string | null>> = {}
  if (raw.overridesBySlot && typeof raw.overridesBySlot === 'object') {
    for (const slot of VISUAL_SLOT_IDS) {
      const candidate = raw.overridesBySlot[slot]
      if (candidate === null) {
        overridesBySlot[slot] = null
      } else if (typeof candidate === 'string' && unlocked.has(candidate)) {
        const def = APPEARANCE_BY_ID.get(candidate)
        if (def && def.slot === slot) {
          overridesBySlot[slot] = candidate
        }
      }
    }
  }

  const hiddenSlots = normalizeHiddenSlots(raw.hiddenSlots)

  const dyesBySlot: Partial<Record<VisualSlotId, SlotDyeChannels>> = {}
  if (raw.dyesBySlot && typeof raw.dyesBySlot === 'object') {
    for (const slot of VISUAL_SLOT_IDS) {
      const normalized = normalizeSlotDyeChannels(raw.dyesBySlot[slot])
      if (hasAnySlotDye(normalized)) {
        dyesBySlot[slot] = normalized
      }
    }
  }

  const outfitPresets: OutfitPreset[] = []
  if (Array.isArray(raw.outfitPresets)) {
    const usedIds = new Set<string>()
    for (const rawPreset of raw.outfitPresets) {
      if (outfitPresets.length >= MAX_OUTFIT_PRESETS) break
      if (!rawPreset || typeof rawPreset !== 'object') continue
      const id =
        typeof rawPreset.id === 'string' && rawPreset.id.trim().length > 0
          ? rawPreset.id.trim().slice(0, 40)
          : `preset_${outfitPresets.length + 1}`
      if (usedIds.has(id)) continue
      usedIds.add(id)

      const name =
        typeof rawPreset.name === 'string' && rawPreset.name.trim().length > 0
          ? rawPreset.name.trim().slice(0, 32)
          : `Traje ${outfitPresets.length + 1}`

      const presetOverrides: Partial<Record<VisualSlotId, string | null>> = {}
      if (rawPreset.overridesBySlot && typeof rawPreset.overridesBySlot === 'object') {
        for (const slot of VISUAL_SLOT_IDS) {
          const val = rawPreset.overridesBySlot[slot]
          if (val === null) {
            presetOverrides[slot] = null
          } else if (typeof val === 'string') {
            const def = APPEARANCE_BY_ID.get(val)
            if (def && def.slot === slot) {
              presetOverrides[slot] = val
            }
          }
        }
      }

      const presetDyes: Partial<Record<VisualSlotId, SlotDyeChannels>> = {}
      if (rawPreset.dyesBySlot && typeof rawPreset.dyesBySlot === 'object') {
        for (const slot of VISUAL_SLOT_IDS) {
          const normalized = normalizeSlotDyeChannels(rawPreset.dyesBySlot[slot])
          if (hasAnySlotDye(normalized)) {
            presetDyes[slot] = normalized
          }
        }
      }

      outfitPresets.push({
        id,
        name,
        overridesBySlot: presetOverrides,
        hiddenSlots: normalizeHiddenSlots(rawPreset.hiddenSlots),
        dyesBySlot: presetDyes,
      })
    }
  }

  return {
    unlockedAppearanceIds: [...unlocked],
    overridesBySlot,
    hiddenSlots,
    dyesBySlot,
    outfitPresets,
  }
}

export function cloneTransmogState(state: TransmogState): TransmogState {
  const dyesBySlot: Partial<Record<VisualSlotId, SlotDyeChannels>> = {}
  for (const slot of VISUAL_SLOT_IDS) {
    const d = state.dyesBySlot[slot]
    if (d) dyesBySlot[slot] = { ...d }
  }
  return {
    unlockedAppearanceIds: [...state.unlockedAppearanceIds],
    overridesBySlot: { ...state.overridesBySlot },
    hiddenSlots: [...state.hiddenSlots],
    dyesBySlot,
    outfitPresets: state.outfitPresets.map(p => {
      const pDyes: Partial<Record<VisualSlotId, SlotDyeChannels>> = {}
      for (const slot of VISUAL_SLOT_IDS) {
        const d = p.dyesBySlot[slot]
        if (d) pDyes[slot] = { ...d }
      }
      return {
        id: p.id,
        name: p.name,
        overridesBySlot: { ...p.overridesBySlot },
        hiddenSlots: [...p.hiddenSlots],
        dyesBySlot: pDyes,
      }
    }),
  }
}

// === OPERAÇÕES DE TRANSMOG ===

export function isAppearanceUnlocked(state: TransmogState, appearanceId: string): boolean {
  return state.unlockedAppearanceIds.includes(appearanceId)
}

export function unlockAppearance(
  state: TransmogState,
  appearanceId: string,
): { ok: boolean; unlockedNow: boolean; reason?: string } {
  if (!APPEARANCE_BY_ID.has(appearanceId)) {
    return { ok: false, unlockedNow: false, reason: `Aparência inexistente: ${appearanceId}.` }
  }
  if (state.unlockedAppearanceIds.includes(appearanceId)) {
    return { ok: true, unlockedNow: false }
  }
  state.unlockedAppearanceIds.push(appearanceId)
  return { ok: true, unlockedNow: true }
}

export function applyCosmeticOverride(
  state: TransmogState,
  slot: VisualSlotId,
  appearanceId: string,
): { ok: boolean; reason?: string } {
  const def = APPEARANCE_BY_ID.get(appearanceId)
  if (!def) {
    return { ok: false, reason: `Aparência inexistente: ${appearanceId}.` }
  }
  if (def.slot !== slot) {
    return { ok: false, reason: `Aparência '${appearanceId}' é incompatível com o slot '${slot}'.` }
  }
  if (!state.unlockedAppearanceIds.includes(appearanceId)) {
    return { ok: false, reason: `Aparência bloqueada: ${def.name}.` }
  }
  state.overridesBySlot[slot] = appearanceId
  // Ao aplicar explicitamente uma aparência no slot, reexibe o slot se estivesse oculto
  state.hiddenSlots = state.hiddenSlots.filter(s => s !== slot)
  return { ok: true }
}

export function removeCosmeticOverride(state: TransmogState, slot: VisualSlotId): { ok: boolean } {
  delete state.overridesBySlot[slot]
  return { ok: true }
}

export function hideVisualEquipment(state: TransmogState, slot: VisualSlotId): { ok: boolean } {
  if (!state.hiddenSlots.includes(slot)) {
    state.hiddenSlots = VISUAL_SLOT_IDS.filter(s => s === slot || state.hiddenSlots.includes(s))
  }
  return { ok: true }
}

export function showVisualEquipment(state: TransmogState, slot: VisualSlotId): { ok: boolean } {
  state.hiddenSlots = state.hiddenSlots.filter(s => s !== slot)
  return { ok: true }
}

export function setSlotDyeChannel(
  state: TransmogState,
  slot: VisualSlotId,
  channel: DyeChannelId,
  dyeId: string | null,
): { ok: boolean; reason?: string } {
  if (dyeId !== null && !isValidDyeId(dyeId)) {
    return { ok: false, reason: `Tintura inexistente: ${dyeId}.` }
  }
  const current = state.dyesBySlot[slot]
    ? { ...state.dyesBySlot[slot] }
    : createEmptySlotDyeChannels()
  current[channel] = dyeId
  if (hasAnySlotDye(current)) {
    state.dyesBySlot[slot] = current
  } else {
    delete state.dyesBySlot[slot]
  }
  return { ok: true }
}

export function clearSlotDyes(state: TransmogState, slot: VisualSlotId): { ok: boolean } {
  delete state.dyesBySlot[slot]
  return { ok: true }
}

export function restoreDefaultAppearance(state: TransmogState): { ok: boolean } {
  state.overridesBySlot = {}
  state.hiddenSlots = []
  state.dyesBySlot = {}
  return { ok: true }
}

/**
 * Consulta a aparência visual final de um slot seguindo estritamente a ordem de prioridade:
 * 1. Slot oculto (preservando roupas básicas obrigatórias em shirt / legs / boots).
 * 2. Aparência cosmética selecionada (override válido e desbloqueado).
 * 3. Aparência do equipamento funcional compatível.
 * 4. Aparência padrão do slot.
 */
export function resolveFinalSlotAppearance(
  slot: VisualSlotId,
  transmog: TransmogState,
  functionalAppearanceId?: string | null,
  defaultOverrideId?: string | null,
): string | null {
  // 1. Slot oculto -> preserva roupas básicas obrigatórias (nunca deixa nu)
  if (transmog.hiddenSlots.includes(slot)) {
    return MANDATORY_BASE_CLOTHING_BY_SLOT[slot] ?? null
  }

  // 2. Aparência cosmética selecionada (transmog override)
  const cosmeticId = transmog.overridesBySlot[slot]
  if (typeof cosmeticId === 'string' && transmog.unlockedAppearanceIds.includes(cosmeticId)) {
    const def = APPEARANCE_BY_ID.get(cosmeticId)
    if (def && def.slot === slot) {
      return cosmeticId
    }
  }

  // 3. Aparência do equipamento funcional compatível
  if (typeof functionalAppearanceId === 'string') {
    const def = APPEARANCE_BY_ID.get(functionalAppearanceId)
    if (def && def.slot === slot) {
      return functionalAppearanceId
    }
  }

  // 4. Aparência padrão
  if (typeof defaultOverrideId === 'string') {
    const def = APPEARANCE_BY_ID.get(defaultOverrideId)
    if (def && def.slot === slot) {
      return defaultOverrideId
    }
  }
  return DEFAULT_VISUAL_APPEARANCE_BY_SLOT[slot]
}

/** Resolve o ID de aparência visual correspondente ao equipamento funcional equipado no slot compatível */
export function resolveFunctionalSlotAppearanceId(
  slot: VisualSlotId,
  relicGear?: RelicGearState | null,
): string | null {
  if (!relicGear) return null
  for (const [relicSlot, visualSlot] of Object.entries(RELIC_TO_VISUAL_SLOT_MAP) as Array<
    [RelicSlotId, VisualSlotId]
  >) {
    if (visualSlot !== slot) continue
    const item = relicGear.equippedItems[relicSlot]
    if (!item) return null
    const mapped = RELIC_TEMPLATE_TO_APPEARANCE_ID[item.templateId]
    if (mapped && APPEARANCE_BY_ID.get(mapped)?.slot === slot) {
      return mapped
    }
  }
  return null
}

/** Mantém o TransmogState sincronizado quando o jogador usa o guarda-roupa legado (`equipWardrobeItem`) */
export function syncWardrobeSlotEquipToTransmog(
  state: TransmogState,
  slot: WardrobeSlot,
  itemId: string,
): void {
  if (!WARDROBE_SLOTS_SET.has(slot)) return
  if (itemId === 'none' || itemId === 'none_cloak' || itemId === 'none_aura') {
    delete state.overridesBySlot[slot]
    hideVisualEquipment(state, slot)
    return
  }
  unlockAppearance(state, itemId)
  applyCosmeticOverride(state, slot, itemId)
}

// === PRESETS DE APARÊNCIA (MÁX. 5) ===

export function saveOutfitPreset(
  state: TransmogState,
  name: string,
  presetId?: string,
): { ok: boolean; preset?: OutfitPreset; reason?: string } {
  const cleanName = name.trim().slice(0, 32)
  if (!cleanName) {
    return { ok: false, reason: 'Informe um nome válido para o preset.' }
  }

  const targetId = presetId?.trim() || `preset_${Date.now()}_${state.outfitPresets.length + 1}`
  const existingIdx = state.outfitPresets.findIndex(p => p.id === targetId)

  if (existingIdx < 0 && state.outfitPresets.length >= MAX_OUTFIT_PRESETS) {
    return { ok: false, reason: `Limite máximo de ${MAX_OUTFIT_PRESETS} presets atingido.` }
  }

  const dyesCopy: Partial<Record<VisualSlotId, SlotDyeChannels>> = {}
  for (const slot of VISUAL_SLOT_IDS) {
    const d = state.dyesBySlot[slot]
    if (d && hasAnySlotDye(d)) dyesCopy[slot] = { ...d }
  }

  const preset: OutfitPreset = {
    id: targetId,
    name: cleanName,
    overridesBySlot: { ...state.overridesBySlot },
    hiddenSlots: [...state.hiddenSlots],
    dyesBySlot: dyesCopy,
  }

  if (existingIdx >= 0) {
    state.outfitPresets[existingIdx] = preset
  } else {
    state.outfitPresets.push(preset)
  }

  return { ok: true, preset }
}

export function loadOutfitPreset(
  state: TransmogState,
  presetId: string,
): { ok: boolean; skippedSlots: VisualSlotId[]; reason?: string } {
  const preset = state.outfitPresets.find(p => p.id === presetId)
  if (!preset) {
    return { ok: false, skippedSlots: [], reason: `Preset não encontrado: ${presetId}.` }
  }

  const nextOverrides: Partial<Record<VisualSlotId, string | null>> = {}
  const skippedSlots: VisualSlotId[] = []

  for (const slot of VISUAL_SLOT_IDS) {
    const itemId = preset.overridesBySlot[slot]
    if (itemId === undefined) continue
    if (itemId === null) {
      nextOverrides[slot] = null
      continue
    }
    const def = APPEARANCE_BY_ID.get(itemId)
    if (def && def.slot === slot && state.unlockedAppearanceIds.includes(itemId)) {
      nextOverrides[slot] = itemId
    } else {
      // Fallback seguro: ignora item bloqueado ou inválido sem corromper o estado
      skippedSlots.push(slot)
    }
  }

  const nextDyes: Partial<Record<VisualSlotId, SlotDyeChannels>> = {}
  for (const slot of VISUAL_SLOT_IDS) {
    const normalized = normalizeSlotDyeChannels(preset.dyesBySlot[slot])
    if (hasAnySlotDye(normalized)) {
      nextDyes[slot] = normalized
    }
  }

  state.overridesBySlot = nextOverrides
  state.hiddenSlots = normalizeHiddenSlots(preset.hiddenSlots)
  state.dyesBySlot = nextDyes

  return { ok: true, skippedSlots }
}

export function deleteOutfitPreset(state: TransmogState, presetId: string): { ok: boolean; reason?: string } {
  const idx = state.outfitPresets.findIndex(p => p.id === presetId)
  if (idx < 0) {
    return { ok: false, reason: `Preset não encontrado: ${presetId}.` }
  }
  state.outfitPresets.splice(idx, 1)
  return { ok: true }
}
