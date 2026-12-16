import type { AcademyHouseId } from '../character/HouseSystem'
import { UNIFORM_TRIM_METALS, type UniformTrimMetalId } from './WardrobeSystem'

export const DYE_CHANNEL_IDS = ['primary', 'secondary', 'detail'] as const
export type DyeChannelId = (typeof DYE_CHANNEL_IDS)[number]

/** Mapeamento dos canais de tintura para máscaras PNG RGB na Fase 2 */
export type DyeMaskRgbChannel = 'R' | 'G' | 'B'

export const DYE_MASK_CHANNEL_MAP: Readonly<Record<DyeChannelId, DyeMaskRgbChannel>> = {
  primary: 'R',
  secondary: 'G',
  detail: 'B',
}

export interface DyeColorRamp {
  deep: string
  shadow: string
  base: string
  highlight: string
}

export type DyeCategory = 'house' | 'metallic' | 'classic' | 'arcane'

export interface DyeDefinition {
  id: string
  name: string
  category: DyeCategory
  ramp: DyeColorRamp
  starter?: boolean
  houseId?: AcademyHouseId
  description: string
}

export interface SlotDyeChannels {
  primary: string | null
  secondary: string | null
  detail: string | null
}

export interface ResolvedSlotDyeRamps {
  primary: DyeColorRamp | null
  secondary: DyeColorRamp | null
  detail: DyeColorRamp | null
}

function getTrimMetalHex(id: UniformTrimMetalId, fallback: string): string {
  return UNIFORM_TRIM_METALS.find(m => m.id === id)?.hex ?? fallback
}

export const DYE_CATALOG: readonly DyeDefinition[] = [
  // === PALETAS OFICIAIS DAS 4 CASAS ===
  {
    id: 'dye_ignisval_primary',
    name: 'Carmesim de Ignisval',
    category: 'house',
    houseId: 'ignisval',
    starter: true,
    ramp: {
      deep: '#4a0b12',
      shadow: '#73131d',
      base: '#9e1c28',
      highlight: '#d63b47',
    },
    description: 'Vermelho carmesim nobre oficial da Casa Ignisval.',
  },
  {
    id: 'dye_ignisval_secondary',
    name: 'Ouro Solar de Ignisval',
    category: 'house',
    houseId: 'ignisval',
    starter: true,
    ramp: {
      deep: '#713f12',
      shadow: '#b47b06',
      base: '#eab308',
      highlight: '#fef08a',
    },
    description: 'Dourado solar das listras e brasões da Casa Ignisval.',
  },
  {
    id: 'dye_aethelgard_primary',
    name: 'Safira de Aethelgard',
    category: 'house',
    houseId: 'aethelgard',
    starter: true,
    ramp: {
      deep: '#102563',
      shadow: '#16389c',
      base: '#1d4ed8',
      highlight: '#60a5fa',
    },
    description: 'Azul safira estrelado oficial da Casa Aethelgard.',
  },
  {
    id: 'dye_aethelgard_secondary',
    name: 'Prata Astral de Aethelgard',
    category: 'house',
    houseId: 'aethelgard',
    starter: true,
    ramp: {
      deep: '#475569',
      shadow: '#94a3b8',
      base: '#cbd5e1',
      highlight: '#f8fafc',
    },
    description: 'Prata celeste dos detalhes e listras da Casa Aethelgard.',
  },
  {
    id: 'dye_viperion_primary',
    name: 'Esmeralda de Viperion',
    category: 'house',
    houseId: 'viperion',
    starter: true,
    ramp: {
      deep: '#022c22',
      shadow: '#046c4e',
      base: '#059669',
      highlight: '#34d399',
    },
    description: 'Verde esmeralda profundo oficial da Casa Viperion.',
  },
  {
    id: 'dye_viperion_secondary',
    name: 'Prata Serpente de Viperion',
    category: 'house',
    houseId: 'viperion',
    starter: true,
    ramp: {
      deep: '#475569',
      shadow: '#94a3b8',
      base: '#cbd5e1',
      highlight: '#f1f5f9',
    },
    description: 'Prata fria das listras e adornos da Casa Viperion.',
  },
  {
    id: 'dye_terravale_primary',
    name: 'Âmbar de Terravale',
    category: 'house',
    houseId: 'terravale',
    starter: true,
    ramp: {
      deep: '#6b3403',
      shadow: '#a15605',
      base: '#d97706',
      highlight: '#fbbf24',
    },
    description: 'Âmbar dourado terroso oficial da Casa Terravale.',
  },
  {
    id: 'dye_terravale_secondary',
    name: 'Grafite de Terravale',
    category: 'house',
    houseId: 'terravale',
    starter: true,
    ramp: {
      deep: '#09090b',
      shadow: '#18181b',
      base: '#27272a',
      highlight: '#52525b',
    },
    description: 'Cinza grafite sólido das faixas da Casa Terravale.',
  },

  // === TINTURAS METÁLICAS / DETALHES (ALINHADAS A UNIFORM_TRIM_METALS) ===
  {
    id: 'dye_metal_gold',
    name: 'Ouro Antigo',
    category: 'metallic',
    starter: true,
    ramp: {
      deep: '#78350f',
      shadow: '#b45309',
      base: getTrimMetalHex('gold', '#fbbf24'),
      highlight: '#fef08a',
    },
    description: 'Acabamento metálico dourado clássico para fechos e bordados.',
  },
  {
    id: 'dye_metal_silver',
    name: 'Prata Polida',
    category: 'metallic',
    starter: true,
    ramp: {
      deep: '#475569',
      shadow: '#94a3b8',
      base: getTrimMetalHex('silver', '#e2e8f0'),
      highlight: '#ffffff',
    },
    description: 'Acabamento metálico prateado de alto brilho.',
  },
  {
    id: 'dye_metal_bronze',
    name: 'Bronze Forjado',
    category: 'metallic',
    starter: true,
    ramp: {
      deep: '#451a03',
      shadow: '#92400e',
      base: getTrimMetalHex('bronze', '#d97706'),
      highlight: '#fcd34d',
    },
    description: 'Acabamento de bronze escovado dos artífices.',
  },
  {
    id: 'dye_metal_arcane',
    name: 'Cristal Arcano',
    category: 'arcane',
    starter: true,
    ramp: {
      deep: '#0c4a6e',
      shadow: '#0284c7',
      base: getTrimMetalHex('arcane', '#38bdf8'),
      highlight: '#bae6fd',
    },
    description: 'Brilho cristalino infundido em mana pura.',
  },

  // === TINTURAS CLÁSSICAS ADICIONAIS ===
  {
    id: 'dye_obsidian_black',
    name: 'Obsidiana Noturna',
    category: 'classic',
    starter: true,
    ramp: {
      deep: '#07090f',
      shadow: '#111827',
      base: '#1f2937',
      highlight: '#4b5563',
    },
    description: 'Preto profundo para mantos e sobretudos discretos.',
  },
  {
    id: 'dye_ivory_linen',
    name: 'Linho Marfim',
    category: 'classic',
    starter: true,
    ramp: {
      deep: '#78716c',
      shadow: '#d6d3d1',
      base: '#f5f5f4',
      highlight: '#ffffff',
    },
    description: 'Branco-marfim natural para camisas e túnicas.',
  },
  {
    id: 'dye_royal_violet',
    name: 'Violeta Rúnico',
    category: 'arcane',
    ramp: {
      deep: '#3b0764',
      shadow: '#6b21a8',
      base: '#9333ea',
      highlight: '#d8b4fe',
    },
    description: 'Púrpura arcano utilizado por mestres de encantamentos.',
  },
]

