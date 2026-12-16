import type { ResourceWallet } from '../inventory/ResourceTypes'
import type { AttributeValues } from './StatsTypes'

export const WAND_WOOD_IDS = [
  'holly',
  'yew',
  'elder',
  'vine',
  'english_oak',
  'hawthorn',
  'ebony',
  'willow',
] as const
export type WandWoodId = typeof WAND_WOOD_IDS[number]

export const WAND_CORE_IDS = [
  'phoenix_feather',
  'dragon_heartstring',
  'unicorn_hair',
  'thestral_hair',
  'veela_hair',
] as const
export type WandCoreId = typeof WAND_CORE_IDS[number]

export const WAND_RARITY_TIERS = [
  'apprentice',
  'initiated',
  'rare',
  'epic',
  'legendary',
  'mythic',
] as const
export type WandRarityTier = typeof WAND_RARITY_TIERS[number]

export const WAND_LENGTH_OPTIONS = ['10¾"', '11½"', '12¼"', '13"', '14½"'] as const
export type WandLengthOption = typeof WAND_LENGTH_OPTIONS[number]

export const WAND_FLEXIBILITY_OPTIONS = [
  'Rígida',
  'Inflexível',
  'Flexível',
  'Maleável',
  'Surpreendentemente Maleável',
] as const
export type WandFlexibilityOption = typeof WAND_FLEXIBILITY_OPTIONS[number]

export const MAX_WAND_LEVEL = 99
export const WAND_FORGE_COINS_COST = 350
export const WAND_FORGE_PATRONOS_COST = 35
export const WAND_OF_WANDS_FRAGMENTS_REQUIRED = 100
export const ASTRAL_CHEST_COST_1X = 120
export const ASTRAL_CHEST_COST_5X = 540
export const WAND_OF_WANDS_ECHO_CHANCE = 0.15
export const WAND_OF_WANDS_ECHO_DAMAGE_RATIO = 0.65
export const WAND_OF_WANDS_SPECIAL_CHARGE_BONUS = 0.2

export interface WandWoodMeta {
  id: WandWoodId
  name: string
  woodColor: string
  grainColor: string
  highlightColor: string
  passiveSummary: string
  lore: string
  bonusAttackPct: number
  bonusHpPct: number
  bonusMpRegenPct: number
  bonusStabilityPct: number
  bonusCritChance: number
  bonusCritDamage: number
  cooldownReduction: number
  elementalReactionBonus: number
  ultimateDamageBonus: number
}

export interface WandCoreMeta {
  id: WandCoreId
  name: string
  auraColor: string
  glowColor: string
  trailColor: string
  passiveSummary: string
  lore: string
  bonusAttackPct: number
  bonusMpPct: number
  bonusCritDamage: number
  cooldownReduction: number
  specialChargeBonus: number
  minDamageFloorBonus: number
}

export interface WandRarityTierMeta {
  tier: WandRarityTier
  index: number
  rank: number
  name: string
  shortLabel: string
  color: string
  bgTint: string
  minLevel: number
  maxLevel: number
  statMultiplier: number
  pcBonus: number
  awakenCoinsCost: number
  awakenMaterialsCost: number
  awakenPatronosCost: number
}

export interface WandBlueprint {
  woodId: WandWoodId
  coreId: WandCoreId
  lengthInches: string
  flexibility: string
  ceremonyCompleted: boolean
  perfectAffinity: boolean
  affinityTitle: string
  affinityQuote: string
}

export interface UnlockedWandEntry {
  key: string
  woodId: WandWoodId
  coreId: WandCoreId
}

export interface WandState {
  woodId: WandWoodId
  coreId: WandCoreId
  upgradeLevel: number
  rarityTier: WandRarityTier
  lengthInches: string
  flexibility: string
  ceremonyCompleted: boolean
  perfectAffinity: boolean
  ceremonyAnswers?: [number, number, number]
  unlockedWands: UnlockedWandEntry[]
  elderWandFragments: number
  hasWandOfWands: boolean
  wandOfWandsEquipped: boolean
  elderWandMythicBossFragmentsTotal?: number
  elderWandTop1SeasonClaimed?: boolean
}

export interface WandComputedBonuses {
  magicAttack: number
  bonusHp: number
  bonusMp: number
  bonusStability: number
  critChance: number
  critDamage: number
  cooldownReduction: number
  magicRegenBonus: number
  specialChargeBonus: number
  wandCombatPower: number
  perfectAffinityBonusPc: number
  wandOfWandsActive: boolean
  echoOfDestinyPassive: string | null
  woodPassive: string
  corePassive: string
  attributesDelta: AttributeValues
  stabilityDelta: number
  cooldownReductionDelta: number
  pcDelta: number
}

export interface WandCeremonyQuestion {
  id: string
  prompt: string
  options: readonly { label: string; subtitle: string }[]
}

