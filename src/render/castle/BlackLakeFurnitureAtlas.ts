import type { DayNightSnapshot } from '../../core/world/DayNightCycleSystem'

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

export const BLACK_LAKE_BEACON_POS = { x: 586, y: -48 } as const
export const BLACK_LAKE_BOAT_LANTERNS: ReadonlyArray<{ x: number; y: number; phase: number }> = [
  { x: 204, y: 170, phase: 0.4 },
  { x: 396, y: 184, phase: 2.1 },
]
export const BLACK_LAKE_FISH_GLOW_SPOTS: ReadonlyArray<{ x: number; y: number; phase: number }> = [
  { x: -160, y: -250, phase: 0.3 },
  { x: 110, y: 240, phase: 1.7 },
  { x: 470, y: 270, phase: 3.1 },
]

function getRowboatSprite(): HTMLCanvasElement | null {
  // 24 x 42 -> escalado 2x = 48 x 84
  return buildCachedCanvas('black_lake_rowboat_v2', 24, 42, ctx => {
    // Sombra na água
    ctx.fillStyle = 'rgba(2, 8, 18, 0.5)'
    ctx.fillRect(4, 4, 18, 36)

    // Casco de madeira afilado na proa (topo) e popa (base)
    ctx.fillStyle = '#2a180f'
    ctx.fillRect(8, 2, 8, 4)
    ctx.fillRect(5, 6, 14, 6)
    ctx.fillRect(3, 12, 18, 20)
    ctx.fillRect(5, 32, 14, 6)
    ctx.fillRect(8, 38, 8, 2)

    // Interior do casco
    ctx.fillStyle = '#5c3a23'
    ctx.fillRect(9, 4, 6, 4)
    ctx.fillRect(6, 8, 12, 26)
    ctx.fillStyle = '#3b2416'
    ctx.fillRect(7, 10, 10, 22)

    // Bancos transversais de madeira
    ctx.fillStyle = '#7c5335'
    ctx.fillRect(6, 14, 12, 4)
    ctx.fillRect(6, 25, 12, 4)
    ctx.fillStyle = '#9a6b49'
    ctx.fillRect(7, 14, 10, 1)
    ctx.fillRect(7, 25, 10, 1)

    // Remos pousados internamente
    ctx.fillStyle = '#a87c54'
    ctx.fillRect(8, 10, 2, 22)
    ctx.fillRect(14, 10, 2, 22)

    // Lanterna acesa na proa
    ctx.fillStyle = '#1e293b'
    ctx.fillRect(10, 4, 4, 4)
    ctx.fillStyle = '#fbbf24'
    ctx.fillRect(11, 5, 2, 2)
    ctx.fillStyle = '#fef08a'
    ctx.fillRect(11, 5, 1, 1)
  })
}

function getLilyClusterSprite(): HTMLCanvasElement | null {
  // 28 x 24 -> escalado 2x = 56 x 48
  return buildCachedCanvas('black_lake_lily_cluster_v2', 28, 24, ctx => {
    // Sombra suave na água
    ctx.fillStyle = 'rgba(3, 10, 20, 0.42)'
    ctx.fillRect(3, 6, 10, 9)
    ctx.fillRect(14, 10, 11, 10)
    ctx.fillRect(12, 2, 8, 7)

    const drawPad = (x: number, y: number, r: number, bloom: 'white' | 'pink' | null) => {
      ctx.fillStyle = '#0f3d24'
      ctx.beginPath()
      ctx.arc(x, y, r, 0.25, Math.PI * 1.92)
      ctx.lineTo(x, y)
      ctx.closePath()
      ctx.fill()
      ctx.fillStyle = '#19613a'
      ctx.beginPath()
      ctx.arc(x - 0.5, y - 0.5, r - 1.2, 0.3, Math.PI * 1.88)
      ctx.lineTo(x, y)
      ctx.closePath()
      ctx.fill()
      ctx.fillStyle = '#2d8a55'
      ctx.fillRect(Math.round(x - r * 0.45), Math.round(y - r * 0.45), 2, 2)

      if (bloom) {
        ctx.fillStyle = bloom === 'pink' ? '#f472b6' : '#f8fafc'
        ctx.fillRect(Math.round(x - 2), Math.round(y - 2), 4, 4)
        ctx.fillStyle = bloom === 'pink' ? '#fbcfe8' : '#fef08a'
        ctx.fillRect(Math.round(x - 1), Math.round(y - 1), 2, 2)
      }
    }

    drawPad(8, 10, 5.5, 'pink')
    drawPad(19, 14, 6, 'white')
    drawPad(16, 5, 4, null)
  })
}

