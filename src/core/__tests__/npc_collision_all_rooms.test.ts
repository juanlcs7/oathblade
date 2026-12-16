import { describe, expect, it } from 'vitest'
import {
  AMBIENT_NPC_RADIUS,
  createAmbientStudentsForRoom,
  updateAmbientStudents,
} from '../../render/castle/CastleLifeSystem'
import { CASSIAN_PROFILE, createRivalDuelist, updateDuelistAI } from '../ai/DuelistAI'
import { updateTargetStatuses } from '../combat/StatusEffects'
import { createWizard } from '../entities/Wizard'
import { CASTLE_ROOMS } from '../world/CastleRooms'
import { createInitialMovingStaircaseState, updateMovingStaircase } from '../world/MovingStaircaseSystem'
import type { RoomId } from '../world/RoomTypes'
import {
  findNearestWalkablePoint,
  isPositionWalkable,
  resolveEntityMovement,
} from '../world/WalkabilityValidator'

describe('Colisão e Caminhabilidade de NPCs, Bots e Jogador em Todas as 16 Salas', () => {
  const allRoomIds = Object.keys(CASTLE_ROOMS) as RoomId[]

  it('cobre todas as 16 salas do Castelo', () => {
    expect(allRoomIds.length).toBeGreaterThanOrEqual(16)
  })

  it.each(allRoomIds)(
    'mantém 100% dos NPCs, bot de duelo (com knockback) e jogador caminháveis por 30s (600 frames) em %s',
    roomId => {
      const room = CASTLE_ROOMS[roomId]
      const stair = roomId === 'grand_staircase' ? createInitialMovingStaircaseState() : undefined

      // 1. Jogador em ponto inicial seguro
      const safeWizardSpawn = findNearestWalkablePoint(room, room.spawnPoint.x, room.spawnPoint.y, 18, stair)
      const wizard = createWizard(safeWizardSpawn.x, safeWizardSpawn.y)
      expect(isPositionWalkable(room, wizard.position.x, wizard.position.y, wizard.radius, stair)).toBe(true)

      // 2. NPCs ambientais da sala
      const students = createAmbientStudentsForRoom(room, stair)
      for (const s of students) {
        expect(isPositionWalkable(room, s.x, s.y, AMBIENT_NPC_RADIUS, stair)).toBe(true)
      }

      // 3. Bot de duelo posicionado em ponto caminhável da sala
      const botSpawn = findNearestWalkablePoint(room, room.spawnPoint.x + 80, room.spawnPoint.y - 60, 18, stair)
      const bot = createRivalDuelist(CASSIAN_PROFILE, botSpawn)
      bot.roomId = roomId
      expect(isPositionWalkable(room, bot.position.x, bot.position.y, bot.radius, stair)).toBe(true)

      const dt = 0.05
      const totalFrames = 600 // 30 segundos

      for (let frame = 0; frame < totalFrames; frame++) {
        // Atualiza escadaria móvel se for 'grand_staircase' (passando pelos ciclos de aviso e rotação)
        if (stair) {
          updateMovingStaircase(stair, dt, wizard)
        }

        // Movimenta o jogador testando direção rotativa contínua com resolveEntityMovement
        const moveAngle = frame * 0.09
        const desiredWx = wizard.position.x + Math.cos(moveAngle) * 180 * dt
        const desiredWy = wizard.position.y + Math.sin(moveAngle) * 180 * dt
        const resolvedWizard = resolveEntityMovement(
          room,
          wizard.position.x,
          wizard.position.y,
          desiredWx,
          desiredWy,
          wizard.radius,
          stair,
        )
        wizard.position.x = resolvedWizard.x
        wizard.position.y = resolvedWizard.y

        // Aplica knockback periódico (simulando Depulso / Accio) no bot de duelo
        if (frame % 75 === 20) {
          const kbAngle = (frame / 75) * 1.3
          bot.knockbackVelocity = {
            x: Math.cos(kbAngle) * 480,
            y: Math.sin(kbAngle) * 480,
          }
        }
        updateTargetStatuses(bot, room.walls, dt, [], room, stair)
        updateDuelistAI({
          duelist: bot,
          wizard,
          projectiles: [],
          walls: room.walls,
          dt,
          room,
          movingStaircase: stair,
        })

        // Atualiza NPCs ambientais
        updateAmbientStudents(students, dt, room, stair)

        // Asserções rigorosas em TODOS os 600 frames:
        expect(isPositionWalkable(room, wizard.position.x, wizard.position.y, wizard.radius, stair)).toBe(true)
        expect(isPositionWalkable(room, bot.position.x, bot.position.y, bot.radius, stair)).toBe(true)
        for (const s of students) {
          expect(isPositionWalkable(room, s.x, s.y, AMBIENT_NPC_RADIUS, stair)).toBe(true)
        }
      }
    },
  )

  it('resolveEntityMovement desliza ao longo de obstáculos e findNearestWalkablePoint resgata pontos no abismo', () => {
    const stairRoom = CASTLE_ROOMS.grand_staircase
    const stair = createInitialMovingStaircaseState()

    // Ponto no abismo escuro da Escadaria Monumental não é caminhável
    expect(isPositionWalkable(stairRoom, 250, -250, 15, stair)).toBe(false)

    // findNearestWalkablePoint resgata para um ponto válido sobre um patamar
    const rescued = findNearestWalkablePoint(stairRoom, 250, -250, 15, stair)
    expect(isPositionWalkable(stairRoom, rescued.x, rescued.y, 15, stair)).toBe(true)

    // Movimento tentando atravessar a parede norte do Salão Principal desliza em X e bloqueia em Y
    const hall = CASTLE_ROOMS.great_hall
    const safeNearNorth = findNearestWalkablePoint(hall, 0, -hall.size.height / 2 + 56, 15)
    const slid = resolveEntityMovement(hall, safeNearNorth.x, safeNearNorth.y, safeNearNorth.x + 20, -hall.size.height, 15)
    expect(slid.didCollide).toBe(true)
    expect(slid.x).toBe(safeNearNorth.x + 20)
    expect(slid.y).toBe(safeNearNorth.y)
    expect(isPositionWalkable(hall, slid.x, slid.y, 15)).toBe(true)
  })
})