export const WAND_WOOD_CATALOG: Record<WandWoodId, WandWoodMeta> = {
  holly: {
    id: 'holly',
    name: 'Azevinho',
    woodColor: '#7c3f2c',
    grainColor: '#562619',
    highlightColor: '#b5674c',
    passiveSummary: '+8% Dano Elemental · +10% Reações Elementais',
    lore: 'Madeira rara que escolhe bruxos em jornadas perigosas e espirituais.',
    bonusAttackPct: 0.08,
    bonusHpPct: 0,
    bonusMpRegenPct: 0,
    bonusStabilityPct: 0,
    bonusCritChance: 0,
    bonusCritDamage: 0,
    cooldownReduction: 0,
    elementalReactionBonus: 0.1,
    ultimateDamageBonus: 0,
  },
  yew: {
    id: 'yew',
    name: 'Teixo',
    woodColor: '#5c2620',
    grainColor: '#3a1410',
    highlightColor: '#9c4338',
    passiveSummary: '+10% Chance Crítica · +15% Dano Crítico',
    lore: 'Temida e reverenciada nos duelos, concede poder sobre vida e morte.',
    bonusAttackPct: 0.04,
    bonusHpPct: 0,
    bonusMpRegenPct: 0,
    bonusStabilityPct: 0,
    bonusCritChance: 0.1,
    bonusCritDamage: 0.15,
    cooldownReduction: 0,
    elementalReactionBonus: 0,
    ultimateDamageBonus: 0,
  },
  elder: {
    id: 'elder',
    name: 'Sabugueiro',
    woodColor: '#9f9482',
    grainColor: '#6f6556',
    highlightColor: '#d9d0be',
    passiveSummary: '+12% Poder Mágico Total · +15% Dano Supremo [X]',
    lore: 'A mais rara de todas as madeiras, só obedece a duelistas extraordinários.',
    bonusAttackPct: 0.12,
    bonusHpPct: 0,
    bonusMpRegenPct: 0,
    bonusStabilityPct: 0,
    bonusCritChance: 0.03,
    bonusCritDamage: 0.05,
    cooldownReduction: 0,
    elementalReactionBonus: 0,
    ultimateDamageBonus: 0.15,
  },
  vine: {
    id: 'vine',
    name: 'Videira',
    woodColor: '#485d38',
    grainColor: '#2d3d22',
    highlightColor: '#79995e',
    passiveSummary: '+14% Regen. de Magia · +8% Dano de Controle',
    lore: 'Conhecida pelos druidas por revelar bruxos de visão oculta e mente estratégica.',
    bonusAttackPct: 0.05,
    bonusHpPct: 0,
    bonusMpRegenPct: 0.14,
    bonusStabilityPct: 0,
    bonusCritChance: 0,
    bonusCritDamage: 0,
    cooldownReduction: 0.03,
    elementalReactionBonus: 0.04,
    ultimateDamageBonus: 0,
  },
  english_oak: {
    id: 'english_oak',
    name: 'Carvalho Inglês',
    woodColor: '#6b472a',
    grainColor: '#462d18',
    highlightColor: '#a6764c',
    passiveSummary: '+15% Estabilidade Máx. · +12% Resistência de Protego',
    lore: 'Companheira leal na paz e na batalha, ligada à coragem e à força inabalável.',
    bonusAttackPct: 0.04,
    bonusHpPct: 0.05,
    bonusMpRegenPct: 0,
    bonusStabilityPct: 0.15,
    bonusCritChance: 0,
    bonusCritDamage: 0,
    cooldownReduction: 0,
    elementalReactionBonus: 0,
    ultimateDamageBonus: 0,
  },
  hawthorn: {
    id: 'hawthorn',
    name: 'Espinheiro',
    woodColor: '#735343',
    grainColor: '#4c3428',
    highlightColor: '#ad846f',
    passiveSummary: '-10% Recarga de Feitiços · +6% Velocidade de Conjuração',
    lore: 'Cheia de contradições fascinantes, brilha tanto em feitiços rápidos quanto curas.',
    bonusAttackPct: 0.05,
    bonusHpPct: 0,
    bonusMpRegenPct: 0.04,
    bonusStabilityPct: 0,
    bonusCritChance: 0,
    bonusCritDamage: 0,
    cooldownReduction: 0.1,
    elementalReactionBonus: 0,
    ultimateDamageBonus: 0,
  },
  ebony: {
    id: 'ebony',
    name: 'Ébano',
    woodColor: '#242732',
    grainColor: '#12141b',
    highlightColor: '#4e5568',
    passiveSummary: '+14% Força Mágica em Duelos e contra Chefes',
    lore: 'Escura como a meia-noite, prefere bruxos destemidos que nunca recuam.',
    bonusAttackPct: 0.14,
    bonusHpPct: 0,
    bonusMpRegenPct: 0,
    bonusStabilityPct: 0.04,
    bonusCritChance: 0.04,
    bonusCritDamage: 0,
    cooldownReduction: 0,
    elementalReactionBonus: 0,
    ultimateDamageBonus: 0,
  },
  willow: {
    id: 'willow',
    name: 'Salgueiro',
    woodColor: '#8d754c',
    grainColor: '#5f4d2f',
    highlightColor: '#c9ae7b',
    passiveSummary: '+12% Vida Máx. · Cura 3% HP ao ativar Reação',
    lore: 'Madeira de grande poder curativo e potencial oculto em magia não-verbal.',
    bonusAttackPct: 0.03,
    bonusHpPct: 0.12,
    bonusMpRegenPct: 0.05,
    bonusStabilityPct: 0.04,
    bonusCritChance: 0,
    bonusCritDamage: 0,
    cooldownReduction: 0,
    elementalReactionBonus: 0.05,
    ultimateDamageBonus: 0,
  },
}

export const WAND_CORE_CATALOG: Record<WandCoreId, WandCoreMeta> = {
  phoenix_feather: {
    id: 'phoenix_feather',
    name: 'Pena de Fênix',
    auraColor: '#f59e0b',
    glowColor: '#fde047',
    trailColor: '#fb923c',
    passiveSummary: 'Versatilidade Suprema · +10% Carga de Supremo por acerto',
    lore: 'Capaz da maior variedade de magias, escolhe bruxos de destino singular.',
    bonusAttackPct: 0.06,
    bonusMpPct: 0.06,
    bonusCritDamage: 0.06,
    cooldownReduction: 0.02,
    specialChargeBonus: 0.1,
    minDamageFloorBonus: 0.04,
  },
  dragon_heartstring: {
    id: 'dragon_heartstring',
    name: 'Fibra de Coração de Dragão',
    auraColor: '#ef4444',
    glowColor: '#fca5a5',
    trailColor: '#f97316',
    passiveSummary: 'Potência Bruta · +14% Dano Base de Feitiços',
    lore: 'Produz os feitiços mais flamejantes e aprende novas magias com rapidez feroz.',
    bonusAttackPct: 0.14,
    bonusMpPct: 0,
    bonusCritDamage: 0.08,
    cooldownReduction: 0,
    specialChargeBonus: 0.04,
    minDamageFloorBonus: 0,
  },
  unicorn_hair: {
    id: 'unicorn_hair',
    name: 'Pelo de Unicórnio',
    auraColor: '#38bdf8',
    glowColor: '#bae6fd',
    trailColor: '#7dd3fc',
    passiveSummary: '+12% Piso de Dano Consistente · +10% MP Máximo',
    lore: 'Fiel e estável, entrega magia pura sem oscilações mesmo sob pressão.',
    bonusAttackPct: 0.05,
    bonusMpPct: 0.1,
    bonusCritDamage: 0,
    cooldownReduction: 0.03,
    specialChargeBonus: 0.03,
    minDamageFloorBonus: 0.12,
  },
  thestral_hair: {
    id: 'thestral_hair',
    name: 'Pelo de Testrálio',
    auraColor: '#a855f7',
    glowColor: '#e9d5ff',
    trailColor: '#c084fc',
    passiveSummary: 'Maestria Sombria · +18% Dano Crítico e Perfuração',
    lore: 'Substância raríssima dominada apenas por bruxos que encaram o desconhecido.',
    bonusAttackPct: 0.08,
    bonusMpPct: 0.04,
    bonusCritDamage: 0.18,
    cooldownReduction: 0,
    specialChargeBonus: 0.05,
    minDamageFloorBonus: 0.05,
  },
  veela_hair: {
    id: 'veela_hair',
    name: 'Cabelo de Veela',
    auraColor: '#f472b6',
    glowColor: '#fbcfe8',
    trailColor: '#f9a8d4',
    passiveSummary: 'Agilidade Arcana · -12% Recarga de Esquiva e Feitiços',
    lore: 'Temperamental e cintilante, acelera reflexos e conjurações em cadeia.',
    bonusAttackPct: 0.06,
    bonusMpPct: 0.05,
    bonusCritDamage: 0.05,
    cooldownReduction: 0.12,
    specialChargeBonus: 0.06,
    minDamageFloorBonus: 0.02,
  },
}

