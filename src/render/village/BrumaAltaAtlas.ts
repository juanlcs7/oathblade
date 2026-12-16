import {
  BRUMA_ALTA_LAMPS,
  BRUMA_ALTA_WALK_IN_BUILDINGS,
  type WalkInBuildingId,
  type WalkInBuildingZone,
} from '../../core/world/BrumaAltaWorld'
import type { WallCollider } from '../../core/physics/Collision'
import { isPointVisible, isRectVisible, type ViewportBounds } from '../optimization/ViewportCuller'
import {
  renderTavernNorthWall25D,
  renderTavernStaircase25D,
  renderTavernWovenRug,
} from './TavernFurnitureAtlas'

const spriteCache = new Map<string, HTMLCanvasElement | null>()
const roofAlphaState = new Map<WalkInBuildingId, number>()

function getCached(
  key: string,
  w: number,
  h: number,
  draw: (ctx: CanvasRenderingContext2D) => void,
): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null
  if (spriteCache.has(key)) return spriteCache.get(key) ?? null
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  const ctx = c.getContext('2d')
  if (!ctx) return null
  ctx.imageSmoothingEnabled = false
  draw(ctx)
  spriteCache.set(key, c)
  return c
}

function getSnowyPineSprite(sizeKey: 'lg' | 'md' | 'sm'): HTMLCanvasElement | null {
  return getCached(`bruma_pine_${sizeKey}`, 48, 56, ctx => {
    // Sombra oval na neve
    ctx.fillStyle = 'rgba(7, 13, 24, 0.45)'
    ctx.fillRect(10, 44, 28, 10)
    // Tronco escocês robusto
    ctx.fillStyle = '#291710'
    ctx.fillRect(20, 38, 8, 12)
    ctx.fillStyle = '#4a2a1d'
    ctx.fillRect(22, 39, 4, 10)
    // 3 camadas de galhos verde-pinheiro com neve espessa no topo
    const layers = [
      { y: 26, w: 36, h: 14 },
      { y: 15, w: 28, h: 13 },
      { y: 5, w: 18, h: 12 },
    ]
    for (const l of layers) {
      const lx = Math.round(24 - l.w / 2)
      ctx.fillStyle = '#071c19'
      ctx.fillRect(lx - 1, l.y - 1, l.w + 2, l.h + 2)
      ctx.fillStyle = '#0f3830'
      ctx.fillRect(lx, l.y, l.w, l.h)
      ctx.fillStyle = '#195446'
      ctx.fillRect(lx + 2, l.y + 1, l.w - 4, l.h - 4)
      // Cobertura de neve fresca (hue-shifting azul-gelo -> branco)
      ctx.fillStyle = '#93c5fd'
      ctx.fillRect(lx + 1, l.y, l.w - 2, 5)
      ctx.fillStyle = '#e0f2fe'
      ctx.fillRect(lx + 3, l.y, l.w - 6, 3)
      ctx.fillStyle = '#ffffff'
      ctx.fillRect(lx + 5, l.y, l.w - 10, 2)
    }
  })
}

function getStoneWellSprite(): HTMLCanvasElement | null {
  return getCached('bruma_stone_well', 72, 72, ctx => {
    ctx.fillStyle = 'rgba(7, 13, 24, 0.48)'
    ctx.fillRect(8, 14, 58, 54)
    // Base circular/octogonal de pedra
    ctx.fillStyle = '#0f172a'
    ctx.fillRect(14, 24, 44, 36)
    ctx.fillStyle = '#475569'
    ctx.fillRect(16, 26, 40, 32)
    ctx.fillStyle = '#64748b'
    ctx.fillRect(18, 28, 36, 8)
    // Água profunda no interior do poço
    ctx.fillStyle = '#082f49'
    ctx.fillRect(22, 34, 28, 18)
    ctx.fillStyle = '#38bdf8'
    ctx.fillRect(26, 38, 10, 3)
    // Telhadinho de madeira nevado sobre o poço
    ctx.fillStyle = '#3b2416'
    ctx.fillRect(12, 8, 48, 14)
    ctx.fillStyle = '#e0f2fe'
    ctx.fillRect(14, 8, 44, 6)
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(16, 8, 40, 3)
  })
}

