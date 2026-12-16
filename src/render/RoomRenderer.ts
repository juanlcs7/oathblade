import { ACADEMY_HOUSES, type AcademyHouseId } from '../core/character/HouseSystem'
import type { DayNightSnapshot } from '../core/world/DayNightCycleSystem'
import type { InteractiveProp, RoomDefinition } from '../core/world/RoomTypes'
import type { WallCollider } from '../core/physics/Collision'
import type { WorldManager } from '../core/world/WorldManager'
import type { Size, Vector2D } from '../shared/types'
import { drawOriginRune } from './GridRenderer'
import { drawTrainingDummy } from './WizardRenderer'
import { getRoomVisualTheme, type RoomVisualTheme } from './tiles/RoomThemeConfig'
import { getAnimatedWaterTile, getRoomFloorTile, getRoomWallTile, pickFloorTileVariant, ROOM_TILE_SIZE } from './tiles/RoomTileAtlas'
import { renderMovingStaircaseRoom } from './castle/StaircaseRenderer'
import { renderRoomInteriorDetails } from './castle/RoomDetailsRenderer'
import { drawArcaneFountain } from './castle/CourtyardFurnitureAtlas'
import { renderCharmsDesk } from './castle/CharmsFurnitureAtlas'
import { renderDormitoryCollider } from './castle/DormitoriesFurnitureAtlas'
import { renderDuelingClubPillar } from './castle/DuelingClubFurnitureAtlas'
import { renderPotionsAlchemyBench } from './castle/PotionsDungeonFurnitureAtlas'
import { renderGreatHallTable } from './castle/GreatHallFurnitureAtlas'
import { renderCastleGroundsCollider } from './castle/GroundsFurnitureAtlas'
import { drawVisibleTerrainChunks } from './optimization/ChunkedTerrainCache'
import { computeViewportBounds, type ViewportBounds } from './optimization/ViewportCuller'
import { renderBrumaAltaCollider, renderBrumaAltaInteriorsBase } from './village/BrumaAltaAtlas'
import { drawVillageMerchantSprite } from './characters/NpcSpriteRenderer'
import {
  renderTavernBarAndMerchant,
  renderTavernChair25D,
  renderTavernHearthAndThreeCauldrons,
  renderTavernTable25D,
} from './village/TavernFurnitureAtlas'
import {
  drawAlchemyBench,
  drawCanopyBed,
  drawClassroomDesk,
  drawDirectionalPortal,
  drawHouseArmchair,
  drawHouseBanquetTable,
  drawPixelGardenBed,
  drawPixelProp,
  drawPixelTree,
  drawStairBalustrade,
} from './tiles/PropSpriteRenderer'

function disc(ctx: CanvasRenderingContext2D, x: number, y: number, radius: number, color: string) {
  ctx.beginPath()
  ctx.arc(x, y, radius, 0, 2 * Math.PI)
  ctx.fillStyle = color
  ctx.fill()
}

type RoomVisualState = Pick<WorldManager, 'combatTargets' | 'currentRoomId' | 'lockedTargetId' | 'secretWallUnlocked' | 'secretChestOpened' | 'movingStaircase'>

function drawMonitor(ctx: CanvasRenderingContext2D) {
  ctx.fillStyle = '#305958'
  ctx.beginPath()
  ctx.moveTo(-8, -8)
  ctx.quadraticCurveTo(-14, -6, -16, 14)
  ctx.quadraticCurveTo(0, 23, 16, 14)
  ctx.quadraticCurveTo(13, -7, 8, -8)
  ctx.closePath()
  ctx.fill()
  ctx.strokeStyle = '#bcab79'
  ctx.stroke()
  disc(ctx, 0, -7, 8, '#bf9c82')
  ctx.fillStyle = '#553e37'
  ctx.fillRect(-7, -13, 14, 4)
  ctx.fillStyle = '#dfc88c'
  ctx.fillRect(3, 3, 4, 5)
  ctx.translate(0, -27)
  ctx.rotate(Math.PI / 4)
  ctx.strokeRect(-3, -3, 6, 6)
}

function drawTorch(ctx: CanvasRenderingContext2D, lit: boolean) {
  disc(ctx, 0, 6, 10, '#55524a')
  ctx.fillStyle = '#937052'
  ctx.fillRect(-3, -8, 6, 16)
  disc(ctx, 0, -7, 6, '#3c3836')
  if (!lit) return
  ctx.shadowColor = '#ffc366'
  ctx.shadowBlur = 12
  ctx.fillStyle = '#efaf58'
  ctx.beginPath()
  ctx.moveTo(-6, -9)
  ctx.quadraticCurveTo(-7, -15, 3, -25)
  ctx.quadraticCurveTo(2, -20, 6, -14)
  ctx.quadraticCurveTo(8, -3, -6, -9)
  ctx.fill()
  disc(ctx, 0, -11, 3, '#fff1b7')
}

