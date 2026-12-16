import { ACADEMY_HOUSES, type AcademyHouseId } from '../../core/character/HouseSystem'
import type { InteractiveProp, RoomId, RoomPortal } from '../../core/world/RoomTypes'
import { renderHouseDormitoryHearth } from '../castle/DormitoriesFurnitureAtlas'
import { renderMasterPotionsCauldron } from '../castle/PotionsDungeonFurnitureAtlas'

const propSpriteCache = new Map<string, HTMLCanvasElement>()

function buildCachedPropCanvas(
  key: string,
  width: number,
  height: number,
  drawFn: (ctx: CanvasRenderingContext2D) => void,
): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null
  const cached = propSpriteCache.get(key)
  if (cached) return cached
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  if (!ctx) return null
  ctx.imageSmoothingEnabled = false
  drawFn(ctx)
  propSpriteCache.set(key, canvas)
  return canvas
}

function getHearthSprite(frame: 0 | 1): HTMLCanvasElement | null {
  return buildCachedPropCanvas(`prop_hearth_${frame}`, 28, 17, ctx => {
    // Estrutura de pedra esculpida
    ctx.fillStyle = '#0f172a'
    ctx.fillRect(0, 0, 28, 17)
    ctx.fillStyle = '#475569'
    ctx.fillRect(1, 1, 26, 15)
    ctx.fillStyle = '#64748b'
    ctx.fillRect(2, 1, 24, 2)
    ctx.fillRect(1, 1, 2, 15)
    ctx.fillRect(25, 1, 2, 15)
    // Braseiro interno escuro
    ctx.fillStyle = '#0c151c'
    ctx.fillRect(5, 4, 18, 10)
    // Runas laterais
    ctx.fillStyle = frame === 0 ? '#10b981' : '#22d3ee'
    ctx.fillRect(2, 6, 2, 2)
    ctx.fillRect(24, 6, 2, 2)
    // Chamas ciano/esmeralda animadas
    ctx.fillStyle = frame === 0 ? '#10b981' : '#06b6d4'
    ctx.fillRect(8, 7, 12, 6)
    ctx.fillRect(10, 5, 8, 3)
    ctx.fillRect(frame === 0 ? 11 : 13, 3, 4, 3)
    ctx.fillStyle = frame === 0 ? '#34d399' : '#22d3ee'
    ctx.fillRect(10, 8, 8, 4)
    ctx.fillRect(12, 6, 4, 3)
    ctx.fillStyle = '#a5f3fc'
    ctx.fillRect(12, 9, 4, 3)
  })
}

function getWorkbenchSprite(): HTMLCanvasElement | null {
  return buildCachedPropCanvas('prop_wand_workbench', 54, 28, ctx => {
    // Mesa de artesão pixel-art
    ctx.fillStyle = '#140e0b'
    ctx.fillRect(0, 0, 54, 28)
    ctx.fillStyle = '#6b4630'
    ctx.fillRect(1, 1, 52, 24)
    ctx.fillStyle = '#8b5e3c'
    ctx.fillRect(2, 2, 50, 4)
    ctx.fillStyle = '#4a2f20'
    ctx.fillRect(1, 23, 52, 4)
    // Pano de veludo para varinha
    ctx.fillStyle = '#1e3a5f'
    ctx.fillRect(4, 5, 28, 16)
    ctx.fillStyle = '#38bdf8'
    ctx.fillRect(5, 6, 26, 1)
    // Suporte e varinha sobre a bancada
    ctx.fillStyle = '#d97706'
    ctx.fillRect(9, 13, 2, 4)
    ctx.fillRect(24, 10, 2, 4)
    ctx.fillStyle = '#e0bc86'
    ctx.fillRect(8, 12, 18, 2)
    ctx.fillStyle = '#7dd3fc'
    ctx.fillRect(25, 11, 3, 3)
    // Ferramentas e frascos à direita
    ctx.fillStyle = '#94a3b8'
    ctx.fillRect(36, 7, 12, 2)
    ctx.fillRect(38, 11, 8, 2)
    ctx.fillStyle = '#f59e0b'
    ctx.fillRect(37, 16, 4, 4)
    ctx.fillStyle = '#34d399'
    ctx.fillRect(44, 16, 4, 4)
  })
}

function getBoardSprite(isLadder: boolean): HTMLCanvasElement | null {
  return buildCachedPropCanvas(isLadder ? 'prop_duel_ladder' : 'prop_quest_board', 32, 18, ctx => {
    // Painel de madeira com moldura
    ctx.fillStyle = '#17110d'
    ctx.fillRect(0, 0, 32, 18)
    ctx.fillStyle = '#5c3c29'
    ctx.fillRect(1, 1, 30, 16)
    ctx.fillStyle = '#8b6343'
    ctx.fillRect(2, 2, 28, 2)
    // Pergaminhos pregados
    const papers = [
      { x: 4, y: 5, w: 6, h: 8, bg: '#e8d8b0' },
      { x: 13, y: 4, w: 7, h: 10, bg: '#f3e5c3' },
      { x: 22, y: 5, w: 6, h: 8, bg: '#dfd0a8' },
    ]
    for (const p of papers) {
      ctx.fillStyle = p.bg
      ctx.fillRect(p.x, p.y, p.w, p.h)
      ctx.fillStyle = '#7c5d49'
      ctx.fillRect(p.x + 1, p.y + 2, p.w - 2, 1)
      ctx.fillRect(p.x + 1, p.y + 4, p.w - 2, 1)
      // Selo dourado / carmesim
      ctx.fillStyle = isLadder ? '#dc2626' : '#f59e0b'
      ctx.fillRect(p.x + 2, p.y + p.h - 3, 2, 2)
    }
    // Emblema dourado central no topo
    ctx.fillStyle = '#fbbf24'
    ctx.fillRect(15, 1, 3, 2)
  })
}

function getChestSprite(opened: boolean): HTMLCanvasElement | null {
  return buildCachedPropCanvas(`prop_chest_${opened ? 'open' : 'closed'}`, 26, 15, ctx => {
    ctx.fillStyle = '#120d0a'
    ctx.fillRect(0, 0, 26, 15)
    ctx.fillStyle = '#6b4226'
    ctx.fillRect(1, 1, 24, 13)
    // Faixas de ferro / bronze
    ctx.fillStyle = '#b4905a'
    ctx.fillRect(1, 1, 24, 2)
    ctx.fillRect(4, 1, 2, 13)
    ctx.fillRect(20, 1, 2, 13)
    if (opened) {
      // Tampa recuada + interior escuro com brilho suave
      ctx.fillStyle = '#8b5a36'
      ctx.fillRect(2, 1, 22, 3)
      ctx.fillStyle = '#1a1622'
      ctx.fillRect(3, 4, 20, 7)
      ctx.fillStyle = '#524339'
      ctx.fillRect(6, 6, 14, 3)
    } else {
      // Fechadura dourada brilhante
      ctx.fillStyle = '#8a5836'
      ctx.fillRect(2, 3, 22, 5)
      ctx.fillStyle = '#fbbf24'
      ctx.fillRect(11, 6, 4, 4)
      ctx.fillStyle = '#fef08a'
      ctx.fillRect(12, 7, 2, 2)
    }
  })
}

function getSecretAltarSprite(frame: 0 | 1): HTMLCanvasElement | null {
  return buildCachedPropCanvas(`prop_secret_altar_${frame}`, 28, 18, ctx => {
    // Pedestal rúnico
    ctx.fillStyle = '#0c1415'
    ctx.fillRect(0, 0, 28, 18)
    ctx.fillStyle = '#253c3a'
    ctx.fillRect(1, 1, 26, 16)
    ctx.fillStyle = '#3b5c57'
    ctx.fillRect(2, 2, 24, 14)
    // Espelho arcano central
    ctx.fillStyle = '#0f2926'
    ctx.fillRect(7, 3, 14, 12)
    ctx.fillStyle = frame === 0 ? '#10b981' : '#34d399'
    ctx.fillRect(9, 4, 10, 10)
    ctx.fillStyle = frame === 0 ? '#a7f3d0' : '#fef08a'
    ctx.fillRect(11, 5, 6, 6)
    // Runas douradas nos cantos
    ctx.fillStyle = '#fbbf24'
    ctx.fillRect(3, 3, 2, 2)
    ctx.fillRect(23, 3, 2, 2)
    ctx.fillRect(3, 13, 2, 2)
    ctx.fillRect(23, 13, 2, 2)
  })
}

function getBossAltarSprite(): HTMLCanvasElement | null {
  return buildCachedPropCanvas('prop_boss_altar', 32, 24, ctx => {
    ctx.fillStyle = '#0d101b'
    ctx.fillRect(0, 0, 32, 24)
    ctx.fillStyle = '#28324a'
    ctx.fillRect(1, 1, 30, 22)
    ctx.fillStyle = '#475569'
    ctx.fillRect(2, 2, 28, 2)
    ctx.fillStyle = '#151b2b'
    ctx.fillRect(5, 5, 22, 14)
    ctx.fillStyle = '#a855f7'
    ctx.fillRect(13, 7, 6, 10)
    ctx.fillRect(10, 10, 12, 4)
    ctx.fillStyle = '#e9d5ff'
    ctx.fillRect(15, 11, 2, 2)
  })
}

function getLecternSprite(): HTMLCanvasElement | null {
  return buildCachedPropCanvas('prop_grimoire_lectern', 28, 22, ctx => {
    ctx.fillStyle = '#150f0c'
    ctx.fillRect(0, 0, 28, 22)
    ctx.fillStyle = '#5c3c29'
    ctx.fillRect(1, 1, 26, 20)
    // Páginas abertas do grimório
    ctx.fillStyle = '#efe1bc'
    ctx.fillRect(4, 4, 9, 14)
    ctx.fillStyle = '#d7c69d'
    ctx.fillRect(14, 4, 10, 14)
    ctx.fillStyle = '#7c6e60'
    for (let y = 6; y <= 14; y += 3) {
      ctx.fillRect(6, y, 5, 1)
      ctx.fillRect(16, y, 6, 1)
    }
    // Fita marcadora bordô
    ctx.fillStyle = '#9f1239'
    ctx.fillRect(18, 4, 2, 10)
  })
}