function getHauntedMansionSprite(): HTMLCanvasElement | null {
  return getCached('bruma_haunted_mansion', 170, 105, ctx => {
    ctx.fillStyle = 'rgba(4, 6, 14, 0.65)'
    ctx.fillRect(6, 14, 160, 88)
    // Corpo principal em pedra sombria
    ctx.fillStyle = '#0b0f19'
    ctx.fillRect(8, 10, 154, 86)
    ctx.fillStyle = '#1e293b'
    ctx.fillRect(12, 14, 146, 78)
    // Telhado íngreme com torres inclinadas
    ctx.fillStyle = '#0f172a'
    ctx.fillRect(6, 6, 158, 34)
    ctx.fillStyle = '#334155'
    ctx.fillRect(10, 10, 150, 26)
    ctx.fillStyle = 'rgba(226, 232, 240, 0.4)'
    ctx.fillRect(14, 10, 142, 6)
    // Janelas com tábuas pregadas & brilho violeta fantasmagórico
    for (const wx of [28, 76, 124]) {
      ctx.fillStyle = '#090d16'
      ctx.fillRect(wx, 48, 20, 28)
      ctx.fillStyle = '#581c87'
      ctx.fillRect(wx + 2, 50, 16, 24)
      ctx.fillStyle = '#a855f7'
      ctx.fillRect(wx + 5, 56, 10, 6)
      // Tábuas cruzadas
      ctx.fillStyle = '#451a03'
      ctx.fillRect(wx - 2, 54, 24, 4)
      ctx.fillRect(wx - 2, 66, 24, 4)
    }
  })
}

/** Renderiza os colliders de Bruma-Alta com Frustum Culling automático */
export function renderBrumaAltaCollider(
  ctx: CanvasRenderingContext2D,
  wall: WallCollider,
  viewportBounds: ViewportBounds,
): boolean {
  const { x, y, width, height } = wall.bounds
  if (!isRectVisible(viewportBounds, x, y, width, height, 64)) {
    return true // Culled fora da câmera!
  }

  ctx.save()
  ctx.imageSmoothingEnabled = false
  if (wall.tag?.startsWith('bruma_pine_')) {
    const key = wall.tag.endsWith('lg') ? 'lg' : wall.tag.endsWith('md') ? 'md' : 'sm'
    const sp = getSnowyPineSprite(key)
    if (sp) ctx.drawImage(sp, Math.round(x - 8), Math.round(y - 16), width + 16, height + 20)
    ctx.restore()
    return true
  }
  if (wall.tag === 'bruma_well') {
    const sp = getStoneWellSprite()
    if (sp) ctx.drawImage(sp, Math.round(x), Math.round(y), width, height)
    ctx.restore()
    return true
  }
  if (wall.tag === 'bruma_haunted_mansion') {
    const sp = getHauntedMansionSprite()
    if (sp) ctx.drawImage(sp, Math.round(x), Math.round(y), width, height)
    ctx.restore()
    return true
  }
  if (wall.tag?.startsWith('bruma_building_wall_')) {
    // Alvenaria de pedra da vila com vigas de carvalho
    ctx.fillStyle = '#0f172a'
    ctx.fillRect(x, y, width, height)
    ctx.fillStyle = '#334155'
    ctx.fillRect(x + 2, y + 2, Math.max(1, width - 4), Math.max(1, height - 4))
    ctx.fillStyle = '#475569'
    ctx.fillRect(x + 2, y + 2, Math.max(1, width - 4), Math.min(4, height - 2))
    ctx.restore()
    return true
  }
  ctx.restore()
  return false
}