function drawProp(
  ctx: CanvasRenderingContext2D,
  prop: InteractiveProp,
  near: boolean,
  state: RoomVisualState,
  theme: RoomVisualTheme,
  timeSec: number,
) {
  if (prop.kind === 'secret_wall' && !prop.solid) return
  const { x, y, width, height } = prop.bounds
  const cx = x + width / 2
  const cy = y + height / 2
  ctx.save()
  if (near) {
    // Halo dourado suave no piso (sem wireframe quadrado)
    const ring = ctx.createRadialGradient(cx, cy + height * 0.25, 4, cx, cy + height * 0.25, Math.max(width, height) * 0.72)
    ring.addColorStop(0, 'rgba(253, 224, 71, 0.28)')
    ring.addColorStop(1, 'rgba(253, 224, 71, 0)')
    ctx.fillStyle = ring
    ctx.beginPath()
    ctx.ellipse(cx, cy + height * 0.25, width * 0.72, height * 0.52, 0, 0, Math.PI * 2)
    ctx.fill()
  }
  if (prop.kind === 'fast_travel_hearth' && (prop.id === 'bruma_tavern_hearth' || prop.id === 'tavern2f_hearth')) {
    renderTavernHearthAndThreeCauldrons(ctx, prop.bounds, timeSec)
    ctx.restore()
    return
  }
  if (drawPixelProp(ctx, prop, state, timeSec)) {
    ctx.restore()
    return
  }
  if (prop.kind === 'training_dummy') {
    const target = state.combatTargets.find(t => t.roomId === state.currentRoomId && t.id === prop.id)
    if (target) {
      if (target.hp > 0) {
        if (target.telegraphBeamTimer > 0) {
          ctx.save()
          ctx.strokeStyle = '#fa77c8'
          ctx.lineWidth = 2 + 2 * (1 - target.telegraphBeamTimer / 0.75)
          ctx.setLineDash([12, 5])
          ctx.beginPath()
          ctx.moveTo(target.position.x, target.position.y)
          ctx.lineTo(target.position.x + target.beamAim.x * 580, target.position.y + target.beamAim.y * 580)
          ctx.stroke()
          ctx.restore()
        }
        const variant = target.id.includes('east') ? 'armored' : 'standard'
        const wobble =
          target.hitFlashTimer > 0
            ? Math.sin(target.hitFlashTimer * 68) * 0.24 * (target.hitFlashTimer / 0.12)
            : target.guardBrokenTimer > 0
              ? Math.sin(target.guardBrokenTimer * 18) * 0.14 * Math.min(1, target.guardBrokenTimer / 1.2)
              : 0
        drawTrainingDummy(ctx, target.position, target.id === state.lockedTargetId, target.hitFlashTimer > 0, variant, wobble)
        if (target.statuses.chilled) {
          ctx.strokeStyle = '#93ddff'
          ctx.beginPath()
          ctx.ellipse(cx, cy + 8, 22, 10, 0, 0, 2 * Math.PI)
          ctx.stroke()
        }
        if (target.statuses.burning) {
          ctx.fillStyle = '#ff984f'
          for (const x of [-11, 4, 12]) {
            ctx.beginPath()
            ctx.moveTo(cx + x - 3, cy + 7)
            ctx.quadraticCurveTo(cx + x - 5, cy, cx + x + 2, cy - 6)
            ctx.quadraticCurveTo(cx + x + 6, cy + 7, cx + x - 3, cy + 7)
            ctx.fill()
          }
        }
      } else {
        disc(ctx, cx, cy + 7, 12, '#504448')
      }
      ctx.fillStyle = '#141822'
      ctx.fillRect(cx - 23, cy - 33, 46, 6)
      ctx.fillStyle = '#db9484'
      ctx.fillRect(cx - 22, cy - 32, 44 * target.hp / target.maxHp, 4)
      ctx.fillStyle = '#18191d'
      ctx.fillRect(cx - 23, cy - 27, 46, 4)
      ctx.fillStyle = '#f59e0b'
      ctx.fillRect(cx - 22, cy - 26, 44 * target.stability / target.maxStability, 2)
      if (target.hp > 0 && target.guardBrokenTimer > 0) {
        const radius = 27 + 2 * Math.sin(target.guardBrokenTimer * 14)
        ctx.strokeStyle = '#ffce80'
        ctx.lineWidth = 2
        ctx.beginPath()
        for (let i = 0; i < 6; i++) {
          const angle = i * Math.PI / 3
          ctx.moveTo(cx + (radius - 4) * Math.cos(angle), cy + (radius - 4) * Math.sin(angle))
          ctx.arc(cx, cy, radius, angle, angle + 0.78)
        }
        ctx.stroke()
      }
    }
  } else if (prop.kind === 'fast_travel_hearth' && (prop.id === 'bruma_tavern_hearth' || prop.id === 'tavern2f_hearth')) {
    renderTavernHearthAndThreeCauldrons(ctx, prop.bounds, timeSec)
  } else if (prop.kind === 'village_merchant' && prop.shopId === 'tres_caldeiroes') {
    renderTavernBarAndMerchant(ctx, prop.bounds, timeSec)
  } else if (prop.kind === 'village_merchant' && prop.shopId) {
    // Balcão da loja + Mercador exclusivo em pixel-art
    ctx.fillStyle = '#3b2416'
    ctx.fillRect(x, y, width, height)
    ctx.fillStyle = '#6b4223'
    ctx.fillRect(x + 2, y + 2, width - 4, Math.max(4, height - 8))
    drawVillageMerchantSprite(ctx, prop.shopId, cx, cy - 6, timeSec)
  } else if (prop.kind === 'tavern_seat') {
    renderTavernChair25D(ctx, prop.bounds, prop.id.endsWith('b') || prop.id.endsWith('ne'))
  } else if (prop.kind === 'quest_clue') {
    // Pista de missão interativa: selo rúnico flutuante dourado/ciano em pixel-art
    const bob = Math.round(Math.sin(timeSec * 3.4 + cx * 0.05) * 3)
    const glow = 0.25 + 0.15 * Math.sin(timeSec * 4.2)
    ctx.fillStyle = `rgba(251, 191, 36, ${glow.toFixed(3)})`
    ctx.beginPath()
    ctx.ellipse(cx, cy + 6, 16, 8, 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = '#1c110a'
    ctx.fillRect(Math.round(cx - 8), Math.round(cy - 10 + bob), 16, 16)
    ctx.fillStyle = '#fef3c7'
    ctx.fillRect(Math.round(cx - 6), Math.round(cy - 8 + bob), 12, 12)
    ctx.fillStyle = '#d97706'
    ctx.fillRect(Math.round(cx - 4), Math.round(cy - 5 + bob), 8, 2)
    ctx.fillRect(Math.round(cx - 4), Math.round(cy - 1 + bob), 6, 2)
    ctx.fillStyle = '#38bdf8'
    ctx.fillRect(Math.round(cx - 1), Math.round(cy - 15 + bob), 2, 4)
    ctx.fillRect(Math.round(cx - 1), Math.round(cy - 10 + bob), 2, 1)
  } else if (prop.kind === 'npc') {
    ctx.translate(cx, cy)
    drawMonitor(ctx)
  } else if (prop.kind === 'ancient_torch') {
    ctx.translate(cx, cy)
    drawTorch(ctx, state.secretWallUnlocked)
  } else if (prop.kind === 'secret_wall') {
    ctx.fillStyle = theme.wallFaceColor
    ctx.fillRect(x, y, width, height)
    ctx.strokeStyle = theme.wallTrimColor
    ctx.strokeRect(x + 2, y + 2, width - 4, height - 4)
    ctx.strokeStyle = '#b9b99a'
    for (const offset of [-38, 0, 38]) {
      ctx.save()
      ctx.translate(cx + offset, cy)
      ctx.rotate(Math.PI / 4)
      ctx.strokeRect(-4, -4, 8, 8)
      ctx.restore()
    }
  }
  ctx.restore()
}

const PERIMETER_IDS = new Set(['north', 'south', 'west', 'east'])

function drawPerimeterArchitecture(
  ctx: CanvasRenderingContext2D,
  room: RoomDefinition,
  theme: RoomVisualTheme,
  dayNight?: DayNightSnapshot,
) {
  const { width, height } = room.size
  const left = -width / 2
  const top = -height / 2
  const right = width / 2
  const bottom = height / 2
  const skyTop = dayNight?.skyTopColor ?? '#2864b4'
  const skyHorizon = dayNight?.skyHorizonColor ?? '#8cc8f2'
  const winColor = dayNight?.windowLightColor ?? '#fef3c7'
  const winAlpha = dayNight?.windowLightAlpha ?? 0.16

  ctx.save()
  if (theme.enclosureKind === 'open_exterior') {
    if (room.id === 'herbology_greenhouse') {
      // Moldura arquitetônica de ferro forjado e vidro da estufa (sem wireframe neon)
      ctx.fillStyle = 'rgba(110, 231, 183, 0.14)'
      ctx.fillRect(left, top, width, 16)
      ctx.fillRect(left, bottom - 16, width, 16)
      ctx.fillRect(left, top, 16, height)
      ctx.fillRect(right - 16, top, 16, height)
      ctx.fillStyle = '#2d4a42'
      for (let x = left + 80; x < right; x += 120) {
        ctx.fillRect(x, top, 8, 16)
        ctx.fillRect(x, bottom - 16, 8, 16)
      }
    } else if (room.id === 'black_lake_bridge') {
      // Muretas 2.5D de pedra esculpida na margem oeste (entrada da ponte)
      ctx.fillStyle = '#3b4252'
      ctx.fillRect(left, top, 24, height)
      ctx.fillStyle = '#64748b'
      ctx.fillRect(left + 4, top, 14, height)
    } else {
      // Jardins: arbustos naturais e pedras orgânicas contornando a clareira
      for (let x = left + 24; x <= right - 24; x += 72) {
        for (const by of [top + 10, bottom - 10]) {
          const overlaps = room.portals.some(p => Math.abs(p.bounds.x + p.bounds.width / 2 - x) < 76 && Math.abs(p.bounds.y - by) < 50)
          if (overlaps) continue
          ctx.fillStyle = '#112e1d'
          ctx.beginPath()
          ctx.arc(x, by, 18, 0, Math.PI * 2)
          ctx.fill()
          ctx.fillStyle = '#1e4d32'
          ctx.beginPath()
          ctx.arc(x - 3, by - 3, 12, 0, Math.PI * 2)
          ctx.fill()
        }
      }
      for (let y = top + 64; y <= bottom - 64; y += 72) {
        for (const bx of [left + 10, right - 10]) {
          const overlaps = room.portals.some(p => Math.abs(p.bounds.y + p.bounds.height / 2 - y) < 76 && Math.abs(p.bounds.x - bx) < 50)
          if (overlaps) continue
          ctx.fillStyle = '#112e1d'
          ctx.beginPath()
          ctx.arc(bx, y, 18, 0, Math.PI * 2)
          ctx.fill()
          ctx.fillStyle = '#1e4d32'
          ctx.beginPath()
          ctx.arc(bx - 3, y - 3, 12, 0, Math.PI * 2)
          ctx.fill()
        }
      }
    }
  } else if (theme.enclosureKind === 'open_courtyard') {
    // Claustro gótico de pedra: faixa 2.5D com pilares espaçados, arcos sombreados e lanternas de ferro
    ctx.fillStyle = theme.wallFaceColor
    ctx.fillRect(left, top, width, 26)
    ctx.fillRect(left, bottom - 26, width, 26)
    ctx.fillRect(left, top, 26, height)
    ctx.fillRect(right - 26, top, 26, height)
    ctx.fillStyle = theme.wallTopColor
    ctx.fillRect(left + 4, top + 2, width - 8, 10)
    ctx.fillRect(left + 4, bottom - 24, width - 8, 10)
    ctx.fillRect(left + 4, top + 2, 10, height - 4)
    ctx.fillRect(right - 14, top + 2, 10, height - 4)
    // Arcos sombreados entre os pilares
    ctx.fillStyle = '#1a1713'
    for (let x = left + 126; x < right - 100; x += 140) {
      ctx.beginPath()
      ctx.ellipse(x, top + 26, 52, 15, 0, Math.PI, Math.PI * 2)
      ctx.fill()
      ctx.beginPath()
      ctx.ellipse(x, bottom - 26, 52, 15, 0, 0, Math.PI)
      ctx.fill()
    }
    for (let y = top + 126; y < bottom - 100; y += 140) {
      ctx.beginPath()
      ctx.ellipse(left + 26, y, 15, 52, 0, -Math.PI / 2, Math.PI / 2)
      ctx.fill()
      ctx.beginPath()
      ctx.ellipse(right - 26, y, 15, 52, 0, Math.PI / 2, Math.PI * 1.5)
      ctx.fill()
    }
    // Pilares com capitel e lanterna de ferro
    for (let x = left + 56; x <= right - 56; x += 140) {
      for (const py of [top, bottom - 26]) {
        ctx.fillStyle = '#6b655a'
        ctx.fillRect(x - 11, py, 22, 26)
        ctx.fillStyle = '#a39a86'
        ctx.fillRect(x - 11, py, 22, 4)
        ctx.fillStyle = '#403c35'
        ctx.fillRect(x + 6, py + 4, 5, 22)
        ctx.fillStyle = theme.wallTrimColor
        ctx.fillRect(x - 3, py + 9, 6, 8)
        ctx.fillStyle = '#fde68a'
        ctx.fillRect(x - 2, py + 11, 4, 4)
      }
    }
    for (let y = top + 56; y <= bottom - 56; y += 140) {
      for (const px of [left, right - 26]) {
        ctx.fillStyle = '#6b655a'
        ctx.fillRect(px, y - 11, 26, 22)
        ctx.fillStyle = '#a39a86'
        ctx.fillRect(px, y - 11, 4, 22)
      }
    }
  } else if (theme.enclosureKind === 'windowed_interior') {
    // Parede externa grossa 2.5D de pedra de corte arquitetônico + vitrais e janelões góticos
    ctx.fillStyle = theme.wallFaceColor
    ctx.fillRect(left - 6, top - 6, width + 12, 30)
    ctx.fillRect(left - 6, bottom - 24, width + 12, 30)
    ctx.fillRect(left - 6, top - 6, 30, height + 12)
    ctx.fillRect(right - 24, top - 6, 30, height + 12)

    ctx.fillStyle = theme.wallTopColor
    ctx.fillRect(left, top, width, 16)
    ctx.fillRect(left, bottom - 18, width, 16)
    ctx.fillRect(left, top, 16, height)
    ctx.fillRect(right - 18, top, 16, height)

    const winGrad = ctx.createLinearGradient(0, top, 0, top + 20)
    winGrad.addColorStop(0, skyTop)
    winGrad.addColorStop(1, skyHorizon)

    // Janelões góticos espaçados na parede norte com feixes diagonais de luz natural no piso
    // (great_hall usa seus 5 vitrais monumentais; charms_classroom reserva o centro para a Lousa Rúnica)
    if (room.id === 'charms_classroom') {
      const charmsWindows = [-390, -235, 235, 390]
      for (const wx of charmsWindows) {
        ctx.fillStyle = winGrad
        ctx.fillRect(wx - 28, top + 4, 56, 16)
        ctx.fillStyle = '#d97706'
        ctx.fillRect(wx - 2, top + 4, 4, 16)
        ctx.fillRect(wx - 28, top + 4, 56, 2)

        if (winAlpha > 0.01) {
          ctx.save()
          ctx.globalCompositeOperation = 'lighter'
          const beamGrad = ctx.createLinearGradient(wx, top + 22, wx + 44, top + 190)
          beamGrad.addColorStop(0, winColor)
          beamGrad.addColorStop(1, 'rgba(0, 0, 0, 0)')
          ctx.globalAlpha = winAlpha
          ctx.fillStyle = beamGrad
          ctx.beginPath()
          ctx.moveTo(wx - 24, top + 22)
          ctx.lineTo(wx + 24, top + 22)
          ctx.lineTo(wx + 70, top + 190)
          ctx.lineTo(wx + 12, top + 190)
          ctx.closePath()
          ctx.fill()
          ctx.restore()
        }
      }
      // Lambris de carvalho esculpido na base das paredes laterais
      ctx.fillStyle = '#3b2416'
      ctx.fillRect(left + 16, top + 24, 6, height - 48)
      ctx.fillRect(right - 22, top + 24, 6, height - 48)
    } else if (room.id !== 'great_hall') {
      const spacing = 180
      for (let wx = left + 120; wx <= right - 120; wx += spacing) {
        const overlapsPortal = room.portals.some(
          p => p.bounds.y < top + 60 && Math.abs(p.bounds.x + p.bounds.width / 2 - wx) < 88,
        )
        if (overlapsPortal) continue

        ctx.fillStyle = winGrad
        ctx.fillRect(wx - 28, top + 4, 56, 16)
        ctx.fillStyle = '#d4a756'
        ctx.fillRect(wx - 2, top + 4, 4, 16)
        ctx.fillRect(wx - 28, top + 4, 56, 2)

        if (winAlpha > 0.01) {
          ctx.save()
          ctx.globalCompositeOperation = 'lighter'
          const beamGrad = ctx.createLinearGradient(wx, top + 22, wx + 54, top + 210)
          beamGrad.addColorStop(0, winColor)
          beamGrad.addColorStop(1, 'rgba(0, 0, 0, 0)')
          ctx.globalAlpha = winAlpha
          ctx.fillStyle = beamGrad
          ctx.beginPath()
          ctx.moveTo(wx - 26, top + 22)
          ctx.lineTo(wx + 26, top + 22)
          ctx.lineTo(wx + 82, top + 210)
          ctx.lineTo(wx + 14, top + 210)
          ctx.closePath()
          ctx.fill()
          ctx.restore()
        }
      }
    } else {
      // Contrafortes góticos de pedra e lambris de carvalho nas paredes leste/oeste do Salão Principal
      for (let py = top + 90; py <= bottom - 90; py += 160) {
        for (const px of [left, right - 22]) {
          ctx.fillStyle = '#292524'
          ctx.fillRect(px, py - 12, 22, 24)
          ctx.fillStyle = '#57534e'
          ctx.fillRect(px + 2, py - 10, 18, 20)
          ctx.fillStyle = '#78716c'
          ctx.fillRect(px + 3, py - 9, 16, 4)
          ctx.fillStyle = '#d97706'
          ctx.fillRect(px + 7, py - 2, 8, 4)
        }
      }
    }
  } else {
    // subterranean_aquatic: beiradas de pedra esculpida 2.5D + janelas submersas iluminadas
    ctx.fillStyle = theme.wallFaceColor
    ctx.fillRect(left - 4, top - 4, width + 8, 28)
    ctx.fillRect(left - 4, bottom - 24, width + 8, 28)
    ctx.fillRect(left - 4, top - 4, 28, height + 8)
    ctx.fillRect(right - 24, top - 4, 28, height + 8)
    ctx.fillStyle = theme.wallTopColor
    ctx.fillRect(left, top, width, 14)
    ctx.fillRect(left, bottom - 16, width, 14)
    ctx.fillRect(left, top, 14, height)
    ctx.fillRect(right - 16, top, 14, height)
    for (let wx = left + 160; wx <= right - 160; wx += 220) {
      const overlapsPortal = room.portals.some(
        p => p.bounds.y < top + 60 && Math.abs(p.bounds.x + p.bounds.width / 2 - wx) < 88,
      )
      if (overlapsPortal) continue
      ctx.fillStyle = '#064e3b'
      ctx.fillRect(wx - 26, top + 5, 52, 14)
      ctx.fillStyle = '#10b981'
      ctx.globalAlpha = 0.65
      ctx.fillRect(wx - 22, top + 7, 44, 10)
      ctx.globalAlpha = 1
    }
  }
  ctx.restore()
}

function drawTiledWalls(
  ctx: CanvasRenderingContext2D,
  room: RoomDefinition,
  walls: WallCollider[],
  theme: RoomVisualTheme,
  timeSec: number,
  dayNight?: DayNightSnapshot,
  viewportBounds?: ViewportBounds,
) {
  drawPerimeterArchitecture(ctx, room, theme, dayNight)
  const pillarTile = getRoomWallTile(room.id, 'pillar')

  for (const wall of walls) {
    if (PERIMETER_IDS.has(wall.id) || wall.id.startsWith('water-')) continue
    if (
      room.id === 'bruma_alta_valley' &&
      viewportBounds &&
      renderBrumaAltaCollider(ctx, wall, viewportBounds)
    ) {
      continue
    }
    if (room.id === 'central_courtyard' && wall.id === 'fountain') continue
    if (room.id === 'dueling_club' && wall.id.startsWith('pillar-')) {
      renderDuelingClubPillar(ctx, wall.bounds, timeSec)
      continue
    }
    const { x, y, width, height } = wall.bounds
    if (
      room.id === 'castle_grounds' &&
      renderCastleGroundsCollider(ctx, wall.id, wall.tag, wall.bounds, timeSec, dayNight)
    ) {
      continue
    }
    if (room.id.startsWith('dormitory_') && renderDormitoryCollider(ctx, wall.bounds, wall.tag, timeSec)) {
      continue
    }
    if (wall.tag === 'tavern_table') {
      renderTavernTable25D(ctx, x, y, width, height, Math.abs(Math.round(x)) % 3, timeSec)
      continue
    }
    if (wall.id.startsWith('tree-')) {
      drawPixelTree(ctx, wall.bounds)
      continue
    }
    if (wall.id.startsWith('bed-') || wall.id.startsWith('planter-')) {
      drawPixelGardenBed(ctx, wall.bounds, wall.id.startsWith('planter-'))
      continue
    }
    if (wall.tag === 'head_table' || wall.tag?.startsWith('house_table_')) {
      if (!renderGreatHallTable(ctx, wall.bounds, wall.tag, timeSec)) {
        drawHouseBanquetTable(ctx, wall.bounds, wall.tag)
      }
      continue
    }
    if (wall.tag === 'classroom_desk') {
      if (room.id !== 'charms_classroom' || !renderCharmsDesk(ctx, wall.id, wall.bounds, timeSec)) {
        drawClassroomDesk(ctx, wall.bounds)
      }
      continue
    }
    if (wall.tag === 'alchemy_bench') {
      if (room.id === 'potions_dungeon') {
        const variant = wall.id.endsWith('ne') ? 1 : wall.id.endsWith('sw') ? 2 : wall.id.endsWith('se') ? 3 : 0
        renderPotionsAlchemyBench(ctx, wall.bounds, timeSec, variant)
      } else {
        drawAlchemyBench(ctx, wall.bounds, timeSec)
      }
      continue
    }
    if (wall.tag === 'stair_balustrade') {
      if (room.id === 'grand_staircase') continue
      drawStairBalustrade(ctx, wall.bounds)
      continue
    }
    const tile = pillarTile
    ctx.save()
    ctx.fillStyle = 'rgba(6, 10, 18, 0.5)'
    ctx.fillRect(x + 3, y + 5, width, height)

    ctx.beginPath()
    ctx.rect(x, y, width, height)
    ctx.clip()
    ctx.imageSmoothingEnabled = false
    if (tile) {
      if (room.id === 'library') {
        // Estantes altas: um tile por módulo, esticado à altura exata do hitbox
        for (let tx = x; tx < x + width; tx += ROOM_TILE_SIZE) {
          ctx.drawImage(tile, 0, 0, ROOM_TILE_SIZE, ROOM_TILE_SIZE, tx, y, ROOM_TILE_SIZE, height)
        }
      } else {
        for (let ty = y; ty < y + height; ty += ROOM_TILE_SIZE) {
          for (let tx = x; tx < x + width; tx += ROOM_TILE_SIZE) {
            ctx.drawImage(tile, tx, ty, ROOM_TILE_SIZE, ROOM_TILE_SIZE)
          }
        }
      }
    } else {
      ctx.fillStyle = theme.wallTopColor
      ctx.fillRect(x, y, width, height)
    }
    ctx.restore()
  }
}

function drawRoomArchitecturalMarkings(
  ctx: CanvasRenderingContext2D,
  room: RoomDefinition,
  theme: RoomVisualTheme,
) {
  const { width, height } = room.size
  const bounds = { x: -width / 2, y: -height / 2, width, height }
  ctx.save()
  ctx.strokeStyle = theme.arenaBorderColor
  ctx.lineWidth = 2
  ctx.globalAlpha = 0.45

  if (room.id === 'central_courtyard') {
    // Calçamento, praça, canteiros e vegetação são desenhados em CourtyardFurnitureAtlas
  } else if (room.id === 'dueling_club') {
    // Tablado Cerimonial 2.5D, arquibancadas, estandartes e pilares renderizados por DuelingClubFurnitureAtlas
  } else if (room.id === 'boss_sanctum') {
    ctx.globalAlpha = 0.45
    ctx.beginPath()
    ctx.arc(0, 0, 180, 0, Math.PI * 2)
    ctx.stroke()
    ctx.beginPath()
    ctx.arc(0, 0, 135, 0, Math.PI * 2)
    ctx.stroke()
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4
      ctx.beginPath()
      ctx.moveTo(Math.cos(a) * 135, Math.sin(a) * 135)
      ctx.lineTo(Math.cos(a) * 180, Math.sin(a) * 180)
      ctx.stroke()
    }
  } else if (room.id === 'castle_grounds') {
    // Caminhos orgânicos de terra/pedra batida cruzando os jardins
    ctx.globalAlpha = 0.52
    ctx.fillStyle = '#3d3328'
    ctx.fillRect(-52, bounds.y + 24, 104, height - 48)
    ctx.fillRect(bounds.x + 24, -52, width - 48, 104)
  } else if (room.id === 'black_lake_bridge') {
    // Ponte 2.5D, balaustradas, píer, barcos e flora renderizados por BlackLakeFurnitureAtlas
  } else if (room.id === 'great_hall') {
    // Passadeira cerimonial dourada no corredor central
    ctx.globalAlpha = 0.35
    ctx.fillStyle = '#78350f'
    ctx.fillRect(-48, -330, 96, 780)
    ctx.strokeStyle = '#f59e0b'
    ctx.lineWidth = 2
    ctx.strokeRect(-44, -326, 88, 772)
  } else if (room.id === 'grand_staircase') {
    // Abismo 2.5D, patamares, tapetes, balaustradas dinâmicas e retratos renderizados por StaircaseRenderer
  } else if (room.id === 'charms_classroom') {
    // Lousa rúnica monumental renderizada por CharmsFurnitureAtlas em RoomDetailsRenderer
  } else if (room.id.startsWith('dormitory_')) {
    // Tapete circular monumental, mesinha de centro e janelas temáticas renderizados por DormitoriesFurnitureAtlas
  }
  ctx.restore()
}

