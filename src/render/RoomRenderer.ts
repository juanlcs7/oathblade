import { ACADEMY_HOUSES, type AcademyHouseId } from '../core/character/HouseSystem'
import type { InteractiveProp, RoomDefinition } from '../core/world/RoomTypes'
import type { WallCollider } from '../core/physics/Collision'
import type { WorldManager } from '../core/world/WorldManager'
import type { Size, Vector2D } from '../shared/types'
import { drawOriginRune } from './GridRenderer'
import { drawTrainingDummy } from './WizardRenderer'
import { getRoomVisualTheme, type RoomVisualTheme } from './tiles/RoomThemeConfig'
import { getAnimatedWaterTile, getRoomFloorTile, getRoomWallTile, pickFloorTileVariant, ROOM_TILE_SIZE } from './tiles/RoomTileAtlas'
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

function drawFountain(ctx: CanvasRenderingContext2D) {
  disc(ctx, 0, 0, 49, '#9baba0')
  disc(ctx, 0, 0, 45, '#445e62')
  const water = ctx.createRadialGradient(-5, -9, 3, 0, 0, 42)
  water.addColorStop(0, '#81ada8')
  water.addColorStop(0.65, '#416f74')
  water.addColorStop(1, '#294952')
  ctx.fillStyle = water
  ctx.beginPath()
  ctx.arc(0, 0, 41, 0, Math.PI * 2)
  ctx.fill()
  ctx.strokeStyle = '#9bc8bd'
  for (const radius of [20, 31, 36]) {
    ctx.beginPath()
    ctx.ellipse(0, 1, radius, radius * 0.86, -0.2, radius, radius + 3.9)
    ctx.stroke()
  }
  disc(ctx, 0, 2, 13, '#778c85')
  ctx.fillStyle = '#d0c9a2'
  ctx.beginPath()
  ctx.moveTo(0, -24)
  ctx.lineTo(8, -4)
  ctx.lineTo(0, 9)
  ctx.lineTo(-8, -4)
  ctx.closePath()
  ctx.fill()
  ctx.fillStyle = '#9d997e'
  ctx.beginPath()
  ctx.moveTo(0, -24)
  ctx.lineTo(8, -4)
  ctx.lineTo(0, 9)
  ctx.fill()
}

type RoomVisualState = Pick<WorldManager, 'combatTargets' | 'currentRoomId' | 'lockedTargetId' | 'secretWallUnlocked' | 'secretChestOpened'>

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
    ctx.strokeStyle = '#dfcc9b'
    ctx.lineWidth = 1.5
    ctx.strokeRect(x - 5, y - 5, width + 10, height + 10)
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