function drawHangingSign(ctx: CanvasRenderingContext2D, b: WalkInBuildingZone) {
  const sx =
    b.doorSide === 'south' || b.doorSide === 'north'
      ? b.doorGapStart + b.doorGapWidth + 8
      : b.bounds.x - 28
  const sy =
    b.doorSide === 'south'
      ? b.bounds.y + b.bounds.height + 2
      : b.doorSide === 'north'
        ? b.bounds.y - 24
        : b.doorGapStart - 24

  ctx.fillStyle = '#1c120d'
  ctx.fillRect(sx, sy, 26, 22)
  ctx.fillStyle = '#4a2c1a'
  ctx.fillRect(sx + 2, sy + 2, 22, 18)
  ctx.fillStyle = b.accentColor
  ctx.fillRect(sx + 2, sy + 2, 22, 2)
  // Ícone pixel-art da loja
  if (b.signKind === 'cauldron') {
    ctx.fillStyle = '#0f172a'
    ctx.fillRect(sx + 7, sy + 9, 12, 8)
    ctx.fillStyle = '#f59e0b'
    ctx.fillRect(sx + 9, sy + 6, 8, 3)
  } else if (b.signKind === 'sweets') {
    ctx.fillStyle = '#f472b6'
    ctx.fillRect(sx + 8, sy + 7, 10, 8)
    ctx.fillStyle = '#fef08a'
    ctx.fillRect(sx + 11, sy + 9, 4, 4)
  } else if (b.signKind === 'gear') {
    ctx.fillStyle = '#38bdf8'
    ctx.fillRect(sx + 8, sy + 6, 10, 10)
    ctx.fillStyle = '#0f172a'
    ctx.fillRect(sx + 11, sy + 9, 4, 4)
  } else {
    ctx.fillStyle = '#ef4444'
    ctx.fillRect(sx + 7, sy + 8, 12, 8)
    ctx.fillStyle = '#fef08a'
    ctx.fillRect(sx + 15, sy + 10, 2, 2)
  }
}

export interface Tavern1fTableSpec {
  x: number
  y: number
  w: number
  h: number
  variant: number
}

/** Mesas 2.5D da Taverna dos Três Caldeirões (alinhadas sem sobreposição às cadeiras interativas para Y-Sorting dinâmico) */
export function getTavern1fTables(): Tavern1fTableSpec[] {
  const tavern = BRUMA_ALTA_WALK_IN_BUILDINGS.find(b => b.id === 'three_cauldrons')
  if (!tavern) return []
  const r = tavern.bounds
  return [
    { x: r.x + 148, y: r.y + 178, w: 66, h: 48, variant: 0 }, // Ao lado leste de tavern_seat_1f_a (-420, -420)
    { x: r.x + 240, y: r.y + 178, w: 66, h: 48, variant: 1 }, // Ao lado oeste de tavern_seat_1f_b (-230, -420)
    { x: r.x + 360, y: r.y + 120, w: 64, h: 46, variant: 2 }, // À frente (norte) de tavern_seat_1f_c (-160, -450)
    { x: r.x + 148, y: r.y + 244, w: 62, h: 44, variant: 3 }, // Mesa sudoeste
    { x: r.x + 346, y: r.y + 244, w: 62, h: 44, variant: 4 }, // Mesa sudeste
  ]
}

/**
 * CAMADA 1 & 2 (Piso, Tapetes, Parede Interna Norte & Escada) dos 4 estabelecimentos walk-in.
 * Renderizada DENTRO de renderRoom(), estritamente ANTES de Lareira, Cadeiras, Mesas, NPCs e Jogador.
 */