function drawAnimatedWaterZones(
  ctx: CanvasRenderingContext2D,
  room: RoomDefinition,
  timeSec: number,
) {
  if (!room.waterZones || room.waterZones.length === 0) return
  const frame = (Math.floor(timeSec * 2.2) % 3) as 0 | 1 | 2
  const waterTile = getAnimatedWaterTile(frame)

  ctx.save()
  ctx.imageSmoothingEnabled = false
  for (const zone of room.waterZones) {
    ctx.save()
    ctx.beginPath()
    ctx.rect(zone.x, zone.y, zone.width, zone.height)
    ctx.clip()
    if (waterTile) {
      for (let ty = zone.y; ty < zone.y + zone.height; ty += ROOM_TILE_SIZE) {
        for (let tx = zone.x; tx < zone.x + zone.width; tx += ROOM_TILE_SIZE) {
          ctx.drawImage(waterTile, tx, ty, ROOM_TILE_SIZE, ROOM_TILE_SIZE)
        }
      }
    } else {
      ctx.fillStyle = '#0b192c'
      ctx.fillRect(zone.x, zone.y, zone.width, zone.height)
    }
    ctx.restore()
  }
  ctx.restore()
}

export interface RoomRenderOptions {
  cameraPosition?: Vector2D
  viewport?: Size
  timeSec?: number
  dayNight?: DayNightSnapshot
  wizardPosition?: Vector2D
  trackedNextPortalId?: string | null
}

