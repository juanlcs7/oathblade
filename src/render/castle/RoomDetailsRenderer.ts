import { ACADEMY_HOUSES, type AcademyHouseId } from '../../core/character/HouseSystem'
import type { DayNightSnapshot } from '../../core/world/DayNightCycleSystem'
import type { RoomDefinition } from '../../core/world/RoomTypes'
import { renderCourtyardScenery } from './CourtyardFurnitureAtlas'
import { renderBlackLakeDetails } from './BlackLakeFurnitureAtlas'
import { renderCharmsClassroomDetails } from './CharmsFurnitureAtlas'
import { renderDormitoryScenery } from './DormitoriesFurnitureAtlas'
import { renderDuelingClubScenery } from './DuelingClubFurnitureAtlas'
import { renderPotionsDungeonScenery } from './PotionsDungeonFurnitureAtlas'
import { renderGreatHallFloorAndDais } from './GreatHallFurnitureAtlas'
import { renderCastleGroundsScenery } from './GroundsFurnitureAtlas'
import { renderTavern2fScenery } from '../village/TavernFurnitureAtlas'
import {
  getArcaneGlobeSprite,
  getArmillarySphereSprite,
  getLecternDaisSprite,
  getLibraryCarpetSprite,
  getRollingLadderSprite,
  getScrollRackSprite,
  getStudyTableSprite,
  getTomePileSprite,
} from './LibraryFurnitureAtlas'
import {
  LIBRARY_FLOATING_BOOKS,
  LIBRARY_LECTERN_CENTER,
  LIBRARY_STUDY_TABLES,
  LIBRARY_TABLE_CANDLE_OFFSET,
  LIBRARY_TABLE_HEIGHT,
  LIBRARY_TABLE_WIDTH,
} from './LibraryLayout'

function drawSprite(
  ctx: CanvasRenderingContext2D,
  sprite: HTMLCanvasElement | null,
  x: number,
  y: number,
  scale = 2,
  flipY = false,
) {
  if (!sprite) return
  const w = sprite.width * scale
  const h = sprite.height * scale
  ctx.save()
  ctx.imageSmoothingEnabled = false
  if (flipY) {
    ctx.translate(0, y + h)
    ctx.scale(1, -1)
    ctx.drawImage(sprite, x, 0, w, h)
  } else {
    ctx.drawImage(sprite, x, y, w, h)
  }
  ctx.restore()
}

function contactShadow(ctx: CanvasRenderingContext2D, cx: number, cy: number, rx: number, ry: number) {
  ctx.fillStyle = 'rgba(6, 4, 3, 0.38)'
  ctx.beginPath()
  ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2)
  ctx.fill()
}

function drawFloatingBook(
  ctx: CanvasRenderingContext2D,
  book: (typeof LIBRARY_FLOATING_BOOKS)[number],
  timeSec: number,
) {
  const bob = Math.sin(timeSec * 2 + book.phase) * 4
  const flap = Math.sin(timeSec * 9 + book.phase)
  const cx = Math.round(book.x)
  const cy = Math.round(book.y + bob)

  // Brilho dourado sutil
  const glow = ctx.createRadialGradient(cx, cy, 2, cx, cy, 26)
  glow.addColorStop(0, 'rgba(251, 191, 36, 0.32)')
  glow.addColorStop(1, 'rgba(251, 191, 36, 0)')
  ctx.fillStyle = glow
  ctx.fillRect(cx - 26, cy - 26, 52, 52)

  // Sombra no ch\u00e3o
  ctx.fillStyle = 'rgba(6, 4, 3, 0.25)'
  ctx.beginPath()
  ctx.ellipse(cx, cy + 20, 9, 3, 0, 0, Math.PI * 2)
  ctx.fill()

  // P\u00e1ginas batendo como asas
  const wing = Math.round(3 + Math.abs(flap) * 6)
  const lift = Math.round(flap * 5)
  ctx.fillStyle = '#f5e6b8'
  ctx.fillRect(cx - 7 - wing, cy - 3 - lift, wing, 6)
  ctx.fillRect(cx + 7, cy - 3 - lift, wing, 6)
  ctx.fillStyle = '#d6b97a'
  ctx.fillRect(cx - 7 - wing, cy - 3 - lift, wing, 1)
  ctx.fillRect(cx + 7, cy - 3 - lift, wing, 1)

  // Capa e lombada
  ctx.fillStyle = book.cover
  ctx.fillRect(cx - 7, cy - 4, 14, 9)
  ctx.fillStyle = 'rgba(255, 255, 255, 0.2)'
  ctx.fillRect(cx - 7, cy - 4, 14, 1)
  ctx.fillStyle = '#fbbf24'
  ctx.fillRect(cx - 1, cy - 4, 2, 9)
  ctx.fillRect(cx - 5, cy - 1, 3, 1)
  ctx.fillRect(cx + 3, cy - 1, 3, 1)

  // Fa\u00edsca encantada
  const sparkle = Math.sin(timeSec * 5 + book.phase)
  if (sparkle > 0.2) {
    ctx.fillStyle = '#fef08a'
    ctx.fillRect(cx + 9 + Math.round(sparkle * 3), cy - 9, 2, 2)
  }
}

