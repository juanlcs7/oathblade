import type { WizardState } from '../entities/Wizard'
import type { ResourceWallet } from '../inventory/ResourceTypes'
import type { SpellMasteryMap } from '../spells/SpellMasterySystem'
import { computeEquippedWandEffects } from '../wand/WandCalculator'
import type { EquippedWandState } from '../wand/WandTypes'
import { computeWizardStats } from './StatsCalculator'
import type { AttributeValues } from './StatsTypes'
import { computeWandStats, type WandState } from './WandSystem'

export type RelicSlotId = 'wand_focus' | 'house_cloak' | 'runic_ring' | 'astral_amulet'
export type GemType = 'ruby' | 'sapphire' | 'topaz' | 'emerald'
export type EquipmentRarity = 'common' | 'rare' | 'epic' | 'legendary' | 'mythic'

export const RELIC_SLOT_IDS: readonly RelicSlotId[] = [
  'wand_focus',
  'house_cloak',
  'runic_ring',
  'astral_amulet',
]

export const GEM_TYPES: readonly GemType[] = ['ruby', 'sapphire', 'topaz', 'emerald']
export const EQUIPMENT_RARITIES: readonly EquipmentRarity[] = ['common', 'rare', 'epic', 'legendary', 'mythic']

export const MAX_RELIC_LEVEL = 15
export const MAX_ENHANCE_LEVEL = 15
export const MAX_GEM_TIER = 5
export const PC_PER_GEM_TIER = 35
export const PC_PER_RELIC_LEVEL_STEP = 28
export const PC_PER_SPELL_MASTERY_STEP = 25
export const PC_PER_ACADEMY_RANK = 45

export const SLOTS_PER_INVENTORY_PAGE = 16
export const MAX_INVENTORY_PAGES = 4
export const TOTAL_INVENTORY_SLOTS = MAX_INVENTORY_PAGES * SLOTS_PER_INVENTORY_PAGE
export const INVENTORY_PAGE_UNLOCK_COSTS: Readonly<Record<number, number>> = {
  2: 60,
  3: 120,
  4: 200,
}
export const SUMMON_COINS_COST = 180
export const SUMMON_PATRONOS_COST = 45

export interface SocketedGem {
  type: GemType
  tier: number
}

export interface EquipmentStats {
  attack: number
  maxHp: number
  maxMagic: number
  defense: number
  stability: number
}

export interface EquipmentTemplate {
  templateId: string
  name: string
  slot: RelicSlotId
  rarity: EquipmentRarity
  baseStats: EquipmentStats
}

export interface EquipmentItemInstance {
  uid: string
  templateId: string
  name: string
  slot: RelicSlotId
  rarity: EquipmentRarity
  enhanceLevel: number
  baseStats: EquipmentStats
  socketedGem: SocketedGem | null
}

export interface InventoryState {
  unlockedPages: number
  slots: (EquipmentItemInstance | null)[]
  /** Espelho compacto dos itens ocupados para retrocompatibilidade de leitura */
  items: EquipmentItemInstance[]
  nextItemUid: number
}

export interface RelicSlotState {
  slotId: RelicSlotId
  level: number
  socketedGem: SocketedGem | null
}

export interface RelicGearState {
  slots: Record<RelicSlotId, RelicSlotState>
  equippedItems: Record<RelicSlotId, EquipmentItemInstance | null>
  inventory: InventoryState
  gemBag: Record<string, number>
}

export interface RelicSlotMetadata {
  id: RelicSlotId
  name: string
  shortName: string
  description: string
  perLevelSummary: string
}

export interface GemMetadata {
  type: GemType
  name: string
  color: string
  accentColor: string
  perTierSummary: string
}

export interface EquipmentRarityMetadata {
  rarity: EquipmentRarity
  label: string
  color: string
  bgTint: string
  statMultiplier: number
  pcBonus: number
  dismantleCoins: number
  dismantleMaterials: number
}

export interface RelicUpgradeCost {
  coins: number
  refineMaterials: number
}

export interface RelicAndGemBonuses {
  attributes: AttributeValues
  stabilityBonus: number
  cooldownReduction: number
  relicGearPc: number
  socketedGemsPc: number
}

export type PowerTierId =
  | 'arcane_initiate'
  | 'academy_duelist'
  | 'elite_guardian'
  | 'elemental_grandmaster'
  | 'hogwarts_sovereign'

export interface PowerTierInfo {
  id: PowerTierId
  index: number
  title: string
  color: string
  minPc: number
  nextMinPc: number | null
}

export interface CombatPowerBreakdown {
  attributesPc: number
  wandAndMasteryPc: number
  relicGearPc: number
  socketedGemsPc: number
  academyRankPc: number
  totalPc: number
  tier: PowerTierInfo
  nextTier: PowerTierInfo | null
  progressToNextTier: number
}

export interface PowerSurgeEvent {
  id: number
  previousPc: number
  newPc: number
  delta: number
  reason: string
  timestampMs: number
}

export const EQUIPMENT_RARITY_META: Record<EquipmentRarity, EquipmentRarityMetadata> = {
  common: {
    rarity: 'common',
    label: 'Comum',
    color: '#94a3b8',
    bgTint: 'rgba(148, 163, 184, 0.14)',
    statMultiplier: 1.0,
    pcBonus: 0,
    dismantleCoins: 45,
    dismantleMaterials: 2,
  },
  rare: {
    rarity: 'rare',
    label: 'Raro',
    color: '#38bdf8',
    bgTint: 'rgba(56, 189, 248, 0.16)',
    statMultiplier: 1.2,
    pcBonus: 35,
    dismantleCoins: 95,
    dismantleMaterials: 4,
  },
  epic: {
    rarity: 'epic',
    label: 'Épico',
    color: '#a855f7',
    bgTint: 'rgba(168, 85, 247, 0.18)',
    statMultiplier: 1.45,
    pcBonus: 75,
    dismantleCoins: 180,
    dismantleMaterials: 7,
  },
  legendary: {
    rarity: 'legendary',
    label: 'Lendário',
    color: '#f59e0b',
    bgTint: 'rgba(245, 158, 11, 0.2)',
    statMultiplier: 1.75,
    pcBonus: 130,
    dismantleCoins: 320,
    dismantleMaterials: 12,
  },
  mythic: {
    rarity: 'mythic',
    label: 'Mítico',
    color: '#ef4444',
    bgTint: 'rgba(239, 68, 68, 0.22)',
    statMultiplier: 2.1,
    pcBonus: 210,
    dismantleCoins: 520,
    dismantleMaterials: 18,
  },
}