export function renderBrumaAltaInteriorsBase(
  ctx: CanvasRenderingContext2D,
  viewportBounds: ViewportBounds,
  timeSec: number,
): void {
  ctx.save()
  ctx.imageSmoothingEnabled = false

  for (const b of BRUMA_ALTA_WALK_IN_BUILDINGS) {
    const r = b.bounds
    if (!isRectVisible(viewportBounds, r.x, r.y, r.width, r.height, 140)) continue

    // Porta frontal claramente visível no vão de entrada (camada de piso)
    drawVisibleDoorFrame(ctx, b)

    if (b.id === 'three_cauldrons') {
      // CAMADA 1 — Tapetes celtas tecidos estritamente no piso (nunca cobrem cadeiras ou jogador!)
      renderTavernWovenRug(ctx, r.x + 110, r.y + 165, 290, 128)
      renderTavernWovenRug(ctx, b.doorGapStart - 16, r.y + r.height - 62, 104, 42)
      // CAMADA 2 — Parede interna norte elevada 2.5D (52px) antes do jogador, NPCs e da lareira
      renderTavernNorthWall25D(ctx, r.x + 18, r.y + 18, r.width - 36, timeSec, false)
      // Escada interna de madeira 100% contida dentro da borda interna da parede direita (r.x + r.width - 18 = -78)
      renderTavernStaircase25D(ctx, r.x + r.width - 76, r.y + 24, 56, 44)
    } else if (b.id === 'moon_honey_sweets') {
      // Interior profissional Confeitaria Lua de Mel: piso quadriculado creme e framboesa + vitrines de doces
      for (let py = r.y + 20; py < r.y + r.height - 20; py += 24) {
        for (let px = r.x + 20; px < r.x + r.width - 20; px += 24) {
          ctx.fillStyle = ((px + py) / 24) % 2 === 0 ? '#fef3c7' : '#fbcfe8'
          ctx.globalAlpha = 0.28
          ctx.fillRect(px, py, 24, 24)
        }
      }
      ctx.globalAlpha = 1
      const candyColors = ['#f472b6', '#38bdf8', '#fde047', '#4ade80', '#c084fc']
      for (let i = 0; i < 5; i++) {
        ctx.fillStyle = '#4c1d3d'
        ctx.fillRect(r.x + 32 + i * 48, r.y + 26, 36, 16)
        ctx.fillStyle = candyColors[i]
        ctx.fillRect(r.x + 36 + i * 48, r.y + 28, 12, 10)
        ctx.fillStyle = candyColors[(i + 2) % candyColors.length]
        ctx.fillRect(r.x + 52 + i * 48, r.y + 28, 12, 10)
      }
    } else if (b.id === 'gear_and_rune') {
      // Interior Oficina Engrenagem & Runa: vitrines decorativas com varinhas em veludo, orbes e gemas
      for (const vx of [r.x + 30, r.x + r.width - 102]) {
        ctx.fillStyle = '#0f172a'
        ctx.fillRect(vx, r.y + 34, 72, 26)
        ctx.fillStyle = '#4c1d24'
        ctx.fillRect(vx + 3, r.y + 37, 66, 20)
        ctx.fillStyle = '#d97706'
        ctx.fillRect(vx + 8, r.y + 45, 24, 3)
        ctx.fillStyle = '#38bdf8'
        ctx.fillRect(vx + 44, r.y + 42, 8, 8)
        ctx.fillStyle = '#fef08a'
        ctx.fillRect(vx + 58, r.y + 44, 6, 6)
      }
    } else if (b.id === 'one_eyed_boar') {
      // Interior Javali Caolho: mural de contratos com adagas
      ctx.fillStyle = '#291710'
      ctx.fillRect(r.x + 28, r.y + 28, 86, 24)
      ctx.fillStyle = '#fef3c7'
      ctx.fillRect(r.x + 34, r.y + 32, 16, 14)
      ctx.fillRect(r.x + 58, r.y + 32, 18, 14)
      ctx.fillStyle = '#ef4444'
      ctx.fillRect(r.x + 41, r.y + 34, 3, 3)
      ctx.fillRect(r.x + 65, r.y + 34, 3, 3)
    }
  }

  ctx.restore()
}

/**
 * OVERLAY SUPERIOR (desenhado APÓS entidades Y-sorted):
 * postes, placas penduradas, telhados com Roof-Fade suave, fumaça de chaminés e neve exclusivamente externa.
 */
