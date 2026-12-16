import type { CharacterVisualDescriptor } from '../../../core/appearance/VisualDescriptor'
import type { BodyTypeId } from '../../../core/appearance/WardrobeSystem'
import type {
  PaperDollAction,
  PaperDollAssetDefinition,
  PaperDollHairVariant,
  PaperDollLayerId,
} from './PaperDollTypes'

// === ASSETS MODULARES FASE 3/4 — MASCULINO IDLE (256×160, 4×2) & WALK V4 (256×640, 4×8) ===
import bodyMaleIdleUrl from '../../../assets/characters/paperdoll/body/body_male_idle.png'
import bodyMaleIdleMaskUrl from '../../../assets/characters/paperdoll/masks/body_male_idle_mask.png'
import bodyMaleWalkUrl from '../../../assets/characters/paperdoll/body/body_male_walk.png'
import bodyMaleWalkMaskUrl from '../../../assets/characters/paperdoll/masks/body_male_walk_mask.png'
import eyesStandardIdleUrl from '../../../assets/characters/paperdoll/eyes/eyes_standard_idle.png'
import eyesStandardIdleMaskUrl from '../../../assets/characters/paperdoll/masks/eyes_standard_idle_mask.png'
import eyesStandardWalkUrl from '../../../assets/characters/paperdoll/eyes/eyes_standard_walk.png'
import eyesStandardWalkMaskUrl from '../../../assets/characters/paperdoll/masks/eyes_standard_walk_mask.png'
import shortMessyFrontIdleUrl from '../../../assets/characters/paperdoll/hair/short_messy_front_idle.png'
import shortMessyFrontIdleMaskUrl from '../../../assets/characters/paperdoll/masks/short_messy_front_idle_mask.png'
import shortMessyFrontWalkUrl from '../../../assets/characters/paperdoll/hair/short_messy_front_walk.png'
import shortMessyFrontWalkMaskUrl from '../../../assets/characters/paperdoll/masks/short_messy_front_walk_mask.png'
import shortMessyFrontClippedIdleUrl from '../../../assets/characters/paperdoll/hair/short_messy_front_clipped_idle.png'
import shortMessyFrontClippedIdleMaskUrl from '../../../assets/characters/paperdoll/masks/short_messy_front_clipped_idle_mask.png'
import shortMessyFrontClippedWalkUrl from '../../../assets/characters/paperdoll/hair/short_messy_front_clipped_walk.png'
import shortMessyFrontClippedWalkMaskUrl from '../../../assets/characters/paperdoll/masks/short_messy_front_clipped_walk_mask.png'
import basicAcademyLegsIdleUrl from '../../../assets/characters/paperdoll/legs/basic_academy_legs_idle.png'
import basicAcademyLegsWalkUrl from '../../../assets/characters/paperdoll/legs/basic_academy_legs_walk.png'
import basicAcademyBootsIdleUrl from '../../../assets/characters/paperdoll/boots/basic_academy_boots_idle.png'
import basicAcademyBootsWalkUrl from '../../../assets/characters/paperdoll/boots/basic_academy_boots_walk.png'
import basicAcademyShirtIdleUrl from '../../../assets/characters/paperdoll/shirts/basic_academy_shirt_idle.png'
import basicAcademyShirtIdleMaskUrl from '../../../assets/characters/paperdoll/masks/basic_academy_shirt_idle_mask.png'
import basicAcademyShirtWalkUrl from '../../../assets/characters/paperdoll/shirts/basic_academy_shirt_walk.png'
import basicAcademyShirtWalkMaskUrl from '../../../assets/characters/paperdoll/masks/basic_academy_shirt_walk_mask.png'
import houseUniformFrontIdleUrl from '../../../assets/characters/paperdoll/robes/house_uniform_front_idle.png'
import houseUniformFrontIdleMaskUrl from '../../../assets/characters/paperdoll/masks/house_uniform_front_idle_mask.png'
import houseUniformFrontWalkUrl from '../../../assets/characters/paperdoll/robes/house_uniform_front_walk.png'
import houseUniformFrontWalkMaskUrl from '../../../assets/characters/paperdoll/masks/house_uniform_front_walk_mask.png'
import houseUniformBackIdleUrl from '../../../assets/characters/paperdoll/robes/house_uniform_back_idle.png'
import houseUniformBackIdleMaskUrl from '../../../assets/characters/paperdoll/masks/house_uniform_back_idle_mask.png'
import houseUniformBackWalkUrl from '../../../assets/characters/paperdoll/robes/house_uniform_back_walk.png'
import houseUniformBackWalkMaskUrl from '../../../assets/characters/paperdoll/masks/house_uniform_back_walk_mask.png'
import houseScarfFrontIdleUrl from '../../../assets/characters/paperdoll/scarves/house_scarf_front_idle.png'
import houseScarfFrontIdleMaskUrl from '../../../assets/characters/paperdoll/masks/house_scarf_front_idle_mask.png'
import houseScarfFrontWalkUrl from '../../../assets/characters/paperdoll/scarves/house_scarf_front_walk.png'
import houseScarfFrontWalkMaskUrl from '../../../assets/characters/paperdoll/masks/house_scarf_front_walk_mask.png'
import houseScarfBackIdleUrl from '../../../assets/characters/paperdoll/scarves/house_scarf_back_idle.png'
import houseScarfBackIdleMaskUrl from '../../../assets/characters/paperdoll/masks/house_scarf_back_idle_mask.png'
import houseScarfBackWalkUrl from '../../../assets/characters/paperdoll/scarves/house_scarf_back_walk.png'
import houseScarfBackWalkMaskUrl from '../../../assets/characters/paperdoll/masks/house_scarf_back_walk_mask.png'