export const RELIC_SLOT_CATALOG: Record<RelicSlotId, RelicSlotMetadata> = {
  wand_focus: {
    id: 'wand_focus',
    name: 'Foco da Varinha',
    shortName: 'Varinha',
    description: 'Canalizador arcano que amplia o poder ofensivo e o fluxo de magia.',
    perLevelSummary: '+4 Ataque · +4 Magia por nível',
  },
  house_cloak: {
    id: 'house_cloak',
    name: 'Manto da Casa',
    shortName: 'Manto',
    description: 'Tecido encantado com o brasão da Casa que fortalece vitalidade e guarda.',
    perLevelSummary: '+14 Vida · +2 Defesa por nível',
  },
  runic_ring: {
    id: 'runic_ring',
    name: 'Anel Rúnico',
    shortName: 'Anel',
    description: 'Selo de prata gravado com runas de ressonância arcana.',
    perLevelSummary: '+8 Magia · +2 Ataque por nível',
  },
  astral_amulet: {
    id: 'astral_amulet',
    name: 'Amuleto Astral',
    shortName: 'Amuleto',
    description: 'Talismã estelar que estabiliza a postura e protege o corpo em duelos.',
    perLevelSummary: '+10 Estabilidade · +10 Vida por nível',
  },
}

export const STARTER_EQUIPMENT_TEMPLATES: Record<RelicSlotId, EquipmentTemplate> = {
  wand_focus: {
    templateId: 'starter_wand_focus',
    name: 'Foco de Aprendiz',
    slot: 'wand_focus',
    rarity: 'common',
    baseStats: { attack: 0, maxHp: 0, maxMagic: 0, defense: 0, stability: 0 },
  },
  house_cloak: {
    templateId: 'starter_house_cloak',
    name: 'Manto Escolar Comum',
    slot: 'house_cloak',
    rarity: 'common',
    baseStats: { attack: 0, maxHp: 0, maxMagic: 0, defense: 0, stability: 0 },
  },
  runic_ring: {
    templateId: 'starter_runic_ring',
    name: 'Anel de Estanho',
    slot: 'runic_ring',
    rarity: 'common',
    baseStats: { attack: 0, maxHp: 0, maxMagic: 0, defense: 0, stability: 0 },
  },
  astral_amulet: {
    templateId: 'starter_astral_amulet',
    name: 'Amuleto de Vidro',
    slot: 'astral_amulet',
    rarity: 'common',
    baseStats: { attack: 0, maxHp: 0, maxMagic: 0, defense: 0, stability: 0 },
  },
}

export const EQUIPMENT_TEMPLATES: readonly EquipmentTemplate[] = [
  // 4 Focos de Varinha
  {
    templateId: 'wand_holly_focus',
    name: 'Varinha de Azevinho',
    slot: 'wand_focus',
    rarity: 'rare',
    baseStats: { attack: 8, maxHp: 0, maxMagic: 12, defense: 0, stability: 0 },
  },
  {
    templateId: 'wand_dragon_heart',
    name: 'Foco de Fibra de Dragão',
    slot: 'wand_focus',
    rarity: 'epic',
    baseStats: { attack: 14, maxHp: 10, maxMagic: 20, defense: 0, stability: 4 },
  },
  {
    templateId: 'wand_phoenix_feather',
    name: 'Cetro Pena de Fênix',
    slot: 'wand_focus',
    rarity: 'legendary',
    baseStats: { attack: 21, maxHp: 18, maxMagic: 28, defense: 2, stability: 8 },
  },
  {
    templateId: 'wand_elder_arcane',
    name: 'Varinha de Sabugueiro Arcano',
    slot: 'wand_focus',
    rarity: 'mythic',
    baseStats: { attack: 30, maxHp: 28, maxMagic: 36, defense: 4, stability: 12 },
  },
  // 4 Mantos da Casa
  {
    templateId: 'cloak_velvet_student',
    name: 'Manto de Veludo da Academia',
    slot: 'house_cloak',
    rarity: 'common',
    baseStats: { attack: 0, maxHp: 18, maxMagic: 6, defense: 3, stability: 4 },
  },
  {
    templateId: 'cloak_moonwoven',
    name: 'Manto Tecido à Lua',
    slot: 'house_cloak',
    rarity: 'rare',
    baseStats: { attack: 2, maxHp: 32, maxMagic: 12, defense: 6, stability: 8 },
  },
  {
    templateId: 'cloak_auror_guard',
    name: 'Capa de Auror de Elite',
    slot: 'house_cloak',
    rarity: 'epic',
    baseStats: { attack: 5, maxHp: 52, maxMagic: 18, defense: 10, stability: 14 },
  },
  {
    templateId: 'cloak_invisibility_weave',
    name: 'Manto das Relíquias Eternas',
    slot: 'house_cloak',
    rarity: 'legendary',
    baseStats: { attack: 9, maxHp: 78, maxMagic: 26, defense: 15, stability: 22 },
  },
  // 4 Anéis Rúnicos
  {
    templateId: 'ring_silver_sigil',
    name: 'Anel Rúnico de Prata',
    slot: 'runic_ring',
    rarity: 'rare',
    baseStats: { attack: 6, maxHp: 10, maxMagic: 16, defense: 2, stability: 4 },
  },
  {
    templateId: 'ring_basilisk_fang',
    name: 'Anel do Basilisco',
    slot: 'runic_ring',
    rarity: 'epic',
    baseStats: { attack: 12, maxHp: 18, maxMagic: 24, defense: 4, stability: 8 },
  },
  {
    templateId: 'ring_founders_oath',
    name: 'Selo dos Fundadores',
    slot: 'runic_ring',
    rarity: 'legendary',
    baseStats: { attack: 18, maxHp: 30, maxMagic: 34, defense: 7, stability: 12 },
  },
  {
    templateId: 'ring_resurrection_stone',
    name: 'Anel da Pedra Astral',
    slot: 'runic_ring',
    rarity: 'mythic',
    baseStats: { attack: 25, maxHp: 44, maxMagic: 46, defense: 10, stability: 16 },
  },
  // 4 Amuletos Astrais
  {
    templateId: 'amulet_owl_charm',
    name: 'Talismã da Coruja',
    slot: 'astral_amulet',
    rarity: 'common',
    baseStats: { attack: 2, maxHp: 16, maxMagic: 8, defense: 2, stability: 10 },
  },
  {
    templateId: 'amulet_astrology_collar',
    name: 'Colar de Astrologia',
    slot: 'astral_amulet',
    rarity: 'rare',
    baseStats: { attack: 4, maxHp: 28, maxMagic: 18, defense: 4, stability: 16 },
  },
  {
    templateId: 'amulet_time_turner',
    name: 'Vira-Tempo Encantado',
    slot: 'astral_amulet',
    rarity: 'epic',
    baseStats: { attack: 8, maxHp: 44, maxMagic: 28, defense: 7, stability: 24 },
  },
  {
    templateId: 'amulet_phoenix_heart',
    name: 'Amuleto da Fênix',
    slot: 'astral_amulet',
    rarity: 'legendary',
    baseStats: { attack: 14, maxHp: 68, maxMagic: 38, defense: 11, stability: 34 },
  },
]

