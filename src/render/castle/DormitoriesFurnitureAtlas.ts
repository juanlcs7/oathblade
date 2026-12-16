import type { AcademyHouseId } from '../../core/character/HouseSystem'
import type { DayNightSnapshot } from '../../core/world/DayNightCycleSystem'
import type { RoomDefinition } from '../../core/world/RoomTypes'
import type { Rect } from '../../shared/types'

type OffscreenSurface = HTMLCanvasElement

interface HouseArtPalette {
  outline: string
  woodDark: string
  woodMid: string
  woodLight: string
  fabricShadow: string
  fabricBase: string
  fabricLight: string
  metalShadow: string
  metalBase: string
  metalHighlight: string
  glowColor: string
}

/** Paletas com Hue-Shifting (sombras puxadas para azul/violeta profundo, realces para ouro/luz quente) */
const HOUSE_PALETTES: Record<AcademyHouseId, HouseArtPalette> = {
  ignisval: {
    outline: '#160b14',
    woodDark: '#3b1817',
    woodMid: '#632920',
    woodLight: '#944732',
    fabricShadow: '#581224',
    fabricBase: '#991b1b',
    fabricLight: '#dc2626',
    metalShadow: '#78350f',
    metalBase: '#f59e0b',
    metalHighlight: '#fef08a',
    glowColor: '#fbbf24',
  },
  aethelgard: {
    outline: '#0b1021',
    woodDark: '#1a253b',
    woodMid: '#2d3f61',
    woodLight: '#526b94',
    fabricShadow: '#152554',
    fabricBase: '#1d4ed8',
    fabricLight: '#38bdf8',
    metalShadow: '#475569',
    metalBase: '#94a3b8',
    metalHighlight: '#f1f5f9',
    glowColor: '#7dd3fc',
  },
  viperion: {
    outline: '#071114',
    woodDark: '#102124',
    woodMid: '#1b3836',
    woodLight: '#2c5750',
    fabricShadow: '#063d34',
    fabricBase: '#047857',
    fabricLight: '#10b981',
    metalShadow: '#334155',
    metalBase: '#94a3b8',
    metalHighlight: '#d1fae5',
    glowColor: '#34d399',
  },
  terravale: {
    outline: '#1a110a',
    woodDark: '#3d2516',
    woodMid: '#6b4223',
    woodLight: '#9c6838',
    fabricShadow: '#713f12',
    fabricBase: '#ca8a04',
    fabricLight: '#facc15',
    metalShadow: '#7c2d12',
    metalBase: '#d97706',
    metalHighlight: '#fef3c7',
    glowColor: '#fde047',
  },
}

const spriteCache = new Map<string, OffscreenSurface | null>()

function createPixelCanvas(
  width: number,
  height: number,
  draw: (ctx: CanvasRenderingContext2D) => void,
): OffscreenSurface | null {
  if (typeof document === 'undefined') return null
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  if (!ctx) return null
  ctx.imageSmoothingEnabled = false
  draw(ctx)
  return canvas
}

function getCachedSprite(
  key: string,
  width: number,
  height: number,
  draw: (ctx: CanvasRenderingContext2D) => void,
): OffscreenSurface | null {
  if (spriteCache.has(key)) return spriteCache.get(key) ?? null
  const built = createPixelCanvas(width, height, draw)
  spriteCache.set(key, built)
  return built
}

function drawPixelGrid(
  ctx: CanvasRenderingContext2D,
  grid: readonly string[],
  palette: Record<string, string>,
  ox: number,
  oy: number,
  scale = 1,
): void {
  for (let row = 0; row < grid.length; row++) {
    const line = grid[row]
    for (let col = 0; col < line.length; col++) {
      const ch = line[col]
      if (ch === '.' || ch === ' ') continue
      const color = palette[ch]
      if (!color) continue
      ctx.fillStyle = color
      ctx.fillRect(ox + col * scale, oy + row * scale, scale, scale)
    }
  }
}

/** Emblemas 16×16 em matriz de pixels (100% Oathblade) */
const HOUSE_EMBLEM_GRIDS: Record<AcademyHouseId, readonly string[]> = {
  // Chama / Leão Solar (Ignisval)
  ignisval: [
    '.......HH.......',
    '......HMHH......',
    '.....HMMMMH.....',
    '....HMMLLMMH....',
    '...HMLFLLFLMH...',
    '..HMLLFFFFLLMH..',
    '..HMLFFHHFFLMH..',
    '.HMLFFHHHHFFLMH.',
    '.HMLFHHMMHHFLMH.',
    '..HMLFFHHFFLMH..',
    '..HMLLFFFFLLMH..',
    '...HMLFLLFLMH...',
    '....HMLLLLMH....',
    '.....HMMMMH.....',
    '......HMMH......',
    '.......HH.......',
  ],
  // Águia / Estrela Celestial (Aethelgard)
  aethelgard: [
    '.......HH.......',
    '......HLLH......',
    '.....HLLLLH.....',
    '..HH..HMLH..HH..',
    '.HLLH.HMLH.HLLH.',
    'HLLMLHHMMHHLMLLH',
    '.HLLMMMMMMMMLLH.',
    '..HLLMHHHHMLLH..',
    '...HMHHHHHHMH...',
    '....HMHLLHMH....',
    '...HMLHLLHLMH...',
    '..HMLH.HH.HLMH..',
    '.....H.LL.H.....',
    '......HLLH......',
    '.......HH.......',
    '................',
  ],
  // Serpente / Onda Esmeralda (Viperion)
  viperion: [
    '.....HHHHHH.....',
    '...HHLLLLLLHH...',
    '..HLLMMMMMMLLH..',
    '..HLMHH..HHMLH..',
    '..HLMH....HMLH..',
    '...HH..HHLLMH...',
    '.....HHLLMMH....',
    '....HLLMMHH.....',
    '...HLMHH........',
    '..HLMH...HHHH...',
    '..HLMH..HLLLLH..',
    '..HLLMH.HLMMLH..',
    '...HLLMMLLMMH...',
    '....HHLLLLHH....',
    '......HHHH......',
    '................',
  ],
  // Folha / Texugo Dourado (Terravale)
  terravale: [
    '.......HH.......',
    '.....HHLLHH.....',
    '....HLLLLLLH....',
    '...HLLMMMMLLH...',
    '..HLLMHHHMLLH...',
    '..HLMH.HH.HMLH..',
    '.HLLM..HH..MLLH.',
    '.HLMH.HHHH.HMLH.',
    '.HLMH..HH..HMLH.',
    '..HLMH.HH.HMLH..',
    '..HLLM.HH.MLLH..',
    '...HLLHHHHLLH...',
    '....HHMHHMHH....',
    '......HHHH......',
    '.......HH.......',
    '................',
  ],
}

/** Pontos de iluminação dinâmica exclusivos de cada dormitório (alinhados aos novos layouts) */
export const DORMITORY_LIGHT_SPOTS: Record<
  AcademyHouseId,
  readonly { x: number; y: number; radius: number; color: string; intensity: number; phase: number }[]
> = {
  ignisval: [
    { x: 368, y: 0, radius: 175, color: '#f59e0b', intensity: 0.28, phase: 0.3 },
    { x: 165, y: 0, radius: 130, color: '#ef4444', intensity: 0.16, phase: 1.1 },
    { x: -180, y: -404, radius: 145, color: '#fbbf24', intensity: 0.22, phase: 1.8 },
    { x: 120, y: -404, radius: 145, color: '#ef4444', intensity: 0.2, phase: 2.5 },
    { x: -456, y: -150, radius: 96, color: '#f59e0b', intensity: 0.16, phase: 0.7 },
    { x: -456, y: 150, radius: 96, color: '#f59e0b', intensity: 0.16, phase: 2.9 },
  ],
  aethelgard: [
    { x: -140, y: -404, radius: 145, color: '#38bdf8', intensity: 0.22, phase: 0.4 },
    { x: 0, y: -350, radius: 150, color: '#e0f2fe', intensity: 0.2, phase: 1.3 },
    { x: 140, y: -404, radius: 145, color: '#38bdf8', intensity: 0.22, phase: 2.1 },
    { x: 0, y: -10, radius: 145, color: '#7dd3fc', intensity: 0.16, phase: 2.8 },
    { x: -248, y: -24, radius: 92, color: '#e0f2fe', intensity: 0.15, phase: 0.9 },
    { x: 228, y: -78, radius: 92, color: '#e0f2fe', intensity: 0.15, phase: 1.9 },
  ],
  viperion: [
    { x: -300, y: -404, radius: 165, color: '#10b981', intensity: 0.25, phase: 0.2 },
    { x: 185, y: -404, radius: 165, color: '#34d399', intensity: 0.25, phase: 1.4 },
    { x: 345, y: -404, radius: 155, color: '#10b981', intensity: 0.23, phase: 2.5 },
    { x: -90, y: -70, radius: 118, color: '#10b981', intensity: 0.16, phase: 0.8 },
    { x: 90, y: -70, radius: 118, color: '#94a3b8', intensity: 0.15, phase: 2.0 },
    { x: 0, y: 205, radius: 130, color: '#34d399', intensity: 0.18, phase: 3.1 },
  ],
  terravale: [
    { x: -220, y: -404, radius: 155, color: '#fbbf24', intensity: 0.24, phase: 0.5 },
    { x: 220, y: -404, radius: 155, color: '#fbbf24', intensity: 0.24, phase: 1.6 },
    { x: 0, y: 0, radius: 145, color: '#fde047', intensity: 0.19, phase: 2.2 },
    { x: -312, y: -340, radius: 98, color: '#fbbf24', intensity: 0.15, phase: 1.1 },
    { x: 108, y: -340, radius: 98, color: '#fbbf24', intensity: 0.15, phase: 2.7 },
    { x: 0, y: 288, radius: 150, color: '#f59e0b', intensity: 0.22, phase: 3.3 },
  ],
}