function getHerbologyTableSprite(frame: 0 | 1): HTMLCanvasElement | null {
  return buildCachedPropCanvas(`prop_herbology_table_${frame}`, 54, 26, ctx => {
    // Mesa rústica de herbologia
    ctx.fillStyle = '#140f0a'
    ctx.fillRect(0, 0, 54, 26)
    ctx.fillStyle = '#5c3c26'
    ctx.fillRect(1, 1, 52, 22)
    ctx.fillStyle = '#7c5335'
    ctx.fillRect(2, 2, 50, 4)
    ctx.fillStyle = '#3f2818'
    ctx.fillRect(1, 21, 52, 4)
    // Vasos de barro e mudas bioluminescentes
    const pots = [6, 18, 30]
    for (let i = 0; i < pots.length; i++) {
      const px = pots[i]
      ctx.fillStyle = '#9a3412'
      ctx.fillRect(px, 12, 8, 7)
      ctx.fillStyle = '#c2410c'
      ctx.fillRect(px - 1, 10, 10, 3)
      ctx.fillStyle = '#15803d'
      ctx.fillRect(px + 2, 5, 4, 6)
      ctx.fillStyle = frame === 0 ? '#34d399' : '#6ee7b7'
      ctx.fillRect(px + 1, 4, 2, 3)
      ctx.fillRect(px + 5, 4, 2, 3)
      ctx.fillStyle = i === 1 ? '#fde047' : '#a7f3d0'
      ctx.fillRect(px + 3, 3, 2, 2)
    }
    // Frascos e tesoura de poda à direita
    ctx.fillStyle = '#94a3b8'
    ctx.fillRect(42, 7, 8, 2)
    ctx.fillRect(44, 10, 6, 2)
    ctx.fillStyle = '#10b981'
    ctx.fillRect(43, 14, 4, 5)
    ctx.fillStyle = '#fbbf24'
    ctx.fillRect(48, 15, 3, 4)
  })
}

function getGardenLanternSprite(frame: 0 | 1): HTMLCanvasElement | null {
  return buildCachedPropCanvas(`prop_garden_lantern_${frame}`, 10, 14, ctx => {
    // Poste de ferro forjado
    ctx.fillStyle = '#0f172a'
    ctx.fillRect(4, 6, 2, 8)
    ctx.fillStyle = '#334155'
    ctx.fillRect(3, 12, 4, 2)
    // Cabeça do lampião
    ctx.fillStyle = '#1e293b'
    ctx.fillRect(2, 1, 6, 6)
    ctx.fillStyle = '#475569'
    ctx.fillRect(3, 0, 4, 1)
    // Vidro iluminado
    ctx.fillStyle = frame === 0 ? '#f59e0b' : '#fbbf24'
    ctx.fillRect(3, 2, 4, 4)
    ctx.fillStyle = '#fef08a'
    ctx.fillRect(4, 3, 2, 2)
  })
}

function getBioluminescentPlanterSprite(frame: 0 | 1): HTMLCanvasElement | null {
  return buildCachedPropCanvas(`prop_bio_planter_${frame}`, 20, 20, ctx => {
    // Folhagem densa
    ctx.fillStyle = '#064e3b'
    ctx.fillRect(3, 6, 14, 11)
    ctx.fillStyle = '#047857'
    ctx.fillRect(5, 4, 10, 11)
    ctx.fillStyle = '#10b981'
    ctx.fillRect(4, 8, 4, 4)
    ctx.fillRect(12, 7, 4, 5)
    // Flores bioluminescentes pulsantes
    ctx.fillStyle = frame === 0 ? '#34d399' : '#22d3ee'
    ctx.fillRect(6, 5, 3, 3)
    ctx.fillRect(11, 10, 3, 3)
    ctx.fillStyle = frame === 0 ? '#fde047' : '#a7f3d0'
    ctx.fillRect(7, 6, 1, 1)
    ctx.fillRect(12, 11, 1, 1)
    ctx.fillRect(9, 13, 2, 2)
  })
}

function getPixelTreeSprite(): HTMLCanvasElement | null {
  return buildCachedPropCanvas('outdoor_pixel_tree', 32, 32, ctx => {
    // Tronco central
    ctx.fillStyle = '#3b2416'
    ctx.fillRect(13, 20, 6, 10)
    ctx.fillStyle = '#5c3a23'
    ctx.fillRect(14, 20, 3, 9)
    // Copa frondosa em camadas pixel-art
    ctx.fillStyle = '#0c291c'
    ctx.fillRect(4, 8, 24, 15)
    ctx.fillRect(7, 4, 18, 20)
    ctx.fillStyle = '#14452f'
    ctx.fillRect(6, 7, 20, 13)
    ctx.fillRect(9, 4, 14, 16)
    ctx.fillStyle = '#1e6342'
    ctx.fillRect(8, 6, 14, 9)
    ctx.fillRect(11, 4, 10, 11)
    // Destaques sutis de folhas iluminadas
    ctx.fillStyle = '#2d8a5b'
    ctx.fillRect(10, 6, 5, 3)
    ctx.fillRect(16, 8, 4, 3)
    ctx.fillRect(12, 11, 4, 2)
  })
}