export const WAND_RARITY_TIER_META: Record<WandRarityTier, WandRarityTierMeta> = {
  apprentice: {
    tier: 'apprentice',
    index: 0,
    rank: 1,
    name: 'Aprendiz (Comum)',
    shortLabel: 'Aprendiz',
    color: '#94a3b8',
    bgTint: 'rgba(148, 163, 184, 0.16)',
    minLevel: 1,
    maxLevel: 15,
    statMultiplier: 1.0,
    pcBonus: 0,
    awakenCoinsCost: 220,
    awakenMaterialsCost: 4,
    awakenPatronosCost: 20,
  },
  initiated: {
    tier: 'initiated',
    index: 1,
    rank: 2,
    name: 'Iniciada (Incomum)',
    shortLabel: 'Iniciada',
    color: '#10b981',
    bgTint: 'rgba(16, 185, 129, 0.18)',
    minLevel: 16,
    maxLevel: 30,
    statMultiplier: 1.25,
    pcBonus: 95,
    awakenCoinsCost: 460,
    awakenMaterialsCost: 8,
    awakenPatronosCost: 35,
  },
  rare: {
    tier: 'rare',
    index: 2,
    rank: 3,
    name: 'Rara (Safira)',
    shortLabel: 'Rara',
    color: '#3b82f6',
    bgTint: 'rgba(59, 130, 246, 0.2)',
    minLevel: 31,
    maxLevel: 50,
    statMultiplier: 1.55,
    pcBonus: 220,
    awakenCoinsCost: 850,
    awakenMaterialsCost: 14,
    awakenPatronosCost: 55,
  },
  epic: {
    tier: 'epic',
    index: 3,
    rank: 4,
    name: 'Épica (Ametista)',
    shortLabel: 'Épica',
    color: '#a855f7',
    bgTint: 'rgba(168, 85, 247, 0.22)',
    minLevel: 51,
    maxLevel: 70,
    statMultiplier: 1.95,
    pcBonus: 410,
    awakenCoinsCost: 1400,
    awakenMaterialsCost: 22,
    awakenPatronosCost: 80,
  },
  legendary: {
    tier: 'legendary',
    index: 4,
    rank: 5,
    name: 'Lendária (Ouro Solar)',
    shortLabel: 'Lendária',
    color: '#f59e0b',
    bgTint: 'rgba(245, 158, 11, 0.24)',
    minLevel: 71,
    maxLevel: 85,
    statMultiplier: 2.45,
    pcBonus: 680,
    awakenCoinsCost: 2200,
    awakenMaterialsCost: 32,
    awakenPatronosCost: 120,
  },
  mythic: {
    tier: 'mythic',
    index: 5,
    rank: 6,
    name: 'Relíquia Ancestral (Mítica)',
    shortLabel: 'Mítica',
    color: '#ef4444',
    bgTint: 'rgba(239, 68, 68, 0.26)',
    minLevel: 86,
    maxLevel: 99,
    statMultiplier: 3.1,
    pcBonus: 1050,
    awakenCoinsCost: 0,
    awakenMaterialsCost: 0,
    awakenPatronosCost: 0,
  },
}

export const WAND_CEREMONY_QUESTIONS: readonly WandCeremonyQuestion[] = [
  {
    id: 'temperament',
    prompt: '1. No centro da Arena de Duelos, um oponente concentra um feitiço devastador. Qual é seu primeiro instinto?',
    options: [
      { label: 'Contra-atacar com chama e fúria', subtitle: 'Poder explosivo e pressão ofensiva' },
      { label: 'Erguer Protego no instante exato', subtitle: 'Equilíbrio, defesa e precisão' },
      { label: 'Deslizar nas sombras e buscar o ponto fraco', subtitle: 'Crítico letal e maestria sombria' },
      { label: 'Encadear feitiços velozes e reações', subtitle: 'Velocidade, ritmo e fluidez arcana' },
    ],
  },
  {
    id: 'artifact',
    prompt: '2. Na vitrine empoeirada da Oficina de Varinhas, qual relíquia chama sua atenção primeiro?',
    options: [
      { label: 'Uma pena dourada que aquece a palma da mão', subtitle: 'Ressonância da Fênix' },
      { label: 'Uma escama rubra pulsante como brasa', subtitle: 'Força do Dragão' },
      { label: 'Um fio prateado que brilha sob a lua', subtitle: 'Pureza do Unicórnio' },
      { label: 'Um cristal violeta cercado de névoa fria', subtitle: 'Mistério do Testrálio & Veela' },
    ],
  },
  {
    id: 'legacy',
    prompt: '3. Pelo que você deseja ser lembrado nos corredores de Hogwarts?',
    options: [
      { label: 'Pela coragem inabalável nas horas mais sombrias', subtitle: 'Azevinho · Carvalho Inglês' },
      { label: 'Pelo domínio lendário de magia ancestral', subtitle: 'Sabugueiro · Teixo' },
      { label: 'Pela sabedoria estratégica e controle do campo', subtitle: 'Videira · Salgueiro' },
      { label: 'Pela velocidade implacável em cada duelo', subtitle: 'Espinheiro · Ébano' },
    ],
  },
]

export function getWandComboKey(woodId: WandWoodId, coreId: WandCoreId): string {
  return `${woodId}__${coreId}`
}

export function resolveRarityTierForLevel(level: number): WandRarityTier {
  const safeLevel = Math.max(1, Math.min(MAX_WAND_LEVEL, Math.floor(level)))
  for (const tier of WAND_RARITY_TIERS) {
    const meta = WAND_RARITY_TIER_META[tier]
    if (safeLevel >= meta.minLevel && safeLevel <= meta.maxLevel) {
      return tier
    }
  }
  return 'mythic'
}

export function getNextWandRarityTier(tier: WandRarityTier): WandRarityTier | null {
  const idx = WAND_RARITY_TIERS.indexOf(tier)
  if (idx < 0 || idx + 1 >= WAND_RARITY_TIERS.length) return null
  return WAND_RARITY_TIERS[idx + 1]
}