export function renderRoom(
  ctx: CanvasRenderingContext2D,
  room: RoomDefinition,
  zoom: number,
  nearby: InteractiveProp | null,
  state: RoomVisualState,
  options: RoomRenderOptions = {},
) {
  const theme = getRoomVisualTheme(room.id)
  const { width, height } = room.size
  const bounds = { x: -width / 2, y: -height / 2, width, height }
  const timeSec = options.timeSec ?? 0

  const cam = options.cameraPosition ?? { x: 0, y: 0 }
  const vp = options.viewport ?? { width, height }
  const viewportBounds = computeViewportBounds(cam, vp, zoom, 64)

  // 1. Piso pixel-art 32x32 (ou Chunks 512x512 para mapas contínuos grandes / Escadaria Monumental 2.5D)
  if (room.id === 'grand_staircase') {
    renderMovingStaircaseRoom(
      ctx,
      room,
      state.movingStaircase,
      timeSec,
      options.cameraPosition,
      options.dayNight,
      options.wizardPosition,
    )
  } else if (!drawVisibleTerrainChunks(ctx, room, cam, vp, zoom)) {
    const tile0 = getRoomFloorTile(room.id, 0)
    const tile1 = getRoomFloorTile(room.id, 1)

    ctx.save()
    ctx.beginPath()
    ctx.rect(bounds.x, bounds.y, width, height)
    ctx.clip()

    ctx.fillStyle = theme.floorBaseColor
    ctx.fillRect(bounds.x, bounds.y, width, height)

    if (tile0 && tile1) {
      const safeZoom = Math.max(0.25, zoom)
      const halfW = vp.width / (2 * safeZoom) + ROOM_TILE_SIZE
      const halfH = vp.height / (2 * safeZoom) + ROOM_TILE_SIZE
      const minX = Math.max(bounds.x, cam.x - halfW)
      const maxX = Math.min(bounds.x + width, cam.x + halfW)
      const minY = Math.max(bounds.y, cam.y - halfH)
      const maxY = Math.min(bounds.y + height, cam.y + halfH)

      const startTx = Math.floor(minX / ROOM_TILE_SIZE)
      const endTx = Math.floor((maxX - 1) / ROOM_TILE_SIZE)
      const startTy = Math.floor(minY / ROOM_TILE_SIZE)
      const endTy = Math.floor((maxY - 1) / ROOM_TILE_SIZE)

      ctx.imageSmoothingEnabled = false
      for (let ty = startTy; ty <= endTy; ty++) {
        for (let tx = startTx; tx <= endTx; tx++) {
          const tile = pickFloorTileVariant(tx, ty) === 1 ? tile1 : tile0
          ctx.drawImage(tile, tx * ROOM_TILE_SIZE, ty * ROOM_TILE_SIZE, ROOM_TILE_SIZE, ROOM_TILE_SIZE)
        }
      }
    }
    ctx.restore()
  }

  // 2. Regiões de água animada (Lago Negro), marcações arquitetônicas e detalhamento interno das salas
  drawAnimatedWaterZones(ctx, room, timeSec)
  drawRoomArchitecturalMarkings(ctx, room, theme)
  renderRoomInteriorDetails(ctx, room, timeSec, options.dayNight)

  // 3. Bordas arquitetônicas abertas / janelões e obstáculos internos 2.5D (com frustum culling)
  drawTiledWalls(ctx, room, room.walls, theme, timeSec, options.dayNight, viewportBounds)
  if (room.id === 'central_courtyard') drawArcaneFountain(ctx, timeSec)
  // CAMADAS 1 & 2 da Vila de Bruma-Alta (piso, tapetes, parede interna norte e escada) ANTES de lareira, cadeiras e jogador
  if (room.id === 'bruma_alta_valley') {
    renderBrumaAltaInteriorsBase(ctx, viewportBounds, timeSec)
  }

  // 4. Portais integrados ao cenário e props interativos pixel-art
  for (const door of room.portals) {
    drawDirectionalPortal(ctx, door, theme.arenaBorderColor, zoom, timeSec, options.wizardPosition, room.id)
    if (options.trackedNextPortalId && door.id === options.trackedNextPortalId) {
      drawTrackedPortalGuide(ctx, door.bounds, timeSec)
    }
  }
  for (const prop of room.props) {
    // Na Vila de Bruma-Alta, Clara + balcão da Taverna participam do Y-Sorting dinâmico (Camada 4) em EngineRunner
    if (room.id === 'bruma_alta_valley' && prop.id === 'bruma_shop_cauldrons') continue
    drawProp(ctx, prop, prop === nearby, state, theme, timeSec)
  }
}

