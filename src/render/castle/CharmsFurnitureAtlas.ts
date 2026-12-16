const spriteCache = new Map<string, HTMLCanvasElement>()

function buildCachedCanvas(
  key: string,
  width: number,
  height: number,
  draw: (ctx: CanvasRenderingContext2D) => void,
): HTMLCanvasElement | null {
  const existing = spriteCache.get(key)
  if (existing) return existing
  if (typeof document === 'undefined') return null
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  if (!ctx) return null
  ctx.imageSmoothingEnabled = false
  draw(ctx)
  spriteCache.set(key, canvas)
  return canvas
}

export const CHARMS_DESK_CANDLE_POSITIONS: ReadonlyArray<{ x: number; y: number }> = [
  { x: -72, y: -304 },
  { x: 72, y: -304 },
  { x: -250, y: -124 },
  { x: 250, y: -124 },
  { x: -250, y: 56 },
  { x: 250, y: 56 },
]

export const CHARMS_CABINET_POSITIONS: ReadonlyArray<{ x: number; y: number; side: 'west' | 'east' }> = [
  { x: -512, y: -220, side: 'west' },
  { x: -512, y: 20, side: 'west' },
  { x: 472, y: -220, side: 'east' },
  { x: 472, y: 20, side: 'east' },
]

function getAstralCarpetSprite(): HTMLCanvasElement | null {
  // 88 x 316 em pixel-art -> escalado 2x = 176 x 632 (x: -88..88, y: -250..382)
  return buildCachedCanvas('charms_astral_carpet_v2', 88, 316, ctx => {
    // Franjas douradas nas extremidades norte e sul
    ctx.fillStyle = '#d97706'
    for (let x = 3; x < 85; x += 2) {
      ctx.fillRect(x, 0, 1, 4)
      ctx.fillRect(x, 312, 1, 4)
    }

    // Corpo azul-safira profundo
    ctx.fillStyle = '#0f2354'
    ctx.fillRect(2, 4, 84, 308)
    ctx.fillStyle = '#1e3a8a'
    ctx.fillRect(4, 6, 80, 304)

    // Bordas geométricas douradas duplas
    ctx.fillStyle = '#f59e0b'
    ctx.fillRect(4, 6, 2, 304)
    ctx.fillRect(82, 6, 2, 304)
    ctx.fillRect(4, 6, 80, 2)
    ctx.fillRect(4, 308, 80, 2)

    ctx.fillStyle = '#fde68a'
    ctx.fillRect(9, 11, 1, 294)
    ctx.fillRect(78, 11, 1, 294)
    ctx.fillRect(9, 11, 70, 1)
    ctx.fillRect(9, 304, 70, 1)

    // Padrão geométrico nas faixas laterais
    ctx.fillStyle = '#38bdf8'
    for (let y = 16; y < 300; y += 12) {
      ctx.fillRect(6, y, 2, 4)
      ctx.fillRect(80, y, 2, 4)
    }

    // Estrelas astrais e constelações bordadas no centro
    for (let cy = 42; cy <= 278; cy += 48) {
      ctx.fillStyle = '#172554'
      ctx.fillRect(26, cy - 12, 36, 24)
      ctx.fillStyle = '#d97706'
      ctx.fillRect(43, cy - 10, 2, 20)
      ctx.fillRect(34, cy - 1, 20, 2)
      ctx.fillStyle = '#fbbf24'
      ctx.fillRect(42, cy - 6, 4, 12)
      ctx.fillRect(38, cy - 2, 12, 4)
      ctx.fillStyle = '#fef08a'
      ctx.fillRect(43, cy - 1, 2, 2)
      // Estrelinhas satélite azul-celeste
      ctx.fillStyle = '#7dd3fc'
      ctx.fillRect(30, cy - 8, 2, 2)
      ctx.fillRect(56, cy - 8, 2, 2)
      ctx.fillRect(30, cy + 6, 2, 2)
      ctx.fillRect(56, cy + 6, 2, 2)
    }
  })
}