// =============================================================================
// 1. LAREIRAS MONUMENTAIS EXCLUSIVAS POR CASA
// =============================================================================

function getHouseHearthSprite(houseId: AcademyHouseId, frame: 0 | 1): OffscreenSurface | null {
  const p = HOUSE_PALETTES[houseId]
  return getCachedSprite(`dorm_hearth_v3_${houseId}_${frame}`, 68, 48, ctx => {
    // Sombra de contato no piso
    ctx.fillStyle = 'rgba(4, 6, 14, 0.55)'
    ctx.fillRect(2, 40, 64, 8)

    if (houseId === 'ignisval') {
      // Lareira monumental de tijolo vermelho & pedra esculpida
      ctx.fillStyle = p.outline
      ctx.fillRect(3, 5, 62, 38)
      ctx.fillStyle = '#5c261e'
      ctx.fillRect(5, 7, 58, 34)
      // Padrão de tijolos quentes
      ctx.fillStyle = '#7c3426'
      for (let by = 9; by < 38; by += 6) {
        const shift = (by / 6) % 2 === 0 ? 0 : 6
        for (let bx = 7 + shift; bx < 58; bx += 12) {
          ctx.fillRect(bx, by, 10, 4)
        }
      }
      // Cornija pesada de pedra e ouro
      ctx.fillStyle = '#78716c'
      ctx.fillRect(2, 3, 64, 6)
      ctx.fillStyle = p.metalBase
      ctx.fillRect(4, 3, 60, 2)
      // Brasão de Chama/Leão no topo
      ctx.fillStyle = p.fabricBase
      ctx.fillRect(26, 0, 16, 10)
      ctx.fillStyle = p.metalHighlight
      ctx.fillRect(31, 2, 6, 6)
      // Fornalha + chamas dourado-rubi
      ctx.fillStyle = '#12080a'
      ctx.fillRect(15, 16, 38, 22)
      ctx.fillStyle = '#573018'
      ctx.fillRect(19, 32, 30, 5)
      ctx.fillStyle = '#dc2626'
      ctx.fillRect(21, frame === 0 ? 22 : 24, 26, 11)
      ctx.fillStyle = '#f59e0b'
      ctx.fillRect(25, frame === 0 ? 18 : 20, 18, 12)
      ctx.fillStyle = '#fef08a'
      ctx.fillRect(29, frame === 0 ? 22 : 21, 10, 8)
    } else if (houseId === 'aethelgard') {
      // Lareira de mármore meia-noite e bronze estrelado
      ctx.fillStyle = p.outline
      ctx.fillRect(3, 5, 62, 38)
      ctx.fillStyle = '#334155'
      ctx.fillRect(5, 7, 58, 34)
      ctx.fillStyle = '#475569'
      ctx.fillRect(7, 9, 54, 4)
      ctx.fillRect(7, 13, 8, 26)
      ctx.fillRect(53, 13, 8, 26)
      // Cornija de alabastro com incrustações estelares
      ctx.fillStyle = '#cbd5e1'
      ctx.fillRect(2, 3, 64, 5)
      ctx.fillStyle = '#38bdf8'
      ctx.fillRect(12, 5, 4, 2)
      ctx.fillRect(52, 5, 4, 2)
      // Diadema estrelado no topo
      ctx.fillStyle = p.metalBase
      ctx.fillRect(25, 1, 18, 9)
      ctx.fillStyle = '#38bdf8'
      ctx.fillRect(31, 3, 6, 5)
      // Fornalha + chama celeste azul-dourada
      ctx.fillStyle = '#090f1d'
      ctx.fillRect(16, 16, 36, 22)
      ctx.fillStyle = '#1d4ed8'
      ctx.fillRect(21, frame === 0 ? 23 : 24, 26, 10)
      ctx.fillStyle = '#38bdf8'
      ctx.fillRect(25, frame === 0 ? 18 : 20, 18, 12)
      ctx.fillStyle = '#f0f9ff'
      ctx.fillRect(30, frame === 0 ? 22 : 21, 8, 8)
    } else if (houseId === 'viperion') {
      // Lareira gótica de pedra negra com serpentes de prata e crânios esculpidos
      ctx.fillStyle = p.outline
      ctx.fillRect(3, 4, 62, 39)
      ctx.fillStyle = '#172624'
      ctx.fillRect(5, 6, 58, 35)
      // Serpentes de prata entrelaçadas nas colunas laterais
      ctx.fillStyle = '#94a3b8'
      ctx.fillRect(8, 11, 4, 24)
      ctx.fillRect(10, 14, 4, 5)
      ctx.fillRect(6, 22, 4, 5)
      ctx.fillRect(56, 11, 4, 24)
      ctx.fillRect(54, 14, 4, 5)
      ctx.fillRect(58, 22, 4, 5)
      // Crânios ornamentais prateados nos cantos da cornija
      ctx.fillStyle = '#e2e8f0'
      ctx.fillRect(7, 3, 6, 6)
      ctx.fillRect(55, 3, 6, 6)
      ctx.fillStyle = '#10b981'
      ctx.fillRect(8, 5, 1, 1)
      ctx.fillRect(11, 5, 1, 1)
      ctx.fillRect(56, 5, 1, 1)
      ctx.fillRect(59, 5, 1, 1)
      // Cornija negra com filete esmeralda
      ctx.fillStyle = '#0f1d1b'
      ctx.fillRect(14, 3, 40, 6)
      ctx.fillStyle = '#10b981'
      ctx.fillRect(28, 1, 12, 8)
      // Fornalha + fogo esmeralda vibrante
      ctx.fillStyle = '#050d0c'
      ctx.fillRect(16, 15, 36, 23)
      ctx.fillStyle = '#047857'
      ctx.fillRect(20, frame === 0 ? 22 : 24, 28, 11)
      ctx.fillStyle = '#10b981'
      ctx.fillRect(25, frame === 0 ? 18 : 20, 18, 12)
      ctx.fillStyle = '#a7f3d0'
      ctx.fillRect(30, frame === 0 ? 22 : 21, 8, 8)
    } else {
      // Terravale: Lareira rústica de pedra clara & cobre martelado com chaleira fumegante
      ctx.fillStyle = p.outline
      ctx.fillRect(3, 5, 62, 38)
      ctx.fillStyle = '#8c7558'
      ctx.fillRect(5, 7, 58, 34)
      // Pedras arredondadas rústicas
      ctx.fillStyle = '#a89070'
      ctx.fillRect(7, 10, 10, 8)
      ctx.fillRect(51, 10, 10, 8)
      ctx.fillRect(7, 22, 10, 10)
      ctx.fillRect(51, 22, 10, 10)
      // Cornija de carvalho mel + cobre martelado com relevo de folha/texugo
      ctx.fillStyle = '#784824'
      ctx.fillRect(2, 3, 64, 6)
      ctx.fillStyle = '#d97706'
      ctx.fillRect(24, 1, 20, 9)
      ctx.fillStyle = '#fef08a'
      ctx.fillRect(31, 3, 6, 5)
      // Fornalha acolhedora + chaleira de cobre pendurada
      ctx.fillStyle = '#1a1109'
      ctx.fillRect(17, 15, 34, 23)
      ctx.fillStyle = '#d97706'
      ctx.fillRect(21, frame === 0 ? 25 : 26, 26, 9)
      ctx.fillStyle = '#facc15'
      ctx.fillRect(25, frame === 0 ? 22 : 23, 18, 9)
      // Chaleira de cobre pendurada sobre o fogo
      ctx.fillStyle = '#9a3412'
      ctx.fillRect(29, 17, 10, 8)
      ctx.fillStyle = '#ea580c'
      ctx.fillRect(31, 18, 6, 5)
      ctx.fillStyle = '#fed7aa'
      ctx.fillRect(32, 19, 2, 2)
    }

    // Grade de ferro forjado
    ctx.fillStyle = '#1e293b'
    for (let gx = 19; gx <= 49; gx += 6) {
      ctx.fillRect(gx, 32, 2, 7)
    }
  })
}

