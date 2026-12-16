import type { AcademyHouseId } from '../../core/character/HouseSystem'
import maleIdleSheetUrl from '../../assets/characters/player_male_idle.png'
import maleWalkSheetUrl from '../../assets/characters/player_male_walk.png'
import maleProtegoSheetUrl from '../../assets/characters/player_male_protego.png'
import maleCastSheetUrl from '../../assets/characters/player_male_cast.png'

export type PlayerSheetKind = 'idle' | 'walk' | 'protego' | 'cast'

export interface TrimmedPlayerCell {
  canvas: HTMLCanvasElement
  trimW: number
  trimH: number
  cellSize: number
  footOffsetX: number
  footOffsetY: number
}

interface AxisInterval {
  start: number
  end: number
}

interface LoadedSheetInfo {
  canvas: HTMLCanvasElement
  colIntervals: AxisInterval[]
  rowIntervals: AxisInterval[]
  cellSize: number
  fixedPivot?: { x: number; y: number }
}

const loadedSheets = new Map<PlayerSheetKind, LoadedSheetInfo>()
const cellCache = new Map<string, TrimmedPlayerCell | null>()
let loadingStarted = false
let sheetsRevision = 0
const readyListeners = new Set<() => void>()

function notifyReady(): void {
  sheetsRevision++
  for (const fn of readyListeners) fn()
}

export function subscribePlayerSheetsReady(listener: () => void): () => void {
  readyListeners.add(listener)
  return () => {
    readyListeners.delete(listener)
  }
}

export function getPlayerSheetsRevision(): number {
  return sheetsRevision
}

/**
 * Extrai intervalos contínuos [start, end] de um array de projeção de opacidade,
 * mesclando lacunas de até 2px e descartando ruídos menores que 8px.
 */
function findProjectionIntervals(counts: Int32Array): AxisInterval[] {
  const raw: AxisInterval[] = []
  let inRun = false
  let start = 0
  for (let i = 0; i < counts.length; i++) {
    if (counts[i] > 0) {
      if (!inRun) {
        inRun = true
        start = i
      }
    } else if (inRun) {
      raw.push({ start, end: i - 1 })
      inRun = false
    }
  }
  if (inRun) raw.push({ start, end: counts.length - 1 })

  // Mescla lacunas de até 2px
  const merged: AxisInterval[] = []
  for (const seg of raw) {
    const prev = merged[merged.length - 1]
    if (prev && seg.start - prev.end - 1 <= 2) {
      prev.end = seg.end
    } else {
      merged.push({ ...seg })
    }
  }

  // Descarta ruídos menores que 8px
  return merged.filter(seg => seg.end - seg.start + 1 >= 8)
}

function detectGridByAlphaProjection(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  expectedCols: number,
  expectedRows: number,
): { colIntervals: AxisInterval[]; rowIntervals: AxisInterval[] } {
  const colCounts = new Int32Array(w)
  const rowCounts = new Int32Array(h)

  try {
    const d = ctx.getImageData(0, 0, w, h).data
    for (let y = 0; y < h; y++) {
      const rowOff = y * w
      for (let x = 0; x < w; x++) {
        if (d[(rowOff + x) * 4 + 3] > 16) {
          colCounts[x]++
          rowCounts[y]++
        }
      }
    }
  } catch {
    // Fallback uniforme caso canvas restrito
  }

  let colIntervals = findProjectionIntervals(colCounts)
  let rowIntervals = findProjectionIntervals(rowCounts)

  // Fallback seguro se a projeção retornar vazio
  if (colIntervals.length === 0) {
    const cw = Math.floor(w / expectedCols)
    colIntervals = Array.from({ length: expectedCols }, (_, i) => ({
      start: i * cw,
      end: (i + 1) * cw - 1,
    }))
  }
  if (rowIntervals.length === 0) {
    const rh = Math.floor(h / expectedRows)
    rowIntervals = Array.from({ length: expectedRows }, (_, i) => ({
      start: i * rh,
      end: (i + 1) * rh - 1,
    }))
  }

  return { colIntervals, rowIntervals }
}