export function createInitialWandState(): WandState {
  return {
    woodId: 'holly',
    coreId: 'phoenix_feather',
    upgradeLevel: 1,
    rarityTier: 'apprentice',
    lengthInches: '11½"',
    flexibility: 'Flexível',
    ceremonyCompleted: false,
    perfectAffinity: false,
    unlockedWands: [{ key: getWandComboKey('holly', 'phoenix_feather'), woodId: 'holly', coreId: 'phoenix_feather' }],
    elderWandFragments: 0,
    hasWandOfWands: false,
    wandOfWandsEquipped: false,
    elderWandMythicBossFragmentsTotal: 0,
    elderWandTop1SeasonClaimed: false,
  }
}

export function cloneWandState(wand: WandState): WandState {
  return {
    woodId: wand.woodId,
    coreId: wand.coreId,
    upgradeLevel: wand.upgradeLevel,
    rarityTier: wand.rarityTier,
    lengthInches: wand.lengthInches,
    flexibility: wand.flexibility,
    ceremonyCompleted: wand.ceremonyCompleted,
    perfectAffinity: wand.perfectAffinity,
    ceremonyAnswers: wand.ceremonyAnswers ? [...wand.ceremonyAnswers] as [number, number, number] : undefined,
    unlockedWands: wand.unlockedWands.map(entry => ({ ...entry })),
    elderWandFragments: wand.elderWandFragments ?? 0,
    hasWandOfWands: Boolean(wand.hasWandOfWands),
    wandOfWandsEquipped: Boolean(wand.hasWandOfWands && wand.wandOfWandsEquipped),
    elderWandMythicBossFragmentsTotal: wand.elderWandMythicBossFragmentsTotal ?? 0,
    elderWandTop1SeasonClaimed: Boolean(wand.elderWandTop1SeasonClaimed),
  }
}

export function normalizeWandState(rawWand?: Partial<WandState> | null): WandState {
  return sanitizeWandState(rawWand)
}

export function sanitizeWandState(raw: unknown): WandState {
  const defaults = createInitialWandState()
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return defaults
  const obj = raw as Record<string, unknown>

  const woodId: WandWoodId =
    typeof obj.woodId === 'string' && WAND_WOOD_IDS.includes(obj.woodId as WandWoodId)
      ? (obj.woodId as WandWoodId)
      : defaults.woodId

  const coreId: WandCoreId =
    typeof obj.coreId === 'string' && WAND_CORE_IDS.includes(obj.coreId as WandCoreId)
      ? (obj.coreId as WandCoreId)
      : defaults.coreId

  const upgradeLevel =
    typeof obj.upgradeLevel === 'number' && Number.isFinite(obj.upgradeLevel)
      ? Math.max(1, Math.min(MAX_WAND_LEVEL, Math.floor(obj.upgradeLevel)))
      : defaults.upgradeLevel

  const computedTier = resolveRarityTierForLevel(upgradeLevel)
  const rarityTier: WandRarityTier =
    typeof obj.rarityTier === 'string' && WAND_RARITY_TIERS.includes(obj.rarityTier as WandRarityTier)
      ? (WAND_RARITY_TIER_META[obj.rarityTier as WandRarityTier].index >= WAND_RARITY_TIER_META[computedTier].index
          ? (obj.rarityTier as WandRarityTier)
          : computedTier)
      : computedTier

  const lengthInches =
    typeof obj.lengthInches === 'string' && obj.lengthInches.trim().length > 0
      ? obj.lengthInches
      : defaults.lengthInches

  const flexibility =
    typeof obj.flexibility === 'string' && obj.flexibility.trim().length > 0
      ? obj.flexibility
      : defaults.flexibility

  const ceremonyCompleted = typeof obj.ceremonyCompleted === 'boolean' ? obj.ceremonyCompleted : false
  const perfectAffinity =
    typeof obj.perfectAffinity === 'boolean' ? obj.perfectAffinity : ceremonyCompleted

  let ceremonyAnswers: [number, number, number] | undefined
  if (
    Array.isArray(obj.ceremonyAnswers) &&
    obj.ceremonyAnswers.length === 3 &&
    obj.ceremonyAnswers.every(n => typeof n === 'number' && Number.isFinite(n))
  ) {
    ceremonyAnswers = [
      Math.max(0, Math.min(3, Math.floor(obj.ceremonyAnswers[0]))),
      Math.max(0, Math.min(3, Math.floor(obj.ceremonyAnswers[1]))),
      Math.max(0, Math.min(3, Math.floor(obj.ceremonyAnswers[2]))),
    ]
  }

  const unlockedMap = new Map<string, UnlockedWandEntry>()
  const currentKey = getWandComboKey(woodId, coreId)
  unlockedMap.set(currentKey, { key: currentKey, woodId, coreId })
  if (Array.isArray(obj.unlockedWands)) {
    for (const item of obj.unlockedWands) {
      if (!item || typeof item !== 'object') continue
      const rec = item as Record<string, unknown>
      if (
        typeof rec.woodId === 'string' &&
        WAND_WOOD_IDS.includes(rec.woodId as WandWoodId) &&
        typeof rec.coreId === 'string' &&
        WAND_CORE_IDS.includes(rec.coreId as WandCoreId)
      ) {
        const key = getWandComboKey(rec.woodId as WandWoodId, rec.coreId as WandCoreId)
        unlockedMap.set(key, { key, woodId: rec.woodId as WandWoodId, coreId: rec.coreId as WandCoreId })
      }
    }
  }

  const elderWandFragments =
    typeof obj.elderWandFragments === 'number' && Number.isFinite(obj.elderWandFragments)
      ? Math.max(0, Math.floor(obj.elderWandFragments))
      : 0
  const hasWandOfWands = typeof obj.hasWandOfWands === 'boolean' ? obj.hasWandOfWands : false
  const wandOfWandsEquipped =
    hasWandOfWands && typeof obj.wandOfWandsEquipped === 'boolean' ? obj.wandOfWandsEquipped : false
  const elderWandMythicBossFragmentsTotal =
    typeof obj.elderWandMythicBossFragmentsTotal === 'number' &&
    Number.isFinite(obj.elderWandMythicBossFragmentsTotal)
      ? Math.max(0, Math.floor(obj.elderWandMythicBossFragmentsTotal))
      : 0
  const elderWandTop1SeasonClaimed =
    typeof obj.elderWandTop1SeasonClaimed === 'boolean' ? obj.elderWandTop1SeasonClaimed : false

  return {
    woodId,
    coreId,
    upgradeLevel,
    rarityTier,
    lengthInches,
    flexibility,
    ceremonyCompleted,
    perfectAffinity,
    ceremonyAnswers,
    unlockedWands: Array.from(unlockedMap.values()),
    elderWandFragments,
    hasWandOfWands,
    wandOfWandsEquipped,
    elderWandMythicBossFragmentsTotal,
    elderWandTop1SeasonClaimed,
  }
}