function getLakeBoulderSprite(): HTMLCanvasElement | null {
  // 24 x 20 -> escalado 2x = 48 x 40
  return buildCachedCanvas('black_lake_boulder_v2', 24, 20, ctx => {
    ctx.fillStyle = 'rgba(3, 8, 18, 0.5)'
    ctx.fillRect(3, 5, 19, 13)
    ctx.fillStyle = '#1e293b'
    ctx.fillRect(2, 4, 20, 12)
    ctx.fillRect(4, 2, 16, 15)
    ctx.fillStyle = '#334155'
    ctx.fillRect(4, 4, 16, 9)
    ctx.fillStyle = '#64748b'
    ctx.fillRect(5, 4, 12, 4)
    // Musgo no topo
    ctx.fillStyle = '#15803d'
    ctx.fillRect(6, 3, 8, 3)
    ctx.fillStyle = '#22c55e'
    ctx.fillRect(7, 3, 5, 2)
  })
}

function getWoodenPierSprite(): HTMLCanvasElement | null {
  // 64 x 86 -> escalado 2x = 128 x 172 (cobre x: 236..364, y: 112..284)
  return buildCachedCanvas('black_lake_wooden_pier_v2', 64, 86, ctx => {
    // Sombra na água
    ctx.fillStyle = 'rgba(3, 8, 18, 0.52)'
    ctx.fillRect(5, 6, 58, 78)

    // Vigas longitudinais sob as tábuas
    ctx.fillStyle = '#24140c'
    ctx.fillRect(2, 2, 60, 80)

    // Tábuas envelhecidas de largura e tom variados
    const plankHeights = [7, 6, 8, 6, 7, 7, 6, 8, 7, 6, 7]
    let py = 3
    for (let i = 0; i < plankHeights.length && py < 80; i++) {
      const h = plankHeights[i]
      ctx.fillStyle = i % 3 === 0 ? '#5c3f2b' : i % 3 === 1 ? '#4f3524' : '#694832'
      ctx.fillRect(3, py, 58, h - 1)
      ctx.fillStyle = '#855d42'
      ctx.fillRect(4, py, 56, 1)
      // Pregos escuros nas pontas
      ctx.fillStyle = '#1c120b'
      ctx.fillRect(6, py + 2, 1, 1)
      ctx.fillRect(57, py + 2, 1, 1)
      py += h
    }

    // Estacas de amarração com cordas nos cantos e laterais
    const bollards: ReadonlyArray<[number, number]> = [
      [4, 16], [54, 16],
      [4, 46], [54, 46],
      [4, 74], [54, 74],
    ]
    for (const [bx, by] of bollards) {
      ctx.fillStyle = '#24140c'
      ctx.fillRect(bx, by, 6, 6)
      ctx.fillStyle = '#7c5335'
      ctx.fillRect(bx + 1, by + 1, 4, 4)
      // Corda enrolada
      ctx.fillStyle = '#d6b98c'
      ctx.fillRect(bx, by + 4, 6, 2)
    }

    // Caixotes de suprimentos no canto nordeste do píer
    ctx.fillStyle = '#3b2416'
    ctx.fillRect(42, 8, 12, 12)
    ctx.fillStyle = '#7c5335'
    ctx.fillRect(43, 9, 10, 10)
    ctx.fillStyle = '#5c3a23'
    ctx.fillRect(43, 13, 10, 2)
    ctx.fillRect(47, 9, 2, 10)

    // Mastro de lanterna na ponta sul do píer
    ctx.fillStyle = '#2d1a0f'
    ctx.fillRect(28, 58, 6, 6)
    ctx.fillStyle = '#d97706'
    ctx.fillRect(29, 59, 4, 4)
  })
}