export const GEM_CATALOG: Record<GemType, GemMetadata> = {
  ruby: {
    type: 'ruby',
    name: 'Rubi Ígneo',
    color: '#ef4444',
    accentColor: '#fca5a5',
    perTierSummary: '+6 Ataque · +35 PC / Nv',
  },
  sapphire: {
    type: 'sapphire',
    name: 'Safira Astral',
    color: '#38bdf8',
    accentColor: '#bae6fd',
    perTierSummary: '+10 Magia · -2% Recarga · +35 PC / Nv',
  },
  topaz: {
    type: 'topaz',
    name: 'Topázio de Guarda',
    color: '#f59e0b',
    accentColor: '#fde68a',
    perTierSummary: '+12 Estabilidade · +4 Defesa · +35 PC / Nv',
  },
  emerald: {
    type: 'emerald',
    name: 'Esmeralda Vital',
    color: '#10b981',
    accentColor: '#a7f3d0',
    perTierSummary: '+18 Vida Máx. · +35 PC / Nv',
  },
}

export const POWER_TIERS: readonly PowerTierInfo[] = [
  {
    id: 'arcane_initiate',
    index: 0,
    title: 'Iniciado Arcano',
    color: '#94a3b8',
    minPc: 0,
    nextMinPc: 700,
  },
  {
    id: 'academy_duelist',
    index: 1,
    title: 'Duelista da Academia',
    color: '#38bdf8',
    minPc: 700,
    nextMinPc: 1200,
  },
  {
    id: 'elite_guardian',
    index: 2,
    title: 'Guardião de Elite',
    color: '#a855f7',
    minPc: 1200,
    nextMinPc: 1800,
  },
  {
    id: 'elemental_grandmaster',
    index: 3,
    title: 'Grão-Mestre Elemental',
    color: '#f59e0b',
    minPc: 1800,
    nextMinPc: 2600,
  },
  {
    id: 'hogwarts_sovereign',
    index: 4,
    title: 'Soberano de Hogwarts',
    color: '#ef4444',
    minPc: 2600,
    nextMinPc: null,
  },
]

export function createEmptyInventorySlots(): (EquipmentItemInstance | null)[] {
  return Array.from({ length: TOTAL_INVENTORY_SLOTS }, () => null)
}

export function normalizeInventorySlots(
  rawSlots: readonly (EquipmentItemInstance | null)[] | undefined,
  fallbackItems: readonly EquipmentItemInstance[] = [],
): (EquipmentItemInstance | null)[] {
  const slots = createEmptyInventorySlots()
  if (rawSlots && rawSlots.length > 0) {
    const limit = Math.min(TOTAL_INVENTORY_SLOTS, rawSlots.length)
    for (let i = 0; i < limit; i++) {
      slots[i] = rawSlots[i] ? cloneEquipmentInstance(rawSlots[i]!) : null
    }
    return slots
  }
  const limit = Math.min(TOTAL_INVENTORY_SLOTS, fallbackItems.length)
  for (let i = 0; i < limit; i++) {
    slots[i] = cloneEquipmentInstance(fallbackItems[i])
  }
  return slots
}

export function getOccupiedInventoryItems(
  stateOrInventory: RelicGearState | InventoryState,
): EquipmentItemInstance[] {
  const inv = 'inventory' in stateOrInventory ? stateOrInventory.inventory : stateOrInventory
  return inv.slots.filter((item): item is EquipmentItemInstance => item !== null)
}

export function findFirstEmptyInventorySlot(inventory: InventoryState): number {
  const capacity = getUnlockedInventoryCapacity(inventory)
  for (let i = 0; i < capacity; i++) {
    if (inventory.slots[i] === null) return i
  }
  return -1
}

function syncInventoryMirror(inventory: InventoryState): void {
  inventory.slots = normalizeInventorySlots(inventory.slots)
  inventory.items = getOccupiedInventoryItems(inventory)
}

export function createEquipmentInstance(
  template: EquipmentTemplate,
  uid: string,
  enhanceLevel = 0,
  socketedGem: SocketedGem | null = null,
): EquipmentItemInstance {
  return {
    uid,
    templateId: template.templateId,
    name: template.name,
    slot: template.slot,
    rarity: template.rarity,
    enhanceLevel: Math.max(0, Math.min(MAX_ENHANCE_LEVEL, Math.floor(enhanceLevel))),
    baseStats: { ...template.baseStats },
    socketedGem: socketedGem ? { ...socketedGem } : null,
  }
}

export function cloneEquipmentInstance(item: EquipmentItemInstance): EquipmentItemInstance {
  return {
    uid: item.uid,
    templateId: item.templateId,
    name: item.name,
    slot: item.slot,
    rarity: item.rarity,
    enhanceLevel: item.enhanceLevel,
    baseStats: { ...item.baseStats },
    socketedGem: item.socketedGem ? { ...item.socketedGem } : null,
  }
}

export function computeEquipmentItemStats(item: EquipmentItemInstance): EquipmentStats {
  const mult = EQUIPMENT_RARITY_META[item.rarity].statMultiplier
  const steps = Math.max(0, Math.min(MAX_ENHANCE_LEVEL, Math.floor(item.enhanceLevel)))

  let slotAtk = 0
  let slotHp = 0
  let slotMp = 0
  let slotDef = 0
  let slotStab = 0

  switch (item.slot) {
    case 'wand_focus':
      slotAtk = steps * 4
      slotMp = steps * 4
      break
    case 'house_cloak':
      slotHp = steps * 14
      slotDef = steps * 2
      break
    case 'runic_ring':
      slotMp = steps * 8
      slotAtk = steps * 2
      break
    case 'astral_amulet':
      slotStab = steps * 10
      slotHp = steps * 10
      break
  }

  return {
    attack: Math.round(item.baseStats.attack * mult) + slotAtk,
    maxHp: Math.round(item.baseStats.maxHp * mult) + slotHp,
    maxMagic: Math.round(item.baseStats.maxMagic * mult) + slotMp,
    defense: Math.round(item.baseStats.defense * mult) + slotDef,
    stability: Math.round(item.baseStats.stability * mult) + slotStab,
  }
}

