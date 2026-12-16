import {
  sharedPaperDollCache,
  type PaperDollCacheManager,
  type RawSheetCacheEntry,
} from './PaperDollCache'
import type { PaperDollGridDefinition, RgbaPixelBuffer } from './PaperDollTypes'

export function createMemoryCanvas(
  width: number,
  height: number,
): HTMLCanvasElement | OffscreenCanvas | null {
  if (typeof OffscreenCanvas !== 'undefined') {
    try {
      return new OffscreenCanvas(width, height)
    } catch {
      // Fallback para HTMLCanvasElement
    }
  }
  if (typeof document !== 'undefined') {
    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    return canvas
  }
  return null
}

export function getMemoryCanvas2DContext(
  canvas: HTMLCanvasElement | OffscreenCanvas,
): CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D | null {
  const ctx = canvas.getContext('2d', { willReadFrequently: true }) as
    | CanvasRenderingContext2D
    | OffscreenCanvasRenderingContext2D
    | null
  if (ctx) {
    ctx.imageSmoothingEnabled = false
  }
  return ctx
}

export function validateSheetDimensions(
  width: number,
  height: number,
  grid: PaperDollGridDefinition,
): { ok: boolean; reason?: string } {
  if (width !== grid.sheetWidth || height !== grid.sheetHeight) {
    return {
      ok: false,
      reason: `Dimensão incompatível: recebido ${width}x${height}, esperado ${grid.sheetWidth}x${grid.sheetHeight}.`,
    }
  }
  return { ok: true }
}

/**
 * Recorte estrito por GRADE FIXA (sem detecção por alpha e sem Auto-Trim individual).
 * Preserva 100% das coordenadas locais da célula (64×80 ou 80×80), inclusive pixels
 * transparentes e células 100% transparentes (ex.: olhos na direção `up`).
 * Impede qualquer vazamento de pixels entre células vizinhas.
 */
export function sliceFixedGridCell(
  sheet: RgbaPixelBuffer,
  grid: PaperDollGridDefinition,
  row: number,
  col: number,
): RgbaPixelBuffer | null {
  if (row < 0 || row >= grid.rows || col < 0 || col >= grid.columns) {
    return null
  }
  const startX = col * grid.cellWidth
  const startY = row * grid.cellHeight
  if (startX + grid.cellWidth > sheet.width || startY + grid.cellHeight > sheet.height) {
    return null
  }

  const out = new Uint8ClampedArray(grid.cellWidth * grid.cellHeight * 4)
  for (let y = 0; y < grid.cellHeight; y++) {
    const srcOffset = ((startY + y) * sheet.width + startX) * 4
    const dstOffset = y * grid.cellWidth * 4
    out.set(sheet.data.subarray(srcOffset, srcOffset + grid.cellWidth * 4), dstOffset)
  }

  return {
    width: grid.cellWidth,
    height: grid.cellHeight,
    data: out,
  }
}

export function isPixelBufferFullyTransparent(buffer: RgbaPixelBuffer): boolean {
  const d = buffer.data
  for (let i = 3; i < d.length; i += 4) {
    if (d[i] > 0) return false
  }
  return true
}

export class PaperDollLayerLoader {
  private readonly cache: PaperDollCacheManager
  private readonly readyListeners = new Set<(url: string) => void>()
  private readonly loggedWarnings = new Set<string>()

  constructor(cache: PaperDollCacheManager = sharedPaperDollCache) {
    this.cache = cache
  }

  subscribeSheetReady(listener: (url: string) => void): () => void {
    this.readyListeners.add(listener)
    return () => {
      this.readyListeners.delete(listener)
    }
  }

  private notifySheetReady(url: string): void {
    this.cache.invalidateComposedFrames()
    for (const fn of this.readyListeners) fn(url)
  }

  private warnDevOnce(key: string, message: string): void {
    if (this.loggedWarnings.has(key)) return
    this.loggedWarnings.add(key)
    const isDev =
      typeof import.meta !== 'undefined' &&
      Boolean((import.meta as unknown as { env?: { DEV?: boolean } }).env?.DEV)
    if (isDev) {
      console.warn(`[PaperDollLayerLoader] ${message}`)
    }
  }

  /**
   * Injeta uma folha sintética diretamente no Nível 1 (`rawSheetCache`).
   * Útil para testes automatizados determinísticos sem dependência de rede ou PNGs definitivos.
   */
  registerSyntheticSheet(url: string, pixels: RgbaPixelBuffer): void {
    this.cache.rawSheetCache.set(url, {
      url,
      status: 'ready',
      width: pixels.width,
      height: pixels.height,
      canvas: null,
      pixels: {
        width: pixels.width,
        height: pixels.height,
        data: new Uint8ClampedArray(pixels.data),
      },
    })
    this.notifySheetReady(url)
  }