export function renderHouseDormitoryHearth(
  ctx: CanvasRenderingContext2D,
  bounds: Rect,
  houseId: AcademyHouseId,
  timeSec: number,
): boolean {
  const frame = (Math.floor(timeSec * 5.2) % 2) as 0 | 1
  const sprite = getHouseHearthSprite(houseId, frame)
  if (!sprite) return false
  ctx.save()
  ctx.imageSmoothingEnabled = false
  const drawW = bounds.width + 12
  const drawH = bounds.height + 14
  ctx.drawImage(sprite, Math.round(bounds.x - 6), Math.round(bounds.y - 10), drawW, drawH)

  // Fagulhas ou vapor subindo
  const sparkColor =
    houseId === 'viperion' ? '#6ee7b7' : houseId === 'aethelgard' ? '#bae6fd' : '#fde047'
  for (let i = 0; i < 3; i++) {
    const cycle = (timeSec * 1.4 + i * 0.37) % 1
    const sx = Math.round(bounds.x + bounds.width * 0.5 + Math.sin(timeSec * 4 + i * 2.1) * 10)
    const sy = Math.round(bounds.y + 8 - cycle * 24)
    ctx.fillStyle = sparkColor
    ctx.globalAlpha = Math.max(0, 1 - cycle)
    ctx.fillRect(sx, sy, 2, 2)
  }
  ctx.restore()
  return true
}

// =============================================================================
// 2. CAMAS DE DOSSEL, POLTRONAS & MÓVEIS EXCLUSIVOS POR CASA (COLLIDERS 2.5D)
// =============================================================================

function getCanopyBedSprite(houseId: AcademyHouseId): OffscreenSurface | null {
  const p = HOUSE_PALETTES[houseId]
  return getCachedSprite(`dorm_bed_v3_${houseId}`, 136, 86, ctx => {
    // Sombra de contato 2.5D
    ctx.fillStyle = 'rgba(5, 8, 16, 0.52)'
    ctx.fillRect(5, 11, 126, 70)

    // Estrutura externa da cama
    ctx.fillStyle = p.outline
    ctx.fillRect(4, 6, 122, 68)
    ctx.fillStyle = p.woodDark
    ctx.fillRect(6, 8, 118, 64)
    ctx.fillStyle = p.woodMid
    ctx.fillRect(8, 10, 114, 56)

    // Cabeceira talhada à esquerda
    ctx.fillStyle = p.woodLight
    ctx.fillRect(9, 10, 14, 54)
    ctx.fillStyle = p.metalBase
    ctx.fillRect(11, 16, 8, 42)
    ctx.fillStyle = p.metalHighlight
    ctx.fillRect(12, 18, 3, 38)

    // Travesseiros fofos
    for (const py of [15, 41]) {
      ctx.fillStyle = '#cbd5e1'
      ctx.fillRect(25, py, 16, 20)
      ctx.fillStyle = '#f8fafc'
      ctx.fillRect(26, py + 1, 14, 14)
      ctx.fillStyle = p.fabricLight
      ctx.fillRect(27, py + 8, 10, 2)
    }

    // Edredom acolchoado único por Casa
    ctx.fillStyle = p.fabricBase
    ctx.fillRect(43, 13, 66, 50)
    if (houseId === 'terravale') {
      // Colcha de retalhos (patchwork) em amarelo-mel, ocre e verde-musgo
      const patchColors = ['#ca8a04', '#b45309', '#4d7c0f', '#eab308', '#854d0e', '#65a30d']
      for (let py = 0; py < 4; py++) {
        for (let px = 0; px < 5; px++) {
          ctx.fillStyle = patchColors[(px + py * 2) % patchColors.length]
          ctx.fillRect(45 + px * 12, 15 + py * 11, 11, 10)
          ctx.fillStyle = 'rgba(255, 248, 220, 0.16)'
          ctx.fillRect(45 + px * 12, 15 + py * 11, 11, 2)
        }
      }
    } else {
      ctx.fillStyle = p.fabricLight
      ctx.fillRect(45, 15, 62, 16)
      ctx.fillStyle = p.fabricShadow
      ctx.fillRect(45, 49, 62, 12)
      // Dobra superior com filigrana
      ctx.fillStyle = p.metalBase
      ctx.fillRect(43, 13, 5, 50)
      ctx.fillStyle = p.metalHighlight
      ctx.fillRect(44, 15, 2, 46)
      // Emblema sutil no centro do edredom
      ctx.fillStyle = p.metalBase
      ctx.fillRect(68, 28, 18, 18)
      ctx.fillStyle = p.fabricShadow
      ctx.fillRect(71, 31, 12, 12)
      ctx.fillStyle = p.metalHighlight
      ctx.fillRect(75, 35, 4, 4)
    }

    // 4 colunas do dossel com cortinas drapeadas (Ignisval/Aethelgard/Viperion) ou postes de carvalho (Terravale)
    const posts = [
      { x: 6, y: 6 },
      { x: 108, y: 6 },
      { x: 6, y: 60 },
      { x: 108, y: 60 },
    ]
    for (const post of posts) {
      ctx.fillStyle = p.outline
      ctx.fillRect(post.x, post.y, 12, 12)
      ctx.fillStyle = p.woodMid
      ctx.fillRect(post.x + 1, post.y + 1, 10, 10)
      ctx.fillStyle = p.metalBase
      ctx.fillRect(post.x + 3, post.y + 2, 6, 4)
      ctx.fillStyle = p.metalHighlight
      ctx.fillRect(post.x + 4, post.y + 2, 2, 2)
    }
    if (houseId !== 'terravale') {
      ctx.fillStyle = p.fabricShadow
      ctx.fillRect(16, 6, 94, 6)
      ctx.fillStyle = p.fabricBase
      ctx.fillRect(18, 7, 90, 4)
      ctx.fillStyle = p.metalHighlight
      for (let fx = 20; fx < 104; fx += 8) {
        ctx.fillRect(fx, 11, 4, 2)
      }
    }

    // Baú escolar encostado aos pés da cama (direita)
    ctx.fillStyle = p.outline
    ctx.fillRect(114, 18, 18, 40)
    ctx.fillStyle = p.woodMid
    ctx.fillRect(116, 20, 14, 36)
    ctx.fillStyle = p.woodLight
    ctx.fillRect(117, 21, 5, 34)
    ctx.fillStyle = p.metalBase
    ctx.fillRect(116, 24, 14, 3)
    ctx.fillRect(116, 49, 14, 3)
    ctx.fillStyle = p.metalHighlight
    ctx.fillRect(122, 36, 4, 4)
  })
}

export function renderDormitoryCanopyBed(
  ctx: CanvasRenderingContext2D,
  bounds: Rect,
  houseId: AcademyHouseId,
): void {
  const sprite = getCanopyBedSprite(houseId)
  if (!sprite) return
  ctx.save()
  ctx.imageSmoothingEnabled = false
  ctx.drawImage(sprite, Math.round(bounds.x - 4), Math.round(bounds.y - 6), bounds.width + 8, bounds.height + 12)
  ctx.restore()
}

function getArmchairSprite(houseId: AcademyHouseId): OffscreenSurface | null {
  const p = HOUSE_PALETTES[houseId]
  return getCachedSprite(`dorm_chair_v3_${houseId}`, 76, 68, ctx => {
    ctx.fillStyle = 'rgba(5, 8, 16, 0.5)'
    ctx.fillRect(6, 12, 66, 52)
    ctx.fillStyle = p.outline
    ctx.fillRect(4, 4, 66, 56)
    ctx.fillStyle = p.woodDark
    ctx.fillRect(6, 6, 62, 52)

    // Encosto estofado
    ctx.fillStyle = houseId === 'terravale' ? '#854d0e' : p.fabricShadow
    ctx.fillRect(10, 8, 54, 18)
    ctx.fillStyle = houseId === 'terravale' ? '#eab308' : p.fabricBase
    ctx.fillRect(12, 10, 50, 14)
    ctx.fillStyle = houseId === 'terravale' ? '#fde047' : p.fabricLight
    ctx.fillRect(14, 11, 46, 5)

    // Assento acolchoado (patchwork em Terravale, veludo capitonê nas demais)
    ctx.fillStyle = houseId === 'terravale' ? '#4d7c0f' : p.fabricBase
    ctx.fillRect(14, 26, 46, 24)
    ctx.fillStyle = houseId === 'terravale' ? '#ca8a04' : p.fabricLight
    ctx.fillRect(17, 28, 40, 12)
    if (houseId === 'terravale') {
      ctx.fillStyle = '#b45309'
      ctx.fillRect(36, 28, 18, 18)
    }

    // Braços de madeira torneada
    for (const ax of [6, 58]) {
      ctx.fillStyle = p.woodMid
      ctx.fillRect(ax, 14, 10, 42)
      ctx.fillStyle = p.woodLight
      ctx.fillRect(ax + 2, 16, 5, 34)
      ctx.fillStyle = p.metalBase
      ctx.fillRect(ax + 3, 50, 4, 4)
    }
    // Pufe dourado / detalhe frontal
    ctx.fillStyle = p.metalBase
    ctx.fillRect(16, 52, 42, 4)
    ctx.fillStyle = p.metalHighlight
    ctx.fillRect(20, 53, 34, 2)
  })
}