const DYE_BY_ID: ReadonlyMap<string, DyeDefinition> = new Map(DYE_CATALOG.map(d => [d.id, d]))

export const HOUSE_DEFAULT_DYE_IDS: Readonly<
  Record<AcademyHouseId, { primary: string; secondary: string; detail: string }>
> = {
  ignisval: {
    primary: 'dye_ignisval_primary',
    secondary: 'dye_ignisval_secondary',
    detail: 'dye_metal_gold',
  },
  aethelgard: {
    primary: 'dye_aethelgard_primary',
    secondary: 'dye_aethelgard_secondary',
    detail: 'dye_metal_silver',
  },
  viperion: {
    primary: 'dye_viperion_primary',
    secondary: 'dye_viperion_secondary',
    detail: 'dye_metal_silver',
  },
  terravale: {
    primary: 'dye_terravale_primary',
    secondary: 'dye_terravale_secondary',
    detail: 'dye_metal_bronze',
  },
}

const TRIM_METAL_TO_DYE_ID: Readonly<Record<UniformTrimMetalId, string>> = {
  gold: 'dye_metal_gold',
  silver: 'dye_metal_silver',
  bronze: 'dye_metal_bronze',
  arcane: 'dye_metal_arcane',
}

export function getDyeById(dyeId: string | null | undefined): DyeDefinition | undefined {
  if (!dyeId) return undefined
  return DYE_BY_ID.get(dyeId)
}

export function isValidDyeId(dyeId: unknown): dyeId is string {
  return typeof dyeId === 'string' && DYE_BY_ID.has(dyeId)
}

export function createEmptySlotDyeChannels(): SlotDyeChannels {
  return { primary: null, secondary: null, detail: null }
}

export function normalizeSlotDyeChannels(raw?: Partial<SlotDyeChannels> | null): SlotDyeChannels {
  if (!raw || typeof raw !== 'object') return createEmptySlotDyeChannels()
  return {
    primary: isValidDyeId(raw.primary) ? raw.primary : null,
    secondary: isValidDyeId(raw.secondary) ? raw.secondary : null,
    detail: isValidDyeId(raw.detail) ? raw.detail : null,
  }
}

export function hasAnySlotDye(channels?: Partial<SlotDyeChannels> | null): boolean {
  if (!channels) return false
  return Boolean(channels.primary || channels.secondary || channels.detail)
}

export function getHouseDefaultDyeChannels(
  houseId: AcademyHouseId,
  trimMetal?: UniformTrimMetalId,
): SlotDyeChannels {
  const houseDyes = HOUSE_DEFAULT_DYE_IDS[houseId]
  return {
    primary: houseDyes.primary,
    secondary: houseDyes.secondary,
    detail: trimMetal ? TRIM_METAL_TO_DYE_ID[trimMetal] : houseDyes.detail,
  }
}

export function resolveSlotDyeRamps(
  selection: Partial<SlotDyeChannels> | null | undefined,
  houseId: AcademyHouseId,
  options?: {
    fallbackToHousePalette?: boolean
    trimMetal?: UniformTrimMetalId
  },
): ResolvedSlotDyeRamps {
  const fallback = options?.fallbackToHousePalette
    ? getHouseDefaultDyeChannels(houseId, options.trimMetal)
    : createEmptySlotDyeChannels()

  const primaryId = isValidDyeId(selection?.primary) ? selection.primary : fallback.primary
  const secondaryId = isValidDyeId(selection?.secondary) ? selection.secondary : fallback.secondary
  const detailId = isValidDyeId(selection?.detail) ? selection.detail : fallback.detail

  const cloneRamp = (id: string | null): DyeColorRamp | null => {
    const def = getDyeById(id)
    return def ? { ...def.ramp } : null
  }

  return {
    primary: cloneRamp(primaryId),
    secondary: cloneRamp(secondaryId),
    detail: cloneRamp(detailId),
  }
}