export function computeEquipmentItemPc(item: EquipmentItemInstance): number {
  const stats = computeEquipmentItemStats(item)
  const isZeroStarter =
    item.baseStats.attack === 0 &&
    item.baseStats.maxHp === 0 &&
    item.baseStats.maxMagic === 0 &&
    item.baseStats.defense === 0 &&
    item.baseStats.stability === 0

  const enhancePc = Math.max(0, Math.min(MAX_ENHANCE_LEVEL, Math.floor(item.enhanceLevel))) * PC_PER_RELIC_LEVEL_STEP
  if (isZeroStarter) {
    return enhancePc
  }

  const rarityPc = EQUIPMENT_RARITY_META[item.rarity].pcBonus
  const statPc = Math.round(
    stats.attack * 6 +
    stats.maxHp * 0.55 +
    stats.maxMagic * 0.7 +
    stats.defense * 5 +
    stats.stability * 1.1,
  )
  return rarityPc + statPc
}

export function getUnlockedInventoryCapacity(inventory: Pick<InventoryState, 'unlockedPages'>): number {
  const pages = Math.max(1, Math.min(MAX_INVENTORY_PAGES, Math.floor(inventory.unlockedPages)))
  return pages * SLOTS_PER_INVENTORY_PAGE
}

export function getNextInventoryPageUnlockCost(unlockedPages: number): number | null {
  const nextPage = Math.floor(unlockedPages) + 1
  if (nextPage > MAX_INVENTORY_PAGES) return null
  return INVENTORY_PAGE_UNLOCK_COSTS[nextPage] ?? null
}

export function getGemBagKey(type: GemType, tier: number): string {
  const safeTier = Math.max(1, Math.min(MAX_GEM_TIER, Math.floor(tier)))
  return `${type}_${safeTier}`
}

export function parseGemBagKey(key: string): SocketedGem | null {
  const parts = key.split('_')
  if (parts.length !== 2) return null
  const [rawType, rawTier] = parts
  if (!GEM_TYPES.includes(rawType as GemType)) return null
  const tier = Number(rawTier)
  if (!Number.isInteger(tier) || tier < 1 || tier > MAX_GEM_TIER) return null
  return { type: rawType as GemType, tier }
}

function syncSlotSummary(state: RelicGearState, slotId: RelicSlotId): void {
  const item = state.equippedItems[slotId]
  if (item) {
    state.slots[slotId] = {
      slotId,
      level: Math.min(MAX_RELIC_LEVEL, item.enhanceLevel + 1),
      socketedGem: item.socketedGem ? { ...item.socketedGem } : null,
    }
  } else {
    state.slots[slotId] = {
      slotId,
      level: 1,
      socketedGem: null,
    }
  }
}

export function createInitialRelicGearState(): RelicGearState {
  const equippedItems: Record<RelicSlotId, EquipmentItemInstance | null> = {
    wand_focus: createEquipmentInstance(STARTER_EQUIPMENT_TEMPLATES.wand_focus, 'eq_starter_wand', 0, null),
    house_cloak: createEquipmentInstance(STARTER_EQUIPMENT_TEMPLATES.house_cloak, 'eq_starter_cloak', 0, null),
    runic_ring: createEquipmentInstance(STARTER_EQUIPMENT_TEMPLATES.runic_ring, 'eq_starter_ring', 0, null),
    astral_amulet: createEquipmentInstance(STARTER_EQUIPMENT_TEMPLATES.astral_amulet, 'eq_starter_amulet', 0, null),
  }

  const bagStarterTemplates = [
    EQUIPMENT_TEMPLATES.find(t => t.templateId === 'wand_holly_focus')!,
    EQUIPMENT_TEMPLATES.find(t => t.templateId === 'cloak_moonwoven')!,
    EQUIPMENT_TEMPLATES.find(t => t.templateId === 'ring_silver_sigil')!,
    EQUIPMENT_TEMPLATES.find(t => t.templateId === 'amulet_owl_charm')!,
  ]

  const slots = createEmptyInventorySlots()
  bagStarterTemplates.forEach((tpl, idx) => {
    slots[idx] = createEquipmentInstance(tpl, `eq_init_${idx + 1}`, 0, null)
  })

  return {
    slots: {
      wand_focus: { slotId: 'wand_focus', level: 1, socketedGem: null },
      house_cloak: { slotId: 'house_cloak', level: 1, socketedGem: null },
      runic_ring: { slotId: 'runic_ring', level: 1, socketedGem: null },
      astral_amulet: { slotId: 'astral_amulet', level: 1, socketedGem: null },
    },
    equippedItems,
    inventory: {
      unlockedPages: 1,
      slots,
      items: slots.filter((it): it is EquipmentItemInstance => it !== null),
      nextItemUid: 10,
    },
    gemBag: {
      ruby_1: 1,
      sapphire_1: 1,
      emerald_1: 1,
    },
  }
}

export function cloneRelicGearState(state: RelicGearState): RelicGearState {
  const slots = {} as Record<RelicSlotId, RelicSlotState>
  const equippedItems = {} as Record<RelicSlotId, EquipmentItemInstance | null>
  for (const id of RELIC_SLOT_IDS) {
    const slot = state.slots[id]
    slots[id] = {
      slotId: id,
      level: slot?.level ?? 1,
      socketedGem: slot?.socketedGem ? { ...slot.socketedGem } : null,
    }
    const eq = state.equippedItems?.[id] ?? null
    equippedItems[id] = eq ? cloneEquipmentInstance(eq) : null
  }
  const gemBag: Record<string, number> = {}
  for (const [key, count] of Object.entries(state.gemBag)) {
    if (Number.isFinite(count) && count > 0 && parseGemBagKey(key)) {
      gemBag[key] = Math.floor(count)
    }
  }
  const normalizedSlots = normalizeInventorySlots(state.inventory?.slots, state.inventory?.items ?? [])
  const inventory: InventoryState = {
    unlockedPages: Math.max(1, Math.min(MAX_INVENTORY_PAGES, Math.floor(state.inventory?.unlockedPages ?? 1))),
    slots: normalizedSlots,
    items: normalizedSlots.filter((it): it is EquipmentItemInstance => it !== null),
    nextItemUid: Math.max(1, Math.floor(state.inventory?.nextItemUid ?? 10)),
  }
  return { slots, equippedItems, inventory, gemBag }
}

export function addGemToBag(gemBag: Record<string, number>, type: GemType, tier = 1, count = 1): Record<string, number> {
  if (!Number.isFinite(count) || count <= 0) return gemBag
  const key = getGemBagKey(type, tier)
  gemBag[key] = (gemBag[key] ?? 0) + Math.floor(count)
  return gemBag
}

export function getRelicUpgradeCost(currentLevel: number): RelicUpgradeCost | null {
  if (!Number.isFinite(currentLevel) || currentLevel >= MAX_RELIC_LEVEL) return null
  const level = Math.max(1, Math.floor(currentLevel))
  return {
    coins: 80 + level * 65,
    refineMaterials: 1 + Math.floor(level / 2),
  }
}