function drawTrackedPortalGuide(
  ctx: CanvasRenderingContext2D,
  portalBounds: { x: number; y: number; width: number; height: number },
  timeSec: number,
) {
  const cx = portalBounds.x + portalBounds.width / 2
  const cy = portalBounds.y + portalBounds.height / 2
  // Direção do centro da sala até o portal para apontar a seta arcana e pegadas
  const angle = Math.atan2(cy, cx)
  const dirX = Math.cos(angle)
  const dirY = Math.sin(angle)
  const pulse = 0.55 + 0.4 * Math.sin(timeSec * 4.2)

  ctx.save()
  ctx.imageSmoothingEnabled = false
  // 3 pares de pegadas arcanas douradas levando ao portal
  for (let i = 3; i >= 1; i--) {
    const dist = 34 + i * 20
    const fx = Math.round(cx - dirX * dist)
    const fy = Math.round(cy - dirY * dist)
    const sideOffset = (i % 2 === 0 ? 1 : -1) * 5
    const px = fx - dirY * sideOffset
    const py = fy + dirX * sideOffset
    const stepAlpha = Math.max(0.18, pulse * (1 - (i - 1) * 0.22))
    ctx.fillStyle = `rgba(251, 191, 36, ${stepAlpha.toFixed(3)})`
    ctx.fillRect(Math.round(px - 3), Math.round(py - 3), 6, 6)
    ctx.fillStyle = `rgba(254, 240, 138, ${(stepAlpha * 0.9).toFixed(3)})`
    ctx.fillRect(Math.round(px - 1), Math.round(py - 1), 2, 2)
  }
  // Seta arcana pulsante junto à soleira da porta
  const tipDist = 28 + Math.sin(timeSec * 5) * 4
  const ax = cx - dirX * tipDist
  const ay = cy - dirY * tipDist
  ctx.translate(ax, ay)
  ctx.rotate(angle)
  ctx.fillStyle = `rgba(251, 191, 36, ${pulse.toFixed(3)})`
  ctx.beginPath()
  ctx.moveTo(10, 0)
  ctx.lineTo(-6, -8)
  ctx.lineTo(-2, 0)
  ctx.lineTo(-6, 8)
  ctx.closePath()
  ctx.fill()
  ctx.strokeStyle = '#fef08a'
  ctx.lineWidth = 1.5
  ctx.stroke()
  ctx.restore()
}