function startLoading(): void {
  if (loadingStarted || typeof Image === 'undefined' || typeof document === 'undefined') return
  loadingStarted = true

  const loadOne = (
    kind: PlayerSheetKind,
    url: string,
    expectedRows: number,
    expectedCols: number,
    fixedGrid?: { cellW: number; cellH: number; pivotX: number; pivotY: number },
  ) => {
    const img = new Image()
    img.decoding = 'async'
    img.onload = () => {
      const w = img.naturalWidth || img.width
      const h = img.naturalHeight || img.height
      if (w <= 0 || h <= 0) return
      const canvas = document.createElement('canvas')
      canvas.width = w
      canvas.height = h
      const ctx = canvas.getContext('2d', { willReadFrequently: true })
      if (!ctx) return
      ctx.imageSmoothingEnabled = false
      ctx.drawImage(img, 0, 0)

      if (fixedGrid) {
        const colIntervals: AxisInterval[] = Array.from({ length: expectedCols }, (_, i) => ({
          start: i * fixedGrid.cellW,
          end: Math.min(w - 1, (i + 1) * fixedGrid.cellW - 1),
        }))
        const rowIntervals: AxisInterval[] = Array.from({ length: expectedRows }, (_, i) => ({
          start: i * fixedGrid.cellH,
          end: Math.min(h - 1, (i + 1) * fixedGrid.cellH - 1),
        }))
        loadedSheets.set(kind, {
          canvas,
          colIntervals,
          rowIntervals,
          cellSize: fixedGrid.cellH,
          fixedPivot: { x: fixedGrid.pivotX, y: fixedGrid.pivotY },
        })
        notifyReady()
        return
      }

      const { colIntervals, rowIntervals } = detectGridByAlphaProjection(ctx, w, h, expectedCols, expectedRows)
      const avgRowH =
        rowIntervals.reduce((acc, r) => acc + (r.end - r.start + 1), 0) / Math.max(1, rowIntervals.length)
      loadedSheets.set(kind, {
        canvas,
        colIntervals,
        rowIntervals,
        cellSize: Math.round(avgRowH),
      })
      notifyReady()
    }
    img.src = url
  }

  loadOne('idle', maleIdleSheetUrl, 2, 4)
  loadOne('walk', maleWalkSheetUrl, 8, 4)
  loadOne('protego', maleProtegoSheetUrl, 8, 2, {
    cellW: 64,
    cellH: 80,
    pivotX: 32,
    pivotY: 72,
  })
  loadOne('cast', maleCastSheetUrl, 8, 2, {
    cellW: 80,
    cellH: 80,
    pivotX: 40,
    pivotY: 72,
  })
}

/** Cor alvo para substituição EXCLUSIVA de vermelho carmesim puro (preservando luminância relativa) */
const HOUSE_CRIMSON_TARGET: Record<Exclude<AcademyHouseId, 'ignisval'>, [number, number, number]> = {
  aethelgard: [29, 78, 216], // #1d4ed8 Azul-Safira
  viperion: [5, 150, 105], // #059669 Verde-Esmeralda
  terravale: [217, 119, 6], // #d97706 Âmbar-Dourado
}

/**
 * Recorta a célula exata detectada por projeção de alpha [xStart..xEnd, yStart..yEnd]
 * (zero invasão de sprite vizinho), aplica Auto-Trim e troca EXCLUSIVAMENTE pixels de
 * vermelho carmesim puro de alta saturação (r > 125 && r > g * 2.1 && r > b * 2.1),
 * mantendo 100% intactos pele, mãos, rosto, cabelo, dourado, manto e contornos.
 */