function getEastOverlookSprite(): HTMLCanvasElement | null {
  // 74 x 106 -> escalado 2x = 148 x 212 (cobre x: 468..616, y: -106..106)
  return buildCachedCanvas('black_lake_east_overlook_v2', 74, 106, ctx => {
    // Plataforma octogonal de pedra clara
    ctx.fillStyle = '#292524'
    ctx.beginPath()
    ctx.moveTo(14, 4)
    ctx.lineTo(60, 4)
    ctx.lineTo(72, 18)
    ctx.lineTo(72, 88)
    ctx.lineTo(60, 102)
    ctx.lineTo(14, 102)
    ctx.lineTo(2, 88)
    ctx.lineTo(2, 18)
    ctx.closePath()
    ctx.fill()

    ctx.fillStyle = '#57534e'
    ctx.beginPath()
    ctx.moveTo(16, 6)
    ctx.lineTo(58, 6)
    ctx.lineTo(70, 19)
    ctx.lineTo(70, 87)
    ctx.lineTo(58, 100)
    ctx.lineTo(16, 100)
    ctx.lineTo(4, 87)
    ctx.lineTo(4, 19)
    ctx.closePath()
    ctx.fill()

    // Rosa-dos-ventos dourada no centro do mirante
    const cx = 36
    const cy = 53
    ctx.strokeStyle = '#d97706'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.arc(cx, cy, 22, 0, Math.PI * 2)
    ctx.stroke()
    for (let i = 0; i < 8; i++) {
      ctx.save()
      ctx.translate(cx, cy)
      ctx.rotate((i * Math.PI) / 4)
      ctx.fillStyle = i % 2 === 0 ? '#fbbf24' : '#b45309'
      ctx.beginPath()
      ctx.moveTo(0, i % 2 === 0 ? -19 : -13)
      ctx.lineTo(3, -4)
      ctx.lineTo(-3, -4)
      ctx.closePath()
      ctx.fill()
      ctx.restore()
    }

    // Luneta / Telescópio de bronze apontado para o lago a leste
    ctx.fillStyle = '#1c1917'
    ctx.fillRect(54, 72, 6, 8)
    ctx.fillStyle = '#b45309'
    ctx.fillRect(53, 73, 14, 4)
    ctx.fillStyle = '#fbbf24'
    ctx.fillRect(55, 74, 10, 2)
    ctx.fillStyle = '#7dd3fc'
    ctx.fillRect(66, 73, 2, 4)

    // Farol Arcano na borda nordeste do mirante
    ctx.fillStyle = '#1c1917'
    ctx.fillRect(54, 24, 12, 12)
    ctx.fillStyle = '#78350f'
    ctx.fillRect(55, 25, 10, 10)
    ctx.fillStyle = '#fbbf24'
    ctx.fillRect(57, 27, 6, 6)
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(59, 29, 2, 2)
  })
}