  getSheetEntry(url: string): RawSheetCacheEntry | undefined {
    return this.cache.rawSheetCache.get(url)
  }

  /**
   * Solicita o carregamento assíncrono de uma folha PNG no Nível 1 (`rawSheetCache`).
   * Evita requisições duplicadas e tentativas infinitas em caso de erro.
   */
  requestSheet(url: string, expectedGrid?: PaperDollGridDefinition): RawSheetCacheEntry | null {
    const existing = this.cache.rawSheetCache.get(url)
    if (existing) {
      if (existing.status === 'ready' && expectedGrid) {
        const check = validateSheetDimensions(existing.width, existing.height, expectedGrid)
        if (!check.ok) {
          this.warnDevOnce(`dim:${url}`, `${url}: ${check.reason}`)
          return null
        }
      }
      return existing
    }

    if (typeof Image === 'undefined') {
      return null
    }

    const entry: RawSheetCacheEntry = {
      url,
      status: 'loading',
      width: 0,
      height: 0,
      canvas: null,
      pixels: null,
    }
    this.cache.rawSheetCache.set(url, entry)

    const img = new Image()
    img.decoding = 'async'
    img.onload = () => {
      const w = img.naturalWidth || img.width
      const h = img.naturalHeight || img.height
      if (w <= 0 || h <= 0) {
        entry.status = 'error'
        entry.errorMessage = 'Imagem com dimensões inválidas (0x0).'
        this.warnDevOnce(`zero:${url}`, `${url}: ${entry.errorMessage}`)
        return
      }
      if (expectedGrid) {
        const check = validateSheetDimensions(w, h, expectedGrid)
        if (!check.ok) {
          entry.status = 'error'
          entry.errorMessage = check.reason
          this.warnDevOnce(`dim:${url}`, `${url}: ${check.reason}`)
          return
        }
      }

      const canvas = createMemoryCanvas(w, h)
      if (!canvas) {
        entry.status = 'error'
        entry.errorMessage = 'Ambiente sem suporte a Canvas 2D.'
        return
      }
      const ctx = getMemoryCanvas2DContext(canvas)
      if (!ctx) {
        entry.status = 'error'
        entry.errorMessage = 'Não foi possível criar contexto 2D.'
        return
      }

      ctx.imageSmoothingEnabled = false
      ctx.clearRect(0, 0, w, h)
      ctx.drawImage(img, 0, 0)

      let pixels: RgbaPixelBuffer | null = null
      try {
        const imageData = ctx.getImageData(0, 0, w, h)
        pixels = { width: w, height: h, data: new Uint8ClampedArray(imageData.data) }
      } catch {
        entry.status = 'error'
        entry.errorMessage = 'Falha ao ler pixels da sprite sheet (CORS/Canvas restrito).'
        this.warnDevOnce(`cors:${url}`, `${url}: ${entry.errorMessage}`)
        return
      }

      entry.width = w
      entry.height = h
      entry.canvas = canvas
      entry.pixels = pixels
      entry.status = 'ready'
      this.notifySheetReady(url)
    }
    img.onerror = () => {
      entry.status = 'error'
      entry.errorMessage = 'Falha ao carregar arquivo PNG.'
      this.warnDevOnce(`err:${url}`, `${url}: ${entry.errorMessage}`)
    }
    img.src = url

    return entry
  }

  /**
   * Retorna o buffer RGBA da célula recortada por grade fixa caso a folha esteja pronta e válida.
   * Retorna `null` se a folha ainda estiver carregando, ausente ou com dimensões incompatíveis.
   */
  getFixedCellPixels(
    url: string,
    grid: PaperDollGridDefinition,
    row: number,
    col: number,
  ): RgbaPixelBuffer | null {
    const entry = this.requestSheet(url, grid)
    if (!entry || entry.status !== 'ready' || !entry.pixels) return null
    const check = validateSheetDimensions(entry.width, entry.height, grid)
    if (!check.ok) {
      this.warnDevOnce(`dim:${url}`, `${url}: ${check.reason}`)
      return null
    }
    return sliceFixedGridCell(entry.pixels, grid, row, col)
  }
}

export const sharedPaperDollLayerLoader = new PaperDollLayerLoader()