export function formatWandDisplayName(wand: Pick<WandState, 'woodId' | 'coreId' | 'rarityTier' | 'upgradeLevel'>): string {
  const wood = WAND_WOOD_CATALOG[wand.woodId]
  const core = WAND_CORE_CATALOG[wand.coreId]
  const rarity = WAND_RARITY_TIER_META[wand.rarityTier]
  return `Varinha de ${wood.name} & ${core.name} — ${rarity.shortLabel} +${wand.upgradeLevel}`
}

export function evaluateWandCeremony(answers: [number, number, number]): WandBlueprint {
  const a0 = Math.max(0, Math.min(3, Math.floor(answers[0])))
  const a1 = Math.max(0, Math.min(3, Math.floor(answers[1])))
  const a2 = Math.max(0, Math.min(3, Math.floor(answers[2])))

  // Mapeamento determinístico de madeira conforme instinto + legado
  const woodMatrix: WandWoodId[][] = [
    ['holly', 'elder', 'willow', 'ebony'],
    ['english_oak', 'yew', 'vine', 'hawthorn'],
    ['ebony', 'yew', 'vine', 'elder'],
    ['holly', 'elder', 'willow', 'hawthorn'],
  ]
  const woodId = woodMatrix[a0][a2]

  // Mapeamento determinístico de núcleo conforme artefato + instinto
  const coreOrder: WandCoreId[] = [
    'phoenix_feather',
    'dragon_heartstring',
    'unicorn_hair',
    a0 === 3 ? 'veela_hair' : 'thestral_hair',
  ]
  const coreId = coreOrder[a1]

  const lengthInches = WAND_LENGTH_OPTIONS[(a0 + a1 + a2) % WAND_LENGTH_OPTIONS.length]
  const flexibility = WAND_FLEXIBILITY_OPTIONS[(a0 * 2 + a2) % WAND_FLEXIBILITY_OPTIONS.length]

  const wood = WAND_WOOD_CATALOG[woodId]
  const core = WAND_CORE_CATALOG[coreId]

  return {
    woodId,
    coreId,
    lengthInches,
    flexibility,
    ceremonyCompleted: true,
    perfectAffinity: true,
    affinityTitle: `Afinidade Perfeita: ${wood.name} & ${core.name}`,
    affinityQuote: `A varinha de ${wood.name} (${lengthInches}, ${flexibility}) com núcleo de ${core.name} reconheceu seu espírito em um clarão dourado.`,
  }
}

export function applyWandCeremonyResult(wand: WandState, answers: [number, number, number]): {
  blueprint: WandBlueprint
  wand: WandState
} {
  const blueprint = evaluateWandCeremony(answers)
  wand.woodId = blueprint.woodId
  wand.coreId = blueprint.coreId
  wand.lengthInches = blueprint.lengthInches
  wand.flexibility = blueprint.flexibility
  wand.ceremonyCompleted = true
  wand.perfectAffinity = true
  wand.ceremonyAnswers = [...answers] as [number, number, number]
  const comboKey = getWandComboKey(blueprint.woodId, blueprint.coreId)
  if (!wand.unlockedWands.some(entry => entry.key === comboKey)) {
    wand.unlockedWands = [...wand.unlockedWands, { key: comboKey, woodId: blueprint.woodId, coreId: blueprint.coreId }]
  }
  return { blueprint, wand: cloneWandState(wand) }
}

export function getWandRefineCost(level: number): { coins: number; refineMaterials: number } {
  const safeLevel = Math.max(1, Math.min(MAX_WAND_LEVEL, Math.floor(level)))
  return {
    coins: 45 + safeLevel * 22,
    refineMaterials: 1 + Math.floor((safeLevel - 1) / 8),
  }
}

export function getWandAwakenCost(tier: WandRarityTier): {
  nextTier: WandRarityTier
  coins: number
  refineMaterials: number
  patronos: number
} | null {
  const nextTier = getNextWandRarityTier(tier)
  if (!nextTier) return null
  const meta = WAND_RARITY_TIER_META[tier]
  return {
    nextTier,
    coins: meta.awakenCoinsCost,
    refineMaterials: meta.awakenMaterialsCost,
    patronos: meta.awakenPatronosCost,
  }
}

export function isWandAtRarityCap(wand: Pick<WandState, 'upgradeLevel' | 'rarityTier'>): boolean {
  const meta = WAND_RARITY_TIER_META[wand.rarityTier]
  return wand.upgradeLevel >= meta.maxLevel && getNextWandRarityTier(wand.rarityTier) !== null
}