function getRunicChalkboardSprite(): HTMLCanvasElement | null {
  // 164 x 26 em pixel-art -> escalado 2x = 328 x 52
  return buildCachedCanvas('charms_chalkboard_v2', 164, 26, ctx => {
    // Sombra atrás da lousa
    ctx.fillStyle = 'rgba(8, 6, 12, 0.5)'
    ctx.fillRect(2, 2, 162, 24)

    // Moldura de carvalho esculpido
    ctx.fillStyle = '#3b2416'
    ctx.fillRect(0, 0, 164, 24)
    ctx.fillStyle = '#6b4429'
    ctx.fillRect(1, 1, 162, 21)
    ctx.fillStyle = '#8b5e3c'
    ctx.fillRect(2, 1, 160, 2)

    // Ardósia verde-escura da lousa
    ctx.fillStyle = '#0f2922'
    ctx.fillRect(4, 3, 156, 17)
    ctx.fillStyle = '#15362d'
    ctx.fillRect(5, 4, 154, 15)

    // Diagrama 1 (Esquerda): Movimento de varinha "Wingardium Leviosa" (Girar e Sacudir)
    ctx.fillStyle = '#f8fafc'
    ctx.fillRect(12, 13, 8, 1)
    ctx.fillRect(20, 11, 6, 1)
    ctx.fillRect(26, 9, 4, 1)
    ctx.fillRect(30, 11, 5, 1)
    ctx.fillRect(35, 13, 8, 1)
    ctx.fillRect(43, 9, 2, 5)
    ctx.fillRect(45, 7, 3, 2)
    // Estrelinhas em giz azul-celeste
    ctx.fillStyle = '#7dd3fc'
    ctx.fillRect(16, 7, 2, 2)
    ctx.fillRect(38, 6, 2, 2)

    // Diagrama 2 (Centro): Círculo Rúnico de Levitação & Pena
    ctx.fillStyle = '#38bdf8'
    ctx.fillRect(74, 5, 16, 1)
    ctx.fillRect(74, 16, 16, 1)
    ctx.fillRect(72, 7, 2, 8)
    ctx.fillRect(90, 7, 2, 8)
    ctx.fillStyle = '#fef08a'
    ctx.fillRect(80, 9, 4, 4)
    ctx.fillStyle = '#f8fafc'
    ctx.fillRect(77, 10, 10, 1)
    ctx.fillRect(81, 7, 2, 8)

    // Diagrama 3 (Direita): Espiral de Ventus & anotações
    ctx.fillStyle = '#93c5fd'
    ctx.fillRect(114, 7, 14, 1)
    ctx.fillRect(127, 8, 1, 6)
    ctx.fillRect(117, 13, 10, 1)
    ctx.fillRect(117, 10, 1, 3)
    ctx.fillRect(118, 10, 6, 1)
    ctx.fillStyle = '#e2e8f0'
    ctx.fillRect(136, 7, 16, 1)
    ctx.fillRect(136, 10, 12, 1)
    ctx.fillRect(136, 13, 14, 1)

    // Aparador de giz + giz branco/azul + apagador de feltro
    ctx.fillStyle = '#5c3a23'
    ctx.fillRect(6, 20, 152, 4)
    ctx.fillStyle = '#f8fafc'
    ctx.fillRect(24, 21, 7, 2)
    ctx.fillStyle = '#38bdf8'
    ctx.fillRect(34, 21, 6, 2)
    ctx.fillStyle = '#92400e'
    ctx.fillRect(126, 20, 14, 3)
    ctx.fillStyle = '#cbd5e1'
    ctx.fillRect(127, 22, 12, 1)
  })
}