export function renderDormitoryArmchair(
  ctx: CanvasRenderingContext2D,
  bounds: Rect,
  houseId: AcademyHouseId,
): void {
  const sprite = getArmchairSprite(houseId)
  if (!sprite) return
  ctx.save()
  ctx.imageSmoothingEnabled = false
  ctx.drawImage(sprite, Math.round(bounds.x - 2), Math.round(bounds.y - 4), bounds.width + 4, bounds.height + 6)
  ctx.restore()
}

function getIgnisvalSofaSprite(): OffscreenSurface | null {
  const p = HOUSE_PALETTES.ignisval
  return getCachedSprite('dorm_ignisval_sofa', 64, 112, ctx => {
    ctx.fillStyle = 'rgba(5, 8, 16, 0.52)'
    ctx.fillRect(6, 10, 56, 98)
    ctx.fillStyle = p.outline
    ctx.fillRect(4, 4, 54, 102)
    ctx.fillStyle = p.woodDark
    ctx.fillRect(6, 6, 50, 98)
    // Encosto alto à esquerda (sofá voltado para a lareira a leste)
    ctx.fillStyle = p.fabricShadow
    ctx.fillRect(8, 10, 16, 90)
    ctx.fillStyle = p.fabricBase
    ctx.fillRect(10, 12, 12, 86)
    ctx.fillStyle = p.metalHighlight
    ctx.fillRect(14, 24, 3, 3)
    ctx.fillRect(14, 54, 3, 3)
    ctx.fillRect(14, 84, 3, 3)
    // 3 almofadas de veludo carmesim
    for (const cy of [12, 42, 72]) {
      ctx.fillStyle = p.fabricBase
      ctx.fillRect(24, cy, 26, 26)
      ctx.fillStyle = p.fabricLight
      ctx.fillRect(26, cy + 2, 20, 16)
      ctx.fillStyle = p.metalBase
      ctx.fillRect(26, cy + 22, 20, 2)
    }
    // Braços de mogno nas pontas norte/sul
    for (const ay of [6, 94]) {
      ctx.fillStyle = p.woodMid
      ctx.fillRect(8, ay, 46, 10)
      ctx.fillStyle = p.woodLight
      ctx.fillRect(10, ay + 2, 42, 4)
    }
  })
}

function getAethelgardBookshelfSprite(): OffscreenSurface | null {
  const p = HOUSE_PALETTES.aethelgard
  const spines = ['#1d4ed8', '#38bdf8', '#94a3b8', '#f59e0b', '#e2e8f0', '#312e81']
  return getCachedSprite('dorm_aethelgard_shelf', 54, 130, ctx => {
    ctx.fillStyle = 'rgba(4, 8, 18, 0.54)'
    ctx.fillRect(5, 8, 48, 120)
    ctx.fillStyle = p.outline
    ctx.fillRect(3, 3, 46, 122)
    ctx.fillStyle = p.woodDark
    ctx.fillRect(5, 5, 42, 118)
    ctx.fillStyle = p.woodMid
    ctx.fillRect(7, 7, 38, 10)
    ctx.fillStyle = p.metalBase
    ctx.fillRect(9, 9, 34, 3)
    // 5 prateleiras com lombadas azul, prata e ouro
    for (let row = 0; row < 5; row++) {
      const sy = 20 + row * 20
      ctx.fillStyle = '#0f172a'
      ctx.fillRect(8, sy, 36, 15)
      for (let bx = 9; bx < 42; bx += 5) {
        const col = spines[(bx + row * 3) % spines.length]
        const h = 10 + ((bx + row) % 4)
        ctx.fillStyle = col
        ctx.fillRect(bx, sy + 15 - h, 4, h)
        ctx.fillStyle = 'rgba(255,255,255,0.22)'
        ctx.fillRect(bx, sy + 15 - h, 1, h)
      }
      ctx.fillStyle = p.woodLight
      ctx.fillRect(7, sy + 15, 38, 3)
    }
  })
}

function getAethelgardStudyTableSprite(): OffscreenSurface | null {
  const p = HOUSE_PALETTES.aethelgard
  return getCachedSprite('dorm_aethelgard_study', 102, 70, ctx => {
    ctx.fillStyle = 'rgba(4, 8, 18, 0.5)'
    ctx.fillRect(5, 10, 94, 56)
    ctx.fillStyle = p.outline
    ctx.fillRect(3, 4, 94, 58)
    ctx.fillStyle = p.woodDark
    ctx.fillRect(5, 6, 90, 54)
    ctx.fillStyle = p.woodMid
    ctx.fillRect(7, 8, 86, 42)
    ctx.fillStyle = p.woodLight
    ctx.fillRect(8, 8, 84, 5)
    // Carta estelar desenrolada no centro
    ctx.fillStyle = '#e2e8f0'
    ctx.fillRect(30, 14, 38, 28)
    ctx.fillStyle = '#1e3a8a'
    ctx.fillRect(33, 17, 32, 22)
    ctx.fillStyle = '#7dd3fc'
    ctx.fillRect(38, 22, 3, 3)
    ctx.fillRect(48, 27, 3, 3)
    ctx.fillRect(56, 21, 2, 2)
    ctx.fillRect(41, 24, 7, 1)
    // Tomo aberto à esquerda
    ctx.fillStyle = '#1d4ed8'
    ctx.fillRect(11, 16, 15, 22)
    ctx.fillStyle = '#f8fafc'
    ctx.fillRect(13, 18, 11, 18)
    // Tinteiro com pena prateada + vela safira à direita
    ctx.fillStyle = '#0f172a'
    ctx.fillRect(74, 24, 8, 8)
    ctx.fillStyle = '#f8fafc'
    ctx.fillRect(78, 14, 3, 12)
    ctx.fillStyle = '#fbbf24'
    ctx.fillRect(84, 15, 4, 6)
    ctx.fillStyle = '#e2e8f0'
    ctx.fillRect(84, 21, 4, 10)
    // Face frontal 2.5D
    ctx.fillStyle = p.woodDark
    ctx.fillRect(7, 50, 86, 10)
    ctx.fillStyle = p.metalBase
    ctx.fillRect(24, 54, 14, 2)
    ctx.fillRect(62, 54, 14, 2)
  })
}

function getViperionPillarSprite(): OffscreenSurface | null {
  const p = HOUSE_PALETTES.viperion
  return getCachedSprite('dorm_viperion_pillar', 52, 56, ctx => {
    ctx.fillStyle = 'rgba(2, 6, 10, 0.58)'
    ctx.fillRect(6, 10, 44, 44)
    ctx.fillStyle = p.outline
    ctx.fillRect(4, 4, 42, 46)
    // Pedestal gótico nervurado de pedra negra
    ctx.fillStyle = '#172826'
    ctx.fillRect(6, 6, 38, 42)
    ctx.fillStyle = '#25423e'
    ctx.fillRect(8, 8, 34, 12)
    ctx.fillStyle = '#335c56'
    ctx.fillRect(10, 8, 30, 4)
    // Nervuras verticais & relevo de serpente prateada
    ctx.fillStyle = '#0c1716'
    ctx.fillRect(14, 20, 3, 24)
    ctx.fillRect(33, 20, 3, 24)
    ctx.fillStyle = '#94a3b8'
    ctx.fillRect(22, 22, 6, 4)
    ctx.fillRect(20, 26, 6, 4)
    ctx.fillRect(24, 30, 6, 4)
    ctx.fillRect(21, 34, 6, 4)
    // Filete esmeralda no capitel
    ctx.fillStyle = '#10b981'
    ctx.fillRect(10, 17, 30, 2)
  })
}

function getViperionSofaSprite(): OffscreenSurface | null {
  const p = HOUSE_PALETTES.viperion
  return getCachedSprite('dorm_viperion_sofa', 114, 58, ctx => {
    ctx.fillStyle = 'rgba(2, 6, 10, 0.56)'
    ctx.fillRect(5, 10, 106, 46)
    ctx.fillStyle = p.outline
    ctx.fillRect(3, 4, 106, 48)
    ctx.fillStyle = '#111c1c'
    ctx.fillRect(5, 6, 102, 44)
    // Encosto baixo de couro negro capitonê (voltado para a lareira sul)
    ctx.fillStyle = '#1e293b'
    ctx.fillRect(11, 8, 90, 14)
    ctx.fillStyle = '#334155'
    ctx.fillRect(13, 9, 86, 5)
    // Tachas de prata
    ctx.fillStyle = '#cbd5e1'
    for (let tx = 20; tx <= 92; tx += 18) {
      ctx.fillRect(tx, 14, 2, 2)
    }
    // 3 almofadas em veludo esmeralda profundo
    for (const cx of [12, 42, 72]) {
      ctx.fillStyle = p.fabricShadow
      ctx.fillRect(cx, 23, 28, 22)
      ctx.fillStyle = p.fabricBase
      ctx.fillRect(cx + 2, 25, 24, 14)
      ctx.fillStyle = p.fabricLight
      ctx.fillRect(cx + 4, 26, 20, 4)
    }
    // Braços de ébano com detalhes em prata
    for (const ax of [5, 99]) {
      ctx.fillStyle = p.woodMid
      ctx.fillRect(ax, 8, 8, 40)
      ctx.fillStyle = '#94a3b8'
      ctx.fillRect(ax + 2, 42, 4, 4)
    }
  })
}