export const PAPER_DOLL_ASSET_DIRECTORIES = {
  root: 'src/assets/characters/paperdoll',
  body: 'src/assets/characters/paperdoll/body',
  hair: 'src/assets/characters/paperdoll/hair',
  eyes: 'src/assets/characters/paperdoll/eyes',
  face: 'src/assets/characters/paperdoll/face',
  shirts: 'src/assets/characters/paperdoll/shirts',
  legs: 'src/assets/characters/paperdoll/legs',
  boots: 'src/assets/characters/paperdoll/boots',
  robes: 'src/assets/characters/paperdoll/robes',
  cloaks: 'src/assets/characters/paperdoll/cloaks',
  scarves: 'src/assets/characters/paperdoll/scarves',
  hats: 'src/assets/characters/paperdoll/hats',
  gloves: 'src/assets/characters/paperdoll/gloves',
  accessories: 'src/assets/characters/paperdoll/accessories',
  masks: 'src/assets/characters/paperdoll/masks',
} as const

/**
 * Registro centralizado de assets modulares do Paper-Doll.
 * Não possui imports estáticos de PNGs futuros para nunca quebrar o build.
 * Novas peças podem ser registradas em runtime/módulo sem alterar o compositor.
 */
export class PaperDollAssetRegistry {
  private readonly assetsById = new Map<string, PaperDollAssetDefinition>()
  private version = 1
  private readonly listeners = new Set<() => void>()

  getRegistryVersion(): number {
    return this.version
  }

  subscribe(listener: () => void): () => void {
    this.listeners.add(listener)
    return () => {
      this.listeners.delete(listener)
    }
  }

  private bumpVersion(): void {
    this.version++
    for (const fn of this.listeners) fn()
  }

  registerAsset(asset: PaperDollAssetDefinition): void {
    this.assetsById.set(asset.id, asset)
    this.bumpVersion()
  }

  registerAssets(assets: readonly PaperDollAssetDefinition[]): void {
    for (const asset of assets) {
      this.assetsById.set(asset.id, asset)
    }
    this.bumpVersion()
  }

  unregisterAsset(assetId: string): boolean {
    const removed = this.assetsById.delete(assetId)
    if (removed) this.bumpVersion()
    return removed
  }

