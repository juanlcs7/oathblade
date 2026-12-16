import type {
  DyeChannelId,
  DyeColorRamp,
  ResolvedSlotDyeRamps,
} from '../../../core/appearance/DyeCatalog'
import type { RgbaPixelBuffer } from './PaperDollTypes'

/**
 * Convenção oficial de intensidades discretas das máscaras PNG RGB:
 * - 0   (ou < 32):  Preserva pixel original (fora da máscara / contorno)
 * - 64  (32..95):   Deep
 * - 128 (96..159):  Shadow
 * - 192 (160..223): Base
 * - 255 (224..255): Highlight
 *
 * Canal dominante por pixel:
 * - R (Vermelho): Primary
 * - G (Verde):    Secondary
 * - B (Azul):     Detail
 */
export const DYE_MASK_LEVELS = {
  none: 0,
  deep: 64,
  shadow: 128,
  base: 192,
  highlight: 255,
} as const

export type DyeRampShadeKey = keyof DyeColorRamp

export interface RgbTuple {
  r: number
  g: number
  b: number
}

const hexCache = new Map<string, RgbTuple>()

export function parseHexColor(hex: string): RgbTuple {
  const cached = hexCache.get(hex)
  if (cached) return cached
  const clean = hex.startsWith('#') ? hex.slice(1) : hex
  const num = parseInt(clean, 16)
  const rgb: RgbTuple = Number.isNaN(num)
    ? { r: 255, g: 255, b: 255 }
    : {
        r: (num >> 16) & 0xff,
        g: (num >> 8) & 0xff,
        b: num & 0xff,
      }
  hexCache.set(hex, rgb)
  return rgb
}

export function classifyMaskIntensity(value: number): DyeRampShadeKey | null {
  if (value < 32) return null
  if (value < 96) return 'deep'
  if (value < 160) return 'shadow'
  if (value < 224) return 'base'
  return 'highlight'
}

export function decodeMaskPixel(
  mr: number,
  mg: number,
  mb: number,
  ma: number,
): { channel: DyeChannelId; shade: DyeRampShadeKey } | null {
  if (ma < 128) return null
  // Seleciona o canal dominante estritamente sem misturar cores entre materiais
  if (mr >= mg && mr >= mb) {
    const shade = classifyMaskIntensity(mr)
    return shade ? { channel: 'primary', shade } : null
  }
  if (mg >= mr && mg >= mb) {
    const shade = classifyMaskIntensity(mg)
    return shade ? { channel: 'secondary', shade } : null
  }
  const shade = classifyMaskIntensity(mb)
  return shade ? { channel: 'detail', shade } : null
}

export interface DyeApplicationOptions {
  /** Preserva contornos escuros (ex.: #18141c) mesmo se a máscara tocar a borda acidentalmente */
  preserveDarkOutlines?: boolean
  outlineMaxChannelValue?: number
}

/**
 * Aplica rampas de tintura (`Primary/R`, `Secondary/G`, `Detail/B`) sobre uma célula RGBA
 * utilizando sua máscara PNG independente de mesmas dimensões.
 *
 * Regras garantidas:
 * - Máscara preta RGB(0,0,0) ou transparente preserva 100% o pixel original.
 * - Preserva integralmente o canal alpha do sprite original.
 * - Preserva contornos escuros.
 * - Não realiza suavização nem mistura entre canais.
 */
export function applyMaskDyesToCell(
  source: RgbaPixelBuffer,
  mask: RgbaPixelBuffer | null,
  ramps: ResolvedSlotDyeRamps,
  options?: DyeApplicationOptions,
): RgbaPixelBuffer {
  const out = new Uint8ClampedArray(source.data)
  if (!mask || mask.width !== source.width || mask.height !== source.height) {
    return { width: source.width, height: source.height, data: out }
  }

  const preserveOutlines = options?.preserveDarkOutlines ?? true
  const outlineMax = options?.outlineMaxChannelValue ?? 34

  const parsedRamps: Record<DyeChannelId, Record<DyeRampShadeKey, RgbTuple> | null> = {
    primary: ramps.primary
      ? {
          deep: parseHexColor(ramps.primary.deep),
          shadow: parseHexColor(ramps.primary.shadow),
          base: parseHexColor(ramps.primary.base),
          highlight: parseHexColor(ramps.primary.highlight),
        }
      : null,
    secondary: ramps.secondary
      ? {
          deep: parseHexColor(ramps.secondary.deep),
          shadow: parseHexColor(ramps.secondary.shadow),
          base: parseHexColor(ramps.secondary.base),
          highlight: parseHexColor(ramps.secondary.highlight),
        }
      : null,
    detail: ramps.detail
      ? {
          deep: parseHexColor(ramps.detail.deep),
          shadow: parseHexColor(ramps.detail.shadow),
          base: parseHexColor(ramps.detail.base),
          highlight: parseHexColor(ramps.detail.highlight),
        }
      : null,
  }

  if (!parsedRamps.primary && !parsedRamps.secondary && !parsedRamps.detail) {
    return { width: source.width, height: source.height, data: out }
  }

  const src = source.data
  const msk = mask.data

  for (let i = 0; i < src.length; i += 4) {
    const srcAlpha = src[i + 3]
    if (srcAlpha === 0) continue

    const r = src[i]
    const g = src[i + 1]
    const b = src[i + 2]

    // Preserva contornos escuros (ex.: #141824 / #18141c)
    if (preserveOutlines && r <= outlineMax && g <= outlineMax && b <= outlineMax) {
      continue
    }

    const decoded = decodeMaskPixel(msk[i], msk[i + 1], msk[i + 2], msk[i + 3])
    if (!decoded) continue

    const targetRamp = parsedRamps[decoded.channel]
    if (!targetRamp) continue

    const rgb = targetRamp[decoded.shade]
    out[i] = rgb.r
    out[i + 1] = rgb.g
    out[i + 2] = rgb.b
    // Alpha original preservado integralmente
    out[i + 3] = srcAlpha
  }

  return { width: source.width, height: source.height, data: out }
}

/** Constrói uma rampa de 4 tons a partir de paletas de pele/cabelo/olhos da Fase 1 */
export function buildColorRampFromTriplet(
  baseHex: string,
  shadowHex: string,
  highlightHex: string,
): DyeColorRamp {
  const s = parseHexColor(shadowHex)
  const deepHex = `#${Math.round(s.r * 0.68)
    .toString(16)
    .padStart(2, '0')}${Math.round(s.g * 0.68)
    .toString(16)
    .padStart(2, '0')}${Math.round(s.b * 0.68)
    .toString(16)
    .padStart(2, '0')}`
  return {
    deep: deepHex,
    shadow: shadowHex,
    base: baseHex,
    highlight: highlightHex,
  }
}

export function buildDyeSignature(ramps: ResolvedSlotDyeRamps): string {
  const fmt = (r: DyeColorRamp | null) => (r ? `${r.deep}/${r.shadow}/${r.base}/${r.highlight}` : '-')
  return `${fmt(ramps.primary)}|${fmt(ramps.secondary)}|${fmt(ramps.detail)}`
}