function getTerravalePlanterSprite(frame: 0 | 1): OffscreenSurface | null {
  const p = HOUSE_PALETTES.terravale
  const sway = frame === 0 ? 0 : 1
  return getCachedSprite(`dorm_terravale_planter_${frame}`, 142, 62, ctx => {
    ctx.fillStyle = 'rgba(12, 8, 4, 0.48)'
    ctx.fillRect(5, 10, 134, 48)
    // Caixa de carvalho mel com cantoneiras de cobre
    ctx.fillStyle = p.outline
    ctx.fillRect(3, 6, 134, 48)
    ctx.fillStyle = p.woodMid
    ctx.fillRect(5, 8, 130, 44)
    ctx.fillStyle = p.woodLight
    ctx.fillRect(7, 10, 126, 6)
    ctx.fillStyle = p.metalBase
    ctx.fillRect(5, 8, 6, 44)
    ctx.fillRect(129, 8, 6, 44)
    // Terra escura fértil
    ctx.fillStyle = '#291a10'
    ctx.fillRect(11, 14, 118, 28)
    // Samambaias exuberantes, flores amarelas e cactos mágicos em vasos de terracota
    for (let i = 0; i < 6; i++) {
      const fx = 16 + i * 19 + (i % 2 === 0 ? sway : -sway)
      ctx.fillStyle = '#14532d'
      ctx.fillRect(fx, 14, 14, 18)
      ctx.fillStyle = '#15803d'
      ctx.fillRect(fx + 2, 10, 10, 16)
      ctx.fillStyle = '#4ade80'
      ctx.fillRect(fx + 4, 8, 6, 10)
      if (i % 2 === 0) {
        // Flor amarela vibrante
        ctx.fillStyle = '#facc15'
        ctx.fillRect(fx + 5, 11, 4, 4)
        ctx.fillStyle = '#fef08a'
        ctx.fillRect(fx + 6, 12, 2, 2)
      } else {
        // Pequeno cacto mágico com brilho
        ctx.fillStyle = '#16a34a'
        ctx.fillRect(fx + 4, 6, 5, 14)
        ctx.fillStyle = '#fde047'
        ctx.fillRect(fx + 6, 5, 2, 2)
      }
    }
    // Face frontal da madeira
    ctx.fillStyle = p.woodDark
    ctx.fillRect(11, 42, 118, 10)
  })
}

function getTerravaleRoundTableSprite(): OffscreenSurface | null {
  const p = HOUSE_PALETTES.terravale
  return getCachedSprite('dorm_terravale_table', 98, 82, ctx => {
    // Sombra oval em pixel-art
    ctx.fillStyle = 'rgba(12, 8, 4, 0.48)'
    ctx.fillRect(12, 16, 76, 58)
    ctx.fillRect(6, 24, 88, 42)
    // Tampo octogonal/redondo de carvalho mel (zero ctx.arc!)
    ctx.fillStyle = p.outline
    ctx.fillRect(14, 6, 70, 66)
    ctx.fillRect(6, 14, 86, 50)
    ctx.fillStyle = p.woodDark
    ctx.fillRect(16, 10, 66, 58)
    ctx.fillRect(8, 16, 82, 46)
    ctx.fillStyle = p.woodMid
    ctx.fillRect(16, 8, 66, 50)
    ctx.fillRect(10, 16, 78, 36)
    ctx.fillStyle = p.woodLight
    ctx.fillRect(18, 10, 62, 10)
    // Caminho de mesa xadrez âmbar
    ctx.fillStyle = '#ca8a04'
    ctx.fillRect(36, 10, 26, 46)
    ctx.fillStyle = '#fde047'
    ctx.fillRect(38, 10, 2, 46)
    ctx.fillRect(58, 10, 2, 46)
    // Bule de cobre, canecas de chá, doces de mel e vasinho de samambaia
    ctx.fillStyle = '#b45309'
    ctx.fillRect(42, 20, 12, 10)
    ctx.fillStyle = '#f59e0b'
    ctx.fillRect(44, 21, 8, 6)
    ctx.fillStyle = '#fef3c7'
    ctx.fillRect(24, 26, 7, 7)
    ctx.fillRect(66, 28, 7, 7)
    // Vasinho de terracota central
    ctx.fillStyle = '#9a3412'
    ctx.fillRect(44, 38, 10, 8)
    ctx.fillStyle = '#15803d'
    ctx.fillRect(41, 33, 16, 6)
    ctx.fillStyle = '#4ade80'
    ctx.fillRect(44, 31, 10, 4)
  })
}

/** Dispatcher único de todos os colliders internos dos 4 dormitórios */
export function renderDormitoryCollider(
  ctx: CanvasRenderingContext2D,
  bounds: Rect,
  tag: string | undefined,
  timeSec: number,
): boolean {
  if (!tag) return false
  if (tag.startsWith('canopy_bed_')) {
    renderDormitoryCanopyBed(ctx, bounds, tag.replace('canopy_bed_', '') as AcademyHouseId)
    return true
  }
  if (tag.startsWith('house_armchair_')) {
    renderDormitoryArmchair(ctx, bounds, tag.replace('house_armchair_', '') as AcademyHouseId)
    return true
  }
  ctx.save()
  ctx.imageSmoothingEnabled = false
  if (tag === 'ignisval_sofa') {
    const sp = getIgnisvalSofaSprite()
    if (sp) ctx.drawImage(sp, Math.round(bounds.x - 4), Math.round(bounds.y - 4), bounds.width + 8, bounds.height + 8)
    ctx.restore()
    return true
  }
  if (tag === 'aethelgard_bookshelf') {
    const sp = getAethelgardBookshelfSprite()
    if (sp) ctx.drawImage(sp, Math.round(bounds.x - 3), Math.round(bounds.y - 3), bounds.width + 6, bounds.height + 6)
    ctx.restore()
    return true
  }
  if (tag === 'aethelgard_study_table') {
    const sp = getAethelgardStudyTableSprite()
    if (sp) ctx.drawImage(sp, Math.round(bounds.x - 3), Math.round(bounds.y - 4), bounds.width + 6, bounds.height + 8)
    ctx.restore()
    return true
  }
  if (tag === 'viperion_pillar') {
    const sp = getViperionPillarSprite()
    if (sp) ctx.drawImage(sp, Math.round(bounds.x - 4), Math.round(bounds.y - 4), bounds.width + 8, bounds.height + 8)
    ctx.restore()
    return true
  }
  if (tag === 'viperion_sofa') {
    const sp = getViperionSofaSprite()
    if (sp) ctx.drawImage(sp, Math.round(bounds.x - 3), Math.round(bounds.y - 3), bounds.width + 6, bounds.height + 6)
    ctx.restore()
    return true
  }
  if (tag === 'terravale_planter') {
    const frame = (Math.floor(timeSec * 2.1) % 2) as 0 | 1
    const sp = getTerravalePlanterSprite(frame)
    if (sp) ctx.drawImage(sp, Math.round(bounds.x - 3), Math.round(bounds.y - 4), bounds.width + 6, bounds.height + 8)
    ctx.restore()
    return true
  }
  if (tag === 'terravale_round_table') {
    const sp = getTerravaleRoundTableSprite()
    if (sp) ctx.drawImage(sp, Math.round(bounds.x - 3), Math.round(bounds.y - 3), bounds.width + 6, bounds.height + 6)
    ctx.restore()
    return true
  }
  ctx.restore()
  return false
}

// =============================================================================
// 3. PEÇAS CENTRAIS DE PISO (TAPETES / MOSAICO CELESTIAL / PASSADEIRA GÓTICA)
// =============================================================================