export function renderBrumaAltaOverlay(
  ctx: CanvasRenderingContext2D,
  viewportBounds: ViewportBounds,
  activeBuildingIds: readonly WalkInBuildingId[],
  timeSec: number,
): void {
  ctx.save()
  ctx.imageSmoothingEnabled = false

  // 1. Postes de ferro forjado com lanternas âmbar (culled por viewport)
  for (const lamp of BRUMA_ALTA_LAMPS) {
    if (!isPointVisible(viewportBounds, lamp.x, lamp.y, 80)) continue
    ctx.fillStyle = '#0f172a'
    ctx.fillRect(lamp.x - 2, lamp.y - 24, 5, 28)
    ctx.fillStyle = '#334155'
    ctx.fillRect(lamp.x - 1, lamp.y - 23, 3, 25)
    ctx.fillStyle = lamp.color
    ctx.fillRect(lamp.x - 4, lamp.y - 28, 9, 7)
    ctx.fillStyle = '#fef08a'
    ctx.fillRect(lamp.x - 2, lamp.y - 26, 5, 3)
  }

  // 2. 4 Fachadas & Telhados 100% Únicos com Roof-Fade suave (1.0 -> 0.12)
  for (const b of BRUMA_ALTA_WALK_IN_BUILDINGS) {
    const r = b.bounds
    if (!isRectVisible(viewportBounds, r.x, r.y, r.width, r.height, 180)) continue

    const isInside = activeBuildingIds.includes(b.id)
    const prevAlpha = roofAlphaState.get(b.id) ?? 1
    const targetAlpha = isInside ? 0.12 : 1
    const nextAlpha = prevAlpha + (targetAlpha - prevAlpha) * 0.14
    roofAlphaState.set(b.id, nextAlpha)

    drawHangingSign(ctx, b)

    ctx.save()
    ctx.globalAlpha = nextAlpha
    ctx.fillStyle = '#0b101d'
    ctx.fillRect(r.x - 8, r.y - 10, r.width + 16, r.height + 14)
    ctx.fillStyle = b.roofColor
    ctx.fillRect(r.x - 4, r.y - 6, r.width + 8, r.height + 6)

    if (b.id === 'three_cauldrons') {
      // Estalagem alpina 2 pavimentos com mansardas iluminadas & neve
      ctx.fillStyle = '#dbeafe'
      ctx.fillRect(r.x - 2, r.y - 4, r.width + 4, 28)
      ctx.fillStyle = '#ffffff'
      ctx.fillRect(r.x + 8, r.y - 2, r.width - 16, 12)
      for (const mx of [r.x + 86, r.x + 220, r.x + 354]) {
        ctx.fillStyle = '#29150b'
        ctx.fillRect(mx, r.y + 44, 44, 34)
        ctx.fillStyle = '#fbbf24'
        ctx.fillRect(mx + 6, r.y + 52, 32, 20)
        ctx.fillStyle = '#fef08a'
        ctx.fillRect(mx + 10, r.y + 56, 24, 10)
      }
    } else if (b.id === 'moon_honey_sweets') {
      // Confeitaria Lua de Mel: telhado verde-menta pastel, creme e toldo listrado framboesa-ouro
      ctx.fillStyle = '#6ee7b7'
      ctx.fillRect(r.x - 2, r.y - 4, r.width + 4, 26)
      ctx.fillStyle = '#fef3c7'
      ctx.fillRect(r.x + 4, r.y + 22, r.width - 8, 12)
      // Toldo listrado framboesa & ouro na fachada sul
      for (let ax = r.x + 8; ax < r.x + r.width - 16; ax += 20) {
        ctx.fillStyle = ((ax - r.x) / 20) % 2 === 0 ? '#be185d' : '#fbbf24'
        ctx.fillRect(ax, r.y + r.height - 26, 18, 22)
      }
    } else if (b.id === 'gear_and_rune') {
      // Oficina Engrenagem & Runa: ardósia azulada, cobre & engrenagens de latão girando na fachada!
      ctx.fillStyle = '#cbd5e1'
      ctx.fillRect(r.x - 2, r.y - 4, r.width + 4, 20)
      ctx.fillStyle = '#d97706'
      ctx.fillRect(r.x + 8, r.y + Math.round(r.height / 2) - 3, r.width - 16, 6)
      // Engrenagens de latão girando
      const gearAngle = timeSec * 1.4
      for (const gx of [r.x + 62, r.x + r.width - 62]) {
        const gy = r.y + 56
        ctx.save()
        ctx.translate(gx, gy)
        ctx.rotate(gearAngle * (gx < 0 ? 1 : -1))
        ctx.fillStyle = '#f59e0b'
        ctx.fillRect(-14, -4, 28, 8)
        ctx.fillRect(-4, -14, 8, 28)
        ctx.fillStyle = '#38bdf8'
        ctx.fillRect(-5, -5, 10, 10)
        ctx.restore()
      }
    } else {
      // Estalagem do Javali Caolho: telhado torto de ardósia escura & veneziana caída
      ctx.fillStyle = '#1e293b'
      ctx.fillRect(r.x + 4, r.y + 8, r.width - 8, r.height - 16)
      ctx.fillStyle = '#cbd5e1'
      ctx.fillRect(r.x + 12, r.y - 2, r.width - 54, 14)
      ctx.fillStyle = '#7f1d1d'
      ctx.fillRect(r.x + 36, r.y + 54, 34, 22)
      ctx.fillStyle = '#f97316'
      ctx.fillRect(r.x + 40, r.y + 58, 26, 12)
    }

    // Chaminé de pedra + fumaça suave (somente se visível com margem 180px)
    const ch = b.chimneyPos
    ctx.fillStyle = '#1e293b'
    ctx.fillRect(ch.x - 10, ch.y - 10, 20, 20)
    ctx.fillStyle = '#475569'
    ctx.fillRect(ch.x - 8, ch.y - 8, 16, 16)
    if (isPointVisible(viewportBounds, ch.x, ch.y, 180)) {
      for (let s = 0; s < 3; s++) {
        const cycle = (timeSec * 0.45 + s * 0.33) % 1
        const sx = Math.round(ch.x + Math.sin(timeSec * 1.4 + s * 2) * 8 + cycle * 12)
        const sy = Math.round(ch.y - 12 - cycle * 38)
        const sz = Math.round(6 + cycle * 10)
        ctx.fillStyle = `rgba(226, 232, 240, ${((1 - cycle) * 0.35 * nextAlpha).toFixed(3)})`
        ctx.fillRect(sx - sz / 2, sy - sz / 2, sz, sz)
      }
    }
    ctx.restore()
  }

  // 3. Flocos de neve leves caindo exclusivamente dentro da viewport e FORA dos interiores walk-in
  const vpW = Math.max(1, viewportBounds.right - viewportBounds.left)
  const vpH = Math.max(1, viewportBounds.bottom - viewportBounds.top)
  ctx.fillStyle = 'rgba(240, 249, 255, 0.72)'
  for (let i = 0; i < 36; i++) {
    const seedX = ((i * 197 + Math.floor(timeSec * 18)) % 1000) / 1000
    const seedY = ((i * 313 + Math.floor(timeSec * 42)) % 1000) / 1000
    const fx = viewportBounds.left + seedX * vpW + Math.sin(timeSec * 1.8 + i) * 14
    const fy = viewportBounds.top + seedY * vpH
    const insideAnyBuilding = BRUMA_ALTA_WALK_IN_BUILDINGS.some(
      b =>
        fx >= b.bounds.x - 6 &&
        fx <= b.bounds.x + b.bounds.width + 6 &&
        fy >= b.bounds.y - 6 &&
        fy <= b.bounds.y + b.bounds.height + 6,
    )
    if (insideAnyBuilding) continue
    const sz = i % 3 === 0 ? 3 : 2
    ctx.fillRect(Math.round(fx), Math.round(fy), sz, sz)
  }

  ctx.restore()
}

