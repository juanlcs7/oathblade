import type { DyeColorRamp, ResolvedSlotDyeRamps } from '../../../core/appearance/DyeCatalog'
import { getAppearanceById } from '../../../core/appearance/TransmogSystem'
import {
  computeVisualDescriptorId,
  type CharacterVisualDescriptor,
} from '../../../core/appearance/VisualDescriptor'
import {
  WARDROBE_HAIR_COLORS,
  WARDROBE_SKIN_TONES,
  type WardrobeEyeColorId,
} from '../../../core/appearance/WardrobeSystem'
import type { Facing8Dir } from '../../../core/entities/Wizard'
import {
  getPlayerSpriteCell,
  type TrimmedPlayerCell,
} from '../PlayerSpriteSheetLoader'
import {
  paperDollAssetRegistry,
  type PaperDollAssetRegistry,
} from './PaperDollAssetRegistry'
import {
  buildComposedFrameCacheKey,
  sharedPaperDollCache,
  type PaperDollCacheManager,
} from './PaperDollCache'
import {
  applyMaskDyesToCell,
  buildColorRampFromTriplet,
  buildDyeSignature,
} from './PaperDollDyeProcessor'
import {
  isPixelBufferFullyTransparent,
  sharedPaperDollLayerLoader,
  type PaperDollLayerLoader,
} from './PaperDollLayerLoader'
import {
  OFFICIAL_PAPER_DOLL_GRIDS,
  PAPER_DOLL_DIR_ROW_ORDER,
  PAPER_DOLL_IDLE_4X2_COORDS,
  PAPER_DOLL_LAYER_DEFINITIONS,
  resolvePaperDollFrame,
  type PaperDollAction,
  type PaperDollAssetDefinition,
  type PaperDollCompositionResult,
  type PaperDollGridDefinition,
  type PaperDollLayerId,
  type PaperDollRenderMode,
  type PaperDollRenderRequest,
  type RgbaPixelBuffer,
} from './PaperDollTypes'
import {
  getFrameAnchor,
  isLayerOccludedInDirection,
  resolveHairVariantForRule,
  resolveLayerZOrder,
} from './PaperDollZOrder'

/** Composição pixel-a-pixel Porter-Duff source-over sem interpolação (nearest-neighbor exato) */
export function blitPixelBufferOver(
  dst: RgbaPixelBuffer,
  src: RgbaPixelBuffer,
  offsetX = 0,
  offsetY = 0,
): void {
  const dstData = dst.data
  const srcData = src.data
  const dstW = dst.width
  const dstH = dst.height
  const srcW = src.width
  const srcH = src.height
  const ox = Math.round(offsetX)
  const oy = Math.round(offsetY)

  for (let sy = 0; sy < srcH; sy++) {
    const dy = sy + oy
    if (dy < 0 || dy >= dstH) continue
    for (let sx = 0; sx < srcW; sx++) {
      const dx = sx + ox
      if (dx < 0 || dx >= dstW) continue

      const sIdx = (sy * srcW + sx) * 4
      const sa = srcData[sIdx + 3]
      if (sa === 0) continue

      const dIdx = (dy * dstW + dx) * 4
      if (sa === 255 || dstData[dIdx + 3] === 0) {
        dstData[dIdx] = srcData[sIdx]
        dstData[dIdx + 1] = srcData[sIdx + 1]
        dstData[dIdx + 2] = srcData[sIdx + 2]
        dstData[dIdx + 3] = sa
      } else {
        const invSa = 255 - sa
        const da = dstData[dIdx + 3]
        const outA = sa + Math.round((da * invSa) / 255)
        if (outA > 0) {
          dstData[dIdx] = Math.round((srcData[sIdx] * sa + dstData[dIdx] * da * (invSa / 255)) / outA)
          dstData[dIdx + 1] = Math.round(
            (srcData[sIdx + 1] * sa + dstData[dIdx + 1] * da * (invSa / 255)) / outA,
          )
          dstData[dIdx + 2] = Math.round(
            (srcData[sIdx + 2] * sa + dstData[dIdx + 2] * da * (invSa / 255)) / outA,
          )
          dstData[dIdx + 3] = outA
        }
      }
    }
  }
}