function getMonumentalRugSprite(houseId: AcademyHouseId): OffscreenSurface | null {
  const p = HOUSE_PALETTES[houseId]
  return getCachedSprite(`dorm_rug_v3_${houseId}`, 244, 244, ctx => {
    const cx = 122
    const cy = 122
    const outerR = 112
    const innerR = 96

    for (let y = 0; y < 244; y += 2) {
      for (let x = 0; x < 244; x += 2) {
        const dx = Math.abs(x + 1 - cx)
        const dy = Math.abs(y + 1 - cy)
        const octDist = Math.max(dx, dy, (dx + dy) * 0.72)
        if (octDist > outerR + 6) continue

        if (octDist > outerR) {
          if (((x + y) / 2) % 2 === 0) {
            ctx.fillStyle = p.metalHighlight
            ctx.fillRect(x, y, 2, 2)
          }
          continue
        }
        if (octDist > outerR - 4) {
          ctx.fillStyle = p.outline
        } else if (octDist > innerR + 4) {
          ctx.fillStyle = ((x + y) / 2) % 3 === 0 ? p.metalHighlight : p.metalBase
        } else if (octDist > innerR) {
          ctx.fillStyle = p.fabricShadow
        } else if (houseId === 'terravale') {
          // Tapete trançado em anéis de amarelo-mel, ocre e verde-musgo
          const ring = Math.floor(octDist / 14) % 3
          ctx.fillStyle = ring === 0 ? '#ca8a04' : ring === 1 ? '#854d0e' : '#3f6212'
        } else {
          const weave = ((x >> 1) + (y >> 1)) % 4 === 0
          ctx.fillStyle = weave ? p.fabricShadow : p.fabricBase
        }
        ctx.fillRect(x, y, 2, 2)
      }
    }

    drawPixelGrid(
      ctx,
      HOUSE_EMBLEM_GRIDS[houseId],
      { H: p.metalHighlight, M: p.metalBase, L: p.fabricLight, F: p.fabricBase },
      cx - 32,
      cy - 32,
      4,
    )
  })
}

function getAethelgardCelestialMosaicSprite(): OffscreenSurface | null {
  return getCachedSprite('dorm_aethelgard_mosaic', 260, 260, ctx => {
    const cx = 130
    const cy = 130
    for (let y = 0; y < 260; y += 2) {
      for (let x = 0; x < 260; x += 2) {
        const d = Math.hypot(x + 1 - cx, y + 1 - cy)
        if (d > 124) continue
        if (d > 118) ctx.fillStyle = '#0b1021'
        else if (d > 112) ctx.fillStyle = '#b45309'
        else if (d > 108) ctx.fillStyle = '#38bdf8'
        else if (d > 82 && d < 86) ctx.fillStyle = '#94a3b8'
        else if (d > 52 && d < 56) ctx.fillStyle = '#b45309'
        else {
          ctx.fillStyle = ((x + y) % 8 === 0) ? '#172554' : '#0f172a'
        }
        ctx.fillRect(x, y, 2, 2)
      }
    }
    // Linhas astrológicas radiais em bronze
    ctx.fillStyle = 'rgba(180, 83, 9, 0.55)'
    ctx.fillRect(cx - 110, cy - 1, 220, 2)
    ctx.fillRect(cx - 1, cy - 110, 2, 220)
    // Fases da Lua nos 4 pontos cardeais
    const moons = [
      { x: cx - 6, y: cy - 102, full: true },
      { x: cx - 6, y: cy + 90, full: false },
      { x: cx - 102, y: cy - 6, full: false },
      { x: cx + 90, y: cy - 6, full: true },
    ]
    for (const m of moons) {
      ctx.fillStyle = '#e0f2fe'
      ctx.fillRect(m.x, m.y, 12, 12)
      if (!m.full) {
        ctx.fillStyle = '#0f172a'
        ctx.fillRect(m.x + 5, m.y + 1, 6, 10)
      }
    }
    // Emblema da Águia/Estrela no centro do mosaico
    drawPixelGrid(
      ctx,
      HOUSE_EMBLEM_GRIDS.aethelgard,
      { H: '#f1f5f9', M: '#94a3b8', L: '#38bdf8', F: '#1d4ed8' },
      cx - 32,
      cy - 32,
      4,
    )
  })
}

function getObsidianCoffeeTableSprite(): OffscreenSurface | null {
  return getCachedSprite('dorm_viperion_coffee_table', 96, 52, ctx => {
    ctx.fillStyle = 'rgba(2, 6, 10, 0.56)'
    ctx.fillRect(5, 9, 88, 40)
    ctx.fillStyle = '#060c0e'
    ctx.fillRect(3, 4, 88, 42)
    ctx.fillStyle = '#142426'
    ctx.fillRect(5, 6, 84, 34)
    ctx.fillStyle = '#243e40'
    ctx.fillRect(7, 8, 80, 4)
    // Tabuleiro de xadrez bruxo em obsidiana & prata
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        ctx.fillStyle = (r + c) % 2 === 0 ? '#cbd5e1' : '#0f172a'
        ctx.fillRect(32 + c * 7, 13 + r * 5, 7, 5)
      }
    }
    ctx.fillStyle = '#10b981'
    ctx.fillRect(34, 14, 3, 4)
    ctx.fillRect(54, 24, 3, 4)
    // Taças de prata
    for (const gx of [14, 72]) {
      ctx.fillStyle = '#94a3b8'
      ctx.fillRect(gx, 17, 6, 9)
      ctx.fillStyle = '#e2e8f0'
      ctx.fillRect(gx + 1, 18, 2, 5)
    }
  })
}

function drawWindowDustMotes(
  ctx: CanvasRenderingContext2D,
  windowXs: readonly number[],
  topY: number,
  color: string,
  timeSec: number,
) {
  ctx.fillStyle = color
  for (let i = 0; i < windowXs.length; i++) {
    const wx = windowXs[i]
    for (let p = 0; p < 3; p++) {
      const mx = Math.round(wx + Math.sin(timeSec * 0.9 + i * 2.1 + p * 1.7) * 26)
      const my = Math.round(topY + 26 + ((timeSec * 10 + p * 19 + i * 11) % 58))
      ctx.globalAlpha = 0.25 + 0.3 * Math.sin(timeSec * 2.6 + p + i)
      ctx.fillRect(mx, my, 2, 2)
    }
  }
  ctx.globalAlpha = 1
}

// =============================================================================
// 4. CENÁRIOS ARQUITETÔNICOS EXCLUSIVOS POR CASA
// =============================================================================

function drawIgnisvalDetails(
  ctx: CanvasRenderingContext2D,
  halfW: number,
  halfH: number,
  timeSec: number,
  dayNight?: DayNightSnapshot,
) {
  const p = HOUSE_PALETTES.ignisval
  const lightColor = dayNight?.windowLightColor ?? '#fbbf24'

  // Tapete semicircular/octogonal bordado em vermelho-ouro diante da lareira leste
  const rug = getMonumentalRugSprite('ignisval')
  if (rug) {
    ctx.drawImage(rug, 196 - 122, -122)
  }

  // Pufes dourados ao redor do tapete
  for (const [px, py] of [
    [248, -86],
    [248, 68],
  ] as const) {
    ctx.fillStyle = p.outline
    ctx.fillRect(px, py, 24, 20)
    ctx.fillStyle = p.metalBase
    ctx.fillRect(px + 2, py + 2, 20, 16)
    ctx.fillStyle = p.metalHighlight
    ctx.fillRect(px + 4, py + 4, 16, 6)
  }

  // Vitrais góticos altos em rubi, âmbar e ouro na parede norte com feixes diagonais
  for (const wx of [-180, 120]) {
    ctx.fillStyle = p.outline
    ctx.fillRect(wx - 28, -halfH + 4, 56, 30)
    ctx.fillStyle = '#78350f'
    ctx.fillRect(wx - 26, -halfH + 6, 52, 26)
    ctx.fillStyle = '#dc2626'
    ctx.fillRect(wx - 22, -halfH + 8, 14, 22)
    ctx.fillStyle = '#f59e0b'
    ctx.fillRect(wx - 7, -halfH + 8, 14, 22)
    ctx.fillStyle = '#b91c1c'
    ctx.fillRect(wx + 8, -halfH + 8, 14, 22)
    ctx.fillStyle = '#fef08a'
    ctx.fillRect(wx - 4, -halfH + 13, 8, 8)
    // Feixe diagonal de luz solar quente
    ctx.fillStyle = lightColor
    ctx.globalAlpha = 0.08 + 0.03 * Math.sin(timeSec * 1.5 + wx)
    ctx.beginPath()
    ctx.moveTo(wx - 22, -halfH + 34)
    ctx.lineTo(wx + 22, -halfH + 34)
    ctx.lineTo(wx + 48, -halfH + 120)
    ctx.lineTo(wx - 6, -halfH + 120)
    ctx.closePath()
    ctx.fill()
    ctx.globalAlpha = 1
  }
  drawWindowDustMotes(ctx, [-180, 120], -halfH + 10, '#fde68a', timeSec)

  // Tapeçarias narrativas escarlate com brasão de chama/leão na parede norte e sul
  for (const tx of [-266, 200]) {
    ctx.fillStyle = p.outline
    ctx.fillRect(tx, -halfH + 6, 38, 28)
    ctx.fillStyle = p.fabricBase
    ctx.fillRect(tx + 2, -halfH + 8, 34, 24)
    ctx.fillStyle = p.metalBase
    ctx.fillRect(tx + 4, -halfH + 10, 30, 2)
    ctx.fillRect(tx + 14, -halfH + 15, 10, 10)
    ctx.fillStyle = p.metalHighlight
    ctx.fillRect(tx + 17, -halfH + 18, 4, 4)
  }

  // Quadro de avisos de madeira com pergaminhos pregados (parede oeste-norte)
  ctx.fillStyle = p.outline
  ctx.fillRect(-halfW + 10, -210, 18, 74)
  ctx.fillStyle = p.woodMid
  ctx.fillRect(-halfW + 12, -208, 14, 70)
  ctx.fillStyle = '#fef3c7'
  ctx.fillRect(-halfW + 14, -202, 10, 16)
  ctx.fillRect(-halfW + 14, -180, 10, 14)
  ctx.fillRect(-halfW + 14, -160, 10, 16)
  ctx.fillStyle = '#dc2626'
  ctx.fillRect(-halfW + 18, -200, 2, 2)
  ctx.fillRect(-halfW + 18, -178, 2, 2)

  // Espadas cruzadas e escudos heráldicos na parede leste ladeando a lareira
  const glint = Math.sin(timeSec * 3.0) > 0.45
  for (const sy of [-152, 126]) {
    ctx.fillStyle = p.outline
    ctx.fillRect(halfW - 30, sy, 22, 26)
    ctx.fillStyle = p.fabricBase
    ctx.fillRect(halfW - 28, sy + 2, 18, 22)
    ctx.fillStyle = p.metalBase
    ctx.fillRect(halfW - 26, sy + 4, 14, 18)
    ctx.fillStyle = glint ? '#ffffff' : '#cbd5e1'
    ctx.fillRect(halfW - 25, sy + 5, 4, 4)
    ctx.fillRect(halfW - 17, sy + 14, 4, 4)
  }
}

