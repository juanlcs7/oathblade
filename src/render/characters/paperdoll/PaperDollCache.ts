import type { Facing8Dir } from '../../../core/entities/Wizard'
import type {
  PaperDollAction,
  PaperDollCompositionResult,
  RgbaPixelBuffer,
} from './PaperDollTypes'

/**
 * Cache LRU simples baseado na ordem de inserção do Map do JavaScript.
 * Leituras (`get`) promovem a entrada para a posição mais recente;
 * inserções acima de `maxEntries` removem a entrada menos recentemente usada.
 */
export class LruCache<K, V> {
  private readonly store = new Map<K, V>()
  readonly maxEntries: number

  constructor(maxEntries: number) {
    this.maxEntries = Math.max(1, Math.floor(maxEntries))
  }

  get size(): number {
    return this.store.size
  }

  has(key: K): boolean {
    return this.store.has(key)
  }

  get(key: K): V | undefined {
    const value = this.store.get(key)
    if (value === undefined) return undefined
    this.store.delete(key)
    this.store.set(key, value)
    return value
  }

  set(key: K, value: V): void {
    if (this.store.has(key)) {
      this.store.delete(key)
    } else if (this.store.size >= this.maxEntries) {
      const oldestKey = this.store.keys().next().value
      if (oldestKey !== undefined) {
        this.store.delete(oldestKey)
      }
    }
    this.store.set(key, value)
  }

  delete(key: K): boolean {
    return this.store.delete(key)
  }

  deleteWhere(predicate: (key: K, value: V) => boolean): number {
    let removed = 0
    for (const [k, v] of this.store.entries()) {
      if (predicate(k, v)) {
        this.store.delete(k)
        removed++
      }
    }
    return removed
  }

  clear(): void {
    this.store.clear()
  }

  keys(): IterableIterator<K> {
    return this.store.keys()
  }
}

export type RawSheetStatus = 'loading' | 'ready' | 'error'

export interface RawSheetCacheEntry {
  url: string
  status: RawSheetStatus
  width: number
  height: number
  canvas: HTMLCanvasElement | OffscreenCanvas | null
  pixels: RgbaPixelBuffer | null
  errorMessage?: string
}

export interface TintedLayerCacheEntry {
  key: string
  pixels: RgbaPixelBuffer
}

export const DEFAULT_TINTED_LAYER_CACHE_LIMIT = 200
export const DEFAULT_COMPOSED_FRAME_CACHE_LIMIT = 384

/**
 * Chave determinística do Nível 3 (composedFrameCache).
 * Inclui exclusivamente: identificador de aparência, ação, direção, frame e versão dos assets.
 * Nunca inclui posição no mundo, tempo global ou dados transitórios.
 */
export function buildComposedFrameCacheKey(
  descriptorId: string,
  action: PaperDollAction,
  direction: Facing8Dir,
  frameIndex: number,
  assetsVersion: number,
): string {
  return `${descriptorId}|${action}|${direction}|${frameIndex}|v${assetsVersion}`
}

/**
 * Gerenciador de cache em 3 níveis do sistema Paper-Doll:
 * - Nível 1 (`rawSheetCache`): folhas PNG originais compartilhadas entre personagens.
 * - Nível 2 (`tintedLayerCache`): células individuais tingidas (LRU, limite padrão 200).
 * - Nível 3 (`composedFrameCache`): frames compostos finais (LRU, limite padrão 384).
 */
export class PaperDollCacheManager {
  readonly rawSheetCache = new Map<string, RawSheetCacheEntry>()
  readonly tintedLayerCache: LruCache<string, TintedLayerCacheEntry>
  readonly composedFrameCache: LruCache<string, PaperDollCompositionResult>
  private revision = 0

  constructor(options?: { tintedLimit?: number; composedLimit?: number }) {
    this.tintedLayerCache = new LruCache(options?.tintedLimit ?? DEFAULT_TINTED_LAYER_CACHE_LIMIT)
    this.composedFrameCache = new LruCache(options?.composedLimit ?? DEFAULT_COMPOSED_FRAME_CACHE_LIMIT)
  }

  get cacheRevision(): number {
    return this.revision
  }

  /** Invalida frames compostos (ex.: quando um novo asset termina de carregar ou registro muda) */
  invalidateComposedFrames(): void {
    this.composedFrameCache.clear()
    this.revision++
  }

  /** Invalida camadas tingidas e frames compostos ligados a um asset específico */
  invalidateAsset(assetUrlOrId: string): void {
    this.tintedLayerCache.deleteWhere(key => key.includes(assetUrlOrId))
    this.composedFrameCache.clear()
    this.revision++
  }

  clearAll(): void {
    this.rawSheetCache.clear()
    this.tintedLayerCache.clear()
    this.composedFrameCache.clear()
    this.revision++
  }
}

export const sharedPaperDollCache = new PaperDollCacheManager()