function drawTiledWalls(
  ctx: CanvasRenderingContext2D,
  room: RoomDefinition,
  walls: WallCollider[],
  theme: RoomVisualTheme,
  timeSec: number,
) {
  const perimeterTile = getRoomWallTile(room.id, 'perimeter')
  const pillarTile = getRoomWallTile(room.id, 'pillar')

  for (const wall of walls) {
    if (wall.id.startsWith('water-')) continue
    const { x, y, width, height } = wall.bounds
    if (wall.id.startsWith('tree-')) {
      drawPixelTree(ctx, wall.bounds)
      continue
    }
    if (wall.id.startsWith('bed-') || wall.id.startsWith('planter-')) {
      drawPixelGardenBed(ctx, wall.bounds, wall.id.startsWith('planter-'))
      continue
    }
    if (wall.tag === 'head_table' || wall.tag?.startsWith('house_table_')) {
      drawHouseBanquetTable(ctx, wall.bounds, wall.tag)
      continue
    }
    if (wall.tag === 'classroom_desk') {
      drawClassroomDesk(ctx, wall.bounds)
      continue
    }
    if (wall.tag === 'alchemy_bench') {
      drawAlchemyBench(ctx, wall.bounds, timeSec)
      continue
    }
    if (wall.tag === 'stair_balustrade') {
      drawStairBalustrade(ctx, wall.bounds)
      continue
    }
    if (wall.tag?.startsWith('canopy_bed_')) {
      drawCanopyBed(ctx, wall.bounds, wall.tag.replace('canopy_bed_', '') as AcademyHouseId)
      continue
    }
    if (wall.tag?.startsWith('house_armchair_')) {
      drawHouseArmchair(ctx, wall.bounds, wall.tag.replace('house_armchair_', '') as AcademyHouseId)
      continue
    }
    const tile = PERIMETER_IDS.has(wall.id) ? perimeterTile : pillarTile
    ctx.save()
    ctx.fillStyle = 'rgba(6, 10, 18, 0.5)'
    ctx.fillRect(x + 3, y + 5, width, height)

    ctx.beginPath()
    ctx.rect(x, y, width, height)
    ctx.clip()
    ctx.imageSmoothingEnabled = false
    if (tile) {
      for (let ty = y; ty < y + height; ty += ROOM_TILE_SIZE) {
        for (let tx = x; tx < x + width; tx += ROOM_TILE_SIZE) {
          ctx.drawImage(tile, tx, ty, ROOM_TILE_SIZE, ROOM_TILE_SIZE)
        }
      }
    } else {
      ctx.fillStyle = theme.wallTopColor
      ctx.fillRect(x, y, width, height)
    }
    ctx.restore()

    ctx.strokeStyle = theme.wallTrimColor
    ctx.lineWidth = 1
    ctx.strokeRect(x + 0.5, y + 0.5, width - 1, height - 1)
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
  ctx.globalAlpha = 0.55
  ctx.strokeRect(bounds.x + 44, bounds.y + 44, width - 88, height - 88)

  if (room.id === 'central_courtyard') {
    for (const side of [-84, 84]) {
      ctx.beginPath()
      ctx.moveTo(side, bounds.y + 24)
      ctx.lineTo(side, -84)
      ctx.moveTo(bounds.x + 24, side)
      ctx.lineTo(-84, side)
      ctx.moveTo(84, side)
      ctx.lineTo(-bounds.x - 24, side)
      ctx.stroke()
    }
    ctx.strokeRect(-84, -84, 168, 168)
  } else if (room.id === 'dueling_club') {
    ctx.strokeRect(-320, -210, 640, 420)
    ctx.beginPath()
    ctx.arc(0, 0, 128, 0, Math.PI * 2)
    ctx.stroke()
    ctx.globalAlpha = 0.85
    drawOriginRune(ctx)
  } else if (room.id === 'library') {
    ctx.globalAlpha = 0.88
    ctx.fillStyle = theme.floorAltColor
    ctx.fillRect(-260, -72, 620, 144)
    ctx.strokeStyle = theme.arenaBorderColor
    ctx.lineWidth = 2
    ctx.strokeRect(-256, -68, 612, 136)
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
    // Caminhos de pedra cruzando os jardins
    ctx.globalAlpha = 0.48
    ctx.fillStyle = '#252f38'
    ctx.fillRect(-52, bounds.y + 24, 104, height - 48)
    ctx.fillRect(bounds.x + 24, -52, width - 48, 104)
  } else if (room.id === 'black_lake_bridge') {
    // Pier de madeira ao sul da ponte
    ctx.globalAlpha = 0.95
    ctx.fillStyle = '#4c3424'
    ctx.fillRect(240, 116, 120, 160)
    ctx.strokeStyle = '#7c553b'
    ctx.lineWidth = 2
    ctx.strokeRect(241, 116, 118, 159)
    ctx.strokeStyle = '#2e1e14'
    ctx.lineWidth = 1
    for (let py = 132; py < 276; py += 16) {
      ctx.beginPath()
      ctx.moveTo(240, py)
      ctx.lineTo(360, py)
      ctx.stroke()
    }
    // Parapeitos de pedra da ponte
    ctx.fillStyle = '#475569'
    ctx.fillRect(-420, -122, 1036, 8)
    ctx.fillRect(-420, 114, 660, 8)
    ctx.fillRect(360, 114, 256, 8)
  } else if (room.id === 'great_hall') {
    // Passadeira cerimonial dourada no corredor central
    ctx.globalAlpha = 0.35
    ctx.fillStyle = '#78350f'
    ctx.fillRect(-48, -330, 96, 780)
    ctx.strokeStyle = '#f59e0b'
    ctx.lineWidth = 2
    ctx.strokeRect(-44, -326, 88, 772)
  } else if (room.id === 'grand_staircase') {
    // Degraus centrais de pedra + Retratos Mágicos nas paredes
    ctx.globalAlpha = 0.65
    ctx.strokeStyle = '#94a3b8'
    ctx.lineWidth = 1.5
    for (let s = -420; s <= -300; s += 16) {
      ctx.strokeRect(-56, s, 112, 12)
      ctx.strokeRect(-56, -s - 12, 112, 12)
    }
    const portraits = [-360, -180, 180, 360]
    for (const px of portraits) {
      ctx.fillStyle = '#92400e'
      ctx.fillRect(px - 22, bounds.y + 6, 44, 16)
      ctx.fillStyle = '#334155'
      ctx.fillRect(px - 18, bounds.y + 9, 36, 10)
      ctx.fillStyle = '#fbbf24'
      ctx.fillRect(px - 4, bounds.y + 11, 8, 6)
    }
  } else if (room.id === 'charms_classroom') {
    // Lousa rúnica na parede norte
    ctx.globalAlpha = 0.9
    ctx.fillStyle = '#0f2922'
    ctx.fillRect(-160, bounds.y + 6, 320, 18)
    ctx.strokeStyle = '#92400e'
    ctx.lineWidth = 2
    ctx.strokeRect(-160, bounds.y + 6, 320, 18)
    ctx.fillStyle = '#93c5fd'
    ctx.fillRect(-120, bounds.y + 13, 60, 2)
    ctx.fillRect(-30, bounds.y + 13, 70, 2)
    ctx.fillRect(70, bounds.y + 13, 50, 2)
  } else if (room.id.startsWith('dormitory_')) {
    const houseId = room.id.replace('dormitory_', '') as AcademyHouseId
    const house = ACADEMY_HOUSES[houseId]
    // Tapete central da sala comunal na cor da Casa
    ctx.globalAlpha = 0.52
    ctx.fillStyle = house.primaryColor
    ctx.fillRect(-190, 60, 380, 190)
    ctx.strokeStyle = house.secondaryColor
    ctx.lineWidth = 3
    ctx.strokeRect(-184, 66, 368, 178)
    // Estandarte / Brasão da Casa na parede norte
    ctx.globalAlpha = 0.92
    ctx.fillStyle = house.primaryColor
    ctx.fillRect(-44, bounds.y + 6, 88, 22)
    ctx.strokeStyle = house.secondaryColor
    ctx.lineWidth = 2
    ctx.strokeRect(-44, bounds.y + 6, 88, 22)
    ctx.fillStyle = house.secondaryColor
    ctx.fillRect(-10, bounds.y + 12, 20, 10)
    // Janelas submersas esmeralda em Viperion
    if (room.id === 'dormitory_viperion') {
      for (const wx of [-260, 200]) {
        ctx.fillStyle = '#064e3b'
        ctx.fillRect(wx, bounds.y + 6, 60, 16)
        ctx.fillStyle = '#10b981'
        ctx.fillRect(wx + 6, bounds.y + 9, 48, 10)
      }
    }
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
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.25)'
    ctx.lineWidth = 2
    ctx.strokeRect(zone.x + 1, zone.y + 1, zone.width - 2, zone.height - 2)
  }
  ctx.restore()
}