  clear(): void {
    if (this.assetsById.size === 0) return
    this.assetsById.clear()
    this.bumpVersion()
  }

  getAssetById(assetId: string): PaperDollAssetDefinition | undefined {
    return this.assetsById.get(assetId)
  }

  listAssets(): PaperDollAssetDefinition[] {
    return [...this.assetsById.values()]
  }

  /**
   * Localiza o asset compatível para (layer, visualId, bodyType, action) e variante opcional de cabelo.
   * Se `hairVariant` for 'clipped_top' ou 'partial' e não houver variante dedicada, faz fallback para 'normal'.
   */
  findAssetForLayer(
    layer: PaperDollLayerId,
    visualId: string,
    bodyType: BodyTypeId,
    action: PaperDollAction,
    hairVariant?: PaperDollHairVariant,
  ): PaperDollAssetDefinition | undefined {
    let fallbackNormal: PaperDollAssetDefinition | undefined

    for (const asset of this.assetsById.values()) {
      if (asset.layer !== layer) continue
      if (asset.visualId !== visualId) continue
      if (!asset.compatibleBodyTypes.includes(bodyType)) continue
      if (!asset.actions.includes(action)) continue
      if (!asset.sheetUrls[action]) continue

      if (hairVariant) {
        const assetVariant = asset.hairVariant ?? 'normal'
        if (assetVariant === hairVariant) return asset
        if (assetVariant === 'normal') fallbackNormal = asset
      } else {
        return asset
      }
    }

    return fallbackNormal
  }

  /**
   * Verifica se existe um conjunto modular mínimo (obrigatório: `body_base`)
   * registrado para o modelo corporal e ação solicitados.
   */
  hasModularBaseForAction(
    descriptor: Pick<CharacterVisualDescriptor, 'bodyType'>,
    action: PaperDollAction,
  ): boolean {
    return Boolean(this.findAssetForLayer('body_base', 'body_base', descriptor.bodyType, action))
  }
}

