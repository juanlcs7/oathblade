import { describe, expect, it } from 'vitest'
import {
  createInitialTransmogState,
  hideVisualEquipment,
} from '../../core/appearance/TransmogSystem'
import { resolveCharacterVisualDescriptor } from '../../core/appearance/VisualDescriptor'
import {
  createInitialWardrobeState,
  WARDROBE_EYE_COLORS,
  WARDROBE_HAIR_COLORS,
  WARDROBE_SKIN_TONES,
} from '../../core/appearance/WardrobeSystem'
import { ACADEMY_HOUSE_IDS } from '../../core/character/HouseSystem'
import {
  INITIAL_MALE_IDLE_PAPER_DOLL_ASSETS,
  paperDollAssetRegistry,
} from '../characters/paperdoll/PaperDollAssetRegistry'
import { EYE_COLOR_RAMPS } from '../characters/paperdoll/PaperDollComposer'

describe('Paper-Doll Phase 3 — Registro e Integração do 1º Personagem Modular (Male Idle)', () => {
  it('registra todas as 11 camadas modulares masculinas de idle com IDs canônicos e máscaras', () => {
    expect(INITIAL_MALE_IDLE_PAPER_DOLL_ASSETS).toHaveLength(11)

    expect(paperDollAssetRegistry.findAssetForLayer('body_base', 'body_base', 'male', 'idle')?.maskUrls?.idle).toBeTruthy()
    expect(paperDollAssetRegistry.findAssetForLayer('eyes', 'eyes_standard', 'male', 'idle')?.maskUrls?.idle).toBeTruthy()
    expect(
      paperDollAssetRegistry.findAssetForLayer('hair_front', 'short_messy', 'male', 'idle', 'normal')?.id,
    ).toBe('hair_short_messy_front_idle_v1')
    expect(
      paperDollAssetRegistry.findAssetForLayer('hair_front', 'short_messy', 'male', 'idle', 'clipped_top')?.id,
    ).toBe('hair_short_messy_front_clipped_idle_v1')
    expect(paperDollAssetRegistry.findAssetForLayer('legs', 'basic_academy_legs', 'male', 'idle')).toBeDefined()
    expect(paperDollAssetRegistry.findAssetForLayer('boots', 'basic_academy_boots', 'male', 'idle')).toBeDefined()
    expect(paperDollAssetRegistry.findAssetForLayer('shirt', 'basic_academy_shirt', 'male', 'idle')?.maskUrls?.idle).toBeTruthy()
    expect(paperDollAssetRegistry.findAssetForLayer('robe_front', 'house_uniform', 'male', 'idle')?.maskUrls?.idle).toBeTruthy()
    expect(paperDollAssetRegistry.findAssetForLayer('robe_back', 'house_uniform', 'male', 'idle')?.maskUrls?.idle).toBeTruthy()
    expect(paperDollAssetRegistry.findAssetForLayer('scarf_front', 'house_scarf', 'male', 'idle')?.maskUrls?.idle).toBeTruthy()
    expect(paperDollAssetRegistry.findAssetForLayer('scarf_back', 'house_scarf', 'male', 'idle')?.maskUrls?.idle).toBeTruthy()
  })

  it('ativa o conjunto base para male + idle/walk e mantém fallback para protego/cast/dash e female', () => {
    expect(paperDollAssetRegistry.hasModularBaseForAction({ bodyType: 'male' }, 'idle')).toBe(true)
    expect(paperDollAssetRegistry.hasModularBaseForAction({ bodyType: 'male' }, 'walk')).toBe(true)
    expect(paperDollAssetRegistry.hasModularBaseForAction({ bodyType: 'male' }, 'protego')).toBe(false)
    expect(paperDollAssetRegistry.hasModularBaseForAction({ bodyType: 'male' }, 'cast')).toBe(false)
    expect(paperDollAssetRegistry.hasModularBaseForAction({ bodyType: 'male' }, 'dash')).toBe(false)
    expect(paperDollAssetRegistry.hasModularBaseForAction({ bodyType: 'female' }, 'idle')).toBe(false)
  })

  it('fornece rampas de cores para todos os 6 tons de pele, 8 cores de cabelo, 6 cores de olhos e 4 Casas', () => {
    expect(WARDROBE_SKIN_TONES).toHaveLength(6)
    expect(WARDROBE_HAIR_COLORS).toHaveLength(8)
    expect(WARDROBE_EYE_COLORS).toHaveLength(6)
    for (const eye of WARDROBE_EYE_COLORS) {
      const ramp = EYE_COLOR_RAMPS[eye.id]
      expect(ramp.deep).toBeTruthy()
      expect(ramp.shadow).toBeTruthy()
      expect(ramp.base).toBeTruthy()
      expect(ramp.highlight).toBeTruthy()
    }

    const wardrobe = createInitialWardrobeState()
    const transmog = createInitialTransmogState(wardrobe)
    for (const houseId of ACADEMY_HOUSE_IDS) {
      const desc = resolveCharacterVisualDescriptor({
        appearance: { houseId },
        wardrobe,
        transmog,
      })
      expect(desc.visualSlots.hat).toBeNull()
      expect(desc.visualSlots.shirt).toBe('basic_academy_shirt')
      expect(desc.visualSlots.robe).toBe('house_uniform')
      expect(desc.visualSlots.cloak_scarf).toBe('house_scarf')
      expect(desc.dyes.shirt.primary?.base).toBeTruthy()
      expect(desc.dyes.shirt.secondary?.base).toBeTruthy()
      expect(desc.dyes.robe.primary?.base).toBeTruthy()
      expect(desc.dyes.cloak_scarf.primary?.base).toBeTruthy()
      expect(desc.dyes.cloak_scarf.secondary?.base).toBeTruthy()
    }
  })

  it('permite ocultar manto e cachecol individualmente mantendo as demais camadas ativas', () => {
    const wardrobe = createInitialWardrobeState()
    const transmog = createInitialTransmogState(wardrobe)
    hideVisualEquipment(transmog, 'robe')
    hideVisualEquipment(transmog, 'cloak_scarf')

    const desc = resolveCharacterVisualDescriptor({
      appearance: { houseId: 'ignisval' },
      wardrobe,
      transmog,
    })
    expect(desc.visualSlots.robe).toBeNull()
    expect(desc.visualSlots.cloak_scarf).toBeNull()
    expect(desc.visualSlots.shirt).toBe('basic_academy_shirt')
    expect(desc.visualSlots.legs).toBe('basic_academy_legs')
    expect(desc.visualSlots.boots).toBe('basic_academy_boots')
  })
})