export interface TrimmedComposedPixels {
  pixels: RgbaPixelBuffer
  minX: number
  minY: number
  maxX: number
  maxY: number
  trimW: number
  trimH: number
  footOffsetX: number
  footOffsetY: number
  cellSize: number
}

/**
 * Executa Auto-Trim EXCLUSIVAMENTE sobre o resultado final composto,
 * compensando `footOffsetX` e `footOffsetY` em relação ao pivô fixo da grade (`pivotX`, `pivotY`).
 * Garante que chapéus altos, cabelos volumosos ou capas extensas NUNCA alterem a posição dos pés
 * nem a escala corporal (`cellSize = grid.cellHeight`).
 */
export function trimComposedBufferWithPivot(
  composed: RgbaPixelBuffer,
  grid: PaperDollGridDefinition,
): TrimmedComposedPixels | null {
  const { width, height, data } = composed
  let minX = width
  let minY = height
  let maxX = -1
  let maxY = -1

  for (let y = 0; y < height; y++) {
    const rowOff = y * width
    for (let x = 0; x < width; x++) {
      if (data[(rowOff + x) * 4 + 3] > 16) {
        if (x < minX) minX = x
        if (y < minY) minY = y
        if (x > maxX) maxX = x
        if (y > maxY) maxY = y
      }
    }
  }

  if (maxX < minX || maxY < minY) {
    return null
  }

  const trimW = maxX - minX + 1
  const trimH = maxY - minY + 1
  const trimmedData = new Uint8ClampedArray(trimW * trimH * 4)

  for (let y = 0; y < trimH; y++) {
    const srcStart = ((minY + y) * width + minX) * 4
    const dstStart = y * trimW * 4
    trimmedData.set(data.subarray(srcStart, srcStart + trimW * 4), dstStart)
  }

  const footOffsetX = grid.pivotX - minX - trimW * 0.5
  const footOffsetY = maxY + 1 - grid.pivotY

  return {
    pixels: { width: trimW, height: trimH, data: trimmedData },
    minX,
    minY,
    maxX,
    maxY,
    trimW,
    trimH,
    footOffsetX,
    footOffsetY,
    cellSize: grid.cellHeight,
  }
}

function pixelsToImmutableCanvas(pixels: RgbaPixelBuffer): HTMLCanvasElement {
  if (typeof document === 'undefined') {
    // Em ambiente Node/Vitest (sem DOM), cria um stub seguro contendo as dimensões e pixels para inspeção
    return {
      width: pixels.width,
      height: pixels.height,
      __syntheticPixels: pixels,
    } as unknown as HTMLCanvasElement
  }
  const canvas = document.createElement('canvas')
  canvas.width = pixels.width
  canvas.height = pixels.height
  const ctx = canvas.getContext('2d')
  if (ctx) {
    ctx.imageSmoothingEnabled = false
    const imgData = ctx.createImageData(pixels.width, pixels.height)
    imgData.data.set(pixels.data)
    ctx.putImageData(imgData, 0, 0)
  }
  return canvas
}

function resolveVisualIdForLayer(
  layer: PaperDollLayerId,
  descriptor: CharacterVisualDescriptor,
): string | null {
  switch (layer) {
    case 'body_base':
      return 'body_base'
    case 'face':
      return `face_${descriptor.expression}`
    case 'eyes':
      return 'eyes_standard'
    case 'eyebrows':
      return `eyebrows_${descriptor.expression}`
    case 'hair_front':
    case 'hair_back':
      return descriptor.hairStyle
    case 'headwear':
      return descriptor.visualSlots.hat
    case 'face_accessory':
      return descriptor.visualSlots.face_accessory
    case 'shirt':
      return descriptor.visualSlots.shirt
    case 'legs':
      return descriptor.visualSlots.legs
    case 'boots':
      return descriptor.visualSlots.boots
    case 'gloves':
      return descriptor.visualSlots.gloves
    case 'robe_front':
    case 'robe_back':
      return descriptor.visualSlots.robe
    case 'cloak_back':
    case 'scarf_back':
    case 'scarf_front':
      return descriptor.visualSlots.cloak_scarf
  }
}