function drawVisibleDoorFrame(ctx: CanvasRenderingContext2D, b: WalkInBuildingZone) {
  const r = b.bounds
  ctx.fillStyle = '#1c1008'
  if (b.doorSide === 'south') {
    const dx = b.doorGapStart
    const dy = r.y + r.height - 20
    ctx.fillRect(dx - 4, dy - 2, b.doorGapWidth + 8, 24)
    ctx.fillStyle = b.id === 'moon_honey_sweets' ? '#be185d' : '#78350f'
    ctx.fillRect(dx, dy, b.doorGapWidth, 20)
    // Tapete de boas-vindas & brilho quente saindo pela porta
    ctx.fillStyle = b.accentColor
    ctx.globalAlpha = 0.35
    ctx.fillRect(dx + 4, dy + 16, b.doorGapWidth - 8, 16)
    ctx.globalAlpha = 1
  } else if (b.doorSide === 'north') {
    const dx = b.doorGapStart
    const dy = r.y - 2
    ctx.fillRect(dx - 4, dy, b.doorGapWidth + 8, 22)
    ctx.fillStyle = '#334155'
    ctx.fillRect(dx, dy + 2, b.doorGapWidth, 18)
    ctx.fillStyle = b.accentColor
    ctx.globalAlpha = 0.35
    ctx.fillRect(dx + 4, dy - 14, b.doorGapWidth - 8, 14)
    ctx.globalAlpha = 1
  } else if (b.doorSide === 'west') {
    const dx = r.x - 2
    const dy = b.doorGapStart
    ctx.fillRect(dx, dy - 4, 22, b.doorGapWidth + 8)
    ctx.fillStyle = '#451a03'
    ctx.fillRect(dx + 2, dy, 18, b.doorGapWidth)
    ctx.fillStyle = '#ef4444'
    ctx.globalAlpha = 0.32
    ctx.fillRect(dx - 14, dy + 4, 14, b.doorGapWidth - 8)
    ctx.globalAlpha = 1
  }
}