function drawAethelgardDetails(
  ctx: CanvasRenderingContext2D,
  halfW: number,
  halfH: number,
  timeSec: number,
) {
  const p = HOUSE_PALETTES.aethelgard

  // 1. Mosaico Celestial Central no Piso (constelações, fases da lua e anéis de astrolábio)
  const mosaic = getAethelgardCelestialMosaicSprite()
  if (mosaic) {
    ctx.drawImage(mosaic, -130, -140)
  }

  // 2. Janelões panorâmicos arqueados na parede norte mostrando céu crepuscular estrelado e montanhas
  for (const [idx, wx] of [-140, 0, 140].entries()) {
    ctx.fillStyle = p.outline
    ctx.fillRect(wx - 44, -halfH + 4, 88, 30)
    ctx.fillStyle = '#0f172a'
    ctx.fillRect(wx - 40, -halfH + 7, 80, 24)
    // Céu crepuscular em 2 camadas + picos de montanha nevados
    ctx.fillStyle = '#1e3a8a'
    ctx.fillRect(wx - 40, -halfH + 17, 80, 14)
    ctx.fillStyle = '#334155'
    ctx.fillRect(wx - 34, -halfH + 23, 22, 8)
    ctx.fillRect(wx - 28, -halfH + 19, 10, 4)
    ctx.fillRect(wx + 6, -halfH + 21, 28, 10)
    ctx.fillRect(wx + 14, -halfH + 17, 12, 4)
    ctx.fillStyle = '#e2e8f0'
    ctx.fillRect(wx - 26, -halfH + 19, 6, 2)
    ctx.fillRect(wx + 17, -halfH + 17, 6, 2)
    // Estrelas cintilando suavemente
    for (let s = 0; s < 5; s++) {
      const tw = Math.sin(timeSec * 3.1 + idx * 1.9 + s * 1.4) > 0.1
      ctx.fillStyle = tw ? '#f8fafc' : '#38bdf8'
      ctx.fillRect(wx - 34 + s * 16, -halfH + 9 + (s % 2) * 5, 2, 2)
    }
    // Moldura ogival prata/bronze
    ctx.fillStyle = p.metalBase
    ctx.fillRect(wx - 40, -halfH + 7, 80, 2)
    ctx.fillRect(wx - 1, -halfH + 7, 2, 24)
  }
  drawWindowDustMotes(ctx, [-140, 0, 140], -halfH + 12, '#bae6fd', timeSec)

  // 3. Estátua de Mármore Branco da Fundadora com diadema estrelado sobre pedestal iluminado (Rotunda Norte)
  ctx.fillStyle = 'rgba(56, 189, 248, 0.14)'
  ctx.fillRect(-34, -366, 68, 52)
  ctx.fillStyle = p.outline
  ctx.fillRect(-20, -354, 40, 34)
  ctx.fillStyle = '#94a3b8'
  ctx.fillRect(-18, -334, 36, 12)
  ctx.fillStyle = '#e2e8f0'
  ctx.fillRect(-12, -350, 24, 20)
  ctx.fillStyle = '#f8fafc'
  ctx.fillRect(-8, -362, 16, 14)
  // Diadema estrelado brilhando
  ctx.fillStyle = '#38bdf8'
  ctx.fillRect(-7, -364, 14, 3)
  ctx.fillStyle = '#ffffff'
  ctx.fillRect(-1, -366, 2, 4)

  // 4. Telescópio de Latão Gigante apontado para o norte (Rotunda Leste)
  ctx.fillStyle = p.outline
  ctx.fillRect(96, -346, 34, 38)
  ctx.fillStyle = '#78350f'
  ctx.fillRect(104, -322, 4, 14)
  ctx.fillRect(118, -322, 4, 14)
  ctx.fillStyle = '#d97706'
  ctx.fillRect(102, -342, 22, 18)
  ctx.fillStyle = '#fef08a'
  ctx.fillRect(106, -344, 14, 6)
  ctx.fillStyle = '#38bdf8'
  ctx.fillRect(108, -346, 10, 3)

  // 5. Globo Celestial Giratório de Latão (Rotunda Oeste)
  const gx = -114
  const gy = -332
  ctx.fillStyle = p.outline
  ctx.fillRect(gx - 16, gy - 16, 32, 34)
  ctx.fillStyle = '#78350f'
  ctx.fillRect(gx - 10, gy + 12, 20, 6)
  ctx.fillStyle = '#1e3a8a'
  ctx.fillRect(gx - 11, gy - 11, 22, 22)
  const spinX = Math.round(Math.sin(timeSec * 1.9) * 8)
  ctx.fillStyle = '#fbbf24'
  ctx.fillRect(gx - 12, gy - 1, 24, 2)
  ctx.fillRect(gx + spinX - 1, gy - 11, 2, 22)
  ctx.fillStyle = '#f8fafc'
  ctx.fillRect(gx - 6, gy - 6, 3, 3)

  // Arandelas de prata nas paredes laterais
  for (const sy of [-240, 160]) {
    ctx.fillStyle = p.metalBase
    ctx.fillRect(-halfW + 12, sy, 8, 12)
    ctx.fillStyle = '#7dd3fc'
    ctx.fillRect(-halfW + 14, sy + 2, 4, 5)
  }
}