function getProfessorDaisSprite(): HTMLCanvasElement | null {
  // 146 x 54 em pixel-art -> escalado 2x = 292 x 108 (x: -146..146, y: -362..-254)
  return buildCachedCanvas('charms_prof_dais_v2', 146, 54, ctx => {
    ctx.fillStyle = 'rgba(6, 5, 4, 0.42)'
    ctx.fillRect(4, 48, 140, 6)
    ctx.fillStyle = '#2d1a0f'
    ctx.fillRect(2, 2, 142, 48)
    ctx.fillStyle = '#573620'
    ctx.fillRect(4, 4, 138, 42)
    // Tábuas do estrado
    ctx.fillStyle = '#472c1a'
    for (let y = 12; y < 44; y += 8) {
      ctx.fillRect(4, y, 138, 1)
    }
    // Cantoneiras douradas e borda frontal
    ctx.fillStyle = '#d97706'
    ctx.fillRect(4, 4, 138, 2)
    ctx.fillRect(4, 44, 138, 2)
    ctx.fillStyle = '#fbbf24'
    ctx.fillRect(4, 4, 6, 6)
    ctx.fillRect(136, 4, 6, 6)
    ctx.fillRect(4, 40, 6, 6)
    ctx.fillRect(136, 40, 6, 6)

    // Pilha escalonada de tomos antigos atrás da cadeira do mestre
    ctx.fillStyle = '#7f1d1d'
    ctx.fillRect(62, 6, 22, 10)
    ctx.fillStyle = '#1e3a8a'
    ctx.fillRect(64, 4, 18, 9)
    ctx.fillStyle = '#065f46'
    ctx.fillRect(66, 2, 14, 7)
    ctx.fillStyle = '#fbbf24'
    ctx.fillRect(64, 10, 18, 1)
    ctx.fillRect(66, 7, 14, 1)
  })
}

function getProfessorDeskSprite(): HTMLCanvasElement | null {
  // 114 x 36 em pixel-art -> escalado 2x = 228 x 72 (cadeira atrás + tampo 220x48)
  return buildCachedCanvas('charms_prof_desk_v2', 114, 36, ctx => {
    // Poltrona estofada do mestre atrás da mesa
    ctx.fillStyle = '#1e1326'
    ctx.fillRect(46, 0, 22, 14)
    ctx.fillStyle = '#312e81'
    ctx.fillRect(48, 2, 18, 10)
    ctx.fillStyle = '#f59e0b'
    ctx.fillRect(47, 1, 20, 2)

    // Sombra de contato
    ctx.fillStyle = 'rgba(5, 4, 3, 0.48)'
    ctx.fillRect(4, 14, 108, 22)

    // Tampo de carvalho escuro entalhado (110 x 24 -> 220 x 48)
    ctx.fillStyle = '#24140c'
    ctx.fillRect(2, 10, 110, 24)
    ctx.fillStyle = '#5c3a23'
    ctx.fillRect(3, 11, 108, 21)
    ctx.fillStyle = '#7c5335'
    ctx.fillRect(4, 12, 106, 3)

    // Toalha azul-índigo com borda dourada
    ctx.fillStyle = '#1e1b4b'
    ctx.fillRect(10, 13, 94, 17)
    ctx.fillStyle = '#312e81'
    ctx.fillRect(12, 14, 90, 14)
    ctx.fillStyle = '#f59e0b'
    ctx.fillRect(10, 13, 94, 1)
    ctx.fillRect(10, 29, 94, 2)

    // Globo de cristal azul à esquerda
    ctx.fillStyle = '#92400e'
    ctx.fillRect(20, 22, 8, 4)
    ctx.fillStyle = '#0284c7'
    ctx.fillRect(20, 15, 8, 8)
    ctx.fillStyle = '#7dd3fc'
    ctx.fillRect(21, 16, 5, 5)
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(22, 17, 2, 2)

    // Pilha de pergaminhos corrigidos no centro
    ctx.fillStyle = '#e7dac0'
    ctx.fillRect(46, 16, 22, 11)
    ctx.fillStyle = '#f8f2e4'
    ctx.fillRect(48, 15, 18, 10)
    ctx.fillStyle = '#94a3b8'
    ctx.fillRect(50, 17, 12, 1)
    ctx.fillRect(50, 20, 10, 1)
    ctx.fillStyle = '#dc2626'
    ctx.fillRect(62, 21, 3, 3)

    // Tinteiro com pena dourada à direita
    ctx.fillStyle = '#0f172a'
    ctx.fillRect(82, 20, 5, 5)
    ctx.fillStyle = '#fbbf24'
    ctx.fillRect(85, 14, 2, 7)
    ctx.fillRect(87, 13, 3, 3)
  })
}