export interface RoomRenderOptions {
  cameraPosition?: Vector2D
  viewport?: Size
  timeSec?: number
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

  // 1. Piso pixel-art 32x32 com frustum culling baseado na câmera + viewport
  const tile0 = getRoomFloorTile(room.id, 0)
  const tile1 = getRoomFloorTile(room.id, 1)

  ctx.save()
  ctx.beginPath()
  ctx.rect(bounds.x, bounds.y, width, height)
  ctx.clip()

  ctx.fillStyle = theme.floorBaseColor
  ctx.fillRect(bounds.x, bounds.y, width, height)

  if (tile0 && tile1) {
    const cam = options.cameraPosition ?? { x: 0, y: 0 }
    const vp = options.viewport ?? { width, height }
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

  // 2. Regiões de água animada (Lago Negro) e marcações arquitetônicas centrais
  drawAnimatedWaterZones(ctx, room, timeSec)
  drawRoomArchitecturalMarkings(ctx, room, theme)

  // 3. Paredes externas e pilares 2.5D alinhados ao hitbox exato
  drawTiledWalls(ctx, room, room.walls, theme, timeSec)
  if (room.id === 'central_courtyard') drawFountain(ctx)

  // 4. Portais e props interativos pixel-art
  for (const door of room.portals) {
    drawDirectionalPortal(ctx, door, theme.arenaBorderColor, zoom, timeSec)
  }
  for (const prop of room.props) {
    drawProp(ctx, prop, prop === nearby, state, theme, timeSec)
  }
}