function drawViperionDetails(
  ctx: CanvasRenderingContext2D,
  halfW: number,
  halfH: number,
  timeSec: number,
) {
  const p = HOUSE_PALETTES.viperion

  // 1. Passadeira gótica esmeralda e prata ao longo da nave central
  ctx.fillStyle = p.outline
  ctx.fillRect(-58, -280, 116, 560)
  ctx.fillStyle = p.fabricShadow
  ctx.fillRect(-54, -276, 108, 552)
  ctx.fillStyle = p.metalBase
  ctx.fillRect(-50, -272, 4, 544)
  ctx.fillRect(46, -272, 4, 544)
  ctx.fillStyle = p.fabricBase
  ctx.fillRect(-42, -268, 84, 536)
  // Emblema da Serpente no centro da nave
  drawPixelGrid(
    ctx,
    HOUSE_EMBLEM_GRIDS.viperion,
    { H: '#d1fae5', M: '#94a3b8', L: '#10b981', F: '#047857' },
    -32,
    -64,
    4,
  )

  // 2. Mesinha de centro em obsidiana com xadrez bruxo e taças de prata entre os sofás
  const coffee = getObsidianCoffeeTableSprite()
  if (coffee) {
    ctx.drawImage(coffee, -48, 178)
  }

  // 3. 3 Janelões Subaquáticos do Lago Negro na parede norte (água esmeralda, bolhas, algas, peixes e tentáculos)
  for (const [idx, wx] of [-300, 185, 345].entries()) {
    ctx.fillStyle = p.outline
    ctx.fillRect(wx - 48, -halfH + 4, 96, 30)
    ctx.fillStyle = '#042f2e'
    ctx.fillRect(wx - 44, -halfH + 7, 88, 24)

    // Ondulações translúcidas verde-esmeralda
    const waveShift = Math.round(Math.sin(timeSec * 1.9 + idx * 1.3) * 6)
    ctx.fillStyle = '#0d9488'
    ctx.globalAlpha = 0.42
    ctx.fillRect(wx - 40 + waveShift, -halfH + 10, 44, 5)
    ctx.fillRect(wx - 6 - waveShift, -halfH + 20, 42, 4)
    ctx.globalAlpha = 1

    // Algas ondulantes submersas
    const kelpSway = Math.round(Math.sin(timeSec * 2.2 + idx) * 2)
    ctx.fillStyle = '#065f46'
    ctx.fillRect(wx - 36 + kelpSway, -halfH + 17, 4, 14)
    ctx.fillRect(wx + 28 - kelpSway, -halfH + 15, 4, 16)

    // Bolhas subindo lentamente
    for (let b = 0; b < 3; b++) {
      const by = -halfH + 29 - Math.floor((timeSec * 11 + idx * 9 + b * 11) % 21)
      const bx = wx - 28 + b * 26 + Math.round(Math.sin(timeSec * 2.6 + b) * 3)
      ctx.fillStyle = '#a7f3d0'
      ctx.fillRect(bx, by, 2, 2)
    }

    // Peixes luminescentes cruzando as janelas
    const fishX = wx - 36 + ((timeSec * 17 + idx * 31) % 72)
    ctx.fillStyle = '#5eead4'
    ctx.fillRect(Math.round(fishX), -halfH + 17, 6, 3)
    ctx.fillRect(Math.round(fishX - 2), -halfH + 16, 2, 5)

    // Tentáculo ocasional da Lula Gigante
    if (idx === 1 && Math.sin(timeSec * 0.6) > 0.25) {
      const ty = Math.round(-halfH + 17 + Math.sin(timeSec * 2.5) * 3)
      ctx.fillStyle = 'rgba(2, 44, 34, 0.8)'
      ctx.fillRect(wx - 12, ty, 26, 5)
      ctx.fillRect(wx + 10, ty - 3, 12, 4)
    }

    // Grade gótica de pedra/prata
    ctx.fillStyle = '#334155'
    ctx.fillRect(wx - 1, -halfH + 7, 2, 24)
    ctx.fillRect(wx - 44, -halfH + 18, 88, 2)

    // Cáustica esmeralda ondulante no piso logo abaixo da janela
    const caust = 0.08 + 0.04 * Math.sin(timeSec * 2.4 + idx * 1.4)
    ctx.fillStyle = `rgba(52, 211, 153, ${caust.toFixed(3)})`
    ctx.fillRect(wx - 40, -halfH + 38, 80, 26)
    ctx.fillRect(wx - 24 + waveShift, -halfH + 68, 48, 12)
  }

  // 4. Tapeçarias medievais verde-prata nas paredes oeste e leste
  for (const ty of [-240, 120]) {
    for (const tx of [-halfW + 8, halfW - 22]) {
      ctx.fillStyle = p.outline
      ctx.fillRect(tx, ty, 14, 62)
      ctx.fillStyle = p.fabricBase
      ctx.fillRect(tx + 2, ty + 2, 10, 58)
      ctx.fillStyle = '#cbd5e1'
      ctx.fillRect(tx + 5, ty + 14, 4, 34)
    }
  }

  // 5. Lustres de ferro forjado com correntes e fogo esmeralda (sombra + brilho suspenso)
  for (const [lx, ly] of [
    [-90, -70],
    [90, -70],
  ] as const) {
    ctx.fillStyle = 'rgba(16, 185, 129, 0.12)'
    ctx.fillRect(lx - 22, ly - 10, 44, 20)
    ctx.fillStyle = '#0f172a'
    ctx.fillRect(lx - 10, ly - 2, 20, 4)
    ctx.fillStyle = '#34d399'
    ctx.fillRect(lx - 8, ly - 4, 4, 4)
    ctx.fillRect(lx + 4, ly - 4, 4, 4)
  }
}

function drawTerravaleDetails(
  ctx: CanvasRenderingContext2D,
  halfW: number,
  halfH: number,
  timeSec: number,
  dayNight?: DayNightSnapshot,
) {
  const p = HOUSE_PALETTES.terravale
  const sunColor = dayNight?.windowLightColor ?? '#fde047'

  // 1. Tapete Redondo Trançado sob a ilha central da toca
  const rug = getMonumentalRugSprite('terravale')
  if (rug) {
    ctx.drawImage(rug, -122, -122)
  }

  // 2. Janelas redondas estilo toca no alto da parede norte mostrando os Jardins ensolarados lá fora
  for (const wx of [-220, 220]) {
    ctx.fillStyle = p.outline
    ctx.fillRect(wx - 22, -halfH + 4, 44, 28)
    ctx.fillRect(wx - 26, -halfH + 8, 52, 20)
    ctx.fillStyle = p.woodMid
    ctx.fillRect(wx - 20, -halfH + 6, 40, 24)
    ctx.fillRect(wx - 24, -halfH + 10, 48, 16)
    // Paisagem dos Jardins lá fora: céu dourado + grama verde + florzinhas
    ctx.fillStyle = sunColor
    ctx.globalAlpha = 0.78
    ctx.fillRect(wx - 18, -halfH + 8, 36, 11)
    ctx.globalAlpha = 1
    ctx.fillStyle = '#15803d'
    ctx.fillRect(wx - 18, -halfH + 19, 36, 9)
    ctx.fillStyle = '#4ade80'
    ctx.fillRect(wx - 14, -halfH + 20, 12, 4)
    ctx.fillStyle = '#facc15'
    ctx.fillRect(wx + 4, -halfH + 21, 3, 3)
    ctx.fillRect(wx - 10, -halfH + 23, 3, 3)
    // Caixilho em cruz de madeira
    ctx.fillStyle = p.woodDark
    ctx.fillRect(wx - 18, -halfH + 17, 36, 2)
    ctx.fillRect(wx - 1, -halfH + 8, 2, 20)
    // Trepadeiras balançando suavemente
    const sway = Math.round(Math.sin(timeSec * 2.1 + wx) * 2)
    ctx.fillStyle = '#15803d'
    ctx.fillRect(wx - 26 + sway, -halfH + 22, 6, 16)
    ctx.fillRect(wx + 20 - sway, -halfH + 22, 6, 18)
    ctx.fillStyle = '#4ade80'
    ctx.fillRect(wx - 25 + sway, -halfH + 24, 3, 8)
    // Feixe quente de sol entrando na toca
    ctx.fillStyle = sunColor
    ctx.globalAlpha = 0.08
    ctx.fillRect(wx - 22, -halfH + 34, 44, 68)
    ctx.globalAlpha = 1
  }
  drawWindowDustMotes(ctx, [-220, 220], -halfH + 10, '#fde68a', timeSec)

  // 3. Raízes aparentes & trepadeiras pendentes no topo da parede norte
  const rootSway = Math.round(Math.sin(timeSec * 1.8) * 1.5)
  for (const rx of [-420, -60, 18, 380]) {
    ctx.fillStyle = p.woodDark
    ctx.fillRect(rx, -halfH + 4, 8, 20)
    ctx.fillStyle = '#15803d'
    ctx.fillRect(rx - 2 + rootSway, -halfH + 16, 12, 14)
    ctx.fillStyle = '#4ade80'
    ctx.fillRect(rx + 1 + rootSway, -halfH + 18, 6, 8)
  }

  // 4. Pequenos barris de chá/hidromel, vasos de terracota e almofadões nos recantos
  for (const [bx, by] of [
    [-halfW + 34, 214],
    [138, 276],
  ] as const) {
    ctx.fillStyle = p.outline
    ctx.fillRect(bx, by, 28, 32)
    ctx.fillStyle = p.woodMid
    ctx.fillRect(bx + 2, by + 2, 24, 28)
    ctx.fillStyle = p.metalBase
    ctx.fillRect(bx + 2, by + 8, 24, 3)
    ctx.fillRect(bx + 2, by + 21, 24, 3)
  }

  // Vaga-lumes dourados flutuando sobre os canteiros internos
  for (let f = 0; f < 5; f++) {
    const a = timeSec * 1.4 + f * 1.3
    const fx = Math.round(-280 + f * 135 + Math.cos(a) * 28)
    const fy = Math.round(-334 + Math.sin(a * 1.5) * 14)
    ctx.fillStyle = '#fde047'
    ctx.fillRect(fx, fy, 2, 2)
  }
}

export function renderDormitoryScenery(
  ctx: CanvasRenderingContext2D,
  room: RoomDefinition,
  houseId: AcademyHouseId,
  timeSec: number,
  dayNight?: DayNightSnapshot,
): void {
  const halfW = room.size.width / 2
  const halfH = room.size.height / 2

  ctx.save()
  ctx.imageSmoothingEnabled = false

  switch (houseId) {
    case 'ignisval':
      drawIgnisvalDetails(ctx, halfW, halfH, timeSec, dayNight)
      break
    case 'aethelgard':
      drawAethelgardDetails(ctx, halfW, halfH, timeSec)
      break
    case 'viperion':
      drawViperionDetails(ctx, halfW, halfH, timeSec)
      break
    case 'terravale':
      drawTerravaleDetails(ctx, halfW, halfH, timeSec, dayNight)
      break
  }

  ctx.restore()
}
