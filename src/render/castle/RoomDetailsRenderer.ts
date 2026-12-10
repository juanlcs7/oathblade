import { ACADEMY_HOUSES, type AcademyHouseId } from '../../core/character/HouseSystem'
import type { RoomDefinition } from '../../core/world/RoomTypes'
import { renderCourtyardScenery } from './CourtyardFurnitureAtlas'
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
      // Tapete cerimonial vermelho/dourado até o estrado norte + púlpito com coruja dourada
      ctx.fillStyle = '#7f1d1d'
      ctx.fillRect(-44, -330, 88, 760)
      ctx.fillStyle = '#f59e0b'
      ctx.fillRect(-48, -330, 4, 760)
      ctx.fillRect(44, -330, 4, 760)
      // Púlpito da coruja dourada em frente à mesa principal
      ctx.fillStyle = '#92400e'
      ctx.fillRect(-16, -332, 32, 22)
      ctx.fillStyle = '#fbbf24'
      ctx.fillRect(-10, -328, 20, 12)
      ctx.fillStyle = '#fef08a'
      ctx.fillRect(-4, -326, 8, 6)
      break
    }

    case 'library': {
      renderLibraryDetails(ctx, timeSec)
      break
    }

    case 'charms_classroom': {
      // Tapete de aula + diagramas de giz na lousa + almofadas e penas flutuantes
      ctx.fillStyle = 'rgba(30, 58, 138, 0.38)'
      ctx.fillRect(-90, -250, 180, 560)
      ctx.strokeStyle = '#93c5fd'
      ctx.lineWidth = 1.5
      // Almofadas de treino e penas flutuantes
      for (const [px, py] of [[-250, -82], [250, -82], [-250, 98], [250, 98]]) {
        ctx.fillStyle = '#7c2d12'
        ctx.fillRect(px - 14, py - 8, 28, 16)
        const bob = Math.sin(timeSec * 3.2 + px) * 3
        ctx.fillStyle = '#fef3c7'
        ctx.fillRect(px - 4, py - 14 + bob, 10, 3)
      }
      break
    }

    case 'potions_dungeon': {
      // Prateleiras de frascos coloridos na parede norte + barris + grelhas de drenagem
      const vialColors = ['#10b981', '#a855f7', '#38bdf8', '#f59e0b', '#ef4444']
      for (const sx of [-360, 220]) {
        ctx.fillStyle = '#3f2e22'
        ctx.fillRect(sx, top + 20, 140, 12)
        for (let i = 0; i < 7; i++) {
          ctx.fillStyle = vialColors[i % vialColors.length]
          ctx.fillRect(sx + 8 + i * 18, top + 22, 8, 8)
        }
      }
      // Grelhas de drenagem no piso
      ctx.fillStyle = '#090d11'
      for (const [gx, gy] of [[-120, -100], [100, -100], [-120, 220], [100, 220]]) {
        ctx.fillRect(gx, gy, 24, 24)
        ctx.fillStyle = '#334155'
        for (let line = 4; line < 22; line += 6) {
          ctx.fillRect(gx + 2, gy + line, 20, 2)
        }
        ctx.fillStyle = '#090d11'
      }
      // Barris de ingredientes nos cantos
      for (const [bx, by] of [[-480, -340], [-480, 310], [440, 310]]) {
        ctx.fillStyle = '#5c3c26'
        ctx.beginPath()
        ctx.arc(bx, by, 16, 0, Math.PI * 2)
        ctx.fill()
        ctx.strokeStyle = '#94a3b8'
        ctx.lineWidth = 2
        ctx.stroke()
      }
      break
    }

    case 'dueling_club': {
      // Tablado cerimonial de duelo + suportes de varinhas + bancos de espectadores
      ctx.fillStyle = 'rgba(180, 83, 9, 0.14)'
      ctx.fillRect(-310, -200, 620, 400)
      ctx.fillStyle = '#4a3222'
      // Bancos de espectadores laterais
      ctx.fillRect(-560, -160, 32, 320)
      ctx.fillRect(528, -160, 32, 320)
      ctx.fillStyle = '#b45309'
      ctx.fillRect(-554, -152, 8, 304)
      ctx.fillRect(546, -152, 8, 304)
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
      // Pedras de trilha naturais e canteiros de flores
      ctx.fillStyle = '#525f75'
      for (let y = -360; y <= 360; y += 64) {
        ctx.fillRect(-16 + (y % 32) * 0.25, y, 28, 18)
      }
      const colors = ['#fde047', '#f8fafc', '#f472b6']
      for (let i = 0; i < 14; i++) {
        ctx.fillStyle = colors[i % colors.length]
        const fx = left + 90 + ((i * 173) % (width - 180))
        const fy = top + 90 + ((i * 127) % (height - 180))
        ctx.fillRect(fx, fy, 5, 5)
      }
      break
    }

    case 'black_lake_bridge': {
      // Nenúfares nas margens da água perto da ponte e do pier
      ctx.fillStyle = '#15803d'
      for (const [lx, ly] of [[-320, -180], [-140, 175], [140, -195], [440, 185], [180, 240]]) {
        ctx.beginPath()
        ctx.arc(lx, ly, 12, 0.2, Math.PI * 1.9)
        ctx.fill()
        ctx.fillStyle = '#fbcfe8'
        ctx.fillRect(lx - 2, ly - 2, 4, 4)
        ctx.fillStyle = '#15803d'
      }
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

    default: {
      if (room.id.startsWith('dormitory_')) {
        const houseId = room.id.replace('dormitory_', '') as AcademyHouseId
        const house = ACADEMY_HOUSES[houseId]
        // Tapete circular grande com brasão da Casa no centro
        ctx.fillStyle = house.primaryColor
        ctx.globalAlpha = 0.42
        ctx.beginPath()
        ctx.arc(0, 155, 112, 0, Math.PI * 2)
        ctx.fill()
        ctx.strokeStyle = house.secondaryColor
        ctx.lineWidth = 3
        ctx.globalAlpha = 0.7
        ctx.stroke()
        // Mesinha de centro diante da lareira + baús aos pés das camas
        ctx.globalAlpha = 1
        ctx.fillStyle = '#5c3c26'
        ctx.fillRect(-34, 86, 68, 28)
        ctx.fillStyle = '#7c5335'
        ctx.fillRect(-30, 90, 60, 10)
        // Baús decorativos aos pés das camas com dossel
        ctx.fillStyle = '#4a2f1e'
        ctx.fillRect(-370, -262, 44, 18)
        ctx.fillRect(326, -262, 44, 18)
        ctx.fillStyle = house.secondaryColor
        ctx.fillRect(-352, -258, 8, 8)
        ctx.fillRect(344, -258, 8, 8)
      }
      break
    }
  }

  ctx.restore()
}