export function getPlayerSpriteCell(
  kind: PlayerSheetKind,
  houseId: AcademyHouseId,
  col: number,
  row: number,
): TrimmedPlayerCell | null {
  startLoading()
  const info = loadedSheets.get(kind)
  if (!info || typeof document === 'undefined') return null

  const safeRow = Math.max(0, Math.min(info.rowIntervals.length - 1, row))
  const safeCol = Math.max(0, Math.min(info.colIntervals.length - 1, col))
  const key = `${kind}|${houseId}|${safeCol}|${safeRow}`
  if (cellCache.has(key)) return cellCache.get(key) ?? null

  const colSeg = info.colIntervals[safeCol]
  const rowSeg = info.rowIntervals[safeRow]
  const cellX = colSeg.start
  const cellY = rowSeg.start
  const cellW = colSeg.end - colSeg.start + 1
  const cellH = rowSeg.end - rowSeg.start + 1

  const sCtx = info.canvas.getContext('2d', { willReadFrequently: true })
  if (!sCtx) return null

  let cellImgData: ImageData
  try {
    cellImgData = sCtx.getImageData(cellX, cellY, cellW, cellH)
  } catch {
    return null
  }

  const d = cellImgData.data
  let minX = cellW
  let minY = cellH
  let maxX = -1
  let maxY = -1

  for (let y = 0; y < cellH; y++) {
    const rowOff = y * cellW
    for (let x = 0; x < cellW; x++) {
      if (d[(rowOff + x) * 4 + 3] > 16) {
        if (x < minX) minX = x
        if (y < minY) minY = y
        if (x > maxX) maxX = x
        if (y > maxY) maxY = y
      }
    }
  }

  if (maxX < minX || maxY < minY) {
    cellCache.set(key, null)
    return null
  }

  const trimW = maxX - minX + 1
  const trimH = maxY - minY + 1

  const out = document.createElement('canvas')
  out.width = trimW
  out.height = trimH
  const oCtx = out.getContext('2d', { willReadFrequently: true })
  if (!oCtx) return null
  oCtx.imageSmoothingEnabled = false
  oCtx.drawImage(info.canvas, cellX + minX, cellY + minY, trimW, trimH, 0, 0, trimW, trimH)

  // Recoloração cirúrgica EXCLUSIVA em pixels de vermelho carmesim puro de alta saturação
  if (houseId !== 'ignisval') {
    const [tR, tG, tB] = HOUSE_CRIMSON_TARGET[houseId]
    try {
      const outData = oCtx.getImageData(0, 0, trimW, trimH)
      const od = outData.data
      for (let i = 0; i < od.length; i += 4) {
        if (od[i + 3] <= 16) continue
        const r = od[i]
        const g = od[i + 1]
        const b = od[i + 2]
        if (r > 125 && r > g * 2.1 && r > b * 2.1) {
          // Mantém a luminância relativa do carmesim original (sem tocar pele, mãos ou dourado)
          const relLum = Math.max(0.55, Math.min(1.2, r / 185))
          od[i] = Math.min(255, Math.round(tR * relLum))
          od[i + 1] = Math.min(255, Math.round(tG * relLum))
          od[i + 2] = Math.min(255, Math.round(tB * relLum))
        }
      }
      oCtx.putImageData(outData, 0, 0)
    } catch {
      // Mantém sprite original se restrito
    }
  }

  // Quando a folha define um pivô local fixo (ex: Protego 64x80 com pivô em (32, 72)),
  // compensa o Auto-Trim para manter o pivô dos pés imóvel mesmo com braços estendidos e cachecol.
  const footOffsetX = info.fixedPivot ? info.fixedPivot.x - minX - trimW * 0.5 : 0
  const footOffsetY = info.fixedPivot ? maxY + 1 - info.fixedPivot.y : 0
  const result: TrimmedPlayerCell = {
    canvas: out,
    trimW,
    trimH,
    cellSize: info.cellSize,
    footOffsetX,
    footOffsetY,
  }
  cellCache.set(key, result)
  return result
}