/** Rampas de 4 tons dedicadas para todas as 6 cores de olhos (canal R de eyes_standard_*_mask.png) */
export const EYE_COLOR_RAMPS: Readonly<Record<WardrobeEyeColorId, DyeColorRamp>> = {
  brown: { deep: '#3b1806', shadow: '#5c280b', base: '#78350f', highlight: '#b45309' },
  emerald: { deep: '#022c22', shadow: '#047857', base: '#10b981', highlight: '#6ee7b7' },
  sapphire: { deep: '#0c4a6e', shadow: '#0284c7', base: '#38bdf8', highlight: '#bae6fd' },
  amber: { deep: '#78350f', shadow: '#b45309', base: '#f59e0b', highlight: '#fde68a' },
  violet: { deep: '#3b0764', shadow: '#7e22ce', base: '#a855f7', highlight: '#e9d5ff' },
  silver: { deep: '#334155', shadow: '#64748b', base: '#cbd5e1', highlight: '#f8fafc' },
}

function resolveDyesForLayer(
  layer: PaperDollLayerId,
  descriptor: CharacterVisualDescriptor,
): ResolvedSlotDyeRamps {
  if (layer === 'body_base' || layer === 'face') {
    const skin = WARDROBE_SKIN_TONES.find(s => s.id === descriptor.skinTone) ?? WARDROBE_SKIN_TONES[1]
    return {
      primary: buildColorRampFromTriplet(skin.base, skin.shadow, skin.highlight),
      secondary: null,
      detail: null,
    }
  }
  if (layer === 'hair_front' || layer === 'hair_back' || layer === 'eyebrows') {
    const hair = WARDROBE_HAIR_COLORS.find(h => h.id === descriptor.hairColor) ?? WARDROBE_HAIR_COLORS[0]
    return {
      primary: buildColorRampFromTriplet(hair.base, hair.shadow, hair.highlight),
      secondary: null,
      detail: null,
    }
  }
  if (layer === 'eyes') {
    const ramp = EYE_COLOR_RAMPS[descriptor.eyeColor] ?? EYE_COLOR_RAMPS.emerald
    return {
      primary: { ...ramp },
      secondary: null,
      detail: null,
    }
  }

  const slot = PAPER_DOLL_LAYER_DEFINITIONS[layer].visualSlot
  if (slot) {
    return descriptor.dyes[slot]
  }
  return { primary: null, secondary: null, detail: null }
}

function resolveLegacyCell(
  descriptor: CharacterVisualDescriptor,
  action: PaperDollAction,
  direction: Facing8Dir,
  frameIndex: number,
): TrimmedPlayerCell | null {
  if (action === 'protego') {
    const row = PAPER_DOLL_DIR_ROW_ORDER[direction]
    const col = ((frameIndex % 2) + 2) % 2
    const cell = getPlayerSpriteCell('protego', descriptor.houseId, col, row)
    if (cell) return cell
  } else if (action === 'cast') {
    const row = PAPER_DOLL_DIR_ROW_ORDER[direction]
    const col = Math.max(0, Math.min(1, frameIndex))
    const cell = getPlayerSpriteCell('cast', descriptor.houseId, col, row)
    if (cell) return cell
  } else if (action === 'walk') {
    const row = PAPER_DOLL_DIR_ROW_ORDER[direction]
    const col = ((frameIndex % 4) + 4) % 4
    const cell = getPlayerSpriteCell('walk', descriptor.houseId, col, row)
    if (cell) return cell
  } else if (action === 'dash') {
    const row = PAPER_DOLL_DIR_ROW_ORDER[direction]
    const col = frameIndex % 2 === 0 ? 1 : 3
    const cell = getPlayerSpriteCell('walk', descriptor.houseId, col, row)
    if (cell) return cell
  }
  const idleCoord = PAPER_DOLL_IDLE_4X2_COORDS[direction]
  return getPlayerSpriteCell('idle', descriptor.houseId, idleCoord.col, idleCoord.row)
}

