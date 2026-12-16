import { describe, expect, it } from 'vitest'
import { resolveSlotDyeRamps } from '../../core/appearance/DyeCatalog'
import {
  applyCosmeticOverride,
  createInitialTransmogState,
  setSlotDyeChannel,
  unlockAppearance,
} from '../../core/appearance/TransmogSystem'
import { resolveCharacterVisualDescriptor } from '../../core/appearance/VisualDescriptor'
import { createInitialWardrobeState } from '../../core/appearance/WardrobeSystem'
import { PaperDollAssetRegistry } from '../characters/paperdoll/PaperDollAssetRegistry'
import { LruCache, PaperDollCacheManager } from '../characters/paperdoll/PaperDollCache'
import {
  PaperDollComposer,
  trimComposedBufferWithPivot,
} from '../characters/paperdoll/PaperDollComposer'
import {
  applyMaskDyesToCell,
  DYE_MASK_LEVELS,
} from '../characters/paperdoll/PaperDollDyeProcessor'
import {
  isPixelBufferFullyTransparent,
  PaperDollLayerLoader,
  sliceFixedGridCell,
  validateSheetDimensions,
} from '../characters/paperdoll/PaperDollLayerLoader'
import {
  OFFICIAL_PAPER_DOLL_GRIDS,
  type RgbaPixelBuffer,
} from '../characters/paperdoll/PaperDollTypes'
import {
  isLayerOccludedInDirection,
  resolveHairVariantForRule,
  resolveLayerZOrder,
} from '../characters/paperdoll/PaperDollZOrder'

function createBlankBuffer(width: number, height: number): RgbaPixelBuffer {
  return { width, height, data: new Uint8ClampedArray(width * height * 4) }
}

function setPixel(buf: RgbaPixelBuffer, x: number, y: number, r: number, g: number, b: number, a = 255): void {
  const idx = (y * buf.width + x) * 4
  buf.data[idx] = r
  buf.data[idx + 1] = g
  buf.data[idx + 2] = b
  buf.data[idx + 3] = a
}

function getPixel(buf: RgbaPixelBuffer, x: number, y: number): [number, number, number, number] {
  const idx = (y * buf.width + x) * 4
  return [buf.data[idx], buf.data[idx + 1], buf.data[idx + 2], buf.data[idx + 3]]
}

function readSyntheticCanvasPixels(canvas: HTMLCanvasElement): RgbaPixelBuffer {
  return (canvas as unknown as { __syntheticPixels: RgbaPixelBuffer }).__syntheticPixels
}