function getStudentDeskSprite(variant: 0 | 1 | 2 | 3): HTMLCanvasElement | null {
  const cushionColors = ['#b91c1c', '#1d4ed8', '#047857', '#d97706']
  const cushionColor = cushionColors[variant]
  // 92 x 34 em pixel-art -> escalado 2x = 184 x 68 (tampo 180x44 + bancos atrás)
  return buildCachedCanvas(`charms_student_desk_v2_${variant}`, 92, 34, ctx => {
    // Sombra da carteira
    ctx.fillStyle = 'rgba(5, 4, 3, 0.45)'
    ctx.fillRect(3, 4, 88, 22)

    // Tampo da carteira (90 x 22 -> 180 x 44)
    ctx.fillStyle = '#24140c'
    ctx.fillRect(1, 1, 90, 22)
    ctx.fillStyle = '#5c3a23'
    ctx.fillRect(2, 2, 88, 20)
    ctx.fillStyle = '#7c5335'
    ctx.fillRect(3, 3, 86, 4)

    // Livro aberto à esquerda
    ctx.fillStyle = '#7f1d1d'
    ctx.fillRect(8, 7, 18, 11)
    ctx.fillStyle = '#f5e6c8'
    ctx.fillRect(9, 8, 7, 9)
    ctx.fillRect(18, 8, 7, 9)
    ctx.fillStyle = '#94a3b8'
    ctx.fillRect(10, 10, 5, 1)
    ctx.fillRect(10, 13, 5, 1)
    ctx.fillRect(19, 10, 5, 1)

    // Almofada de veludo de treino de levitação no centro
    ctx.fillStyle = '#1c1917'
    ctx.fillRect(36, 7, 18, 11)
    ctx.fillStyle = cushionColor
    ctx.fillRect(37, 8, 16, 9)
    ctx.fillStyle = '#fbbf24'
    ctx.fillRect(37, 8, 2, 2)
    ctx.fillRect(51, 8, 2, 2)
    ctx.fillRect(37, 15, 2, 2)
    ctx.fillRect(51, 15, 2, 2)

    // Pergaminho + tinteiro + pena à direita
    ctx.fillStyle = '#efe2c0'
    ctx.fillRect(62, 7, 14, 10)
    ctx.fillStyle = '#1e293b'
    ctx.fillRect(79, 9, 4, 4)
    ctx.fillStyle = '#f8fafc'
    ctx.fillRect(82, 6, 3, 5)

    // Dois bancos/cadeiras de madeira abaixo da carteira com sombra no chão
    for (const bx of [14, 58]) {
      ctx.fillStyle = 'rgba(5, 4, 3, 0.36)'
      ctx.fillRect(bx + 1, 27, 20, 6)
      ctx.fillStyle = '#2d1a0f'
      ctx.fillRect(bx, 25, 20, 7)
      ctx.fillStyle = '#6b4429'
      ctx.fillRect(bx + 1, 26, 18, 5)
      ctx.fillStyle = '#8b5e3c'
      ctx.fillRect(bx + 2, 26, 16, 2)
    }
  })
}

function getArtifactCabinetSprite(): HTMLCanvasElement | null {
  // 20 x 56 em pixel-art -> escalado 2x = 40 x 112
  return buildCachedCanvas('charms_artifact_cabinet_v2', 20, 56, ctx => {
    ctx.fillStyle = 'rgba(5, 4, 3, 0.42)'
    ctx.fillRect(2, 2, 18, 54)
    ctx.fillStyle = '#24140c'
    ctx.fillRect(0, 0, 18, 54)
    ctx.fillStyle = '#5c3a23'
    ctx.fillRect(1, 1, 16, 52)
    // Prateleiras de vidro iluminadas
    const shelfYs = [4, 16, 28, 40]
    const itemColors = ['#38bdf8', '#fbbf24', '#a855f7', '#34d399']
    for (let i = 0; i < shelfYs.length; i++) {
      const sy = shelfYs[i]
      ctx.fillStyle = '#1e293b'
      ctx.fillRect(3, sy, 12, 10)
      // Artefatos mágicos (orbes, ampulhetas, sinos, frascos)
      ctx.fillStyle = itemColors[i]
      ctx.fillRect(5, sy + 3, 4, 5)
      ctx.fillStyle = '#fef08a'
      ctx.fillRect(10, sy + 2, 3, 6)
      ctx.fillStyle = '#ffffff'
      ctx.fillRect(6, sy + 4, 1, 1)
    }
    ctx.fillStyle = '#d97706'
    ctx.fillRect(1, 1, 16, 2)
    ctx.fillRect(1, 51, 16, 2)
  })
}

