import { describe, expect, it } from 'vitest'
import type { RoomId } from '../../../core/world/RoomTypes'
import { getRoomVisualTheme } from '../RoomThemeConfig'
import { getRoomFloorTile, getRoomWallTile, pickFloorTileVariant } from '../RoomTileAtlas'

const ALL_ROOMS: readonly RoomId[] = [
  'central_courtyard',
  'dueling_club',
  'wand_workshop',
  'library',
  'boss_sanctum',
  'secret_chamber',
]

describe('RoomThemeConfig e RoomTileAtlas', () => {
  it('getRoomVisualTheme retorna temas válidos e distintos para todas as 6 salas', () => {
    const styles = new Set<string>()
    const baseColors = new Set<string>()

    for (const roomId of ALL_ROOMS) {
      const theme = getRoomVisualTheme(roomId)
      expect(theme.roomId).toBe(roomId)
      expect(theme.floorBaseColor).toMatch(/^#[0-9a-f]{6}$/i)
      expect(theme.floorAltColor).toMatch(/^#[0-9a-f]{6}$/i)
      expect(theme.floorGroutColor).toMatch(/^#[0-9a-f]{6}$/i)
      expect(theme.floorAccentColor).toMatch(/^#[0-9a-f]{6}$/i)
      expect(theme.wallTopColor).toMatch(/^#[0-9a-f]{6}$/i)
      expect(theme.wallFaceColor).toMatch(/^#[0-9a-f]{6}$/i)
      expect(theme.wallTrimColor).toMatch(/^#[0-9a-f]{6}$/i)
      expect(theme.arenaBorderColor).toMatch(/^#[0-9a-f]{6}$/i)
      styles.add(theme.floorStyle)
      baseColors.add(theme.floorBaseColor)
    }

    expect(styles.size).toBe(6)
    expect(baseColors.size).toBe(6)
  })

  it('pickFloorTileVariant é determinístico e produz distribuição mista em grade 10x10', () => {
    let zeros = 0
    let ones = 0

    for (let y = -5; y < 5; y++) {
      for (let x = -5; x < 5; x++) {
        const first = pickFloorTileVariant(x, y)
        const second = pickFloorTileVariant(x, y)
        expect(first).toBe(second)
        expect(first === 0 || first === 1).toBe(true)
        if (first === 0) zeros++
        else ones++
      }
    }

    expect(zeros).toBeGreaterThan(0)
    expect(ones).toBeGreaterThan(0)
    expect(zeros + ones).toBe(100)
  })

  it('getRoomFloorTile e getRoomWallTile retornam null com segurança no ambiente Node', () => {
    for (const roomId of ALL_ROOMS) {
      expect(() => getRoomFloorTile(roomId, 0)).not.toThrow()
      expect(() => getRoomFloorTile(roomId, 1)).not.toThrow()
      expect(() => getRoomWallTile(roomId, 'perimeter')).not.toThrow()
      expect(() => getRoomWallTile(roomId, 'pillar')).not.toThrow()
      expect(getRoomFloorTile(roomId, 0)).toBeNull()
      expect(getRoomFloorTile(roomId, 1)).toBeNull()
      expect(getRoomWallTile(roomId, 'perimeter')).toBeNull()
      expect(getRoomWallTile(roomId, 'pillar')).toBeNull()
    }
  })
})