describe('Paper-Doll Phase 2 — Compositor Modular, Máscaras RGB, Z-Order, Pivô e Cache LRU', () => {
  it('recorta estritamente por grade fixa preservando transparência e sem vazamento entre células', () => {
    const grid = OFFICIAL_PAPER_DOLL_GRIDS.idle // 256×160, células 64×80, 4×2
    const sheet = createBlankBuffer(grid.sheetWidth, grid.sheetHeight)

    // Pinta pixel na célula (row=0, col=0) na borda direita x=63 e outro na célula vizinha (row=0, col=1) x=64
    setPixel(sheet, 63, 10, 200, 10, 10, 255)
    setPixel(sheet, 64, 10, 10, 200, 10, 255)
    // Deixa célula (row=1, col=0) ('up') 100% transparente

    const cell00 = sliceFixedGridCell(sheet, grid, 0, 0)!
    const cell01 = sliceFixedGridCell(sheet, grid, 0, 1)!
    const cell10 = sliceFixedGridCell(sheet, grid, 1, 0)!

    expect(cell00.width).toBe(64)
    expect(cell00.height).toBe(80)
    expect(getPixel(cell00, 63, 10)).toEqual([200, 10, 10, 255])
    expect(getPixel(cell00, 0, 10)).toEqual([0, 0, 0, 0])

    // Sem vazamento da célula (0,0) para (0,1)
    expect(getPixel(cell01, 0, 10)).toEqual([10, 200, 10, 255])
    expect(getPixel(cell01, 63, 10)).toEqual([0, 0, 0, 0])

    // Célula totalmente transparente é válida e preserva 64×80
    expect(isPixelBufferFullyTransparent(cell10)).toBe(true)
    expect(cell10.width).toBe(64)
    expect(cell10.height).toBe(80)
  })

  it('valida dimensões oficiais e rejeita sprite sheets incompatíveis', () => {
    expect(validateSheetDimensions(256, 160, OFFICIAL_PAPER_DOLL_GRIDS.idle).ok).toBe(true)
    expect(validateSheetDimensions(256, 640, OFFICIAL_PAPER_DOLL_GRIDS.walk).ok).toBe(true)
    expect(validateSheetDimensions(128, 640, OFFICIAL_PAPER_DOLL_GRIDS.protego).ok).toBe(true)
    expect(validateSheetDimensions(160, 640, OFFICIAL_PAPER_DOLL_GRIDS.cast).ok).toBe(true)
    expect(validateSheetDimensions(160, 640, OFFICIAL_PAPER_DOLL_GRIDS.dash).ok).toBe(true)
    expect(validateSheetDimensions(1024, 160, OFFICIAL_PAPER_DOLL_GRIDS.idle).ok).toBe(false)
  })

  it('aplica os 3 canais de tintura (R/G/B) nos 4 níveis (64/128/192/255) preservando contornos, pixels fora da máscara e alpha', () => {
    const src = createBlankBuffer(8, 8)
    const mask = createBlankBuffer(8, 8)

    // Pixels da sprite original
    setPixel(src, 0, 0, 150, 150, 150, 255) // Primary Deep
    setPixel(src, 1, 0, 150, 150, 150, 255) // Primary Shadow
    setPixel(src, 2, 0, 150, 150, 150, 255) // Primary Base
    setPixel(src, 3, 0, 150, 150, 150, 180) // Primary Highlight com alpha semi-transparente 180
    setPixel(src, 4, 0, 150, 150, 150, 255) // Secondary Base
    setPixel(src, 5, 0, 150, 150, 150, 255) // Detail Base
    setPixel(src, 6, 0, 241, 194, 125, 255) // Pele fora da máscara (RGB 0,0,0)
    setPixel(src, 7, 0, 24, 20, 28, 255) // Contorno escuro #18141c (mesmo com máscara vermelha, deve ser preservado!)

    // Máscara RGB discreta
    setPixel(mask, 0, 0, DYE_MASK_LEVELS.deep, 0, 0, 255)
    setPixel(mask, 1, 0, DYE_MASK_LEVELS.shadow, 0, 0, 255)
    setPixel(mask, 2, 0, DYE_MASK_LEVELS.base, 0, 0, 255)
    setPixel(mask, 3, 0, DYE_MASK_LEVELS.highlight, 0, 0, 255)
    setPixel(mask, 4, 0, 0, DYE_MASK_LEVELS.base, 0, 255)
    setPixel(mask, 5, 0, 0, 0, DYE_MASK_LEVELS.base, 255)
    setPixel(mask, 6, 0, 0, 0, 0, 255)
    setPixel(mask, 7, 0, DYE_MASK_LEVELS.base, 0, 0, 255)

    const ramps = resolveSlotDyeRamps(
      { primary: 'dye_ignisval_primary', secondary: 'dye_ignisval_secondary', detail: 'dye_metal_arcane' },
      'ignisval',
    )
    const dyed = applyMaskDyesToCell(src, mask, ramps)

    // Ignisval Primary Base = #9e1c28 (158, 28, 40)
    expect(getPixel(dyed, 2, 0)).toEqual([0x9e, 0x1c, 0x28, 255])
    // Primary Deep (#4a0b12) != Shadow (#73131d) != Base (#9e1c28) != Highlight (#d63b47)
    expect(getPixel(dyed, 0, 0)).toEqual([0x4a, 0x0b, 0x12, 255])
    expect(getPixel(dyed, 1, 0)).toEqual([0x73, 0x13, 0x1d, 255])
    // Alpha semi-transparente 180 preservado integralmente
    expect(getPixel(dyed, 3, 0)).toEqual([0xd6, 0x3b, 0x47, 180])
    // Ignisval Secondary Base = #eab308 (234, 179, 8)
    expect(getPixel(dyed, 4, 0)).toEqual([0xea, 0xb3, 0x08, 255])
    // Detail Base = #38bdf8 (56, 189, 248)
    expect(getPixel(dyed, 5, 0)).toEqual([0x38, 0xbd, 0xf8, 255])
    // Pixel fora da máscara preservado 100% intacto
    expect(getPixel(dyed, 6, 0)).toEqual([241, 194, 125, 255])
    // Contorno escuro preservado 100% intacto
    expect(getPixel(dyed, 7, 0)).toEqual([24, 20, 28, 255])
  })

  it('resolve Z-Order distinto para frente e costas e aplica regras de oclusão de cabelo/chapéu', () => {
    const frontOrder = resolveLayerZOrder('down', 'idle')
    const backOrder = resolveLayerZOrder('up', 'idle')

    expect(frontOrder.indexOf('cloak_back')).toBeLessThan(frontOrder.indexOf('body_base'))
    expect(frontOrder.indexOf('hair_back')).toBeLessThan(frontOrder.indexOf('body_base'))
    expect(frontOrder.indexOf('body_base')).toBeLessThan(frontOrder.indexOf('hair_front'))
    expect(frontOrder.indexOf('hair_front')).toBeLessThan(frontOrder.indexOf('headwear'))

    // De costas, capa e cabelo traseiro ficam por cima do corpo
    expect(backOrder.indexOf('body_base')).toBeLessThan(backOrder.indexOf('cloak_back'))
    expect(backOrder.indexOf('body_base')).toBeLessThan(backOrder.indexOf('hair_back'))

    // Regras de cabelo por chapéu
    expect(resolveHairVariantForRule('show_all')).toEqual({ frontVariant: 'normal', backVariant: 'normal' })
    expect(resolveHairVariantForRule('clip_top')).toEqual({ frontVariant: 'clipped_top', backVariant: 'normal' })
    expect(resolveHairVariantForRule('hide_all')).toEqual({ frontVariant: 'hidden', backVariant: 'hidden' })

    // Olhos e acessórios faciais ocultos na vista de costas (`up`)
    expect(isLayerOccludedInDirection('eyes', 'up')).toBe(true)
    expect(isLayerOccludedInDirection('face_accessory', 'up')).toBe(true)
    expect(isLayerOccludedInDirection('eyes', 'down')).toBe(false)
  })

  it('compõe camadas sintéticas preservando o pivô mesmo com chapéu alto assimétrico e utiliza cache LRU', () => {
    const registry = new PaperDollAssetRegistry()
    const cache = new PaperDollCacheManager({ tintedLimit: 4, composedLimit: 3 })
    const loader = new PaperDollLayerLoader(cache)
    const composer = new PaperDollComposer({ registry, loader, cache, defaultMode: 'auto' })

    const idleGrid = OFFICIAL_PAPER_DOLL_GRIDS.idle // 256×160, cell 64×80, pivot (32, 72)

    // 1. Corpo base sintético centrado no pivô (x=28..35, y=30..71)
    const bodySheet = createBlankBuffer(idleGrid.sheetWidth, idleGrid.sheetHeight)
    for (let y = 30; y <= 71; y++) {
      for (let x = 28; x <= 35; x++) {
        setPixel(bodySheet, x, y, 220, 180, 140, 255)
      }
    }

    // 2. Camada de olhos com apenas 2 pixels em `down` e 100% transparente em `up`
    const eyesSheet = createBlankBuffer(idleGrid.sheetWidth, idleGrid.sheetHeight)
    setPixel(eyesSheet, 30, 34, 40, 160, 80, 255)
    setPixel(eyesSheet, 33, 34, 40, 160, 80, 255)

    // 3. Chapéu alto e assimétrico à esquerda (x=18..36, y=4..29) + máscara Primary
    const hatSheet = createBlankBuffer(idleGrid.sheetWidth, idleGrid.sheetHeight)
    const hatMask = createBlankBuffer(idleGrid.sheetWidth, idleGrid.sheetHeight)
    for (let y = 4; y <= 29; y++) {
      for (let x = 18; x <= 36; x++) {
        setPixel(hatSheet, x, y, 120, 120, 120, 255)
        setPixel(hatMask, x, y, DYE_MASK_LEVELS.base, 0, 0, 255)
      }
    }

    // 4. Cabelo normal vs clipped_top vs oculto por capuz
    const hairNormal = createBlankBuffer(idleGrid.sheetWidth, idleGrid.sheetHeight)
    setPixel(hairNormal, 31, 20, 90, 60, 30, 255)
    const hairClipped = createBlankBuffer(idleGrid.sheetWidth, idleGrid.sheetHeight)
    setPixel(hairClipped, 31, 28, 110, 70, 35, 255)

    loader.registerSyntheticSheet('syn://body_idle.png', bodySheet)
    loader.registerSyntheticSheet('syn://eyes_idle.png', eyesSheet)
    loader.registerSyntheticSheet('syn://hat_idle.png', hatSheet)
    loader.registerSyntheticSheet('syn://hat_idle_mask.png', hatMask)
    loader.registerSyntheticSheet('syn://hair_normal.png', hairNormal)
    loader.registerSyntheticSheet('syn://hair_clipped.png', hairClipped)

    registry.registerAssets([
      {
        id: 'test_body_male',
        visualId: 'body_base',
        layer: 'body_base',
        compatibleBodyTypes: ['male'],
        actions: ['idle'],
        sheetUrls: { idle: 'syn://body_idle.png' },
        version: 1,
      },
      {
        id: 'test_eyes',
        visualId: 'eyes_standard',
        layer: 'eyes',
        compatibleBodyTypes: ['male', 'female'],
        actions: ['idle'],
        sheetUrls: { idle: 'syn://eyes_idle.png' },
        version: 1,
      },
      {
        id: 'test_hair_normal',
        visualId: 'short_messy',
        layer: 'hair_front',
        compatibleBodyTypes: ['male', 'female'],
        actions: ['idle'],
        sheetUrls: { idle: 'syn://hair_normal.png' },
        hairVariant: 'normal',
        version: 1,
      },
      {
        id: 'test_hair_clipped',
        visualId: 'short_messy',
        layer: 'hair_front',
        compatibleBodyTypes: ['male', 'female'],
        actions: ['idle'],
        sheetUrls: { idle: 'syn://hair_clipped.png' },
        hairVariant: 'clipped_top',
        version: 1,
      },
      {
        id: 'test_hat_apprentice',
        visualId: 'apprentice_hat',
        layer: 'headwear',
        compatibleBodyTypes: ['male', 'female'],
        actions: ['idle'],
        sheetUrls: { idle: 'syn://hat_idle.png' },
        maskUrls: { idle: 'syn://hat_idle_mask.png' },
        hairOcclusionRule: 'clip_top',
        dyeChannels: ['primary'],
        version: 1,
      },
    ])

    const wardrobe = createInitialWardrobeState()
    const transmog = createInitialTransmogState(wardrobe)
    const descNoHat = resolveCharacterVisualDescriptor({
      appearance: { houseId: 'aethelgard' },
      wardrobe,
      transmog,
    })

    // Sem chapéu
    const resNoHat = composer.compose({
      descriptor: descNoHat,
      action: 'idle',
      direction: 'down',
      frameIndex: 0,
    })!
    expect(resNoHat.source).toBe('modular')
    expect(resNoHat.fromCache).toBe(false)
    expect(resNoHat.cell.cellSize).toBe(80)
    expect(resNoHat.cell.footOffsetY).toBe(0)

    // Segunda chamada vem do cache Nível 3
    const resNoHatCached = composer.compose({
      descriptor: descNoHat,
      action: 'idle',
      direction: 'down',
      frameIndex: 0,
    })!
    expect(resNoHatCached.fromCache).toBe(true)

    // Com chapéu alto assimétrico + tintura Aethelgard (#1d4ed8)
    applyCosmeticOverride(transmog, 'hat', 'apprentice_hat')
    setSlotDyeChannel(transmog, 'hat', 'primary', 'dye_aethelgard_primary')
    const descWithHat = resolveCharacterVisualDescriptor({
      appearance: { houseId: 'aethelgard' },
      wardrobe,
      transmog,
    })

    const resWithHat = composer.compose({
      descriptor: descWithHat,
      action: 'idle',
      direction: 'down',
      frameIndex: 0,
    })!
    expect(resWithHat.source).toBe('modular')
    expect(resWithHat.fromCache).toBe(false)
    // Escala corporal não muda com chapéu alto (`cellSize` permanece 80)
    expect(resWithHat.cell.cellSize).toBe(80)
    // Base dos pés permanece alinhada em y=72 (`footOffsetY === 0`)
    expect(resWithHat.cell.footOffsetY).toBe(0)
    // Pivô X=32 compensado perfeitamente apesar do chapéu se estender até x=18:
    // drawX + (32 - minX) == footX  =>  -(trimW/2) - footOffsetX + (32 - 18) == 0
    expect(Math.round(-resWithHat.cell.trimW / 2 - resWithHat.cell.footOffsetX + (32 - 18))).toBe(0)

    // Verifica que o chapéu foi tingido em azul Aethelgard (#1d4ed8)
    const composedPixels = readSyntheticCanvasPixels(resWithHat.cell.canvas)
    expect(getPixel(composedPixels, 0, 0)).toEqual([0x1d, 0x4e, 0xd8, 255])

    // Verifica capuz com hide_all ocultando completamente o cabelo
    unlockAppearance(transmog, 'hat_shadow_hood')
    applyCosmeticOverride(transmog, 'hat', 'hat_shadow_hood')
    const descHood = resolveCharacterVisualDescriptor({
      appearance: { houseId: 'aethelgard' },
      wardrobe,
      transmog,
    })
    const resHood = composer.compose({
      descriptor: descHood,
      action: 'idle',
      direction: 'down',
      frameIndex: 0,
    })!
    expect(resHood.appliedLayers).not.toContain('hair_front')
    expect(resHood.appliedLayers).not.toContain('hair_back')

    // Invalidação do cache ao registrar um novo asset
    const prevSize = cache.composedFrameCache.size
    expect(prevSize).toBeGreaterThan(0)
    registry.registerAsset({
      id: 'test_extra_boots',
      visualId: 'basic_academy_boots',
      layer: 'boots',
      compatibleBodyTypes: ['male'],
      actions: ['idle'],
      sheetUrls: { idle: 'syn://missing_boots.png' },
      version: 1,
    })
    expect(cache.composedFrameCache.size).toBe(0)

    // Ação sem assets modulares (`walk`) em modo `modular` retorna null; em `auto` tenta fallback sem erro
    expect(
      composer.compose({
        descriptor: descNoHat,
        action: 'walk',
        direction: 'down',
        frameIndex: 0,
        mode: 'modular',
      }),
    ).toBeNull()
  })

  it('respeita política de evicção LRU no cache e calcula pivô corretamente em trimComposedBufferWithPivot', () => {
    const lru = new LruCache<string, number>(2)
    lru.set('a', 1)
    lru.set('b', 2)
    expect(lru.get('a')).toBe(1) // 'a' promovido, 'b' vira mais antigo
    lru.set('c', 3) // remove 'b'
    expect(lru.has('b')).toBe(false)
    expect(lru.has('a')).toBe(true)
    expect(lru.has('c')).toBe(true)

    // Buffer totalmente transparente retorna null sem lançar erro
    const empty = createBlankBuffer(64, 80)
    expect(trimComposedBufferWithPivot(empty, OFFICIAL_PAPER_DOLL_GRIDS.idle)).toBeNull()
  })
})