function drawWestShoreline(ctx: CanvasRenderingContext2D, timeSec: number) {
  // Canteiros costeiros de grama úmida, rochas, juncos e espuma de onda batendo na costa oeste (x ~ -420)
  const waveShift = Math.round(Math.sin(timeSec * 2.5) * 3)

  // Faixas de grama úmida costeira acima e abaixo da ponte
  ctx.fillStyle = '#1b3826'
  ctx.fillRect(-456, -408, 36, 286)
  ctx.fillRect(-456, 122, 36, 286)
  ctx.fillStyle = '#254f34'
  ctx.fillRect(-450, -396, 24, 266)
  ctx.fillRect(-450, 134, 24, 266)

  // Pedras costeiras + juncos e taboas na linha d'água
  const shoreYs = [-370, -290, -210, -148, 150, 230, 310, 380]
  for (let i = 0; i < shoreYs.length; i++) {
    const sy = shoreYs[i]
    // Pedra costeira
    ctx.fillStyle = '#47423c'
    ctx.fillRect(-430, sy, 18, 14)
    ctx.fillStyle = '#6b655c'
    ctx.fillRect(-428, sy + 2, 12, 6)
    // Aglomerado de juncos e taboas
    ctx.fillStyle = '#15803d'
    ctx.fillRect(-438, sy - 10, 3, 18)
    ctx.fillRect(-433, sy - 14, 3, 20)
    ctx.fillStyle = '#78350f'
    ctx.fillRect(-434, sy - 14, 5, 5)
    // Espuma de onda animada batendo na margem
    ctx.fillStyle = 'rgba(186, 230, 253, 0.45)'
    ctx.fillRect(-416 + waveShift, sy - 2, 4, 22)
  }
}

function drawBridgeArchitecture(ctx: CanvasRenderingContext2D, timeSec: number) {
  const ripple = Math.round(Math.sin(timeSec * 2.4) * 2)

  // 1. Sombra profunda projetada sob a ponte na água sul + arcos e pilares submersos
  ctx.fillStyle = 'rgba(2, 8, 18, 0.55)'
  ctx.fillRect(-420, 124, 660, 22)
  ctx.fillRect(360, 124, 256, 22)

  // Contrafortes / pilares de pedra submersos sob os arcos da ponte
  for (const px of [-320, -140, 40, 440, 560]) {
    ctx.fillStyle = '#292524'
    ctx.fillRect(px - 16, 124, 32, 26)
    ctx.fillStyle = '#47423c'
    ctx.fillRect(px - 14, 124, 28, 16)
    // Ondulações ao redor do pilar submerso
    ctx.fillStyle = 'rgba(125, 211, 252, 0.35)'
    ctx.fillRect(px - 20 - ripple, 146, 40 + ripple * 2, 3)
  }

  // 2. Faixa central com runas antigas gravadas no piso da ponte
  ctx.fillStyle = 'rgba(168, 159, 145, 0.25)'
  ctx.fillRect(-400, -16, 860, 32)
  ctx.fillStyle = 'rgba(125, 211, 252, 0.24)'
  for (let rx = -340; rx <= 420; rx += 96) {
    ctx.fillRect(rx - 10, -2, 20, 4)
    ctx.fillRect(rx - 2, -8, 4, 16)
  }

  // 3. Balaustradas de pedra talhada com pilares de ferro forjado (Norte e Sul com vão do Píer)
  const drawStoneBalustrade = (x: number, y: number, w: number, isSouth: boolean) => {
    ctx.fillStyle = 'rgba(3, 8, 18, 0.45)'
    ctx.fillRect(x, isSouth ? y + 12 : y - 6, w, 8)
    // Corpo de pedra talhada
    ctx.fillStyle = '#3a3733'
    ctx.fillRect(x, y, w, 14)
    // Corrimão claro de calcário
    ctx.fillStyle = '#78716c'
    ctx.fillRect(x, y + 1, w, 5)
    ctx.fillStyle = '#a8a29e'
    ctx.fillRect(x, y + 1, w, 2)
    // Pilares de pedra + coroa de ferro forjado
    for (let px = x + 12; px < x + w - 18; px += 108) {
      ctx.fillStyle = '#292524'
      ctx.fillRect(px, y - 3, 18, 20)
      ctx.fillStyle = '#57534e'
      ctx.fillRect(px + 2, y - 2, 14, 16)
      ctx.fillStyle = '#a8a29e'
      ctx.fillRect(px + 3, y - 1, 12, 5)
      ctx.fillStyle = '#d97706'
      ctx.fillRect(px + 6, y + 5, 6, 4)
    }
  }

  drawStoneBalustrade(-420, -126, 1036, false)
  drawStoneBalustrade(-420, 114, 660, true)
  drawStoneBalustrade(360, 114, 256, true)
}