function drawLevitatingObjects(ctx: CanvasRenderingContext2D, timeSec: number): void {
  // Penas brancas flutuantes sobre as 4 carteiras
  const feathers: ReadonlyArray<{ x: number; y: number; phase: number }> = [
    { x: -250, y: -120, phase: 0.2 },
    { x: 250, y: -120, phase: 1.4 },
    { x: -250, y: 60, phase: 2.5 },
    { x: 250, y: 60, phase: 3.7 },
  ]
  for (const f of feathers) {
    const bob = Math.round(Math.sin(timeSec * 2.3 + f.phase) * 4)
    // Sombra oval no chão/mesa
    ctx.fillStyle = 'rgba(10, 14, 24, 0.28)'
    ctx.beginPath()
    ctx.ellipse(f.x, f.y + 8, 7, 2.5, 0, 0, Math.PI * 2)
    ctx.fill()
    // Pena branca brilhante
    ctx.fillStyle = '#f8fafc'
    ctx.fillRect(f.x - 6, f.y - 6 + bob, 10, 3)
    ctx.fillStyle = '#bae6fd'
    ctx.fillRect(f.x - 4, f.y - 7 + bob, 6, 2)
    ctx.fillStyle = '#fde68a'
    ctx.fillRect(f.x + 4, f.y - 5 + bob, 4, 1)
  }

  // Livros encantados batendo páginas no ar nos corredores laterais
  const books: ReadonlyArray<{ x: number; y: number; cover: string; phase: number }> = [
    { x: -420, y: -270, cover: '#1d4ed8', phase: 0.6 },
    { x: 420, y: -270, cover: '#7f1d1d', phase: 2.1 },
    { x: -420, y: 210, cover: '#047857', phase: 3.4 },
  ]
  for (const b of books) {
    const bob = Math.round(Math.sin(timeSec * 2.3 + b.phase) * 4)
    const flap = Math.round(Math.sin(timeSec * 8 + b.phase) * 3)
    ctx.fillStyle = 'rgba(10, 14, 24, 0.28)'
    ctx.beginPath()
    ctx.ellipse(b.x, b.y + 18, 10, 3.5, 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = '#f5e6c8'
    ctx.fillRect(b.x - 11, b.y - 2 + bob - flap, 6, 5)
    ctx.fillRect(b.x + 5, b.y - 2 + bob - flap, 6, 5)
    ctx.fillStyle = b.cover
    ctx.fillRect(b.x - 5, b.y - 3 + bob, 10, 7)
    ctx.fillStyle = '#fbbf24'
    ctx.fillRect(b.x - 1, b.y - 3 + bob, 2, 7)
  }

  // Almofadas de treino pairando suavemente nos cantos dianteiros
  const cushions: ReadonlyArray<{ x: number; y: number; color: string; phase: number }> = [
    { x: -135, y: 210, color: '#991b1b', phase: 1.1 },
    { x: 135, y: 210, color: '#1d4ed8', phase: 2.9 },
  ]
  for (const c of cushions) {
    const bob = Math.round(Math.sin(timeSec * 2.3 + c.phase) * 4)
    ctx.fillStyle = 'rgba(10, 14, 24, 0.32)'
    ctx.beginPath()
    ctx.ellipse(c.x, c.y + 14, 12, 4, 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = '#1c1917'
    ctx.fillRect(c.x - 11, c.y - 5 + bob, 22, 12)
    ctx.fillStyle = c.color
    ctx.fillRect(c.x - 10, c.y - 4 + bob, 20, 10)
    ctx.fillStyle = '#fbbf24'
    ctx.fillRect(c.x - 10, c.y - 4 + bob, 3, 3)
    ctx.fillRect(c.x + 7, c.y - 4 + bob, 3, 3)
    ctx.fillRect(c.x - 10, c.y + 3 + bob, 3, 3)
    ctx.fillRect(c.x + 7, c.y + 3 + bob, 3, 3)
  }
}

export function renderCharmsClassroomDetails(
  ctx: CanvasRenderingContext2D,
  timeSec: number,
  topY: number,
): void {
  ctx.save()
  ctx.imageSmoothingEnabled = false

  // 1. Tapete Astral Azul-Safira e Ouro no corredor central
  const carpet = getAstralCarpetSprite()
  if (carpet) {
    ctx.drawImage(carpet, -88, -250, carpet.width * 2, carpet.height * 2)
  }

  // 2. Estrado de madeira do professor sob a mesa principal + pilha de tomos
  const dais = getProfessorDaisSprite()
  if (dais) {
    ctx.drawImage(dais, -146, -362, dais.width * 2, dais.height * 2)
  }

  // 3. Lousa Rúnica Monumental na parede norte
  const board = getRunicChalkboardSprite()
  if (board) {
    ctx.drawImage(board, -164, topY + 2, board.width * 2, board.height * 2)
  }

  // 4. Cristaleiras laterais de artefatos encantados
  const cabinet = getArtifactCabinetSprite()
  if (cabinet) {
    for (const cab of CHARMS_CABINET_POSITIONS) {
      ctx.drawImage(cabinet, cab.x, cab.y, cabinet.width * 2, cabinet.height * 2)
    }
  }

  // 5. Objetos levitando ao vivo (penas, livros e almofadas)
  drawLevitatingObjects(ctx, timeSec)

  ctx.restore()
}

export function renderCharmsDesk(
  ctx: CanvasRenderingContext2D,
  wallId: string,
  bounds: { x: number; y: number; width: number; height: number },
  timeSec: number,
): boolean {
  ctx.save()
  ctx.imageSmoothingEnabled = false
  const flicker = Math.floor(timeSec * 7 + bounds.x * 0.05) % 2

  if (wallId === 'prof-desk') {
    const sprite = getProfessorDeskSprite()
    if (sprite) {
      ctx.drawImage(sprite, bounds.x - 4, bounds.y - 20, sprite.width * 2, sprite.height * 2)
      // Pequena chama de vela sobre a mesa do professor
      for (const fx of [bounds.x + 38, bounds.x + bounds.width - 38]) {
        const fy = bounds.y + 12
        ctx.fillStyle = flicker === 0 ? '#f59e0b' : '#fbbf24'
        ctx.fillRect(fx - 1, fy - 4 - flicker, 3, 5)
        ctx.fillStyle = '#fef08a'
        ctx.fillRect(fx, fy - 3 - flicker, 1, 3)
      }
      ctx.restore()
      return true
    }
  }

  const variantMap: Record<string, 0 | 1 | 2 | 3> = {
    'desk-row1-w': 0,
    'desk-row1-e': 1,
    'desk-row2-w': 2,
    'desk-row2-e': 3,
  }
  const variant = variantMap[wallId] ?? 0
  const sprite = getStudentDeskSprite(variant)
  if (sprite) {
    ctx.drawImage(sprite, bounds.x - 2, bounds.y - 2, sprite.width * 2, sprite.height * 2)
    // Pequena vela acesa sobre cada carteira
    const cx = bounds.x + bounds.width / 2
    const cy = bounds.y + 8
    ctx.fillStyle = '#fef3c7'
    ctx.fillRect(cx - 1, cy, 3, 6)
    ctx.fillStyle = flicker === 0 ? '#f59e0b' : '#fbbf24'
    ctx.fillRect(cx - 1, cy - 4 - flicker, 3, 4)
    ctx.fillStyle = '#fef08a'
    ctx.fillRect(cx, cy - 3 - flicker, 1, 2)
    ctx.restore()
    return true
  }

  ctx.restore()
  return false
}