export function getEquipmentEnhanceCost(enhanceLevel: number): RelicUpgradeCost | null {
  if (!Number.isFinite(enhanceLevel) || enhanceLevel >= MAX_ENHANCE_LEVEL) return null
  const level = Math.max(1, Math.floor(enhanceLevel) + 1)
  return {
    coins: 80 + level * 65,
    refineMaterials: 1 + Math.floor(level / 2),
  }
}

export function unlockNextInventoryPage(
  state: RelicGearState,
  wallet: Pick<ResourceWallet, 'patronos'>,
): { ok: true; newUnlockedPages: number; spentPatronos: number; state: RelicGearState } | { ok: false; reason: string; state: RelicGearState } {
  const current = state.inventory.unlockedPages
  if (current >= MAX_INVENTORY_PAGES) {
    return { ok: false, reason: 'Todas as 4 páginas do inventário já estão desbloqueadas.', state }
  }
  const cost = getNextInventoryPageUnlockCost(current)
  if (cost === null) {
    return { ok: false, reason: 'Página inválida.', state }
  }
  if (wallet.patronos < cost) {
    return { ok: false, reason: `Patronos insuficientes (${wallet.patronos}/${cost}).`, state }
  }
  wallet.patronos -= cost
  state.inventory = {
    ...state.inventory,
    unlockedPages: current + 1,
    slots: [...state.inventory.slots],
    items: [...state.inventory.items],
  }
  return { ok: true, newUnlockedPages: state.inventory.unlockedPages, spentPatronos: cost, state: cloneRelicGearState(state) }
}

export function moveInventorySlot(
  state: RelicGearState,
  fromIndex: number,
  toIndex: number,
): { ok: true; state: RelicGearState; swapped: boolean } | { ok: false; state: RelicGearState; reason: string } {
  const capacity = getUnlockedInventoryCapacity(state.inventory)
  if (!Number.isInteger(fromIndex) || !Number.isInteger(toIndex)) {
    return { ok: false, state, reason: 'Índice de slot inválido.' }
  }
  if (fromIndex < 0 || fromIndex >= capacity || toIndex < 0 || toIndex >= capacity) {
    return { ok: false, state, reason: 'Slot bloqueado! Desbloqueie a página com Patronos primeiro.' }
  }
  if (fromIndex === toIndex) {
    return { ok: true, state: cloneRelicGearState(state), swapped: false }
  }
  const sourceItem = state.inventory.slots[fromIndex]
  if (!sourceItem) {
    return { ok: false, state, reason: 'Nenhum item no slot de origem.' }
  }
  const targetItem = state.inventory.slots[toIndex]
  const nextSlots = [...state.inventory.slots]
  nextSlots[toIndex] = sourceItem
  nextSlots[fromIndex] = targetItem
  state.inventory = {
    ...state.inventory,
    slots: nextSlots,
    items: nextSlots.filter((it): it is EquipmentItemInstance => it !== null),
  }
  return { ok: true, state: cloneRelicGearState(state), swapped: targetItem !== null }
}

export function equipFromInventorySlot(
  state: RelicGearState,
  fromIndex: number,
  targetRelicSlot?: RelicSlotId,
): { ok: true; equipped: EquipmentItemInstance; previous: EquipmentItemInstance | null; slotIndex: number; state: RelicGearState } | { ok: false; reason: string; state: RelicGearState } {
  const capacity = getUnlockedInventoryCapacity(state.inventory)
  if (!Number.isInteger(fromIndex) || fromIndex < 0 || fromIndex >= capacity) {
    return { ok: false, reason: 'Slot de inventário inválido ou bloqueado.', state }
  }
  const nextItem = state.inventory.slots[fromIndex]
  if (!nextItem) {
    return { ok: false, reason: 'Nenhum item neste slot do inventário.', state }
  }
  if (targetRelicSlot && nextItem.slot !== targetRelicSlot) {
    return {
      ok: false,
      reason: `${nextItem.name} pertence ao slot ${RELIC_SLOT_CATALOG[nextItem.slot].name}.`,
      state,
    }
  }
  const previous = state.equippedItems[nextItem.slot]
  const nextSlots = [...state.inventory.slots]
  nextSlots[fromIndex] = previous ?? null
  state.inventory = {
    ...state.inventory,
    slots: nextSlots,
    items: nextSlots.filter((it): it is EquipmentItemInstance => it !== null),
  }
  state.equippedItems = {
    ...state.equippedItems,
    [nextItem.slot]: nextItem,
  }
  syncSlotSummary(state, nextItem.slot)
  return { ok: true, equipped: nextItem, previous, slotIndex: fromIndex, state: cloneRelicGearState(state) }
}

export function equipInventoryItem(
  state: RelicGearState,
  itemUidOrSlotIndex: string | number,
): { ok: true; equipped: EquipmentItemInstance; previous: EquipmentItemInstance | null; slotIndex: number; state: RelicGearState } | { ok: false; reason: string; state: RelicGearState } {
  if (typeof itemUidOrSlotIndex === 'number') {
    return equipFromInventorySlot(state, itemUidOrSlotIndex)
  }
  const idx = state.inventory.slots.findIndex(item => item?.uid === itemUidOrSlotIndex)
  if (idx < 0) {
    return { ok: false, reason: 'Item não encontrado no inventário.', state }
  }
  return equipFromInventorySlot(state, idx)
}