export function computeWandStats(wand: WandState): WandComputedBonuses {
  const wood = WAND_WOOD_CATALOG[wand.woodId]
  const core = WAND_CORE_CATALOG[wand.coreId]
  const wandOfWandsActive = Boolean(wand.hasWandOfWands && wand.wandOfWandsEquipped)
  const effectiveRarity = wandOfWandsActive
    ? WAND_RARITY_TIER_META.mythic
    : WAND_RARITY_TIER_META[wand.rarityTier]
  const safeLevel = wandOfWandsActive
    ? MAX_WAND_LEVEL
    : Math.max(1, Math.min(MAX_WAND_LEVEL, Math.floor(wand.upgradeLevel)))
  const mult = effectiveRarity.statMultiplier
  const supremeMult = wandOfWandsActive ? 1.28 : 1

  // Escala progressiva Nv. 1..99 (+28% exclusivo quando Varinha das Varinhas estiver equipada)
  const rawMagicAttack = Math.round(
    (8 + safeLevel * 2.2) * mult * (1 + wood.bonusAttackPct + core.bonusAttackPct) * supremeMult,
  )
  const rawBonusHp = Math.round((12 + safeLevel * 4.5) * mult * (1 + wood.bonusHpPct) * (wandOfWandsActive ? 1.18 : 1))
  const rawBonusMp = Math.round((10 + safeLevel * 3.0) * mult * (1 + core.bonusMpPct) * (wandOfWandsActive ? 1.22 : 1))
  const rawBonusStability = Math.round(
    (6 + safeLevel * 1.6) * mult * (1 + wood.bonusStabilityPct) * (wandOfWandsActive ? 1.18 : 1),
  )

  const critChance = Number(
    Math.min(
      wandOfWandsActive ? 0.55 : 0.45,
      0.04 + wood.bonusCritChance + effectiveRarity.index * 0.015 + (wandOfWandsActive ? 0.08 : 0),
    ).toFixed(4),
  )
  const critDamage = Number(
    (wood.bonusCritDamage + core.bonusCritDamage + effectiveRarity.index * 0.04 + (wandOfWandsActive ? 0.25 : 0)).toFixed(4),
  )
  const cooldownReduction = Number(
    Math.min(
      wandOfWandsActive ? 0.34 : 0.28,
      wood.cooldownReduction + core.cooldownReduction + (wandOfWandsActive ? 0.06 : 0),
    ).toFixed(4),
  )
  const magicRegenBonus = Number(
    ((0.2 + safeLevel * 0.04) * (1 + wood.bonusMpRegenPct) * (wandOfWandsActive ? 1.2 : 1)).toFixed(2),
  )
  const specialChargeBonus = Number(
    (core.specialChargeBonus + (wandOfWandsActive ? WAND_OF_WANDS_SPECIAL_CHARGE_BONUS : 0)).toFixed(4),
  )

  const baseWandPc = Math.round(
    (effectiveRarity.pcBonus +
      safeLevel * 14 * mult +
      rawMagicAttack * 3.2 +
      rawBonusHp * 0.25 +
      rawBonusMp * 0.4 +
      rawBonusStability * 0.6 +
      critChance * 180 +
      critDamage * 140 +
      cooldownReduction * 240) *
      (wandOfWandsActive ? 1.22 : 1),
  )
  const perfectAffinityBonusPc = wand.perfectAffinity ? Math.round(baseWandPc * 0.15) : 0
  const wandCombatPower = baseWandPc + perfectAffinityBonusPc

  // Delta real adicionado ao bruxo acima da varinha inicial padrão (Nv.1 Aprendiz sem cerimônia)
  const isDefaultStarter =
    !wandOfWandsActive &&
    safeLevel === 1 &&
    wand.rarityTier === 'apprentice' &&
    !wand.ceremonyCompleted &&
    !wand.perfectAffinity &&
    wand.woodId === 'holly' &&
    wand.coreId === 'phoenix_feather'

  const levelSteps = safeLevel - 1
  const attributesDelta: AttributeValues = isDefaultStarter
    ? { hp: 0, attack: 0, defense: 0, magic: 0, critDamage: 0, goldGain: 0 }
    : {
        hp: Math.round((levelSteps * 3.2 * mult + (wood.bonusHpPct > 0 ? Math.round(18 * mult) : 0)) * (wandOfWandsActive ? 1.18 : 1)),
        attack: Math.round((levelSteps * 1.4 * mult + effectiveRarity.index * 5 + (wand.perfectAffinity ? 4 : 0)) * supremeMult),
        defense: Math.round((effectiveRarity.index * 2 + (wood.bonusStabilityPct > 0 ? Math.round(3 * mult) : 0)) * (wandOfWandsActive ? 1.2 : 1)),
        magic: Math.round((levelSteps * 2.0 * mult + effectiveRarity.index * 6 + (core.bonusMpPct > 0 ? Math.round(12 * mult) : 0)) * (wandOfWandsActive ? 1.22 : 1)),
        critDamage: Number((effectiveRarity.index * 0.03 + (wand.woodId === 'yew' || wand.coreId === 'thestral_hair' ? 0.08 : 0) + (wandOfWandsActive ? 0.22 : 0)).toFixed(4)),
        goldGain: 0,
      }

  const stabilityDelta = isDefaultStarter
    ? 0
    : Math.round((levelSteps * 1.1 * mult + effectiveRarity.index * 6 + (wood.bonusStabilityPct > 0 ? 12 : 0)) * (wandOfWandsActive ? 1.18 : 1))

  const cooldownReductionDelta = isDefaultStarter ? 0 : cooldownReduction

  // Calcula PC incremental em relação à varinha inicial padrão para somar no Total PC sem quebrar baseline 593
  let pcDelta = 0
  if (!isDefaultStarter) {
    const baseline = createInitialWandState()
    const baselineRaw = computeBaselineApprenticePc(baseline)
    pcDelta = Math.max(0, wandCombatPower - baselineRaw)
  }

  return {
    magicAttack: rawMagicAttack,
    bonusHp: rawBonusHp,
    bonusMp: rawBonusMp,
    bonusStability: rawBonusStability,
    critChance,
    critDamage,
    cooldownReduction,
    magicRegenBonus,
    specialChargeBonus,
    wandCombatPower,
    perfectAffinityBonusPc,
    wandOfWandsActive,
    echoOfDestinyPassive: wandOfWandsActive
      ? 'Eco do Destino: 15% de chance de disparar um Eco Arcano gratuito (65% dano, 0 MP) + 20% carga do Supremo [X].'
      : null,
    woodPassive: wood.passiveSummary,
    corePassive: core.passiveSummary,
    attributesDelta,
    stabilityDelta,
    cooldownReductionDelta,
    pcDelta,
  }
}

function computeBaselineApprenticePc(wand: WandState): number {
  const wood = WAND_WOOD_CATALOG[wand.woodId]
  const core = WAND_CORE_CATALOG[wand.coreId]
  const rarity = WAND_RARITY_TIER_META[wand.rarityTier]
  const rawMagicAttack = Math.round((8 + 2.2) * (1 + wood.bonusAttackPct + core.bonusAttackPct))
  const rawBonusHp = Math.round((12 + 4.5) * (1 + wood.bonusHpPct))
  const rawBonusMp = Math.round((10 + 3.0) * (1 + core.bonusMpPct))
  const rawBonusStability = Math.round((6 + 1.6) * (1 + wood.bonusStabilityPct))
  const critChance = Number((0.04 + wood.bonusCritChance).toFixed(4))
  const critDamage = Number((wood.bonusCritDamage + core.bonusCritDamage).toFixed(4))
  const cooldownReduction = Number((wood.cooldownReduction + core.cooldownReduction).toFixed(4))
  return Math.round(
    rarity.pcBonus +
      14 +
      rawMagicAttack * 3.2 +
      rawBonusHp * 0.25 +
      rawBonusMp * 0.4 +
      rawBonusStability * 0.6 +
      critChance * 180 +
      critDamage * 140 +
      cooldownReduction * 240,
  )
}

