import { describe, expect, it } from 'vitest'
import { CASTLE_ROOMS } from '../../../core/world/CastleRooms'
import {
  createAmbientStudentsForRoom,
  resolveRoomArchitecturalDecor,
  updateAmbientStudents,
} from '../CastleLifeSystem'

describe('CastleLifeSystem — Vida Arquitetônica e Estudantes Ambiente (Dia 41)', () => {
  it('createAmbientStudentsForRoom popula salas sociais com múltiplas Casas, dormitórios com sua Casa e zera salas de combate', () => {
    const hallStudents = createAmbientStudentsForRoom(CASTLE_ROOMS.great_hall)
    expect(hallStudents.length).toBeGreaterThanOrEqual(3)
    expect(hallStudents.length).toBeLessThanOrEqual(6)
    const hallHouses = new Set(hallStudents.map(s => s.houseId))
    expect(hallHouses.size).toBeGreaterThanOrEqual(4)

    const aethelgardStudents = createAmbientStudentsForRoom(CASTLE_ROOMS.dormitory_aethelgard)
    expect(aethelgardStudents).toHaveLength(3)
    expect(aethelgardStudents.every(s => s.houseId === 'aethelgard')).toBe(true)

    expect(createAmbientStudentsForRoom(CASTLE_ROOMS.dueling_club)).toHaveLength(0)
    expect(createAmbientStudentsForRoom(CASTLE_ROOMS.boss_sanctum)).toHaveLength(0)
    expect(createAmbientStudentsForRoom(CASTLE_ROOMS.secret_chamber)).toHaveLength(0)
  })

  it('updateAmbientStudents mantém coordenadas finitas e dentro do raio de patrulha', () => {
    const room = CASTLE_ROOMS.castle_grounds
    const students = createAmbientStudentsForRoom(room)
    expect(students.length).toBeGreaterThan(0)

    for (let i = 0; i < 180; i++) {
      updateAmbientStudents(students, 1 / 60, room)
    }

    const halfW = room.size.width / 2
    const halfH = room.size.height / 2
    for (const s of students) {
      expect(Number.isFinite(s.x)).toBe(true)
      expect(Number.isFinite(s.y)).toBe(true)
      expect(Number.isFinite(s.facingAngle)).toBe(true)
      expect(Math.abs(s.x)).toBeLessThan(halfW)
      expect(Math.abs(s.y)).toBeLessThan(halfH)
      const dist = Math.hypot(s.x - s.homeX, s.y - s.homeY)
      expect(dist).toBeLessThanOrEqual(s.patrolRadius + 0.01)
    }
  })

  it('resolveRoomArchitecturalDecor retorna velas flutuantes, retratos animados e tochas nas salas certas', () => {
    const greatHallDecor = resolveRoomArchitecturalDecor(CASTLE_ROOMS.great_hall)
    expect(greatHallDecor.floatingCandles).toHaveLength(16)
    expect(greatHallDecor.stainedGlassBeams.length).toBeGreaterThan(0)

    const staircaseDecor = resolveRoomArchitecturalDecor(CASTLE_ROOMS.grand_staircase)
    expect(staircaseDecor.animatedPortraits.length).toBeGreaterThanOrEqual(4)
    expect(staircaseDecor.animatedPortraits.length).toBeLessThanOrEqual(6)

    const dungeonDecor = resolveRoomArchitecturalDecor(CASTLE_ROOMS.potions_dungeon)
    expect(dungeonDecor.wallTorches.length).toBeGreaterThanOrEqual(4)
  })
})