export class PaperDollComposer {
  private readonly registry: PaperDollAssetRegistry
  private readonly loader: PaperDollLayerLoader
  private readonly cache: PaperDollCacheManager
  private defaultMode: PaperDollRenderMode
  /** Buffer de composição reutilizado para evitar alocações repetidas por frame (nunca exposto no cache) */
  private scratchBuffer: RgbaPixelBuffer | null = null
  private readonly loggedFallbackKeys = new Set<string>()
  private lastCompositionResult: PaperDollCompositionResult | null = null
  private lastFallbackReason: string | null = null

  constructor(options?: {
    registry?: PaperDollAssetRegistry
    loader?: PaperDollLayerLoader
    cache?: PaperDollCacheManager
    defaultMode?: PaperDollRenderMode
  }) {
    this.registry = options?.registry ?? paperDollAssetRegistry
    this.loader = options?.loader ?? sharedPaperDollLayerLoader
    this.cache = options?.cache ?? sharedPaperDollCache
    this.defaultMode = options?.defaultMode ?? 'auto'

    this.registry.subscribe(() => {
      this.cache.invalidateComposedFrames()
    })
  }

  getMode(): PaperDollRenderMode {
    return this.defaultMode
  }

  setMode(mode: PaperDollRenderMode): void {
    this.defaultMode = mode
  }

  getLastCompositionResult(): PaperDollCompositionResult | null {
    return this.lastCompositionResult
  }

  getLastFallbackReason(): string | null {
    return this.lastFallbackReason
  }

  private logDevFallbackOnce(key: string, reason: string): void {
    this.lastFallbackReason = reason
    if (this.loggedFallbackKeys.has(key)) return
    this.loggedFallbackKeys.add(key)
    const isDev =
      typeof import.meta !== 'undefined' &&
      Boolean((import.meta as unknown as { env?: { DEV?: boolean } }).env?.DEV)
    if (isDev) {
      console.info(`[PaperDollComposer] Fallback legado (${key}): ${reason}`)
    }
  }

  private returnLegacyFallback(
    descriptor: CharacterVisualDescriptor,
    action: PaperDollAction,
    direction: Facing8Dir,
    frameIndex: number,
    resolvedFrameIndex: number,
    descriptorId: string,
    reasonKey: string,
    reasonText: string,
  ): PaperDollCompositionResult | null {
    this.logDevFallbackOnce(`${action}:${descriptor.bodyType}:${reasonKey}`, reasonText)
    const legacyCell = resolveLegacyCell(descriptor, action, direction, frameIndex)
    if (!legacyCell) return null
    const res: PaperDollCompositionResult = {
      cell: legacyCell,
      source: 'legacy',
      cacheKey: `legacy|${descriptor.houseId}|${action}|${direction}|${resolvedFrameIndex}`,
      descriptorId,
      fromCache: false,
      appliedLayers: [],
    }
    this.lastCompositionResult = res
    return res
  }

  private getClearedScratchBuffer(width: number, height: number): RgbaPixelBuffer {
    if (
      !this.scratchBuffer ||
      this.scratchBuffer.width !== width ||
      this.scratchBuffer.height !== height
    ) {
      this.scratchBuffer = {
        width,
        height,
        data: new Uint8ClampedArray(width * height * 4),
      }
    } else {
      this.scratchBuffer.data.fill(0)
    }
    return this.scratchBuffer
  }