export function unequipSlotToInventory(
  state: RelicGearState,
  slot: RelicSlotId,
  targetIndex?: number,
): { ok: true; removed: EquipmentItemInstance; swappedEquipped: EquipmentItemInstance | null; slotIndex: number; state: RelicGearState } | { ok: false; reason: string; state: RelicGearState } {
  const current = state.equippedItems[slot]
  if (!current) {
    return { ok: false, reason: 'Nenhum equipamento equipado neste slot.', state }
  }
  const capacity = getUnlockedInventoryCapacity(state.inventory)

  if (targetIndex !== undefined) {
    if (!Number.isInteger(targetIndex) || targetIndex < 0 || targetIndex >= capacity) {
      return { ok: false, reason: 'Slot de destino bloqueado! Desbloqueie a página com Patronos.', state }
    }
    const existing = state.inventory.slots[targetIndex]
    if (existing) {
      if (existing.slot !== slot) {
        return {
          ok: false,
          reason: `O slot ocupado contém ${existing.name} (${RELIC_SLOT_CATALOG[existing.slot].shortName}), incompatível com ${RELIC_SLOT_CATALOG[slot].shortName}.`,
          state,
        }
      }
      // Troca direta entre o item equipado e o item compatível no slot alvo
      const nextSlots = [...state.inventory.slots]
      nextSlots[targetIndex] = current
      state.inventory = {
        ...state.inventory,
        slots: nextSlots,
        items: nextSlots.filter((it): it is EquipmentItemInstance => it !== null),
      }
      state.equippedItems = { ...state.equippedItems, [slot]: existing }
      syncSlotSummary(state, slot)
      return { ok: true, removed: current, swappedEquipped: existing, slotIndex: targetIndex, state: cloneRelicGearState(state) }
    }
    const nextSlots = [...state.inventory.slots]
    nextSlots[targetIndex] = current
    state.inventory = {
      ...state.inventory,
      slots: nextSlots,
      items: nextSlots.filter((it): it is EquipmentItemInstance => it !== null),
    }
    state.equippedItems = { ...state.equippedItems, [slot]: null }
    syncSlotSummary(state, slot)
    return { ok: true, removed: current, swappedEquipped: null, slotIndex: targetIndex, state: cloneRelicGearState(state) }
  }

  const freeIndex = findFirstEmptyInventorySlot(state.inventory)
  if (freeIndex < 0) {
    return {
      ok: false,
      reason: 'Inventário cheio! Desbloqueie a próxima página com Patronos para guardar este equipamento.',
      state,
    }
  }
  const nextSlots = [...state.inventory.slots]
  nextSlots[freeIndex] = current
  state.inventory = {
    ...state.inventory,
    slots: nextSlots,
    items: nextSlots.filter((it): it is EquipmentItemInstance => it !== null),
  }
  state.equippedItems = { ...state.equippedItems, [slot]: null }
  syncSlotSummary(state, slot)
  return { ok: true, removed: current, swappedEquipped: null, slotIndex: freeIndex, state: cloneRelicGearState(state) }
}

export function enhanceEquippedItem(
  state: RelicGearState,
  slot: RelicSlotId,
  wallet: Pick<ResourceWallet, 'coins' | 'refineMaterials'>,
): { ok: true; item: EquipmentItemInstance; spentCoins: number; spentMaterials: number; state: RelicGearState } | { ok: false; reason: string; state: RelicGearState } {
  const item = state.equippedItems[slot]
  if (!item) {
    return { ok: false, reason: 'Equipe um item neste slot antes de aprimorar.', state }
  }
  if (item.enhanceLevel >= MAX_ENHANCE_LEVEL) {
    return { ok: false, reason: 'Equipamento já está no nível máximo (+15).', state }
  }
  const cost = getEquipmentEnhanceCost(item.enhanceLevel)
  if (!cost) {
    return { ok: false, reason: 'Equipamento já está no nível máximo.', state }
  }
  if (wallet.coins < cost.coins || wallet.refineMaterials < cost.refineMaterials) {
    return { ok: false, reason: 'Moedas ou Materiais de Refino insuficientes.', state }
  }
  wallet.coins -= cost.coins
  wallet.refineMaterials -= cost.refineMaterials
  const updatedItem = { ...item, enhanceLevel: item.enhanceLevel + 1 }
  state.equippedItems = { ...state.equippedItems, [slot]: updatedItem }
  syncSlotSummary(state, slot)
  return {
    ok: true,
    item: updatedItem,
    spentCoins: cost.coins,
    spentMaterials: cost.refineMaterials,
    state: cloneRelicGearState(state),
  }
}

export function dismantleInventoryItem(
  state: RelicGearState,
  itemUid: string,
  wallet: Pick<ResourceWallet, 'coins' | 'refineMaterials'>,
): { ok: true; gainedCoins: number; gainedMaterials: number; dismantledName: string; state: RelicGearState } | { ok: false; reason: string; state: RelicGearState } {
  const idx = state.inventory.slots.findIndex(item => item?.uid === itemUid)
  if (idx < 0) {
    return { ok: false, reason: 'Item não encontrado no inventário.', state }
  }
  const item = state.inventory.slots[idx]!
  const nextSlots = [...state.inventory.slots]
  nextSlots[idx] = null
  state.inventory = {
    ...state.inventory,
    slots: nextSlots,
    items: nextSlots.filter((it): it is EquipmentItemInstance => it !== null),
  }

  if (item.socketedGem) {
    addGemToBag(state.gemBag, item.socketedGem.type, item.socketedGem.tier, 1)
  }

  const meta = EQUIPMENT_RARITY_META[item.rarity]
  const gainedCoins = meta.dismantleCoins + item.enhanceLevel * 35
  const gainedMaterials = meta.dismantleMaterials + Math.floor(item.enhanceLevel / 2)
  wallet.coins += gainedCoins
  wallet.refineMaterials += gainedMaterials
  return { ok: true, gainedCoins, gainedMaterials, dismantledName: item.name, state: cloneRelicGearState(state) }
}

export function summonArcaneEquipment(
  state: RelicGearState,
  wallet: Pick<ResourceWallet, 'coins' | 'patronos'>,
  currency: 'coins' | 'patronos',
  rng: () => number = Math.random,
): { ok: true; item: EquipmentItemInstance; slotIndex: number; spent: number; state: RelicGearState } | { ok: false; reason: string; state: RelicGearState } {
  const freeIndex = findFirstEmptyInventorySlot(state.inventory)
  if (freeIndex < 0) {
    return {
      ok: false,
      reason: 'Inventário cheio! Desbloqueie a próxima página com Patronos ou desmantele um item.',
      state,
    }
  }

  if (currency === 'coins') {
    if (wallet.coins < SUMMON_COINS_COST) {
      return { ok: false, reason: `Moedas insuficientes (${wallet.coins}/${SUMMON_COINS_COST}).`, state }
    }
    wallet.coins -= SUMMON_COINS_COST
  } else {
    if (wallet.patronos < SUMMON_PATRONOS_COST) {
      return { ok: false, reason: `Patronos insuficientes (${wallet.patronos}/${SUMMON_PATRONOS_COST}).`, state }
    }
    wallet.patronos -= SUMMON_PATRONOS_COST
  }

  const roll = Math.max(0, Math.min(0.999999, rng()))
  let targetRarities: EquipmentRarity[]
  if (currency === 'patronos') {
    targetRarities = roll < 0.58 ? ['epic'] : roll < 0.9 ? ['legendary'] : ['mythic']
  } else {
    targetRarities = roll < 0.45 ? ['common'] : roll < 0.85 ? ['rare'] : ['epic']
  }

  const pool = EQUIPMENT_TEMPLATES.filter(t => targetRarities.includes(t.rarity))
  const chosenPool = pool.length > 0 ? pool : EQUIPMENT_TEMPLATES
  const pickIndex = Math.floor(Math.max(0, Math.min(0.999999, rng())) * chosenPool.length)
  const template = chosenPool[pickIndex]

  const uid = `eq_${state.inventory.nextItemUid}`
  const item = createEquipmentInstance(template, uid, 0, null)
  const nextSlots = [...state.inventory.slots]
  nextSlots[freeIndex] = item
  state.inventory = {
    ...state.inventory,
    nextItemUid: state.inventory.nextItemUid + 1,
    slots: nextSlots,
    items: nextSlots.filter((it): it is EquipmentItemInstance => it !== null),
  }

  return {
    ok: true,
    item,
    slotIndex: freeIndex,
    spent: currency === 'coins' ? SUMMON_COINS_COST : SUMMON_PATRONOS_COST,
    state: cloneRelicGearState(state),
  }
}