function renderLibraryDetails(ctx: CanvasRenderingContext2D, timeSec: number): void {
  // Zona 1: Corredor central \u2014 tapete real, estrado octogonal do Atril do Grim\u00f3rio
  drawSprite(ctx, getLibraryCarpetSprite(), -260, -72)
  contactShadow(ctx, LIBRARY_LECTERN_CENTER.x + 3, LIBRARY_LECTERN_CENTER.y + 36, 46, 7)
  drawSprite(ctx, getLecternDaisSprite(), LIBRARY_LECTERN_CENTER.x - 44, LIBRARY_LECTERN_CENTER.y - 34)

  // Escadas rolantes encostadas nas estantes principais
  contactShadow(ctx, -108, -96, 18, 4)
  drawSprite(ctx, getRollingLadderSprite(), -122, -164)
  contactShadow(ctx, -108, 98, 18, 4)
  drawSprite(ctx, getRollingLadderSprite(), -122, 98, 2, true)

  // Zona 2: Zona de estudo \u2014 4 mesas de carvalho com bancos e candelabros
  const tableSprite = getStudyTableSprite()
  for (const table of LIBRARY_STUDY_TABLES) {
    contactShadow(ctx, table.x + LIBRARY_TABLE_WIDTH / 2, table.y + LIBRARY_TABLE_HEIGHT - 2, 54, 8)
    drawSprite(ctx, tableSprite, table.x, table.y)
    // Chamas vivas dos candelabros
    const flicker = Math.floor(timeSec * 7 + table.x) % 2
    const fx = table.x + LIBRARY_TABLE_CANDLE_OFFSET.x
    const fy = table.y + LIBRARY_TABLE_CANDLE_OFFSET.y - 4
    ctx.fillStyle = flicker === 0 ? '#f59e0b' : '#fbbf24'
    ctx.fillRect(fx - 2, fy - 2 - flicker, 4, 5)
    ctx.fillRect(fx - 8, fy, 2, 4)
    ctx.fillRect(fx + 6, fy, 2, 4)
    ctx.fillStyle = '#fef08a'
    ctx.fillRect(fx - 1, fy - 1 - flicker, 2, 3)
  }

  // Zona 3: Ala de Cartografia & Astronomia \u2014 ao redor da Lareira
  contactShadow(ctx, -272, -36, 22, 5)
  drawSprite(ctx, getArmillarySphereSprite(), -300, -108)
  contactShadow(ctx, -272, 110, 22, 5)
  drawSprite(ctx, getArcaneGlobeSprite(), -300, 40)
  contactShadow(ctx, -386, 26, 20, 4)
  drawSprite(ctx, getScrollRackSprite(), -410, -30)
  contactShadow(ctx, -388, -92, 18, 4)
  drawSprite(ctx, getTomePileSprite(), -408, -122)
  contactShadow(ctx, -388, 120, 18, 4)
  drawSprite(ctx, getTomePileSprite(), -408, 90)

  // Zona 4: Magia viva \u2014 livros encantados flutuantes
  for (const book of LIBRARY_FLOATING_BOOKS) drawFloatingBook(ctx, book, timeSec)
}