  private resolveLayerTintedPixels(
    asset: PaperDollAssetDefinition,
    action: PaperDollAction,
    row: number,
    col: number,
    grid: PaperDollGridDefinition,
    ramps: ResolvedSlotDyeRamps,
  ): { status: 'ready'; pixels: RgbaPixelBuffer } | { status: 'loading' | 'unavailable' } {
    const sheetUrl = asset.sheetUrls[action]
    if (!sheetUrl) return { status: 'unavailable' }

    const sheetEntry = this.loader.requestSheet(sheetUrl, grid)
    if (!sheetEntry) return { status: 'unavailable' }
    if (sheetEntry.status === 'loading') return { status: 'loading' }
    if (sheetEntry.status === 'error') return { status: 'unavailable' }

    const maskUrl = asset.maskUrls?.[action]
    let maskPixels: RgbaPixelBuffer | null = null
    if (maskUrl) {
      const maskEntry = this.loader.requestSheet(maskUrl, grid)
      if (maskEntry?.status === 'loading') return { status: 'loading' }
      if (maskEntry?.status === 'ready') {
        maskPixels = this.loader.getFixedCellPixels(maskUrl, grid, row, col)
      }
    }

    const dyeSig = maskPixels ? buildDyeSignature(ramps) : 'raw'
    const tier2Key = `${asset.id}|v${asset.version}|${action}|${row}|${col}|${dyeSig}`
    const cachedTinted = this.cache.tintedLayerCache.get(tier2Key)
    if (cachedTinted) {
      return { status: 'ready', pixels: cachedTinted.pixels }
    }

    const cellPixels = this.loader.getFixedCellPixels(sheetUrl, grid, row, col)
    if (!cellPixels) return { status: 'unavailable' }

    const finalPixels = maskPixels ? applyMaskDyesToCell(cellPixels, maskPixels, ramps) : cellPixels
    this.cache.tintedLayerCache.set(tier2Key, { key: tier2Key, pixels: finalPixels })
    return { status: 'ready', pixels: finalPixels }
  }