export function canRefineWand(
  wand: WandState,
  wallet: Pick<ResourceWallet, 'coins' | 'refineMaterials'>,
): { ok: true; cost: { coins: number; refineMaterials: number } } | { ok: false; reason: string; needsAwaken?: boolean } {
  if (wand.upgradeLevel >= MAX_WAND_LEVEL) {
    return { ok: false, reason: `Varinha já atingiu o nível máximo (Nv. ${MAX_WAND_LEVEL}).` }
  }
  const tierMeta = WAND_RARITY_TIER_META[wand.rarityTier]
  if (wand.upgradeLevel >= tierMeta.maxLevel) {
    const nextTier = getNextWandRarityTier(wand.rarityTier)
    const nextName = nextTier ? WAND_RARITY_TIER_META[nextTier].shortLabel : 'próximo grau'
    return {
      ok: false,
      needsAwaken: true,
      reason: `Teto da raridade ${tierMeta.shortLabel} (Nv. ${tierMeta.maxLevel}) atingido! Execute o Despertar para ${nextName}.`,
    }
  }
  const cost = getWandRefineCost(wand.upgradeLevel)
  if (wallet.coins < cost.coins || wallet.refineMaterials < cost.refineMaterials) {
    return {
      ok: false,
      reason: `Recursos insuficientes (${cost.coins} Moedas e ${cost.refineMaterials} Refino necessários).`,
    }
  }
  return { ok: true, cost }
}

export function refineWandLevels(
  wand: WandState,
  wallet: Pick<ResourceWallet, 'coins' | 'refineMaterials'>,
  steps: 1 | 5,
):
  | { ok: true; levelsGained: number; newLevel: number; spentCoins: number; spentMaterials: number; hitRarityCap: boolean; wand: WandState }
  | { ok: false; reason: string; needsAwaken?: boolean; wand: WandState } {
  const firstCheck = canRefineWand(wand, wallet)
  if (!firstCheck.ok) {
    return { ok: false, reason: firstCheck.reason, needsAwaken: firstCheck.needsAwaken, wand }
  }

  let levelsGained = 0
  let spentCoins = 0
  let spentMaterials = 0

  for (let i = 0; i < steps; i++) {
    const check = canRefineWand(wand, wallet)
    if (!check.ok) break
    wallet.coins -= check.cost.coins
    wallet.refineMaterials -= check.cost.refineMaterials
    spentCoins += check.cost.coins
    spentMaterials += check.cost.refineMaterials
    wand.upgradeLevel += 1
    levelsGained += 1
  }

  return {
    ok: true,
    levelsGained,
    newLevel: wand.upgradeLevel,
    spentCoins,
    spentMaterials,
    hitRarityCap: isWandAtRarityCap(wand),
    wand: cloneWandState(wand),
  }
}

export function awakenWandTier(
  wand: WandState,
  wallet: Pick<ResourceWallet, 'coins' | 'refineMaterials' | 'patronos'>,
  usePatronos = false,
):
  | { ok: true; newTier: WandRarityTier; newLevel: number; spentPatronos: number; spentCoins: number; spentMaterials: number; wand: WandState }
  | { ok: false; reason: string; wand: WandState } {
  const tierMeta = WAND_RARITY_TIER_META[wand.rarityTier]
  const cost = getWandAwakenCost(wand.rarityTier)
  if (!cost) {
    return { ok: false, reason: 'Varinha já está na raridade máxima (Relíquia Ancestral Mítica).', wand }
  }
  if (wand.upgradeLevel < tierMeta.maxLevel) {
    return {
      ok: false,
      reason: `Alcance o Nv. ${tierMeta.maxLevel} antes de despertar para ${WAND_RARITY_TIER_META[cost.nextTier].shortLabel}.`,
      wand,
    }
  }

  let spentPatronos = 0
  let spentCoins = 0
  let spentMaterials = 0

  if (usePatronos) {
    if (wallet.patronos < cost.patronos) {
      return { ok: false, reason: `Patronos insuficientes (${wallet.patronos}/${cost.patronos}).`, wand }
    }
    wallet.patronos -= cost.patronos
    spentPatronos = cost.patronos
  } else {
    if (wallet.coins < cost.coins || wallet.refineMaterials < cost.refineMaterials) {
      return {
        ok: false,
        reason: `Recursos insuficientes (${cost.coins} Moedas e ${cost.refineMaterials} Refino, ou use ${cost.patronos} Patronos).`,
        wand,
      }
    }
    wallet.coins -= cost.coins
    wallet.refineMaterials -= cost.refineMaterials
    spentCoins = cost.coins
    spentMaterials = cost.refineMaterials
  }

  wand.rarityTier = cost.nextTier
  wand.upgradeLevel = WAND_RARITY_TIER_META[cost.nextTier].minLevel
  return {
    ok: true,
    newTier: wand.rarityTier,
    newLevel: wand.upgradeLevel,
    spentPatronos,
    spentCoins,
    spentMaterials,
    wand: cloneWandState(wand),
  }
}

export function forgeOrSelectWandBlueprint(
  wand: WandState,
  wallet: Pick<ResourceWallet, 'coins' | 'patronos'>,
  woodId: WandWoodId,
  coreId: WandCoreId,
  currency: 'coins' | 'patronos',
):
  | { ok: true; unlockedNew: boolean; spent: number; wand: WandState }
  | { ok: false; reason: string; wand: WandState } {
  const comboKey = getWandComboKey(woodId, coreId)
  const alreadyUnlocked = wand.unlockedWands.some(entry => entry.key === comboKey)

  if (alreadyUnlocked) {
    wand.woodId = woodId
    wand.coreId = coreId
    return { ok: true, unlockedNew: false, spent: 0, wand: cloneWandState(wand) }
  }

  const cost = currency === 'patronos' ? WAND_FORGE_PATRONOS_COST : WAND_FORGE_COINS_COST
  if (currency === 'patronos') {
    if (wallet.patronos < cost) {
      return { ok: false, reason: `Patronos insuficientes (${wallet.patronos}/${cost}).`, wand }
    }
    wallet.patronos -= cost
  } else {
    if (wallet.coins < cost) {
      return { ok: false, reason: `Moedas insuficientes (${wallet.coins}/${cost}).`, wand }
    }
    wallet.coins -= cost
  }

  wand.woodId = woodId
  wand.coreId = coreId
  wand.unlockedWands = [...wand.unlockedWands, { key: comboKey, woodId, coreId }]
  return { ok: true, unlockedNew: true, spent: cost, wand: cloneWandState(wand) }
}


export interface AstralChestRollEntry {
  kind: 'full_wand_of_wands' | 'elder_fragments' | 'gems' | 'materials' | 'coins'
  label: string
  amount: number
  isJackpot: boolean
}

export interface AstralChestResult {
  ok: true
  spentPatronos: number
  rolls: AstralChestRollEntry[]
  totalFragmentsGained: number
  wonFullWand: boolean
  coinsGained: number
  materialsGained: number
  gemsGained: number
  wand: WandState
}

const ASTRAL_GEM_TYPES = ['ruby', 'sapphire', 'topaz', 'emerald'] as const

