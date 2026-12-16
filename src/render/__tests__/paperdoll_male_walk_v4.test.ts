import { describe, expect, it } from 'vitest'
import {
  createInitialTransmogState,
  hideVisualEquipment,
} from '../../core/appearance/TransmogSystem'
import { resolveCharacterVisualDescriptor } from '../../core/appearance/VisualDescriptor'
import { createInitialWardrobeState } from '../../core/appearance/WardrobeSystem'
import { createWizard, type Facing8Dir } from '../../core/entities/Wizard'
import {
  PaperDollAssetRegistry,
  paperDollAssetRegistry,
} from '../characters/paperdoll/PaperDollAssetRegistry'
import { PaperDollCacheManager } from '../characters/paperdoll/PaperDollCache'
import { PaperDollComposer } from '../characters/paperdoll/PaperDollComposer'
import { DYE_MASK_LEVELS } from '../characters/paperdoll/PaperDollDyeProcessor'
import { PaperDollLayerLoader } from '../characters/paperdoll/PaperDollLayerLoader'
import {
  OFFICIAL_PAPER_DOLL_GRIDS,
  resolvePaperDollFrame,
  type RgbaPixelBuffer,
} from '../characters/paperdoll/PaperDollTypes'
import { WIZARD_ANIM_CONFIG, WizardAnimatorController } from '../sprites/WizardAnimator'

function createBlank(w: number, h: number): RgbaPixelBuffer {
  return { width: w, height: h, data: new Uint8ClampedArray(w * h * 4) }
}

function setPx(buf: RgbaPixelBuffer, x: number, y: number, r: number, g: number, b: number, a = 255): void {
  const i = (y * buf.width + x) * 4
  buf.data[i] = r
  buf.data[i + 1] = g
  buf.data[i + 2] = b
  buf.data[i + 3] = a
}