  /**
   * Resolve e compõe o frame solicitado seguindo o fluxo completo:
   * 1. Identifica modo (`auto` / `modular` / `legacy`), ação, direção e frame.
   * 2. Consulta cache Nível 3 (`composedFrameCache`) por chave determinística.
   * 3. Em modo modular/auto com conjunto compatível, resolve camadas em Z-Order,
   *    aplica tinturas por máscara (Nível 2), compõe em célula integral (64×80 ou 80×80),
   *    executa Auto-Trim apenas no resultado final compensando o pivô e armazena no cache.
   * 4. Em caso de ausência/carregamento de assets modulares no modo `auto`, faz fallback
   *    imediato e limpo para os sprites legados completos (`player_male_*.png`).
   */
  compose(request: PaperDollRenderRequest): PaperDollCompositionResult | null {
    const mode = request.mode ?? this.defaultMode
    const { descriptor, action, direction, frameIndex } = request
    const descriptorId = computeVisualDescriptorId(descriptor)
    const assetsVersion = this.registry.getRegistryVersion()
    const frame = resolvePaperDollFrame(action, direction, frameIndex)

    if (mode === 'legacy') {
      return this.returnLegacyFallback(
        descriptor,
        action,
        direction,
        frameIndex,
        frame.frameIndex,
        descriptorId,
        'forced_legacy',
        'Modo de renderização configurado como legacy.',
      )
    }

    const cacheKey = buildComposedFrameCacheKey(
      descriptorId,
      action,
      direction,
      frame.frameIndex,
      assetsVersion,
    )
    const cached = this.cache.composedFrameCache.get(cacheKey)
    if (cached) {
      const hit = { ...cached, fromCache: true }
      this.lastCompositionResult = hit
      this.lastFallbackReason = null
      return hit
    }

    const hasBase = this.registry.hasModularBaseForAction(descriptor, action)
    if (!hasBase) {
      if (mode === 'modular') return null
      return this.returnLegacyFallback(
        descriptor,
        action,
        direction,
        frameIndex,
        frame.frameIndex,
        descriptorId,
        'no_modular_base',
        `Nenhum asset modular body_base registrado para bodyType='${descriptor.bodyType}' e action='${action}'.`,
      )
    }

    // Regra de oclusão de cabelo vinda do headwear equipado (Fase 1) ou do asset registrado
    const hatVisualId = descriptor.visualSlots.hat
    const hatAsset = hatVisualId
      ? this.registry.findAssetForLayer('headwear', hatVisualId, descriptor.bodyType, action)
      : undefined
    const hairRule =
      hatAsset?.hairOcclusionRule ??
      (hatVisualId ? getAppearanceById(hatVisualId)?.hairRule : undefined) ??
      'show_all'
    const { frontVariant, backVariant } = resolveHairVariantForRule(hairRule)

    // No modo 'auto', valida que peças principais ativas (cabelo, manto ou cachecol quando não ocultos)
    // possuem assets modulares registrados — caso contrário usa fallback seguro para o sprite legado.
    // Chapéus e acessórios faciais ainda sem assets definitivos não bloqueiam a ativação modular.
    if (mode === 'auto') {
      const registryAssets = this.registry.listAssets()
      const supportsHair = registryAssets.some(
        a => a.layer === 'hair_front' && a.compatibleBodyTypes.includes(descriptor.bodyType) && a.actions.includes(action),
      )
      const supportsRobe = registryAssets.some(
        a => a.layer === 'robe_front' && a.compatibleBodyTypes.includes(descriptor.bodyType) && a.actions.includes(action),
      )
      const supportsScarf = registryAssets.some(
        a =>
          (a.layer === 'scarf_front' || a.layer === 'cloak_back') &&
          a.compatibleBodyTypes.includes(descriptor.bodyType) &&
          a.actions.includes(action),
      )

      const hasHairAsset =
        !supportsHair ||
        frontVariant === 'hidden' ||
        Boolean(
          this.registry.findAssetForLayer(
            'hair_front',
            descriptor.hairStyle,
            descriptor.bodyType,
            action,
            frontVariant,
          ),
        )
      const robeId = descriptor.visualSlots.robe
      const hasRobeAsset =
        !supportsRobe ||
        !robeId ||
        Boolean(this.registry.findAssetForLayer('robe_front', robeId, descriptor.bodyType, action))
      const scarfId = descriptor.visualSlots.cloak_scarf
      const hasScarfAsset =
        !supportsScarf ||
        !scarfId ||
        Boolean(this.registry.findAssetForLayer('scarf_front', scarfId, descriptor.bodyType, action)) ||
        Boolean(this.registry.findAssetForLayer('cloak_back', scarfId, descriptor.bodyType, action))

      if (!hasHairAsset || !hasRobeAsset || !hasScarfAsset) {
        const missingParts: string[] = []
        if (!hasHairAsset) missingParts.push(`hair='${descriptor.hairStyle}'`)
        if (!hasRobeAsset) missingParts.push(`robe='${robeId}'`)
        if (!hasScarfAsset) missingParts.push(`cloak_scarf='${scarfId}'`)
        return this.returnLegacyFallback(
          descriptor,
          action,
          direction,
          frameIndex,
          frame.frameIndex,
          descriptorId,
          `missing_${missingParts.join('_')}`,
          `Peça(s) sem asset modular para action='${action}': ${missingParts.join(', ')}.`,
        )
      }
    }

    const zOrder = resolveLayerZOrder(direction, action)
    const grid = OFFICIAL_PAPER_DOLL_GRIDS[action]
    const scratch = this.getClearedScratchBuffer(grid.cellWidth, grid.cellHeight)
    const appliedLayers: PaperDollLayerId[] = []
    let hasPendingLoadingAsset = false
    let bodyBaseRendered = false

    for (const layer of zOrder) {
      if (layer === 'hair_front' && frontVariant === 'hidden') continue
      if (layer === 'hair_back' && backVariant === 'hidden') continue

      const visualId = resolveVisualIdForLayer(layer, descriptor)
      if (!visualId) continue

      const hairVariant =
        layer === 'hair_front' ? frontVariant : layer === 'hair_back' ? backVariant : undefined

      const asset = this.registry.findAssetForLayer(
        layer,
        visualId,
        descriptor.bodyType,
        action,
        hairVariant,
      )
      if (!asset) continue
      if (isLayerOccludedInDirection(layer, direction, asset)) continue

      const assetGrid = asset.gridOverrides?.[action] ?? grid
      const assetFrame = resolvePaperDollFrame(action, direction, frameIndex, assetGrid)
      const ramps = resolveDyesForLayer(layer, descriptor)
      const resolved = this.resolveLayerTintedPixels(
        asset,
        action,
        assetFrame.row,
        assetFrame.col,
        assetGrid,
        ramps,
      )

      if (resolved.status !== 'ready') {
        if (resolved.status === 'loading') hasPendingLoadingAsset = true
        if (layer === 'body_base') break
        continue
      }

      if (layer === 'body_base') {
        bodyBaseRendered = true
      }

      // Célula completamente transparente é válida (ex.: olhos em `up`) — não gera erro nem deslocamento
      if (isPixelBufferFullyTransparent(resolved.pixels)) {
        appliedLayers.push(layer)
        continue
      }

      // Suporte opcional a pontos de encaixe (anchors) para acessórios simples
      let drawOffsetX = 0
      let drawOffsetY = 0
      if (asset.anchor) {
        const frameAnchor = getFrameAnchor(action, direction, frame.frameIndex, asset.anchor.anchor)
        if (frameAnchor && frameAnchor.visible === false) continue
        drawOffsetX = (frameAnchor?.offsetX ?? 0) + asset.anchor.offsetX
        drawOffsetY = (frameAnchor?.offsetY ?? 0) + asset.anchor.offsetY
      }

      blitPixelBufferOver(scratch, resolved.pixels, drawOffsetX, drawOffsetY)
      appliedLayers.push(layer)
    }

    // Se a camada obrigatória `body_base` não ficou pronta ou há assets carregando, faz fallback sem cachear incompleto
    if (!bodyBaseRendered || hasPendingLoadingAsset) {
      if (mode === 'modular') return null
      const reasonKey = hasPendingLoadingAsset ? 'assets_loading' : 'body_base_unavailable'
      const reasonText = hasPendingLoadingAsset
        ? `Aguardando carregamento assíncrono das camadas modulares de action='${action}'.`
        : `Camada obrigatória body_base indisponível ou inválida para action='${action}'.`
      return this.returnLegacyFallback(
        descriptor,
        action,
        direction,
        frameIndex,
        frame.frameIndex,
        descriptorId,
        reasonKey,
        reasonText,
      )
    }

    const trimmed = trimComposedBufferWithPivot(scratch, grid)
    if (!trimmed) {
      if (mode === 'modular') return null
      return this.returnLegacyFallback(
        descriptor,
        action,
        direction,
        frameIndex,
        frame.frameIndex,
        descriptorId,
        'empty_composed_frame',
        `Frame composto vazio para action='${action}', direction='${direction}', frame=${frame.frameIndex}.`,
      )
    }

    const immutableCanvas = pixelsToImmutableCanvas(trimmed.pixels)
    const cell: TrimmedPlayerCell = {
      canvas: immutableCanvas,
      trimW: trimmed.trimW,
      trimH: trimmed.trimH,
      cellSize: trimmed.cellSize,
      footOffsetX: trimmed.footOffsetX,
      footOffsetY: trimmed.footOffsetY,
    }

    const result: PaperDollCompositionResult = {
      cell,
      source: 'modular',
      cacheKey,
      descriptorId,
      fromCache: false,
      appliedLayers,
    }

    this.cache.composedFrameCache.set(cacheKey, result)
    this.lastCompositionResult = result
    this.lastFallbackReason = null
    return result
  }
}

export const sharedPaperDollComposer = new PaperDollComposer()