export function grantEquipmentDropToInventory(
  state: RelicGearState,
  minRarity: EquipmentRarity = 'rare',
  rng: () => number = Math.random,
): EquipmentItemInstance | null {
  const freeIndex = findFirstEmptyInventorySlot(state.inventory)
  if (freeIndex < 0) return null
  const minIdx = EQUIPMENT_RARITIES.indexOf(minRarity)
  const pool = EQUIPMENT_TEMPLATES.filter(t => EQUIPMENT_RARITIES.indexOf(t.rarity) >= minIdx)
  const chosenPool = pool.length > 0 ? pool : EQUIPMENT_TEMPLATES
  const idx = Math.floor(Math.max(0, Math.min(0.999999, rng())) * chosenPool.length)
  const item = createEquipmentInstance(chosenPool[idx], `eq_${state.inventory.nextItemUid}`, 0, null)
  const nextSlots = [...state.inventory.slots]
  nextSlots[freeIndex] = item
  state.inventory = {
    ...state.inventory,
    nextItemUid: state.inventory.nextItemUid + 1,
    slots: nextSlots,
    items: nextSlots.filter((it): it is EquipmentItemInstance => it !== null),
  }
  return item
}

export function addItemToFirstFreeSlot(state: RelicGearState, item: EquipmentItemInstance): number {
  const freeIndex = findFirstEmptyInventorySlot(state.inventory)
  if (freeIndex < 0) return -1
  const nextSlots = [...state.inventory.slots]
  nextSlots[freeIndex] = item
  state.inventory = {
    ...state.inventory,
    slots: nextSlots,
    items: nextSlots.filter((it): it is EquipmentItemInstance => it !== null),
  }
  return freeIndex
}

export function upgradeRelicSlotInState(
  relicState: RelicGearState,
  slotId: RelicSlotId,
  wallet: Pick<ResourceWallet, 'coins' | 'refineMaterials'>,
): { success: boolean; reason?: string; newLevel: number; spentCoins: number; spentMaterials: number } {
  const item = relicState.equippedItems?.[slotId]
  if (item) {
    const res = enhanceEquippedItem(relicState, slotId, wallet)
    if (!res.ok) {
      return { success: false, reason: res.reason, newLevel: relicState.slots[slotId]?.level ?? 1, spentCoins: 0, spentMaterials: 0 }
    }
    return {
      success: true,
      newLevel: relicState.slots[slotId].level,
      spentCoins: res.spentCoins,
      spentMaterials: res.spentMaterials,
    }
  }

  const slot = relicState.slots[slotId]
  if (!slot) {
    return { success: false, reason: 'invalid_slot', newLevel: 1, spentCoins: 0, spentMaterials: 0 }
  }
  if (slot.level >= MAX_RELIC_LEVEL) {
    return { success: false, reason: 'max_level', newLevel: slot.level, spentCoins: 0, spentMaterials: 0 }
  }
  const cost = getRelicUpgradeCost(slot.level)
  if (!cost) {
    return { success: false, reason: 'max_level', newLevel: slot.level, spentCoins: 0, spentMaterials: 0 }
  }
  if (wallet.coins < cost.coins || wallet.refineMaterials < cost.refineMaterials) {
    return { success: false, reason: 'insufficient_resources', newLevel: slot.level, spentCoins: 0, spentMaterials: 0 }
  }
  wallet.coins -= cost.coins
  wallet.refineMaterials -= cost.refineMaterials
  slot.level += 1
  return {
    success: true,
    newLevel: slot.level,
    spentCoins: cost.coins,
    spentMaterials: cost.refineMaterials,
  }
}

export function socketGemIntoSlot(
  relicState: RelicGearState,
  slotId: RelicSlotId,
  type: GemType,
  tier: number,
): { success: boolean; reason?: string; replacedGem: SocketedGem | null } {
  const slot = relicState.slots[slotId]
  if (!slot) return { success: false, reason: 'invalid_slot', replacedGem: null }
  const safeTier = Math.floor(tier)
  if (!Number.isInteger(safeTier) || safeTier < 1 || safeTier > MAX_GEM_TIER) {
    return { success: false, reason: 'invalid_tier', replacedGem: null }
  }
  const key = getGemBagKey(type, safeTier)
  const available = relicState.gemBag[key] ?? 0
  if (available < 1) {
    return { success: false, reason: 'gem_not_in_bag', replacedGem: null }
  }

  const nextBag = { ...relicState.gemBag }
  nextBag[key] = available - 1
  if (nextBag[key] <= 0) delete nextBag[key]

  const equipped = relicState.equippedItems?.[slotId] ?? null
  const previous = (equipped?.socketedGem ?? slot.socketedGem) ? { ...(equipped?.socketedGem ?? slot.socketedGem)! } : null
  if (previous) {
    addGemToBag(nextBag, previous.type, previous.tier, 1)
  }
  relicState.gemBag = nextBag

  const nextGem: SocketedGem = { type, tier: safeTier }
  relicState.slots[slotId] = { ...slot, socketedGem: nextGem }
  if (equipped) {
    relicState.equippedItems = {
      ...relicState.equippedItems,
      [slotId]: { ...equipped, socketedGem: { ...nextGem } },
    }
  }
  return { success: true, replacedGem: previous }
}

export function unsocketGemFromSlot(
  relicState: RelicGearState,
  slotId: RelicSlotId,
): { success: boolean; removedGem: SocketedGem | null } {
  const slot = relicState.slots[slotId]
  const equipped = relicState.equippedItems?.[slotId] ?? null
  const currentGem = equipped?.socketedGem ?? slot?.socketedGem ?? null
  if (!slot || !currentGem) {
    return { success: false, removedGem: null }
  }
  const removed = { ...currentGem }
  relicState.slots[slotId] = { ...slot, socketedGem: null }
  if (equipped) {
    relicState.equippedItems = {
      ...relicState.equippedItems,
      [slotId]: { ...equipped, socketedGem: null },
    }
  }
  const nextBag = { ...relicState.gemBag }
  addGemToBag(nextBag, removed.type, removed.tier, 1)
  relicState.gemBag = nextBag
  return { success: true, removedGem: removed }
}