export function renderRoomInteriorDetails(
  ctx: CanvasRenderingContext2D,
  room: RoomDefinition,
  timeSec: number,
  dayNight?: DayNightSnapshot,
): void {
  const { width, height } = room.size
  const left = -width / 2
  const top = -height / 2
  const right = width / 2
  const bottom = height / 2
  const pulse = 0.65 + 0.35 * Math.sin(timeSec * 2.8)

  ctx.save()

  switch (room.id) {
    case 'central_courtyard': {
      // Paisagismo completo: calçamento, praça solar, canteiros, árvores, bancos, lanternas e estandartes
      renderCourtyardScenery(ctx, timeSec, top)
      break
    }

    case 'great_hall': {
      renderGreatHallFloorAndDais(ctx, timeSec, top, dayNight)
      break
    }

    case 'library': {
      renderLibraryDetails(ctx, timeSec)
      break
    }

    case 'charms_classroom': {
      renderCharmsClassroomDetails(ctx, timeSec, top)
      break
    }

    case 'potions_dungeon': {
      renderPotionsDungeonScenery(ctx, room, timeSec)
      break
    }

    case 'dueling_club': {
      renderDuelingClubScenery(ctx, room, timeSec)
      break
    }

    case 'wand_workshop': {
      // Estantes de caixas de varinhas + bigorna rúnica + amostras de madeira e cristais
      ctx.fillStyle = '#3f2818'
      ctx.fillRect(-340, top + 20, 220, 14)
      for (let i = 0; i < 10; i++) {
        ctx.fillStyle = i % 2 === 0 ? '#78350f' : '#92400e'
        ctx.fillRect(-334 + i * 21, top + 22, 16, 10)
      }
      // Bigorna rúnica e cristais brutos luminosos
      ctx.fillStyle = '#475569'
      ctx.fillRect(-260, 140, 44, 24)
      ctx.fillStyle = '#38bdf8'
      ctx.globalAlpha = pulse
      ctx.fillRect(220, 150, 10, 16)
      ctx.fillRect(236, 156, 8, 12)
      ctx.globalAlpha = 1
      break
    }

    case 'boss_sanctum': {
      // Selo arcano gigante + braseiros de chama azul
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)'
      ctx.lineWidth = 3
      ctx.beginPath()
      ctx.arc(0, 0, 220, 0, Math.PI * 2)
      ctx.stroke()
      for (const [bx, by] of [[-520, -340], [520, -340], [-520, 260], [520, 260]]) {
        ctx.fillStyle = '#1e293b'
        ctx.beginPath()
        ctx.arc(bx, by, 18, 0, Math.PI * 2)
        ctx.fill()
        ctx.fillStyle = '#38bdf8'
        ctx.globalAlpha = pulse
        ctx.beginPath()
        ctx.arc(bx, by, 10, 0, Math.PI * 2)
        ctx.fill()
        ctx.globalAlpha = 1
      }
      break
    }

    case 'secret_chamber': {
      // Mosaico esmeralda dos 4 Fundadores + cristais luminosos nas bordas
      ctx.fillStyle = 'rgba(16, 185, 129, 0.16)'
      ctx.beginPath()
      ctx.arc(0, 20, 96, 0, Math.PI * 2)
      ctx.fill()
      const founderColors = ['#b91c1c', '#1d4ed8', '#047857', '#d97706']
      founderColors.forEach((col, i) => {
        ctx.fillStyle = col
        ctx.globalAlpha = 0.45
        const a = (i * Math.PI) / 2
        ctx.fillRect(Math.cos(a) * 52 - 10, 20 + Math.sin(a) * 52 - 10, 20, 20)
      })
      ctx.globalAlpha = pulse
      ctx.fillStyle = '#34d399'
      for (const [cx, cy] of [[-290, -220], [270, -220], [-290, 220], [270, 220]]) {
        ctx.fillRect(cx, cy, 12, 18)
        ctx.fillRect(cx + 10, cy + 6, 8, 12)
      }
      ctx.globalAlpha = 1
      break
    }

    case 'castle_grounds': {
      renderCastleGroundsScenery(ctx, timeSec, dayNight)
      break
    }

    case 'black_lake_bridge': {
      renderBlackLakeDetails(ctx, timeSec, dayNight)
      break
    }

    case 'herbology_greenhouse': {
      // Vasos de terracota e regadores de cobre junto aos corredores
      for (const [vx, vy] of [[-460, -120], [-460, 110], [420, -180], [420, 140]]) {
        ctx.fillStyle = '#c2410c'
        ctx.fillRect(vx, vy, 16, 16)
        ctx.fillStyle = '#22c55e'
        ctx.fillRect(vx + 3, vy - 5, 10, 8)
      }
      // Regador de cobre próximo à bancada central
      ctx.fillStyle = '#d97706'
      ctx.fillRect(70, 14, 14, 10)
      ctx.fillRect(84, 16, 6, 3)
      break
    }

    case 'bruma_alta_tavern_2f': {
      renderTavern2fScenery(ctx, room, timeSec)
      break
    }

    default: {
      if (room.id.startsWith('dormitory_')) {
        const houseId = room.id.replace('dormitory_', '') as AcademyHouseId
        renderDormitoryScenery(ctx, room, houseId, timeSec, dayNight)
      }
      break
    }
  }

  ctx.restore()
}