describe('Paper-Doll Walk Modular V4 — Integração, 8 FPS, 8 Direções × 4 Frames e Transições', () => {
  it('registra todas as 11 camadas e 9 máscaras de Walk Modular V4 no PaperDollAssetRegistry', () => {
    expect(paperDollAssetRegistry.findAssetForLayer('body_base', 'body_base', 'male', 'walk')?.maskUrls?.walk).toBeTruthy()
    expect(paperDollAssetRegistry.findAssetForLayer('eyes', 'eyes_standard', 'male', 'walk')?.maskUrls?.walk).toBeTruthy()
    expect(
      paperDollAssetRegistry.findAssetForLayer('hair_front', 'short_messy', 'male', 'walk', 'normal')?.maskUrls?.walk,
    ).toBeTruthy()
    expect(
      paperDollAssetRegistry.findAssetForLayer('hair_front', 'short_messy', 'male', 'walk', 'clipped_top')?.maskUrls?.walk,
    ).toBeTruthy()
    expect(paperDollAssetRegistry.findAssetForLayer('legs', 'basic_academy_legs', 'male', 'walk')?.sheetUrls.walk).toBeTruthy()
    expect(paperDollAssetRegistry.findAssetForLayer('boots', 'basic_academy_boots', 'male', 'walk')?.sheetUrls.walk).toBeTruthy()
    expect(paperDollAssetRegistry.findAssetForLayer('shirt', 'basic_academy_shirt', 'male', 'walk')?.maskUrls?.walk).toBeTruthy()
    expect(paperDollAssetRegistry.findAssetForLayer('robe_front', 'house_uniform', 'male', 'walk')?.maskUrls?.walk).toBeTruthy()
    expect(paperDollAssetRegistry.findAssetForLayer('robe_back', 'house_uniform', 'male', 'walk')?.maskUrls?.walk).toBeTruthy()
    expect(paperDollAssetRegistry.findAssetForLayer('scarf_front', 'house_scarf', 'male', 'walk')?.maskUrls?.walk).toBeTruthy()
    expect(paperDollAssetRegistry.findAssetForLayer('scarf_back', 'house_scarf', 'male', 'walk')?.maskUrls?.walk).toBeTruthy()
  })

  it('usa grade 256×640 (64×80, 4×8, pivô 32,72) e loop contínuo de 4 frames a 8 FPS no WizardAnimator', () => {
    const grid = OFFICIAL_PAPER_DOLL_GRIDS.walk
    expect(grid.sheetWidth).toBe(256)
    expect(grid.sheetHeight).toBe(640)
    expect(grid.cellWidth).toBe(64)
    expect(grid.cellHeight).toBe(80)
    expect(grid.columns).toBe(4)
    expect(grid.rows).toBe(8)
    expect(grid.pivotX).toBe(32)
    expect(grid.pivotY).toBe(72)

    const dirOrder: Facing8Dir[] = [
      'down',
      'down_left',
      'left',
      'up_left',
      'up',
      'up_right',
      'right',
      'down_right',
    ]
    dirOrder.forEach((dir, rowIdx) => {
      for (let f = 0; f < 4; f++) {
        const frame = resolvePaperDollFrame('walk', dir, f)
        expect(frame.row).toBe(rowIdx)
        expect(frame.col).toBe(f)
      }
      // Loop contínuo
      expect(resolvePaperDollFrame('walk', dir, 4).col).toBe(0)
      expect(resolvePaperDollFrame('walk', dir, 5).col).toBe(1)
    })

    expect(WIZARD_ANIM_CONFIG.run).toEqual({ frameCount: 4, fps: 8 })
    const wizard = createWizard(100, 100)
    const animator = new WizardAnimatorController()
    wizard.velocity = { x: 160, y: 0 }

    const s0 = animator.update(wizard, false, 0.01)
    expect(s0.state).toBe('run')
    expect(s0.frameIndex).toBe(0)
    const s1 = animator.update(wizard, false, 0.13) // 1/8s = 0.125s
    expect(s1.frameIndex).toBe(1)
    const s2 = animator.update(wizard, false, 0.125)
    expect(s2.frameIndex).toBe(2)
    const s3 = animator.update(wizard, false, 0.125)
    expect(s3.frameIndex).toBe(3)
    const s4 = animator.update(wizard, false, 0.125)
    expect(s4.frameIndex).toBe(0)
  })

  it('compõe Walk Modular V4 em 8 direções × 4 frames distintos, diferencia cache de Idle e suporta customização + transição Idle→Walk→Idle', () => {
    const registry = new PaperDollAssetRegistry()
    const cache = new PaperDollCacheManager()
    const loader = new PaperDollLayerLoader(cache)
    const composer = new PaperDollComposer({ registry, loader, cache, defaultMode: 'auto' })

    const idleGrid = OFFICIAL_PAPER_DOLL_GRIDS.idle
    const walkGrid = OFFICIAL_PAPER_DOLL_GRIDS.walk

    // Folha Idle (256×160) e Walk (256×640) com pixel distinto por (row, col)
    const bodyIdle = createBlank(idleGrid.sheetWidth, idleGrid.sheetHeight)
    const bodyIdleMask = createBlank(idleGrid.sheetWidth, idleGrid.sheetHeight)
    for (let r = 0; r < 2; r++) {
      for (let c = 0; c < 4; c++) {
        setPx(bodyIdle, c * 64 + 32, r * 80 + 71, 220, 180, 140)
        setPx(bodyIdleMask, c * 64 + 32, r * 80 + 71, DYE_MASK_LEVELS.base, 0, 0)
      }
    }

    const bodyWalk = createBlank(walkGrid.sheetWidth, walkGrid.sheetHeight)
    const bodyWalkMask = createBlank(walkGrid.sheetWidth, walkGrid.sheetHeight)
    const robeWalk = createBlank(walkGrid.sheetWidth, walkGrid.sheetHeight)
    const robeWalkMask = createBlank(walkGrid.sheetWidth, walkGrid.sheetHeight)
    const scarfWalk = createBlank(walkGrid.sheetWidth, walkGrid.sheetHeight)
    const scarfWalkMask = createBlank(walkGrid.sheetWidth, walkGrid.sheetHeight)
    const hairWalk = createBlank(walkGrid.sheetWidth, walkGrid.sheetHeight)
    const hairWalkMask = createBlank(walkGrid.sheetWidth, walkGrid.sheetHeight)

    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 4; c++) {
        const cx = c * 64 + 32
        const baseY = r * 80 + 71
        // Pé no pivô (32, 71) + marcador único de passada por frame (c)
        setPx(bodyWalk, cx, baseY, 220, 180, 140)
        setPx(bodyWalkMask, cx, baseY, DYE_MASK_LEVELS.base, 0, 0)
        setPx(bodyWalk, cx + c, baseY - 10, 220, 180, 140)
        setPx(hairWalk, cx, baseY - 50, 90, 60, 30)
        setPx(hairWalkMask, cx, baseY - 50, DYE_MASK_LEVELS.base, 0, 0)
        setPx(robeWalk, cx, baseY - 25, 40, 40, 50)
        setPx(robeWalkMask, cx, baseY - 25, DYE_MASK_LEVELS.base, 0, 0)
        setPx(scarfWalk, cx, baseY - 35, 160, 30, 30)
        setPx(scarfWalkMask, cx, baseY - 35, DYE_MASK_LEVELS.base, 0, 0)
      }
    }

    loader.registerSyntheticSheet('syn://body_idle.png', bodyIdle)
    loader.registerSyntheticSheet('syn://body_idle_mask.png', bodyIdleMask)
    loader.registerSyntheticSheet('syn://body_walk.png', bodyWalk)
    loader.registerSyntheticSheet('syn://body_walk_mask.png', bodyWalkMask)
    loader.registerSyntheticSheet('syn://hair_walk.png', hairWalk)
    loader.registerSyntheticSheet('syn://hair_walk_mask.png', hairWalkMask)
    loader.registerSyntheticSheet('syn://robe_walk.png', robeWalk)
    loader.registerSyntheticSheet('syn://robe_walk_mask.png', robeWalkMask)
    loader.registerSyntheticSheet('syn://scarf_walk.png', scarfWalk)
    loader.registerSyntheticSheet('syn://scarf_walk_mask.png', scarfWalkMask)

    registry.registerAssets([
      {
        id: 'w_body',
        visualId: 'body_base',
        layer: 'body_base',
        compatibleBodyTypes: ['male'],
        actions: ['idle', 'walk'],
        sheetUrls: { idle: 'syn://body_idle.png', walk: 'syn://body_walk.png' },
        maskUrls: { idle: 'syn://body_idle_mask.png', walk: 'syn://body_walk_mask.png' },
        version: 1,
      },
      {
        id: 'w_hair',
        visualId: 'short_messy',
        layer: 'hair_front',
        compatibleBodyTypes: ['male'],
        actions: ['walk'],
        sheetUrls: { walk: 'syn://hair_walk.png' },
        maskUrls: { walk: 'syn://hair_walk_mask.png' },
        hairVariant: 'normal',
        version: 1,
      },
      {
        id: 'w_robe',
        visualId: 'house_uniform',
        layer: 'robe_front',
        compatibleBodyTypes: ['male'],
        actions: ['walk'],
        sheetUrls: { walk: 'syn://robe_walk.png' },
        maskUrls: { walk: 'syn://robe_walk_mask.png' },
        version: 1,
      },
      {
        id: 'w_scarf',
        visualId: 'house_scarf',
        layer: 'scarf_front',
        compatibleBodyTypes: ['male'],
        actions: ['walk'],
        sheetUrls: { walk: 'syn://scarf_walk.png' },
        maskUrls: { walk: 'syn://scarf_walk_mask.png' },
        version: 1,
      },
    ])

    const wardrobe = createInitialWardrobeState()
    const transmog = createInitialTransmogState(wardrobe)
    const descIgnis = resolveCharacterVisualDescriptor({
      appearance: { houseId: 'ignisval' },
      wardrobe,
      transmog,
    })

    // Transição Idle -> Walk (4 frames) -> Idle
    const idleRes = composer.compose({ descriptor: descIgnis, action: 'idle', direction: 'down', frameIndex: 0 })!
    expect(idleRes.source).toBe('modular')
    expect(idleRes.cell.cellSize).toBe(80)
    expect(idleRes.cell.footOffsetY).toBe(0)

    const walkKeys = new Set<string>()
    for (let f = 0; f < 4; f++) {
      const walkRes = composer.compose({ descriptor: descIgnis, action: 'walk', direction: 'right', frameIndex: f })!
      expect(walkRes.source).toBe('modular')
      expect(walkRes.cell.cellSize).toBe(80)
      expect(walkRes.cell.footOffsetY).toBe(0)
      expect(walkRes.appliedLayers).toContain('body_base')
      expect(walkRes.appliedLayers).toContain('hair_front')
      expect(walkRes.appliedLayers).toContain('robe_front')
      expect(walkRes.appliedLayers).toContain('scarf_front')
      expect(walkRes.cacheKey).not.toBe(idleRes.cacheKey)
      walkKeys.add(walkRes.cacheKey)
    }
    expect(walkKeys.size).toBe(4)

    // Retorno para Idle pega do cache preservando identidade
    const backIdle = composer.compose({ descriptor: descIgnis, action: 'idle', direction: 'down', frameIndex: 0 })!
    expect(backIdle.source).toBe('modular')
    expect(backIdle.fromCache).toBe(true)

    // Troca de Casa + pele + cabelo + ocultar manto e cachecol mantém Walk modular com nova chave de cache
    wardrobe.base.skinTone = 'deep'
    wardrobe.base.hairColor = 'silver'
    hideVisualEquipment(transmog, 'robe')
    hideVisualEquipment(transmog, 'cloak_scarf')
    const descViper = resolveCharacterVisualDescriptor({
      appearance: { houseId: 'viperion' },
      wardrobe,
      transmog,
    })
    const walkViper = composer.compose({ descriptor: descViper, action: 'walk', direction: 'left', frameIndex: 2 })!
    expect(walkViper.source).toBe('modular')
    expect(walkViper.appliedLayers).toContain('body_base')
    expect(walkViper.appliedLayers).toContain('hair_front')
    expect(walkViper.appliedLayers).not.toContain('robe_front')
    expect(walkViper.appliedLayers).not.toContain('scarf_front')
    expect(composer.getLastCompositionResult()?.source).toBe('modular')
    expect(composer.getLastFallbackReason()).toBeNull()

    // Ação sem modular (`protego`) registra motivo de fallback sem lançar erro
    composer.compose({ descriptor: descViper, action: 'protego', direction: 'down', frameIndex: 0 })
    expect(composer.getLastFallbackReason()).toContain("action='protego'")
  })
})