function drawLakeWildlifeAndFlora(
  ctx: CanvasRenderingContext2D,
  timeSec: number,
  isDark: boolean,
) {
  // 1. Rochedos emergindo do lago com anéis de ondas animados
  const boulder = getLakeBoulderSprite()
  const boulders: ReadonlyArray<[number, number, number]> = [
    [-280, -330, 0.2],
    [220, -350, 1.4],
    [510, -290, 2.6],
    [-250, 290, 0.9],
    [470, 320, 2.1],
  ]
  for (const [bx, by, phase] of boulders) {
    const ring = 26 + Math.sin(timeSec * 2.0 + phase) * 3
    ctx.strokeStyle = 'rgba(125, 211, 252, 0.28)'
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.ellipse(bx + 24, by + 22, ring, ring * 0.65, 0, 0, Math.PI * 2)
    ctx.stroke()
    if (boulder) {
      ctx.drawImage(boulder, bx, by, boulder.width * 2, boulder.height * 2)
    }
  }

  // 2. Aglomerados detalhados de Vitórias-Régias em pixel-art
  const lily = getLilyClusterSprite()
  const lilies: ReadonlyArray<[number, number]> = [
    [-350, -220],
    [-120, 180],
    [90, -240],
    [410, 160],
    [130, 310],
  ]
  if (lily) {
    for (const [lx, ly] of lilies) {
      ctx.drawImage(lily, lx, ly, lily.width * 2, lily.height * 2)
    }
  }

  // 3. Cardumes de peixes prateados/luminescentes nadando sob a água
  for (let s = 0; s < BLACK_LAKE_FISH_GLOW_SPOTS.length; s++) {
    const spot = BLACK_LAKE_FISH_GLOW_SPOTS[s]
    for (let f = 0; f < 4; f++) {
      const ang = timeSec * 0.9 + spot.phase + f * 0.45
      const fx = Math.round(spot.x + Math.cos(ang) * (28 + f * 6))
      const fy = Math.round(spot.y + Math.sin(ang * 1.3) * (16 + f * 4))
      ctx.fillStyle = isDark ? 'rgba(56, 189, 248, 0.68)' : 'rgba(186, 230, 253, 0.55)'
      ctx.fillRect(fx, fy, 6, 2)
      ctx.fillStyle = isDark ? '#a7f3d0' : '#f8fafc'
      ctx.fillRect(fx + 1, fy, 2, 2)
    }
  }

  // 4. Silhueta e tentáculos da Lula Gigante emergindo e submergindo lentamente nas águas profundas
  const squidCycle = Math.sin(timeSec * 0.65)
  if (squidCycle > -0.25) {
    const alpha = Math.max(0, Math.min(0.85, (squidCycle + 0.25) * 0.85))
    const sx = 280
    const sy = -270
    ctx.save()
    ctx.globalAlpha = alpha
    // Silhueta escura submersa
    ctx.fillStyle = '#040a14'
    ctx.beginPath()
    ctx.ellipse(sx, sy, 34, 22, -0.2, 0, Math.PI * 2)
    ctx.fill()
    // Anéis de água ao redor dos tentáculos emergindo
    ctx.strokeStyle = 'rgba(125, 211, 252, 0.48)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.ellipse(sx - 28, sy + 14, 16, 8, 0, 0, Math.PI * 2)
    ctx.stroke()
    ctx.beginPath()
    ctx.ellipse(sx + 30, sy - 10, 14, 7, 0, 0, Math.PI * 2)
    ctx.stroke()
    // Tentáculos arqueados em pixel-art
    const sway = Math.round(Math.sin(timeSec * 2.4) * 3)
    ctx.fillStyle = '#581c36'
    ctx.fillRect(sx - 34 + sway, sy - 6, 8, 22)
    ctx.fillRect(sx - 30 + sway, sy - 14, 6, 10)
    ctx.fillRect(sx + 24 - sway, sy - 24, 8, 18)
    ctx.fillStyle = '#9d174d'
    ctx.fillRect(sx - 32 + sway, sy - 4, 4, 16)
    ctx.fillRect(sx + 26 - sway, sy - 22, 4, 14)
    ctx.restore()
  }
}