export const INITIAL_MALE_IDLE_PAPER_DOLL_ASSETS: readonly PaperDollAssetDefinition[] = [
  {
    id: 'body_male_idle_v1',
    visualId: 'body_base',
    layer: 'body_base',
    compatibleBodyTypes: ['male'],
    actions: ['idle', 'walk'],
    sheetUrls: { idle: bodyMaleIdleUrl, walk: bodyMaleWalkUrl },
    maskUrls: { idle: bodyMaleIdleMaskUrl, walk: bodyMaleWalkMaskUrl },
    dyeChannels: ['primary'],
    version: 1,
  },
  {
    id: 'eyes_standard_idle_v1',
    visualId: 'eyes_standard',
    layer: 'eyes',
    compatibleBodyTypes: ['male'],
    actions: ['idle', 'walk'],
    sheetUrls: { idle: eyesStandardIdleUrl, walk: eyesStandardWalkUrl },
    maskUrls: { idle: eyesStandardIdleMaskUrl, walk: eyesStandardWalkMaskUrl },
    dyeChannels: ['primary'],
    version: 1,
  },
  {
    id: 'hair_short_messy_front_idle_v1',
    visualId: 'short_messy',
    layer: 'hair_front',
    compatibleBodyTypes: ['male'],
    actions: ['idle', 'walk'],
    sheetUrls: { idle: shortMessyFrontIdleUrl, walk: shortMessyFrontWalkUrl },
    maskUrls: { idle: shortMessyFrontIdleMaskUrl, walk: shortMessyFrontWalkMaskUrl },
    hairVariant: 'normal',
    dyeChannels: ['primary'],
    version: 1,
  },
  {
    id: 'hair_short_messy_front_clipped_idle_v1',
    visualId: 'short_messy',
    layer: 'hair_front',
    compatibleBodyTypes: ['male'],
    actions: ['idle', 'walk'],
    sheetUrls: { idle: shortMessyFrontClippedIdleUrl, walk: shortMessyFrontClippedWalkUrl },
    maskUrls: { idle: shortMessyFrontClippedIdleMaskUrl, walk: shortMessyFrontClippedWalkMaskUrl },
    hairVariant: 'clipped_top',
    dyeChannels: ['primary'],
    version: 1,
  },
  {
    id: 'legs_basic_academy_idle_v1',
    visualId: 'basic_academy_legs',
    layer: 'legs',
    compatibleBodyTypes: ['male'],
    actions: ['idle', 'walk'],
    sheetUrls: { idle: basicAcademyLegsIdleUrl, walk: basicAcademyLegsWalkUrl },
    version: 1,
  },
  {
    id: 'boots_basic_academy_idle_v1',
    visualId: 'basic_academy_boots',
    layer: 'boots',
    compatibleBodyTypes: ['male'],
    actions: ['idle', 'walk'],
    sheetUrls: { idle: basicAcademyBootsIdleUrl, walk: basicAcademyBootsWalkUrl },
    version: 1,
  },
  {
    id: 'shirt_basic_academy_idle_v1',
    visualId: 'basic_academy_shirt',
    layer: 'shirt',
    compatibleBodyTypes: ['male'],
    actions: ['idle', 'walk'],
    sheetUrls: { idle: basicAcademyShirtIdleUrl, walk: basicAcademyShirtWalkUrl },
    maskUrls: { idle: basicAcademyShirtIdleMaskUrl, walk: basicAcademyShirtWalkMaskUrl },
    dyeChannels: ['primary', 'secondary'],
    version: 1,
  },
  {
    id: 'robe_house_uniform_front_idle_v1',
    visualId: 'house_uniform',
    layer: 'robe_front',
    compatibleBodyTypes: ['male'],
    actions: ['idle', 'walk'],
    sheetUrls: { idle: houseUniformFrontIdleUrl, walk: houseUniformFrontWalkUrl },
    maskUrls: { idle: houseUniformFrontIdleMaskUrl, walk: houseUniformFrontWalkMaskUrl },
    dyeChannels: ['primary'],
    version: 1,
  },
  {
    id: 'robe_house_uniform_back_idle_v1',
    visualId: 'house_uniform',
    layer: 'robe_back',
    compatibleBodyTypes: ['male'],
    actions: ['idle', 'walk'],
    sheetUrls: { idle: houseUniformBackIdleUrl, walk: houseUniformBackWalkUrl },
    maskUrls: { idle: houseUniformBackIdleMaskUrl, walk: houseUniformBackWalkMaskUrl },
    dyeChannels: ['primary'],
    version: 1,
  },
  {
    id: 'scarf_house_front_idle_v1',
    visualId: 'house_scarf',
    layer: 'scarf_front',
    compatibleBodyTypes: ['male'],
    actions: ['idle', 'walk'],
    sheetUrls: { idle: houseScarfFrontIdleUrl, walk: houseScarfFrontWalkUrl },
    maskUrls: { idle: houseScarfFrontIdleMaskUrl, walk: houseScarfFrontWalkMaskUrl },
    dyeChannels: ['primary', 'secondary'],
    version: 1,
  },
  {
    id: 'scarf_house_back_idle_v1',
    visualId: 'house_scarf',
    layer: 'scarf_back',
    compatibleBodyTypes: ['male'],
    actions: ['idle', 'walk'],
    sheetUrls: { idle: houseScarfBackIdleUrl, walk: houseScarfBackWalkUrl },
    maskUrls: { idle: houseScarfBackIdleMaskUrl, walk: houseScarfBackWalkMaskUrl },
    dyeChannels: ['primary', 'secondary'],
    version: 1,
  },
]

export const INITIAL_MALE_PAPER_DOLL_ASSETS = INITIAL_MALE_IDLE_PAPER_DOLL_ASSETS

export const paperDollAssetRegistry = new PaperDollAssetRegistry()
paperDollAssetRegistry.registerAssets(INITIAL_MALE_IDLE_PAPER_DOLL_ASSETS)