export function fuseThreeGems(
  gemBag: Record<string, number>,
  type: GemType,
  tier: number,
): { success: boolean; reason?: string; gemBag: Record<string, number>; resultGem?: SocketedGem } {
  const safeTier = Math.floor(tier)
  if (!Number.isInteger(safeTier) || safeTier < 1 || safeTier >= MAX_GEM_TIER) {
    return { success: false, reason: 'invalid_tier', gemBag: { ...gemBag } }
  }
  const sourceKey = getGemBagKey(type, safeTier)
  const currentCount = gemBag[sourceKey] ?? 0
  if (currentCount < 3) {
    return { success: false, reason: 'insufficient_gems', gemBag: { ...gemBag } }
  }
  const nextBag: Record<string, number> = { ...gemBag }
  const remaining = currentCount - 3
  if (remaining > 0) nextBag[sourceKey] = remaining
  else delete nextBag[sourceKey]

  const nextTier = safeTier + 1
  const targetKey = getGemBagKey(type, nextTier)
  nextBag[targetKey] = (nextBag[targetKey] ?? 0) + 1

  return {
    success: true,
    gemBag: nextBag,
    resultGem: { type, tier: nextTier },
  }
}

export function computeRelicAndGemBonuses(relicState: RelicGearState): RelicAndGemBonuses {
  const attributes: AttributeValues = {
    hp: 0,
    attack: 0,
    defense: 0,
    magic: 0,
    critDamage: 0,
    goldGain: 0,
  }
  let stabilityBonus = 0
  let cooldownReduction = 0
  let relicGearPc = 0
  let socketedGemsPc = 0

  for (const id of RELIC_SLOT_IDS) {
    const equipped = relicState.equippedItems?.[id] ?? null
    const slot = relicState.slots[id]

    if (equipped) {
      const stats = computeEquipmentItemStats(equipped)
      attributes.attack += stats.attack
      attributes.hp += stats.maxHp
      attributes.magic += stats.maxMagic
      attributes.defense += stats.defense
      stabilityBonus += stats.stability
      relicGearPc += computeEquipmentItemPc(equipped)
    } else if (slot) {
      const steps = Math.max(0, Math.min(MAX_RELIC_LEVEL - 1, Math.floor(slot.level) - 1))
      relicGearPc += steps * PC_PER_RELIC_LEVEL_STEP
      switch (id) {
        case 'wand_focus':
          attributes.attack += steps * 4
          attributes.magic += steps * 4
          break
        case 'house_cloak':
          attributes.hp += steps * 14
          attributes.defense += steps * 2
          break
        case 'runic_ring':
          attributes.magic += steps * 8
          attributes.attack += steps * 2
          break
        case 'astral_amulet':
          stabilityBonus += steps * 10
          attributes.hp += steps * 10
          break
      }
    }

    const gem = equipped?.socketedGem ?? slot?.socketedGem ?? null
    if (gem) {
      const tier = Math.max(1, Math.min(MAX_GEM_TIER, Math.floor(gem.tier)))
      socketedGemsPc += tier * PC_PER_GEM_TIER
      switch (gem.type) {
        case 'ruby':
          attributes.attack += tier * 6
          break
        case 'sapphire':
          attributes.magic += tier * 10
          cooldownReduction += tier * 0.02
          break
        case 'topaz':
          stabilityBonus += tier * 12
          attributes.defense += tier * 4
          break
        case 'emerald':
          attributes.hp += tier * 18
          break
      }
    }
  }

  return {
    attributes,
    stabilityBonus,
    cooldownReduction: Math.min(0.4, Number(cooldownReduction.toFixed(4))),
    relicGearPc,
    socketedGemsPc,
  }
}

export function resolvePowerTier(totalPc: number): PowerTierInfo {
  const safePc = Number.isFinite(totalPc) ? Math.max(0, totalPc) : 0
  for (let i = POWER_TIERS.length - 1; i >= 0; i--) {
    if (safePc >= POWER_TIERS[i].minPc) {
      return POWER_TIERS[i]
    }
  }
  return POWER_TIERS[0]
}

export function computeDetailedCombatPower(
  wizard: Pick<WizardState, 'statSources'>,
  wand: EquippedWandState,
  spellMastery: SpellMasteryMap,
  relicState: RelicGearState,
  rankIndex: number,
  wandProfile?: WandState,
): CombatPowerBreakdown {
  const zeroBonuses: AttributeValues = { hp: 0, attack: 0, defense: 0, magic: 0, critDamage: 0, goldGain: 0 }
  const baseStats = computeWizardStats({
    trainingLevels: wizard.statSources.trainingLevels,
    wandBonuses: zeroBonuses,
    questBonuses: wizard.statSources.questBonuses,
  })
  const wandEffects = computeEquippedWandEffects(wand)
  const withWandStats = computeWizardStats(
    {
      trainingLevels: wizard.statSources.trainingLevels,
      wandBonuses: wandEffects.attributeBonuses,
      questBonuses: wizard.statSources.questBonuses,
    },
    wandEffects.magicRegenBonus,
  )

  const attributesPc = baseStats.combatPower
  const wandPc = Math.max(0, withWandStats.combatPower - attributesPc)
  const wandSystemPc = wandProfile ? computeWandStats(wandProfile).pcDelta : 0
  let masterySteps = 0
  for (const lvl of Object.values(spellMastery)) {
    if (Number.isFinite(lvl) && lvl > 1) {
      masterySteps += Math.floor(lvl) - 1
    }
  }
  const wandAndMasteryPc = wandPc + wandSystemPc + masterySteps * PC_PER_SPELL_MASTERY_STEP

  const relicBonuses = computeRelicAndGemBonuses(relicState)
  const relicGearPc = relicBonuses.relicGearPc
  const socketedGemsPc = relicBonuses.socketedGemsPc
  const academyRankPc = Math.max(0, Math.floor(rankIndex)) * PC_PER_ACADEMY_RANK

  const totalPc = attributesPc + wandAndMasteryPc + relicGearPc + socketedGemsPc + academyRankPc
  const tier = resolvePowerTier(totalPc)
  const nextTier = tier.index + 1 < POWER_TIERS.length ? POWER_TIERS[tier.index + 1] : null
  const progressToNextTier = nextTier
    ? Math.max(0, Math.min(1, (totalPc - tier.minPc) / Math.max(1, nextTier.minPc - tier.minPc)))
    : 1

  return {
    attributesPc,
    wandAndMasteryPc,
    relicGearPc,
    socketedGemsPc,
    academyRankPc,
    totalPc,
    tier,
    nextTier,
    progressToNextTier,
  }
}

void syncInventoryMirror