export function drawPixelTree(
  ctx: CanvasRenderingContext2D,
  bounds: { x: number; y: number; width: number; height: number },
): void {
  const { x, y, width, height } = bounds
  const sprite = getPixelTreeSprite()
  ctx.save()
  ctx.fillStyle = 'rgba(5, 10, 12, 0.42)'
  ctx.beginPath()
  ctx.ellipse(x + width / 2, y + height - 6, width * 0.44, height * 0.22, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.imageSmoothingEnabled = false
  if (sprite) {
    ctx.drawImage(sprite, x - 6, y - 14, width + 12, height + 16)
  } else {
    ctx.fillStyle = '#14452f'
    ctx.fillRect(x, y, width, height)
  }
  ctx.restore()
}

export function drawPixelGardenBed(
  ctx: CanvasRenderingContext2D,
  bounds: { x: number; y: number; width: number; height: number },
  isGreenhouse: boolean,
): void {
  const { x, y, width, height } = bounds
  ctx.save()
  // Sombra
  ctx.fillStyle = 'rgba(6, 10, 16, 0.42)'
  ctx.fillRect(x + 3, y + 5, width, height)
  // Moldura de pedra/madeira do canteiro
  ctx.fillStyle = isGreenhouse ? '#5c4033' : '#3b4a42'
  ctx.fillRect(x, y, width, height)
  ctx.strokeStyle = isGreenhouse ? '#8c624a' : '#6b8e7b'
  ctx.lineWidth = 2
  ctx.strokeRect(x + 1, y + 1, width - 2, height - 2)
  // Solo fértil interno
  ctx.fillStyle = '#241a14'
  ctx.fillRect(x + 6, y + 6, width - 12, height - 12)
  // Mudas/folhagens ao longo do canteiro
  const cols = Math.max(2, Math.floor((width - 20) / 28))
  const stepX = (width - 24) / cols
  for (let i = 0; i < cols; i++) {
    const px = Math.round(x + 12 + i * stepX + stepX * 0.25)
    const py = Math.round(y + height * 0.35)
    ctx.fillStyle = isGreenhouse ? '#10b981' : '#22c55e'
    ctx.fillRect(px, py, 12, 10)
    ctx.fillStyle = isGreenhouse ? '#6ee7b7' : '#fde047'
    ctx.fillRect(px + 4, py + 2, 4, 4)
  }
  ctx.restore()
}

function getHouseHourglassesSprite(frame: 0 | 1): HTMLCanvasElement | null {
  return buildCachedPropCanvas(`prop_house_hourglasses_v2_${frame}`, 44, 22, ctx => {
    // Base e moldura ornamentada em ouro velho
    ctx.fillStyle = '#1c120a'
    ctx.fillRect(0, 0, 44, 22)
    ctx.fillStyle = '#78350f'
    ctx.fillRect(1, 1, 42, 20)
    // Cornija superior e pedestal em bronze/ouro
    ctx.fillStyle = '#d97706'
    ctx.fillRect(2, 1, 40, 3)
    ctx.fillRect(2, 18, 40, 3)
    ctx.fillStyle = '#fef08a'
    ctx.fillRect(3, 1, 38, 1)
    ctx.fillRect(3, 18, 38, 1)

    // 4 Ampulhetas gigantes com gemas brilhantes (Rubi, Safira, Esmeralda, Âmbar)
    const gems = [
      { main: '#dc2626', light: '#fca5a5' },
      { main: '#2563eb', light: '#93c5fd' },
      { main: '#10b981', light: '#a7f3d0' },
      { main: '#f59e0b', light: '#fef08a' },
    ]
    for (let i = 0; i < 4; i++) {
      const gx = 3 + i * 10
      // Colunas laterais de ouro velho
      ctx.fillStyle = '#b45309'
      ctx.fillRect(gx - 1, 4, 1, 14)
      ctx.fillRect(gx + 8, 4, 1, 14)
      // Vidro da ampulheta
      ctx.fillStyle = '#0f172a'
      ctx.fillRect(gx, 4, 8, 14)
      ctx.fillStyle = '#334155'
      ctx.fillRect(gx + 1, 5, 6, 12)
      // Pescoço da ampulheta
      ctx.fillStyle = '#78350f'
      ctx.fillRect(gx, 10, 2, 2)
      ctx.fillRect(gx + 6, 10, 2, 2)
      // Gemas no bulbo superior e inferior
      ctx.fillStyle = gems[i].main
      ctx.fillRect(gx + 2, 5, 4, 4)
      ctx.fillRect(gx + 1, frame === 0 ? 13 : 12, 6, frame === 0 ? 4 : 5)
      // Brilho cintilante e gema caindo pelo funil
      ctx.fillStyle = gems[i].light
      ctx.fillRect(gx + 3, 6, 2, 1)
      ctx.fillRect(gx + 3, frame === 0 ? 10 : 11, 2, 1)
      ctx.fillRect(gx + 2, 14, 2, 1)
    }
  })
}

function getCharmsPodiumSprite(frame: 0 | 1): HTMLCanvasElement | null {
  return buildCachedPropCanvas(`prop_charms_podium_v2_${frame}`, 32, 22, ctx => {
    // Pedestal esculpido em carvalho e latão
    ctx.fillStyle = '#140c08'
    ctx.fillRect(1, 2, 30, 19)
    ctx.fillStyle = '#4a2f1e'
    ctx.fillRect(2, 3, 28, 17)
    ctx.fillStyle = '#7c5335'
    ctx.fillRect(3, 4, 26, 4)
    // Frisos de latão/ouro
    ctx.fillStyle = '#d97706'
    ctx.fillRect(2, 3, 28, 2)
    ctx.fillRect(2, 18, 28, 2)
    ctx.fillStyle = '#fbbf24'
    ctx.fillRect(2, 3, 3, 3)
    ctx.fillRect(27, 3, 3, 3)
    ctx.fillRect(2, 17, 3, 3)
    ctx.fillRect(27, 17, 3, 3)
    // Livro encantado aberto com páginas brilhantes
    ctx.fillStyle = '#1e3a8a'
    ctx.fillRect(6, 6, 20, 11)
    ctx.fillStyle = '#f8fafc'
    ctx.fillRect(7, 7, 8, 9)
    ctx.fillRect(17, 7, 8, 9)
    ctx.fillStyle = frame === 0 ? '#38bdf8' : '#7dd3fc'
    ctx.fillRect(9, 9, 4, 1)
    ctx.fillRect(19, 9, 4, 1)
    ctx.fillRect(9, 12, 5, 1)
    ctx.fillRect(18, 12, 5, 1)
  })
}

function getPotionsCauldronSprite(frame: 0 | 1): HTMLCanvasElement | null {
  return buildCachedPropCanvas(`prop_potions_cauldron_${frame}`, 28, 24, ctx => {
    // Base do caldeirão de ferro fundido
    ctx.fillStyle = '#090c10'
    ctx.fillRect(3, 5, 22, 16)
    ctx.fillRect(5, 3, 18, 20)
    ctx.fillStyle = '#1e293b'
    ctx.fillRect(5, 6, 18, 14)
    ctx.fillStyle = '#334155'
    ctx.fillRect(6, 5, 16, 3)
    // Líquido borbulhante esmeralda/ametista
    ctx.fillStyle = frame === 0 ? '#10b981' : '#a855f7'
    ctx.fillRect(8, 7, 12, 7)
    ctx.fillStyle = frame === 0 ? '#6ee7b7' : '#d8b4fe'
    ctx.fillRect(10, 8, 3, 3)
    ctx.fillRect(15, 10, 3, 2)
    // Bolhas subindo
    ctx.fillStyle = '#a7f3d0'
    ctx.fillRect(frame === 0 ? 11 : 14, 3, 2, 2)
    ctx.fillRect(frame === 0 ? 16 : 9, 1, 2, 2)
  })
}

export function drawHouseBanquetTable(
  ctx: CanvasRenderingContext2D,
  bounds: { x: number; y: number; width: number; height: number },
  tag: string,
): void {
  const { x, y, width, height } = bounds
  const paletteMap: Record<string, { cloth: string; trim: string }> = {
    head_table: { cloth: '#3b2454', trim: '#fbbf24' },
    house_table_ignisval: { cloth: '#991b1b', trim: '#f59e0b' },
    house_table_aethelgard: { cloth: '#1d4ed8', trim: '#cbd5e1' },
    house_table_viperion: { cloth: '#047857', trim: '#94a3b8' },
    house_table_terravale: { cloth: '#b45309', trim: '#27272a' },
  }
  const colors = paletteMap[tag] ?? { cloth: '#5c3c29', trim: '#d4a756' }

  ctx.save()
  // Sombra
  ctx.fillStyle = 'rgba(6, 8, 14, 0.5)'
  ctx.fillRect(x + 4, y + 6, width, height)
  // Madeira da mesa
  ctx.fillStyle = '#4a2f1e'
  ctx.fillRect(x, y, width, height)
  ctx.strokeStyle = '#7c5335'
  ctx.lineWidth = 2
  ctx.strokeRect(x + 1, y + 1, width - 2, height - 2)
  // Toalha longa da Casa
  const padX = width > height ? 10 : 12
  const padY = width > height ? 8 : 10
  ctx.fillStyle = colors.cloth
  ctx.fillRect(x + padX, y + padY, width - padX * 2, height - padY * 2)
  ctx.strokeStyle = colors.trim
  ctx.lineWidth = 2
  ctx.strokeRect(x + padX + 2, y + padY + 2, width - (padX + 2) * 2, height - (padY + 2) * 2)
  // Cálices dourados alinhados
  ctx.fillStyle = '#fbbf24'
  if (height > width) {
    for (let gy = y + 28; gy < y + height - 24; gy += 48) {
      ctx.fillRect(x + 20, gy, 8, 8)
      ctx.fillRect(x + width - 28, gy, 8, 8)
    }
  } else {
    for (let gx = x + 36; gx < x + width - 32; gx += 64) {
      ctx.fillRect(gx, y + height / 2 - 4, 8, 8)
    }
  }
  ctx.restore()
}

export function drawClassroomDesk(
  ctx: CanvasRenderingContext2D,
  bounds: { x: number; y: number; width: number; height: number },
): void {
  const { x, y, width, height } = bounds
  ctx.save()
  ctx.fillStyle = 'rgba(6, 8, 14, 0.45)'
  ctx.fillRect(x + 3, y + 5, width, height)
  ctx.fillStyle = '#5c3d28'
  ctx.fillRect(x, y, width, height)
  ctx.fillStyle = '#7c5335'
  ctx.fillRect(x + 2, y + 2, width - 4, 8)
  ctx.strokeStyle = '#2d1c11'
  ctx.lineWidth = 2
  ctx.strokeRect(x + 1, y + 1, width - 2, height - 2)
  // Pergaminhos e tinteiros sobre a carteira
  for (let px = x + 22; px < x + width - 34; px += 58) {
    ctx.fillStyle = '#efe2c0'
    ctx.fillRect(px, y + 12, 22, 16)
    ctx.fillStyle = '#1e293b'
    ctx.fillRect(px + 26, y + 14, 6, 6)
  }
  ctx.restore()
}

export function drawAlchemyBench(
  ctx: CanvasRenderingContext2D,
  bounds: { x: number; y: number; width: number; height: number },
  timeSec: number,
): void {
  const { x, y, width, height } = bounds
  const bubble = Math.floor(timeSec * 3.5) % 2 === 0
  ctx.save()
  ctx.fillStyle = 'rgba(5, 10, 12, 0.5)'
  ctx.fillRect(x + 3, y + 5, width, height)
  ctx.fillStyle = '#2c3a40'
  ctx.fillRect(x, y, width, height)
  ctx.strokeStyle = '#527078'
  ctx.lineWidth = 2
  ctx.strokeRect(x + 1, y + 1, width - 2, height - 2)
  // Caldeirões menores e frascos borbulhantes
  for (let cx = x + 30; cx < x + width - 30; cx += 72) {
    ctx.fillStyle = '#0f172a'
    ctx.beginPath()
    ctx.arc(cx, y + height / 2, 14, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = bubble ? '#10b981' : '#a855f7'
    ctx.beginPath()
    ctx.arc(cx, y + height / 2, 9, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = '#fef08a'
    ctx.fillRect(cx + 22, y + 14, 6, 10)
    ctx.fillStyle = '#38bdf8'
    ctx.fillRect(cx + 32, y + 18, 6, 8)
  }
  ctx.restore()
}

export function drawStairBalustrade(
  ctx: CanvasRenderingContext2D,
  bounds: { x: number; y: number; width: number; height: number },
): void {
  const { x, y, width, height } = bounds
  ctx.save()
  ctx.fillStyle = 'rgba(6, 10, 18, 0.5)'
  ctx.fillRect(x + 4, y + 6, width, height)
  ctx.fillStyle = '#3b4256'
  ctx.fillRect(x, y, width, height)
  ctx.strokeStyle = '#94a3b8'
  ctx.lineWidth = 2
  ctx.strokeRect(x + 1, y + 1, width - 2, height - 2)
  // Degraus internos estilizados
  ctx.fillStyle = '#252a38'
  for (let sy = y + 12; sy < y + height - 10; sy += 16) {
    ctx.fillRect(x + 10, sy, width - 20, 8)
  }
  ctx.restore()
}

function getHousePersonalChestSprite(houseId: AcademyHouseId): HTMLCanvasElement | null {
  const house = ACADEMY_HOUSES[houseId]
  return buildCachedPropCanvas(`prop_house_chest_${houseId}`, 30, 17, ctx => {
    ctx.fillStyle = '#0f0c0a'
    ctx.fillRect(0, 0, 30, 17)
    ctx.fillStyle = '#5c3a23'
    ctx.fillRect(1, 1, 28, 15)
    // Faixas e brasão nas cores da Casa
    ctx.fillStyle = house.primaryColor
    ctx.fillRect(2, 2, 26, 5)
    ctx.fillStyle = house.secondaryColor
    ctx.fillRect(1, 1, 28, 2)
    ctx.fillRect(5, 1, 2, 15)
    ctx.fillRect(23, 1, 2, 15)
    // Fechadura brilhante central
    ctx.fillStyle = '#fbbf24'
    ctx.fillRect(13, 6, 4, 5)
    ctx.fillStyle = '#fef08a'
    ctx.fillRect(14, 7, 2, 2)
  })
}

export function drawCanopyBed(
  ctx: CanvasRenderingContext2D,
  bounds: { x: number; y: number; width: number; height: number },
  houseId: AcademyHouseId,
): void {
  const { x, y, width, height } = bounds
  const house = ACADEMY_HOUSES[houseId]
  ctx.save()
  ctx.fillStyle = 'rgba(6, 8, 14, 0.5)'
  ctx.fillRect(x + 4, y + 6, width, height)
  // Estrutura de madeira da cama
  ctx.fillStyle = '#4a2f1e'
  ctx.fillRect(x, y, width, height)
  // Travesseiro claro
  ctx.fillStyle = '#f1f5f9'
  ctx.fillRect(x + 8, y + 10, 22, height - 20)
  // Cobertor com a cor primária da Casa
  ctx.fillStyle = house.primaryColor
  ctx.fillRect(x + 32, y + 8, width - 40, height - 16)
  // Faixa secundária
  ctx.fillStyle = house.secondaryColor
  ctx.fillRect(x + 36, y + 14, width - 48, 6)
  // 4 Pilares do dossel nos cantos
  ctx.fillStyle = '#7c5335'
  ctx.fillRect(x, y, 8, 8)
  ctx.fillRect(x + width - 8, y, 8, 8)
  ctx.fillRect(x, y + height - 8, 8, 8)
  ctx.fillRect(x + width - 8, y + height - 8, 8, 8)
  ctx.restore()
}

export function drawHouseArmchair(
  ctx: CanvasRenderingContext2D,
  bounds: { x: number; y: number; width: number; height: number },
  houseId: AcademyHouseId,
): void {
  const { x, y, width, height } = bounds
  const house = ACADEMY_HOUSES[houseId]
  ctx.save()
  ctx.fillStyle = 'rgba(6, 8, 14, 0.45)'
  ctx.fillRect(x + 3, y + 5, width, height)
  // Encosto e braços estofados
  ctx.fillStyle = house.primaryColor
  ctx.fillRect(x, y, width, height)
  ctx.fillStyle = '#1e293b'
  ctx.fillRect(x + 10, y + 10, width - 20, height - 18)
  ctx.fillStyle = house.primaryColor
  ctx.fillRect(x + 12, y + 12, width - 24, height - 22)
  ctx.strokeStyle = house.secondaryColor
  ctx.lineWidth = 2
  ctx.strokeRect(x + 2, y + 2, width - 4, height - 4)
  ctx.restore()
}

function getStairPedestalSprite(frame: 0 | 1): HTMLCanvasElement | null {
  return buildCachedPropCanvas(`prop_stair_pedestal_${frame}`, 20, 18, ctx => {
    ctx.fillStyle = '#111827'
    ctx.fillRect(2, 2, 16, 14)
    ctx.fillStyle = '#475569'
    ctx.fillRect(3, 3, 14, 12)
    ctx.fillStyle = '#94a3b8'
    ctx.fillRect(4, 3, 12, 3)
    // Engrenagem / runa dourada pulsante
    ctx.fillStyle = frame === 0 ? '#f59e0b' : '#fde047'
    ctx.fillRect(7, 7, 6, 5)
    ctx.fillStyle = '#fef9c3'
    ctx.fillRect(9, 8, 2, 3)
  })
}

export function drawPixelProp(
  ctx: CanvasRenderingContext2D,
  prop: InteractiveProp,
  state: { secretWallUnlocked: boolean; secretChestOpened: boolean; currentRoomId?: RoomId },
  timeSec: number,
): boolean {
  const { x, y, width, height } = prop.bounds
  const animFrame: 0 | 1 = Math.floor(timeSec * 3.2) % 2 === 0 ? 0 : 1

  let sprite: HTMLCanvasElement | null = null
  switch (prop.kind) {
    case 'fast_travel_hearth':
      if (state.currentRoomId?.startsWith('dormitory_')) {
        renderHouseDormitoryHearth(
          ctx,
          prop.bounds,
          state.currentRoomId.replace('dormitory_', '') as AcademyHouseId,
          timeSec,
        )
        return true
      }
      sprite = getHearthSprite(animFrame)
      break
    case 'wand_bench':
      sprite = getWorkbenchSprite()
      break
    case 'quest_board':
      sprite = getBoardSprite(false)
      break
    case 'duel_ladder':
      sprite = getBoardSprite(true)
      break
    case 'secret_chest':
      sprite = getChestSprite(state.secretChestOpened)
      break
    case 'secret_trial_altar':
      sprite = getSecretAltarSprite(animFrame)
      break
    case 'boss_altar':
      sprite = getBossAltarSprite()
      break
    case 'grimoire_lectern':
      sprite = getLecternSprite()
      break
    case 'herbology_table':
      sprite = getHerbologyTableSprite(animFrame)
      break
    case 'garden_lantern':
      sprite = getGardenLanternSprite(animFrame)
      break
    case 'bioluminescent_planter':
      sprite = getBioluminescentPlanterSprite(animFrame)
      break
    case 'house_hourglasses':
      sprite = getHouseHourglassesSprite(animFrame)
      break
    case 'charms_podium':
      sprite = getCharmsPodiumSprite(animFrame)
      break
    case 'potions_cauldron':
      renderMasterPotionsCauldron(ctx, prop.bounds, timeSec)
      return true
    case 'house_personal_chest':
      sprite = getHousePersonalChestSprite(prop.houseId ?? 'ignisval')
      break
    case 'stair_control_pedestal':
      sprite = getStairPedestalSprite(animFrame)
      break
    default:
      return false
  }

  ctx.save()
  // Sombra oval suave de contato no chão
  ctx.fillStyle = 'rgba(5, 9, 16, 0.44)'
  ctx.beginPath()
  ctx.ellipse(x + width / 2, y + height - 2, width * 0.54, Math.max(7, height * 0.3), 0, 0, Math.PI * 2)
  ctx.fill()

  ctx.imageSmoothingEnabled = false
  if (sprite) {
    ctx.drawImage(sprite, x, y, width, height)
  } else {
    ctx.fillStyle = '#475569'
    ctx.fillRect(x, y, width, height)
  }

  // Brilho animado adicional para lareira, bancada e altar secreto
  if (prop.kind === 'fast_travel_hearth') {
    const cx = x + width / 2
    const cy = y + height / 2
    const glow = ctx.createRadialGradient(cx, cy, 2, cx, cy, 34)
    glow.addColorStop(0, animFrame === 0 ? 'rgba(16, 185, 129, 0.28)' : 'rgba(34, 211, 238, 0.28)')
    glow.addColorStop(1, 'rgba(16, 185, 129, 0)')
    ctx.fillStyle = glow
    ctx.fillRect(cx - 34, cy - 34, 68, 68)
  } else if (prop.kind === 'wand_bench') {
    // Cristal flutuante discreto sobre a bancada
    const floatY = Math.sin(timeSec * 3.5) * 2
    ctx.fillStyle = '#38bdf8'
    ctx.fillRect(Math.round(x + width * 0.48), Math.round(y - 6 + floatY), 4, 6)
    ctx.fillStyle = '#e0f2fe'
    ctx.fillRect(Math.round(x + width * 0.48 + 1), Math.round(y - 4 + floatY), 2, 2)
  } else if (prop.kind === 'house_hourglasses') {
    const cx = x + width / 2
    const cy = y + height / 2
    const glow = ctx.createRadialGradient(cx, cy, 4, cx, cy, 42)
    glow.addColorStop(0, animFrame === 0 ? 'rgba(251, 191, 36, 0.32)' : 'rgba(253, 224, 71, 0.28)')
    glow.addColorStop(1, 'rgba(251, 191, 36, 0)')
    ctx.fillStyle = glow
    ctx.fillRect(cx - 42, cy - 42, 84, 84)
  } else if (prop.kind === 'charms_podium') {
    // Cristal focal azul-celeste pairando acima das páginas do livro encantado
    const cx = Math.round(x + width / 2)
    const cy = Math.round(y + 4 + Math.sin(timeSec * 3.2) * 3)
    const glow = ctx.createRadialGradient(cx, cy, 2, cx, cy, 24)
    glow.addColorStop(0, 'rgba(56, 189, 248, 0.42)')
    glow.addColorStop(1, 'rgba(56, 189, 248, 0)')
    ctx.fillStyle = glow
    ctx.fillRect(cx - 24, cy - 24, 48, 48)
    ctx.fillStyle = '#0284c7'
    ctx.fillRect(cx - 3, cy - 6, 6, 10)
    ctx.fillStyle = '#38bdf8'
    ctx.fillRect(cx - 2, cy - 8, 4, 12)
    ctx.fillStyle = '#e0f2fe'
    ctx.fillRect(cx - 1, cy - 5, 2, 5)
  } else if (prop.kind === 'secret_trial_altar') {
    const cx = x + width / 2
    const cy = y + height / 2
    const glow = ctx.createRadialGradient(cx, cy, 2, cx, cy, 32)
    glow.addColorStop(0, 'rgba(52, 211, 153, 0.26)')
    glow.addColorStop(1, 'rgba(52, 211, 153, 0)')
    ctx.fillStyle = glow
    ctx.fillRect(cx - 32, cy - 32, 64, 64)
  }

  ctx.restore()
  return true
}

function drawCastleGothicArch(
  ctx: CanvasRenderingContext2D,
  pulse: number,
  accentColor: string,
  inward: 1 | -1,
): void {
  ctx.save()
  ctx.scale(1, inward)

  // Sombra projetada da estrutura
  ctx.fillStyle = 'rgba(6, 5, 4, 0.42)'
  ctx.fillRect(-66, -18, 132, 46)

  // Degraus de acesso (voltados para o interior do pátio)
  const steps: [number, number, string][] = [
    [16, 104, '#7a7364'],
    [22, 96, '#8f8877'],
    [28, 88, '#a39a86'],
  ]
  for (const [offset, w, color] of steps) {
    ctx.fillStyle = '#4a463d'
    ctx.fillRect(-w / 2, offset - 1, w, 7)
    ctx.fillStyle = color
    ctx.fillRect(-w / 2, offset - 1, w, 5)
  }

  // Soleira escura (passagem)
  ctx.fillStyle = '#17130f'
  ctx.fillRect(-46, -14, 92, 28)
  ctx.fillStyle = '#2a241b'
  ctx.fillRect(-46, 8, 92, 6)

  // Arco gótico pontiagudo (verga) em pedra
  ctx.fillStyle = '#7a7364'
  ctx.beginPath()
  ctx.moveTo(-54, 6)
  ctx.lineTo(-54, -10)
  ctx.quadraticCurveTo(-46, -26, 0, -32)
  ctx.quadraticCurveTo(46, -26, 54, -10)
  ctx.lineTo(54, 6)
  ctx.lineTo(44, 6)
  ctx.lineTo(44, -8)
  ctx.quadraticCurveTo(38, -18, 0, -24)
  ctx.quadraticCurveTo(-38, -18, -44, -8)
  ctx.lineTo(-44, 6)
  ctx.closePath()
  ctx.fill()
  ctx.fillStyle = '#a39a86'
  ctx.beginPath()
  ctx.moveTo(-50, -8)
  ctx.quadraticCurveTo(-42, -24, 0, -30)
  ctx.quadraticCurveTo(42, -24, 50, -8)
  ctx.lineTo(46, -8)
  ctx.quadraticCurveTo(38, -20, 0, -26)
  ctx.quadraticCurveTo(-38, -20, -46, -8)
  ctx.closePath()
  ctx.fill()

  // Colunas laterais com capitel e base
  for (const px of [-66, 46]) {
    ctx.fillStyle = '#3d392f'
    ctx.fillRect(px, -22, 20, 40)
    ctx.fillStyle = '#8f8877'
    ctx.fillRect(px + 2, -22, 16, 36)
    ctx.fillStyle = '#b8b09a'
    ctx.fillRect(px + 2, -22, 5, 36)
    ctx.fillStyle = '#a39a86'
    ctx.fillRect(px - 2, -24, 24, 6)
    ctx.fillRect(px - 2, 12, 24, 6)
  }

  // Brasão / runa no alto da verga
  const glow = ctx.createRadialGradient(0, -24, 1, 0, -24, 18)
  glow.addColorStop(0, `rgba(251, 191, 36, ${(0.5 * pulse + 0.2).toFixed(3)})`)
  glow.addColorStop(1, 'rgba(251, 191, 36, 0)')
  ctx.fillStyle = glow
  ctx.fillRect(-18, -42, 36, 36)
  ctx.fillStyle = '#4a3a16'
  ctx.fillRect(-6, -32, 12, 12)
  ctx.fillStyle = accentColor
  ctx.globalAlpha = 0.6 + 0.4 * pulse
  ctx.fillRect(-1, -30, 2, 8)
  ctx.fillRect(-4, -27, 8, 2)
  ctx.globalAlpha = 1

  ctx.restore()
}

function drawLibraryGothicPortal(ctx: CanvasRenderingContext2D, pulse: number): void {
  // Sombra suave da soleira
  ctx.fillStyle = 'rgba(6, 4, 3, 0.42)'
  ctx.fillRect(-62, -16, 124, 34)

  // Soleira de pedra quente esculpida
  ctx.fillStyle = '#3f362e'
  ctx.fillRect(-58, -12, 116, 24)
  ctx.fillStyle = '#5c4f44'
  ctx.fillRect(-56, -10, 112, 6)

  // Folhas de porta dupla em carvalho polido encaixadas no batente
  ctx.fillStyle = '#4a2c1d'
  ctx.fillRect(-46, -14, 92, 20)
  ctx.fillStyle = '#6b3f22'
  ctx.fillRect(-44, -12, 42, 16)
  ctx.fillRect(2, -12, 42, 16)
  ctx.fillStyle = '#7c4a2a'
  ctx.fillRect(-42, -11, 38, 4)
  ctx.fillRect(4, -11, 38, 4)
  // Fenda central entre as duas folhas
  ctx.fillStyle = '#1f120b'
  ctx.fillRect(-2, -14, 4, 20)
  // Maçanetas de latão
  ctx.fillStyle = '#f59e0b'
  ctx.fillRect(-8, -5, 4, 4)
  ctx.fillRect(4, -5, 4, 4)
  ctx.fillStyle = '#fef08a'
  ctx.fillRect(-7, -4, 2, 2)
  ctx.fillRect(5, -4, 2, 2)

  // Batentes góticos de pedra esculpida nas extremidades
  for (const px of [-64, 48]) {
    ctx.fillStyle = '#2d1911'
    ctx.fillRect(px, -18, 16, 36)
    ctx.fillStyle = '#6b5f54'
    ctx.fillRect(px + 2, -16, 12, 30)
    ctx.fillStyle = '#9b8d80'
    ctx.fillRect(px + 3, -15, 10, 8)
    ctx.fillStyle = '#b45309'
    ctx.fillRect(px + 2, -6, 12, 2)
    ctx.fillRect(px + 2, 8, 12, 2)
  }

  // Runas suaves no limiar
  const glow = ctx.createRadialGradient(0, 6, 3, 0, 6, 40)
  glow.addColorStop(0, `rgba(251, 191, 36, ${(0.28 * pulse).toFixed(3)})`)
  glow.addColorStop(1, 'rgba(251, 191, 36, 0)')
  ctx.fillStyle = glow
  ctx.fillRect(-44, -10, 88, 28)

  ctx.fillStyle = '#fbbf24'
  ctx.globalAlpha = 0.4 + 0.35 * pulse
  for (const rx of [-28, -14, 14, 28]) ctx.fillRect(rx - 2, 7, 4, 2)
  ctx.fillRect(-4, 6, 8, 4)
  ctx.globalAlpha = 1
}

function drawGreatHallGothicPortal(ctx: CanvasRenderingContext2D, pulse: number): void {
  ctx.imageSmoothingEnabled = false

  // Sombra de projeção da arcada monumental
  ctx.fillStyle = 'rgba(5, 4, 3, 0.48)'
  ctx.fillRect(-66, -18, 132, 38)

  // Soleira de pedra calcária esculpida
  ctx.fillStyle = '#44403c'
  ctx.fillRect(-58, -14, 116, 28)
  ctx.fillStyle = '#78716c'
  ctx.fillRect(-54, -12, 108, 6)

  // Portas duplas de carvalho escuro com ferragens de bronze
  ctx.fillStyle = '#2a180f'
  ctx.fillRect(-46, -14, 92, 22)
  ctx.fillStyle = '#5c3a23'
  ctx.fillRect(-44, -12, 42, 18)
  ctx.fillRect(2, -12, 42, 18)
  // Frisos e tábuas de carvalho
  ctx.fillStyle = '#3b2416'
  for (const dx of [-34, -22, -10, 12, 24, 36]) {
    ctx.fillRect(dx, -12, 2, 18)
  }
  // Ferragens de bronze (dobradiças horizontais + cravos)
  ctx.fillStyle = '#b45309'
  ctx.fillRect(-44, -9, 38, 3)
  ctx.fillRect(6, -9, 38, 3)
  ctx.fillRect(-44, 0, 38, 3)
  ctx.fillRect(6, 0, 38, 3)
  // Argolas de bronze centrais
  ctx.fillStyle = '#fbbf24'
  ctx.fillRect(-9, -6, 5, 5)
  ctx.fillRect(4, -6, 5, 5)
  ctx.fillStyle = '#fef08a'
  ctx.fillRect(-8, -5, 2, 2)
  ctx.fillRect(5, -5, 2, 2)

  // Batentes monumentais de pedra talhada com capitéis dourados
  for (const px of [-64, 48]) {
    ctx.fillStyle = '#1c1917'
    ctx.fillRect(px, -18, 16, 36)
    ctx.fillStyle = '#57534e'
    ctx.fillRect(px + 2, -16, 12, 32)
    ctx.fillStyle = '#a8a29e'
    ctx.fillRect(px + 3, -15, 10, 7)
    ctx.fillStyle = '#d97706'
    ctx.fillRect(px + 2, -7, 12, 3)
    ctx.fillRect(px + 2, 10, 12, 2)
  }

  // Halo dourado suave na soleira
  const glow = ctx.createRadialGradient(0, 6, 3, 0, 6, 44)
  glow.addColorStop(0, `rgba(251, 191, 36, ${(0.28 * pulse).toFixed(3)})`)
  glow.addColorStop(1, 'rgba(251, 191, 36, 0)')
  ctx.fillStyle = glow
  ctx.fillRect(-46, -10, 92, 30)
}

function drawCharmsGothicPortal(ctx: CanvasRenderingContext2D, pulse: number): void {
  ctx.imageSmoothingEnabled = false

  // Sombra da arcada
  ctx.fillStyle = 'rgba(5, 8, 16, 0.46)'
  ctx.fillRect(-66, -18, 132, 38)

  // Soleira de pedra esculpida
  ctx.fillStyle = '#3b3742'
  ctx.fillRect(-58, -14, 116, 28)
  ctx.fillStyle = '#6b6475'
  ctx.fillRect(-54, -12, 108, 6)

  // Batente e portas de carvalho com ferragens de latão
  ctx.fillStyle = '#2a180f'
  ctx.fillRect(-46, -14, 92, 22)
  ctx.fillStyle = '#5c3a23'
  ctx.fillRect(-44, -12, 42, 18)
  ctx.fillRect(2, -12, 42, 18)
  ctx.fillStyle = '#d97706'
  ctx.fillRect(-44, -8, 38, 2)
  ctx.fillRect(6, -8, 38, 2)
  ctx.fillRect(-44, 1, 38, 2)
  ctx.fillRect(6, 1, 38, 2)
  ctx.fillStyle = '#fbbf24'
  ctx.fillRect(-8, -5, 4, 4)
  ctx.fillRect(4, -5, 4, 4)

  // Pilares de pedra esculpida nas extremidades
  for (const px of [-64, 48]) {
    ctx.fillStyle = '#1e1b24'
    ctx.fillRect(px, -18, 16, 36)
    ctx.fillStyle = '#524b5c'
    ctx.fillRect(px + 2, -16, 12, 32)
    ctx.fillStyle = '#8b8299'
    ctx.fillRect(px + 3, -15, 10, 7)
    ctx.fillStyle = '#d97706'
    ctx.fillRect(px + 2, -6, 12, 2)
    ctx.fillRect(px + 2, 10, 12, 2)
  }

  // Runa azul suave no limiar
  const glow = ctx.createRadialGradient(0, 6, 3, 0, 6, 44)
  glow.addColorStop(0, `rgba(56, 189, 248, ${(0.34 * pulse).toFixed(3)})`)
  glow.addColorStop(1, 'rgba(56, 189, 248, 0)')
  ctx.fillStyle = glow
  ctx.fillRect(-46, -10, 92, 30)

  ctx.fillStyle = '#38bdf8'
  ctx.globalAlpha = 0.55 + 0.35 * pulse
  ctx.fillRect(-16, 6, 32, 3)
  ctx.fillRect(-4, 4, 8, 7)
  ctx.fillStyle = '#e0f2fe'
  ctx.fillRect(-2, 6, 4, 3)
  ctx.globalAlpha = 1
}

function drawGroundsThemedPortal(
  ctx: CanvasRenderingContext2D,
  portalId: string,
  pulse: number,
): void {
  ctx.imageSmoothingEnabled = false

  if (portalId === 'north') {
    // Portão Principal do Castelo: duas torres baixas de pedra, grade de ferro forjado aberta e braseiros acesos
    ctx.fillStyle = 'rgba(5, 8, 12, 0.48)'
    ctx.fillRect(-74, -20, 148, 42)

    // Soleira de pedra do portão
    ctx.fillStyle = '#47423c'
    ctx.fillRect(-56, -12, 112, 26)
    ctx.fillStyle = '#78716c'
    ctx.fillRect(-52, -10, 104, 8)

    // Folhas abertas da grade de ferro forjado nas laterais
    ctx.fillStyle = '#1e293b'
    ctx.fillRect(-50, -14, 14, 24)
    ctx.fillRect(36, -14, 14, 24)
    ctx.fillStyle = '#475569'
    for (const gx of [-48, -42, 38, 44]) {
      ctx.fillRect(gx, -14, 2, 24)
    }

    // Duas torres baixas de pedra com ameias e braseiros acesos
    for (const tx of [-72, 48]) {
      ctx.fillStyle = '#292524'
      ctx.fillRect(tx, -22, 24, 40)
      ctx.fillStyle = '#57534e'
      ctx.fillRect(tx + 2, -20, 20, 36)
      ctx.fillStyle = '#8b8377'
      ctx.fillRect(tx + 2, -20, 6, 8)
      ctx.fillRect(tx + 14, -20, 6, 8)
      // Braseiro aceso no topo/frente
      ctx.fillStyle = '#1c1917'
      ctx.fillRect(tx + 6, 4, 12, 10)
      ctx.fillStyle = '#f97316'
      ctx.fillRect(tx + 8, 5, 8, 7)
      ctx.fillStyle = '#fef08a'
      ctx.fillRect(tx + 10, 6, 4, 4)
    }
    return
  }

  if (portalId === 'east') {
    // Arco de Pedra da Trilha do Lago com lanternas penduradas e pedras costeiras
    ctx.fillStyle = 'rgba(5, 10, 14, 0.44)'
    ctx.fillRect(-66, -18, 132, 38)
    ctx.fillStyle = '#475569'
    ctx.fillRect(-54, -12, 108, 24)
    ctx.fillStyle = '#64748b'
    ctx.fillRect(-50, -10, 100, 6)
    // Pedras costeiras e pilares de arco com lanternas douradas
    for (const px of [-64, 48]) {
      ctx.fillStyle = '#1e293b'
      ctx.fillRect(px, -16, 16, 32)
      ctx.fillStyle = '#64748b'
      ctx.fillRect(px + 2, -14, 12, 28)
      ctx.fillStyle = '#94a3b8'
      ctx.fillRect(px + 3, -13, 10, 6)
      // Lanterna pendurada
      ctx.fillStyle = '#f59e0b'
      ctx.fillRect(px + 5, 2, 6, 7)
      ctx.fillStyle = '#fef08a'
      ctx.fillRect(px + 6, 3, 4, 4)
    }
    const glow = ctx.createRadialGradient(0, 0, 4, 0, 0, 40)
    glow.addColorStop(0, `rgba(125, 211, 252, ${(0.28 * pulse).toFixed(3)})`)
    glow.addColorStop(1, 'rgba(125, 211, 252, 0)')
    ctx.fillStyle = glow
    ctx.fillRect(-44, -14, 88, 28)
    return
  }

  // west: Arco Treliçado de Ferro e Vidro coberto de hera e flores levando às Estufas
  ctx.fillStyle = 'rgba(5, 12, 8, 0.42)'
  ctx.fillRect(-66, -18, 132, 38)
  ctx.fillStyle = '#3f5241'
  ctx.fillRect(-54, -12, 108, 24)
  ctx.fillStyle = '#6b7280'
  ctx.fillRect(-50, -10, 100, 6)
  for (const px of [-64, 48]) {
    ctx.fillStyle = '#1e3a34'
    ctx.fillRect(px, -16, 16, 32)
    ctx.fillStyle = '#6ee7b7'
    ctx.fillRect(px + 4, -12, 8, 24)
    ctx.fillStyle = '#15803d'
    ctx.fillRect(px + 1, -14, 5, 16)
    ctx.fillRect(px + 10, -4, 5, 16)
    ctx.fillStyle = '#f472b6'
    ctx.fillRect(px + 2, -10, 3, 3)
    ctx.fillStyle = '#fde047'
    ctx.fillRect(px + 11, 2, 3, 3)
  }
  const glow = ctx.createRadialGradient(0, 0, 4, 0, 0, 40)
  glow.addColorStop(0, `rgba(52, 211, 153, ${(0.3 * pulse).toFixed(3)})`)
  glow.addColorStop(1, 'rgba(52, 211, 153, 0)')
  ctx.fillStyle = glow
  ctx.fillRect(-44, -14, 88, 28)
}

function drawBlackLakeWestPortal(ctx: CanvasRenderingContext2D, pulse: number): void {
  ctx.imageSmoothingEnabled = false

  // Sombra da arcada costeira
  ctx.fillStyle = 'rgba(4, 10, 18, 0.48)'
  ctx.fillRect(-68, -18, 136, 38)

  // Soleira de pedra calcária antiga com musgo
  ctx.fillStyle = '#3a3835'
  ctx.fillRect(-56, -12, 112, 26)
  ctx.fillStyle = '#57534e'
  ctx.fillRect(-52, -10, 104, 7)
  ctx.fillStyle = '#47593a'
  ctx.fillRect(-46, -12, 16, 4)
  ctx.fillRect(28, 10, 18, 4)

  // Folhas abertas do portão de ferro forjado
  ctx.fillStyle = '#1e293b'
  ctx.fillRect(-48, -13, 12, 22)
  ctx.fillRect(36, -13, 12, 22)
  ctx.fillStyle = '#475569'
  ctx.fillRect(-45, -13, 2, 22)
  ctx.fillRect(-40, -13, 2, 22)
  ctx.fillRect(39, -13, 2, 22)
  ctx.fillRect(44, -13, 2, 22)

  // Pilares de pedra musgosa + lanternas laterais acesas
  for (const px of [-66, 50]) {
    ctx.fillStyle = '#252320'
    ctx.fillRect(px, -18, 16, 34)
    ctx.fillStyle = '#57534e'
    ctx.fillRect(px + 2, -16, 12, 30)
    ctx.fillStyle = '#47593a'
    ctx.fillRect(px + 2, -16, 12, 6)
    // Lanterna lateral quente
    ctx.fillStyle = '#d97706'
    ctx.fillRect(px + 4, 2, 8, 8)
    ctx.fillStyle = '#fef08a'
    ctx.fillRect(px + 6, 4, 4, 4)
  }

  // Halo dourado suave na passagem
  const glow = ctx.createRadialGradient(0, 2, 4, 0, 2, 42)
  glow.addColorStop(0, `rgba(251, 191, 36, ${(0.26 * pulse).toFixed(3)})`)
  glow.addColorStop(1, 'rgba(251, 191, 36, 0)')
  ctx.fillStyle = glow
  ctx.fillRect(-44, -12, 88, 28)
}

function drawGrandStaircaseGothicPortal(ctx: CanvasRenderingContext2D, pulse: number) {
  ctx.imageSmoothingEnabled = false
  // Sombra de soleira
  ctx.fillStyle = 'rgba(6, 10, 18, 0.5)'
  ctx.fillRect(-64, -17, 128, 34)
  // Soleira de mármore e ardósia
  ctx.fillStyle = '#292524'
  ctx.fillRect(-60, -14, 120, 28)
  ctx.fillStyle = '#57534e'
  ctx.fillRect(-56, -11, 112, 22)
  // Batentes de carvalho escuro com ferragens de bronze
  ctx.fillStyle = '#3b2416'
  ctx.fillRect(-50, -12, 100, 10)
  ctx.fillStyle = '#5c3822'
  ctx.fillRect(-48, -10, 96, 6)
  ctx.fillStyle = '#b45309'
  ctx.fillRect(-44, -8, 12, 2)
  ctx.fillRect(32, -8, 12, 2)
  // Colunas góticas laterais esculpidas
  for (const px of [-64, 50]) {
    ctx.fillStyle = '#1c1917'
    ctx.fillRect(px, -18, 14, 36)
    ctx.fillStyle = '#78716c'
    ctx.fillRect(px + 2, -16, 10, 32)
    ctx.fillStyle = '#d6cab5'
    ctx.fillRect(px + 3, -15, 4, 28)
    ctx.fillStyle = '#d97706'
    ctx.fillRect(px + 2, -16, 10, 3)
    ctx.fillRect(px + 2, 12, 10, 3)
  }
  // Brasão / placa dourada discreta no centro da verga
  ctx.fillStyle = '#78350f'
  ctx.fillRect(-12, -16, 24, 10)
  ctx.fillStyle = '#f59e0b'
  ctx.fillRect(-10, -14, 20, 6)
  ctx.fillStyle = '#fef3c7'
  ctx.fillRect(-4, -13, 8, 4)

  // Halo dourado suave na soleira
  const glow = ctx.createRadialGradient(0, 2, 4, 0, 2, 46)
  glow.addColorStop(0, `rgba(251, 191, 36, ${(0.24 * pulse).toFixed(3)})`)
  glow.addColorStop(1, 'rgba(251, 191, 36, 0)')
  ctx.fillStyle = glow
  ctx.fillRect(-48, -12, 96, 26)
}

function drawDuelingClubTriumphalPortal(ctx: CanvasRenderingContext2D, pulse: number) {
  ctx.imageSmoothingEnabled = false
  // Sombra da soleira monumental
  ctx.fillStyle = 'rgba(6, 10, 18, 0.55)'
  ctx.fillRect(-66, -18, 132, 36)
  // Soleira de pedra polida e carvalho
  ctx.fillStyle = '#292524'
  ctx.fillRect(-62, -14, 124, 28)
  ctx.fillStyle = '#57534e'
  ctx.fillRect(-58, -11, 116, 22)
  // Batente em arco triunfal de pedra e bronze
  ctx.fillStyle = '#3b2416'
  ctx.fillRect(-50, -12, 100, 10)
  ctx.fillStyle = '#b45309'
  ctx.fillRect(-52, -13, 104, 3)
  ctx.fillStyle = '#fbbf24'
  ctx.fillRect(-48, -12, 96, 1)
  // Colunas triunfais laterais em pedra e bronze
  for (const px of [-66, 50]) {
    ctx.fillStyle = '#1c1917'
    ctx.fillRect(px, -19, 16, 38)
    ctx.fillStyle = '#78716c'
    ctx.fillRect(px + 2, -17, 12, 34)
    ctx.fillStyle = '#d6cab5'
    ctx.fillRect(px + 3, -15, 4, 30)
    ctx.fillStyle = '#d97706'
    ctx.fillRect(px + 2, -17, 12, 4)
    ctx.fillRect(px + 2, 13, 12, 4)
  }
  // Brasão de varinhas cruzadas na verga
  ctx.fillStyle = '#451a03'
  ctx.fillRect(-15, -18, 30, 13)
  ctx.fillStyle = '#d97706'
  ctx.fillRect(-13, -16, 26, 9)
  ctx.fillStyle = '#1e293b'
  ctx.fillRect(-11, -14, 22, 5)
  // Varinhas cruzadas em ouro claro
  ctx.fillStyle = '#fde047'
  ctx.fillRect(-6, -14, 3, 2)
  ctx.fillRect(-3, -13, 3, 2)
  ctx.fillRect(0, -12, 3, 2)
  ctx.fillRect(3, -11, 3, 2)
  ctx.fillRect(3, -14, 3, 2)
  ctx.fillRect(0, -13, 3, 2)
  ctx.fillRect(-3, -12, 3, 2)
  ctx.fillRect(-6, -11, 3, 2)

  // Brilho dourado suave na soleira
  const glow = ctx.createRadialGradient(0, 2, 4, 0, 2, 48)
  glow.addColorStop(0, `rgba(251, 191, 36, ${(0.28 * pulse).toFixed(3)})`)
  glow.addColorStop(1, 'rgba(251, 191, 36, 0)')
  ctx.fillStyle = glow
  ctx.fillRect(-48, -12, 96, 26)
}

function drawPotionsDungeonPortal(ctx: CanvasRenderingContext2D, pulse: number, isNorth: boolean) {
  ctx.imageSmoothingEnabled = false
  // Sombra da soleira subterrânea
  ctx.fillStyle = 'rgba(4, 7, 12, 0.58)'
  ctx.fillRect(-66, -18, 132, 36)
  // Soleira de pedra úmida das masmorras
  ctx.fillStyle = '#1f2937'
  ctx.fillRect(-62, -14, 124, 28)
  ctx.fillStyle = '#374151'
  ctx.fillRect(-58, -11, 116, 22)
  // Grade de ferro erguida na verga superior
  ctx.fillStyle = '#111827'
  ctx.fillRect(-50, -14, 100, 9)
  ctx.fillStyle = '#64748b'
  for (let gx = -44; gx <= 44; gx += 11) {
    ctx.fillRect(gx, -14, 3, 10)
  }
  ctx.fillRect(-50, -10, 100, 2)
  // Colunas laterais de pedra talhada + braseiros de chama esmeralda
  for (const px of [-66, 50]) {
    ctx.fillStyle = '#111827'
    ctx.fillRect(px, -19, 16, 38)
    ctx.fillStyle = '#4b5563'
    ctx.fillRect(px + 2, -17, 12, 34)
    ctx.fillStyle = '#6b7280'
    ctx.fillRect(px + 3, -15, 4, 28)
    if (isNorth) {
      // Braseiro de chama esmeralda
      ctx.fillStyle = '#1e293b'
      ctx.fillRect(px + 3, -6, 10, 10)
      ctx.fillStyle = '#10b981'
      ctx.fillRect(px + 4, -5, 8, 8)
      ctx.fillStyle = '#6ee7b7'
      ctx.fillRect(px + 6, -4, 4, 5)
      ctx.fillStyle = '#ffffff'
      ctx.fillRect(px + 7, -3, 2, 2)
    }
  }
  // Brilho esmeralda suave na soleira
  const glow = ctx.createRadialGradient(0, 2, 4, 0, 2, 48)
  glow.addColorStop(0, `rgba(16, 185, 129, ${(0.28 * pulse).toFixed(3)})`)
  glow.addColorStop(1, 'rgba(16, 185, 129, 0)')
  ctx.fillStyle = glow
  ctx.fillRect(-48, -12, 96, 26)
}

function drawDormitoryThemedPortal(ctx: CanvasRenderingContext2D, houseId: AcademyHouseId, pulse: number) {
  ctx.imageSmoothingEnabled = false
  // Sombra de contato da soleira
  ctx.fillStyle = 'rgba(4, 6, 14, 0.56)'
  ctx.fillRect(-66, -17, 132, 34)

  if (houseId === 'ignisval') {
    // Arco gótico rubi-ouro em pedra quente e cedro
    ctx.fillStyle = '#291512'
    ctx.fillRect(-62, -14, 124, 28)
    ctx.fillStyle = '#5c2b20'
    ctx.fillRect(-58, -11, 116, 22)
    // Tapeçaria carmesim com borda dourada na verga
    ctx.fillStyle = '#991b1b'
    ctx.fillRect(-52, -14, 104, 9)
    ctx.fillStyle = '#f59e0b'
    ctx.fillRect(-52, -14, 104, 2)
    ctx.fillRect(-52, -6, 104, 2)
    // Pilares de pedra talhada & ouro
    for (const px of [-66, 50]) {
      ctx.fillStyle = '#1c0f0e'
      ctx.fillRect(px, -18, 16, 36)
      ctx.fillStyle = '#78350f'
      ctx.fillRect(px + 2, -16, 12, 32)
      ctx.fillStyle = '#fbbf24'
      ctx.fillRect(px + 2, -16, 12, 3)
      ctx.fillRect(px + 2, 13, 12, 3)
    }
    // Pedra-chave dourada com chama rubi
    ctx.fillStyle = '#1c0f0e'
    ctx.fillRect(-13, -18, 26, 13)
    ctx.fillStyle = '#f59e0b'
    ctx.fillRect(-11, -16, 22, 9)
    ctx.fillStyle = '#dc2626'
    ctx.fillRect(-5, -14, 10, 5)
    ctx.fillStyle = '#fef08a'
    ctx.fillRect(-2, -13, 4, 3)
    ctx.fillStyle = '#f59e0b'
    ctx.globalAlpha = 0.24 * pulse
    ctx.fillRect(-46, -8, 92, 18)
    ctx.globalAlpha = 1
    return
  }

  if (houseId === 'aethelgard') {
    // Arco ogival de mármore meia-noite e bronze estrelado
    ctx.fillStyle = '#0f172a'
    ctx.fillRect(-62, -14, 124, 28)
    ctx.fillStyle = '#334155'
    ctx.fillRect(-58, -11, 116, 22)
    ctx.fillStyle = '#cbd5e1'
    ctx.fillRect(-54, -14, 108, 6)
    ctx.fillStyle = '#1d4ed8'
    ctx.fillRect(-50, -9, 100, 4)
    // Colunas de alabastro & bronze
    for (const px of [-66, 50]) {
      ctx.fillStyle = '#0f172a'
      ctx.fillRect(px, -18, 16, 36)
      ctx.fillStyle = '#94a3b8'
      ctx.fillRect(px + 2, -16, 12, 32)
      ctx.fillStyle = '#e2e8f0'
      ctx.fillRect(px + 3, -15, 4, 30)
      ctx.fillStyle = '#b45309'
      ctx.fillRect(px + 2, -16, 12, 3)
      ctx.fillRect(px + 2, 13, 12, 3)
    }
    // Estrela safira incrustada no topo do arco
    ctx.fillStyle = '#0f172a'
    ctx.fillRect(-12, -18, 24, 13)
    ctx.fillStyle = '#38bdf8'
    ctx.fillRect(-8, -13, 16, 3)
    ctx.fillRect(-2, -16, 4, 9)
    ctx.fillStyle = '#f8fafc'
    ctx.fillRect(-1, -13, 2, 3)
    ctx.fillStyle = '#38bdf8'
    ctx.globalAlpha = 0.24 * pulse
    ctx.fillRect(-46, -8, 92, 18)
    ctx.globalAlpha = 1
    return
  }

  if (houseId === 'viperion') {
    // Portal de pedra negra gótica com serpentes de prata entrelaçadas
    ctx.fillStyle = '#071210'
    ctx.fillRect(-62, -14, 124, 28)
    ctx.fillStyle = '#152926'
    ctx.fillRect(-58, -11, 116, 22)
    ctx.fillStyle = '#064e3b'
    ctx.fillRect(-52, -13, 104, 7)
    ctx.fillStyle = '#10b981'
    ctx.fillRect(-52, -13, 104, 2)
    // Colunas negras com serpentes de prata
    for (const px of [-66, 50]) {
      ctx.fillStyle = '#050d0c'
      ctx.fillRect(px, -18, 16, 36)
      ctx.fillStyle = '#1f3834'
      ctx.fillRect(px + 2, -16, 12, 32)
      // Serpente de prata sinuosa
      ctx.fillStyle = '#cbd5e1'
      ctx.fillRect(px + 5, -13, 6, 5)
      ctx.fillRect(px + 8, -8, 4, 7)
      ctx.fillRect(px + 4, -1, 6, 6)
      ctx.fillRect(px + 7, 5, 5, 7)
      ctx.fillStyle = '#10b981'
      ctx.fillRect(px + 6, -12, 2, 2)
    }
    // Pedra-chave de serpente esmeralda
    ctx.fillStyle = '#050d0c'
    ctx.fillRect(-12, -18, 24, 12)
    ctx.fillStyle = '#94a3b8'
    ctx.fillRect(-10, -16, 20, 8)
    ctx.fillStyle = '#10b981'
    ctx.fillRect(-5, -14, 10, 4)
    ctx.fillStyle = '#10b981'
    ctx.globalAlpha = 0.25 * pulse
    ctx.fillRect(-46, -8, 92, 18)
    ctx.globalAlpha = 1
    return
  }

  // Terravale: Porta redonda de toca em carvalho mel, cobre martelado e trepadeiras
  ctx.fillStyle = '#24160b'
  ctx.fillRect(-60, -15, 120, 30)
  ctx.fillRect(-52, -18, 104, 36)
  ctx.fillStyle = '#6b4223'
  ctx.fillRect(-56, -12, 112, 24)
  ctx.fillRect(-48, -15, 96, 30)
  // Tábuas verticais da porta redonda de madeira
  ctx.fillStyle = '#8c582e'
  for (let tx = -42; tx <= 34; tx += 12) {
    ctx.fillRect(tx, -12, 8, 24)
  }
  // Aro de cobre martelado com rebites
  ctx.fillStyle = '#d97706'
  ctx.fillRect(-54, -14, 108, 3)
  ctx.fillRect(-54, 11, 108, 3)
  ctx.fillStyle = '#fef08a'
  for (const rx of [-44, -22, 0, 22, 44]) {
    ctx.fillRect(rx - 1, -13, 2, 2)
    ctx.fillRect(rx - 1, 11, 2, 2)
  }
  // Folhagens/trepadeiras nos cantos da porta de toca
  for (const lx of [-62, 50]) {
    ctx.fillStyle = '#15803d'
    ctx.fillRect(lx, -14, 12, 14)
    ctx.fillStyle = '#4ade80'
    ctx.fillRect(lx + 2, -12, 6, 8)
  }
  // Maçaneta central de cobre dourado
  ctx.fillStyle = '#f59e0b'
  ctx.fillRect(-6, -4, 12, 8)
  ctx.fillStyle = '#fef08a'
  ctx.fillRect(-3, -2, 6, 4)
  ctx.fillStyle = '#fbbf24'
  ctx.globalAlpha = 0.22 * pulse
  ctx.fillRect(-44, -8, 88, 16)
  ctx.globalAlpha = 1
}

export function drawDirectionalPortal(
  ctx: CanvasRenderingContext2D,
  portal: RoomPortal,
  accentColor: string,
  zoom: number,
  timeSec: number,
  wizardPosition?: { x: number; y: number },
  roomId?: RoomId,
): void {
  const { x, y, width, height } = portal.bounds
  const cx = x + width / 2
  const cy = y + height / 2
  const pulse = 0.45 + 0.3 * Math.sin(timeSec * 2.6)

  ctx.save()
  ctx.translate(cx, cy)

  // Tapete rúnico no piso + arco de pedra 2.5D integrado ao cenário
  ctx.save()
  if (height > width) ctx.rotate(Math.PI / 2)

  if (roomId === 'library' && portal.id === 'east') {
    drawLibraryGothicPortal(ctx, pulse)
  } else if (roomId === 'great_hall') {
    drawGreatHallGothicPortal(ctx, pulse)
  } else if (roomId === 'charms_classroom') {
    drawCharmsGothicPortal(ctx, pulse)
  } else if (roomId === 'castle_grounds') {
    drawGroundsThemedPortal(ctx, portal.id, pulse)
  } else if (roomId === 'black_lake_bridge') {
    drawBlackLakeWestPortal(ctx, pulse)
  } else if (roomId === 'grand_staircase') {
    drawGrandStaircaseGothicPortal(ctx, pulse)
  } else if (roomId === 'dueling_club') {
    drawDuelingClubTriumphalPortal(ctx, pulse)
  } else if (roomId === 'potions_dungeon') {
    drawPotionsDungeonPortal(ctx, pulse, portal.id === 'north')
  } else if (roomId?.startsWith('dormitory_')) {
    drawDormitoryThemedPortal(ctx, roomId.replace('dormitory_', '') as AcademyHouseId, pulse)
  } else if (portal.id === 'tavern_stairs_up' || portal.id === 'tavern_stairs_down') {
    // Escada interna da Taverna: apenas brilho dourado sutil contido nos limites dos degraus (sem arco cinza vazando)
    ctx.fillStyle = `rgba(251, 191, 36, ${(0.14 + pulse * 0.14).toFixed(3)})`
    ctx.fillRect(-Math.round(width * 0.42), -Math.round(height * 0.36), Math.round(width * 0.84), Math.round(height * 0.72))
    ctx.fillStyle = '#fef08a'
    const dir = portal.id === 'tavern_stairs_up' ? -1 : 1
    ctx.fillRect(-3, dir * 2, 6, 2)
    ctx.fillRect(-2, dir * 4, 4, 2)
  } else if (roomId === 'central_courtyard') {
    const horizontal = width >= height
    const inward: 1 | -1 = horizontal ? (cy < 0 ? 1 : -1) : cx > 0 ? 1 : -1
    drawCastleGothicArch(ctx, pulse, accentColor, inward)
  } else {
    // Sombra suave da passagem
    ctx.fillStyle = 'rgba(6, 10, 18, 0.35)'
    ctx.fillRect(-56, -15, 112, 32)

    // Laje de soleira de pedra esculpida
    ctx.fillStyle = '#374151'
    ctx.fillRect(-54, -12, 108, 24)
    ctx.fillStyle = '#4b5563'
    ctx.fillRect(-52, -10, 104, 8)

    // Pilares de pedra 2.5D nas extremidades do arco
    for (const px of [-62, 50]) {
      ctx.fillStyle = '#1f2937'
      ctx.fillRect(px, -16, 12, 32)
      ctx.fillStyle = '#64748b'
      ctx.fillRect(px + 1, -15, 10, 12)
      ctx.fillStyle = '#94a3b8'
      ctx.fillRect(px + 2, -14, 8, 3)
    }

    // Brilho suave de runas embutidas no piso (sem wireframe ciano)
    const glow = ctx.createRadialGradient(0, 0, 4, 0, 0, 44)
    glow.addColorStop(0, `rgba(251, 191, 36, ${(0.24 * pulse).toFixed(3)})`)
    glow.addColorStop(1, 'rgba(251, 191, 36, 0)')
    ctx.fillStyle = glow
    ctx.fillRect(-48, -16, 96, 32)

    // Símbolo rúnico discreto gravado na soleira
    ctx.fillStyle = accentColor
    ctx.globalAlpha = 0.45 + 0.3 * pulse
    ctx.fillRect(-16, -2, 32, 4)
    ctx.fillRect(-4, -6, 8, 12)
  }
  ctx.restore()

  // Plaqueta com o nome do destino exibida apenas quando o jogador se aproxima (< 130px)
  const dist = wizardPosition ? Math.hypot(wizardPosition.x - cx, wizardPosition.y - cy) : 0
  if (dist < 130) {
    const labelOffsetY = height > width ? -height / 2 - 12 : cy < 0 ? height / 2 + 24 : -height / 2 - 14
    ctx.translate(0, labelOffsetY)
    ctx.scale(1 / zoom, 1 / zoom)
    ctx.font = '600 12px system-ui, sans-serif'
    ctx.textAlign = 'center'
    const labelWidth = ctx.measureText(portal.label).width + 18
    ctx.fillStyle = 'rgba(10, 14, 24, 0.88)'
    ctx.beginPath()
    ctx.roundRect(-labelWidth / 2, -16, labelWidth, 22, 6)
    ctx.fill()
    ctx.fillStyle = '#fde68a'
    ctx.fillText(portal.label, 0, -1)
  }
  ctx.restore()
}