/**
 * Baú Astral de Patronos (120 Patronos 1x | 540 Patronos 5x):
 * - 0,05% chance raríssima de conceder a Varinha das Varinhas completa
 * - 0,40% chance de conceder 5 a 10 Fragmentos da Varinha das Varinhas
 * - Demais rolagens concedem pacotes generosos de Refino, Moedas ou Gemas Nv. 2–3
 */
export function summonWandOfWandsAstralChest(
  wand: WandState,
  wallet: Pick<ResourceWallet, 'coins' | 'refineMaterials' | 'patronos'>,
  gemBag: Record<string, number>,
  count: 1 | 5,
  rng: () => number = Math.random,
): AstralChestResult | { ok: false; reason: string; wand: WandState } {
  const cost = count === 5 ? ASTRAL_CHEST_COST_5X : ASTRAL_CHEST_COST_1X
  if (wallet.patronos < cost) {
    return {
      ok: false,
      reason: `Patronos insuficientes (${wallet.patronos}/${cost}).`,
      wand: cloneWandState(wand),
    }
  }

  wallet.patronos -= cost
  const rolls: AstralChestRollEntry[] = []
  let totalFragmentsGained = 0
  let wonFullWand = false
  let coinsGained = 0
  let materialsGained = 0
  let gemsGained = 0

  for (let i = 0; i < count; i++) {
    const r = rng()
    if (r < 0.0005) {
      wonFullWand = true
      if (!wand.hasWandOfWands) {
        wand.hasWandOfWands = true
        wand.wandOfWandsEquipped = true
        rolls.push({
          kind: 'full_wand_of_wands',
          label: 'RELÍQUIA SUPREMA: Varinha das Varinhas Completa!',
          amount: 1,
          isJackpot: true,
        })
      } else {
        // Já possuía: converte em 25 fragmentos bônus + 800 moedas
        wand.elderWandFragments += 25
        totalFragmentsGained += 25
        wallet.coins += 800
        coinsGained += 800
        rolls.push({
          kind: 'elder_fragments',
          label: 'Eco Supremo: +25 Fragmentos & +800 Moedas',
          amount: 25,
          isJackpot: true,
        })
      }
    } else if (r < 0.0045) {
      const frags = 5 + Math.floor(rng() * 6) // 5..10 fragmentos
      wand.elderWandFragments += frags
      totalFragmentsGained += frags
      rolls.push({
        kind: 'elder_fragments',
        label: `+${frags} Fragmentos da Varinha das Varinhas`,
        amount: frags,
        isJackpot: true,
      })
    } else if (r < 0.34) {
      const mats = 5 + Math.floor(rng() * 6) // 5..10 materiais de refino
      wallet.refineMaterials += mats
      materialsGained += mats
      rolls.push({
        kind: 'materials',
        label: `+${mats} Materiais de Refino`,
        amount: mats,
        isJackpot: false,
      })
    } else if (r < 0.67) {
      const gemType = ASTRAL_GEM_TYPES[Math.floor(rng() * ASTRAL_GEM_TYPES.length)]
      const tier = rng() < 0.25 ? 3 : 2
      const key = `${gemType}_${tier}`
      gemBag[key] = (gemBag[key] ?? 0) + 1
      gemsGained += 1
      rolls.push({
        kind: 'gems',
        label: `1× Gema Nv. ${tier} (${gemType})`,
        amount: 1,
        isJackpot: false,
      })
    } else {
      const coins = 240 + Math.floor(rng() * 260) // 240..499 moedas
      wallet.coins += coins
      coinsGained += coins
      rolls.push({
        kind: 'coins',
        label: `+${coins} Moedas Arcanas`,
        amount: coins,
        isJackpot: false,
      })
    }
  }

  return {
    ok: true,
    spentPatronos: cost,
    rolls,
    totalFragmentsGained,
    wonFullWand,
    coinsGained,
    materialsGained,
    gemsGained,
    wand: cloneWandState(wand),
  }
}

export function grantMythicBossElderFragments(
  wand: WandState,
  rng: () => number = Math.random,
): { granted: number; totalFragments: number } {
  if (wand.rarityTier !== 'mythic') {
    return { granted: 0, totalFragments: wand.elderWandFragments }
  }
  const granted = 1 + (rng() < 0.5 ? 1 : 0) // 1..2 fragmentos
  wand.elderWandFragments += granted
  wand.elderWandMythicBossFragmentsTotal = (wand.elderWandMythicBossFragmentsTotal ?? 0) + granted
  return { granted, totalFragments: wand.elderWandFragments }
}

export function grantTop1DuelingElderFragments(
  wand: WandState,
  rng: () => number = Math.random,
): { granted: number; alreadyClaimed: boolean; totalFragments: number } {
  if (wand.elderWandTop1SeasonClaimed) {
    return { granted: 0, alreadyClaimed: true, totalFragments: wand.elderWandFragments }
  }
  const granted = 15 + Math.floor(rng() * 16) // 15..30 fragmentos
  wand.elderWandFragments += granted
  wand.elderWandTop1SeasonClaimed = true
  return { granted, alreadyClaimed: false, totalFragments: wand.elderWandFragments }
}

export function forgeWandOfWands(
  wand: WandState,
): { ok: true; wand: WandState } | { ok: false; reason: string; wand: WandState } {
  if (wand.hasWandOfWands) {
    return { ok: false, reason: 'Você já forjou a Varinha das Varinhas.', wand: cloneWandState(wand) }
  }
  if (wand.elderWandFragments < WAND_OF_WANDS_FRAGMENTS_REQUIRED) {
    return {
      ok: false,
      reason: `Fragmentos insuficientes (${wand.elderWandFragments}/${WAND_OF_WANDS_FRAGMENTS_REQUIRED}).`,
      wand: cloneWandState(wand),
    }
  }
  wand.elderWandFragments -= WAND_OF_WANDS_FRAGMENTS_REQUIRED
  wand.hasWandOfWands = true
  wand.wandOfWandsEquipped = true
  return { ok: true, wand: cloneWandState(wand) }
}

export function toggleWandOfWandsEquip(
  wand: WandState,
): { ok: true; equipped: boolean; wand: WandState } | { ok: false; reason: string; wand: WandState } {
  if (!wand.hasWandOfWands) {
    return {
      ok: false,
      reason: 'Forje ou obtenha a Varinha das Varinhas primeiro.',
      wand: cloneWandState(wand),
    }
  }
  wand.wandOfWandsEquipped = !wand.wandOfWandsEquipped
  return { ok: true, equipped: wand.wandOfWandsEquipped, wand: cloneWandState(wand) }
}