export function renderBlackLakeDetails(
  ctx: CanvasRenderingContext2D,
  timeSec: number,
  dayNight?: DayNightSnapshot,
): void {
  const isDark = dayNight?.phase === 'night' || dayNight?.phase === 'dusk'
  ctx.save()
  ctx.imageSmoothingEnabled = false

  // 1. Flora e vida aquática nas zonas de água (rochedos, vitórias-régias, cardumes e Lula Gigante)
  drawLakeWildlifeAndFlora(ctx, timeSec, isDark)

  // 2. Margem oeste natural (grama úmida, rochas, juncos e espuma)
  drawWestShoreline(ctx, timeSec)

  // 3. Ponte medieval 2.5D (pilares submersos, runas centrais e balaustradas esculpidas)
  drawBridgeArchitecture(ctx, timeSec)

  // 4. Mirante Octogonal Leste com Rosa-dos-Ventos, Luneta e Farol Arcano
  const overlook = getEastOverlookSprite()
  if (overlook) {
    ctx.drawImage(overlook, 468, -106, overlook.width * 2, overlook.height * 2)
    // Feixe suave do Farol Arcano apontado para a névoa do lago
    ctx.save()
    ctx.globalCompositeOperation = 'lighter'
    const beam = ctx.createRadialGradient(
      BLACK_LAKE_BEACON_POS.x,
      BLACK_LAKE_BEACON_POS.y,
      4,
      BLACK_LAKE_BEACON_POS.x,
      BLACK_LAKE_BEACON_POS.y,
      110,
    )
    beam.addColorStop(0, isDark ? 'rgba(253, 224, 71, 0.36)' : 'rgba(253, 224, 71, 0.16)')
    beam.addColorStop(1, 'rgba(253, 224, 71, 0)')
    ctx.fillStyle = beam
    ctx.fillRect(BLACK_LAKE_BEACON_POS.x - 110, BLACK_LAKE_BEACON_POS.y - 110, 220, 220)
    ctx.restore()
  }

  // 5. Embarcadouro / Píer Sul de madeira envelhecida
  const pier = getWoodenPierSprite()
  if (pier) {
    ctx.drawImage(pier, 236, 112, pier.width * 2, pier.height * 2)
  }

  // 6. 2 Barcos a Remo da Academia atracados ao lado do píer balançando suavemente
  const boat = getRowboatSprite()
  if (boat) {
    for (let i = 0; i < BLACK_LAKE_BOAT_LANTERNS.length; i++) {
      const b = BLACK_LAKE_BOAT_LANTERNS[i]
      const bobY = Math.round(Math.sin(timeSec * 1.8 + b.phase) * 2)
      const bx = b.x - 24
      const by = b.y - 8 + bobY
      // Corda ligando barco à estaca do píer
      ctx.strokeStyle = '#d6b98c'
      ctx.lineWidth = 1.5
      ctx.beginPath()
      ctx.moveTo(b.x, b.y + bobY)
      ctx.lineTo(i === 0 ? 244 : 356, b.y - 4)
      ctx.stroke()
      ctx.drawImage(boat, bx, by, boat.width * 2, boat.height * 2)
    }
  }

  ctx.restore()
}
