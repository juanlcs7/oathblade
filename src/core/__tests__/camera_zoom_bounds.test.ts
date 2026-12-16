import { describe, expect, it } from 'vitest'
import {
  BASE_RPG_ZOOM_DESKTOP,
  BASE_RPG_ZOOM_MOBILE,
  Camera2D,
  clampCameraToRoom,
  computeRoomCoverZoom,
} from '../engine/Camera2D'
import { CASTLE_ROOMS } from '../world/CastleRooms'
import type { RoomId } from '../world/RoomTypes'

const TEST_VIEWPORTS = [
  { label: 'Desktop 1920x1080', width: 1920, height: 1080 },
  { label: 'Desktop 1280x720', width: 1280, height: 720 },
  { label: 'Mobile 390x844', width: 390, height: 844 },
] as const

describe('Câmera RPG com Zoom Adaptativo e Travamento Estrito nas Salas', () => {
  const allRoomIds = Object.keys(CASTLE_ROOMS) as RoomId[]

  it('mantém a janela visível estritamente dentro dos limites de todas as 16 salas em Desktop e Mobile', () => {
    expect(allRoomIds.length).toBeGreaterThanOrEqual(16)

    for (const roomId of allRoomIds) {
      const room = CASTLE_ROOMS[roomId]
      const halfRoomW = room.size.width / 2
      const halfRoomH = room.size.height / 2

      for (const vp of TEST_VIEWPORTS) {
        const effectiveZoom = computeRoomCoverZoom(vp, room.size)
        expect(effectiveZoom).toBeGreaterThanOrEqual(vp.width < 640 ? BASE_RPG_ZOOM_MOBILE : BASE_RPG_ZOOM_DESKTOP)
        expect(room.size.width * effectiveZoom).toBeGreaterThanOrEqual(vp.width)
        expect(room.size.height * effectiveZoom).toBeGreaterThanOrEqual(vp.height)

        const camera = new Camera2D(vp, room.size)
        expect(camera.zoom).toBeCloseTo(effectiveZoom, 8)

        // Testa o alvo nos 4 cantos extremos e no centro da sala
        const extremeTargets = [
          { x: -halfRoomW, y: -halfRoomH },
          { x: halfRoomW, y: -halfRoomH },
          { x: -halfRoomW, y: halfRoomH },
          { x: halfRoomW, y: halfRoomH },
          { x: 0, y: 0 },
        ]

        for (const target of extremeTargets) {
          camera.target = target
          camera.update(5)

          const halfViewW = (vp.width / camera.zoom) * 0.5
          const halfViewH = (vp.height / camera.zoom) * 0.5

          expect(camera.position.x - halfViewW).toBeGreaterThanOrEqual(-halfRoomW - 1e-6)
          expect(camera.position.x + halfViewW).toBeLessThanOrEqual(halfRoomW + 1e-6)
          expect(camera.position.y - halfViewH).toBeGreaterThanOrEqual(-halfRoomH - 1e-6)
          expect(camera.position.y + halfViewH).toBeLessThanOrEqual(halfRoomH + 1e-6)
        }
      }
    }
  })

  it('screenToWorld com effectiveZoom > 1 converte o centro da tela exatamente para (cameraX, cameraY)', () => {
    const vp = { width: 1280, height: 720 }
    const room = CASTLE_ROOMS.castle_grounds
    const camera = new Camera2D(vp, room.size)
    camera.position = clampCameraToRoom({ x: 240, y: -180 }, vp, camera.zoom, room.size)

    expect(camera.zoom).toBeGreaterThan(1)
    const centerWorld = camera.screenToWorld({ x: vp.width / 2, y: vp.height / 2 })
    expect(centerWorld.x).toBeCloseTo(camera.position.x, 10)
    expect(centerWorld.y).toBeCloseTo(camera.position.y, 10)

    const sampleWorld = { x: 315.5, y: -112.25 }
    const roundTrip = camera.screenToWorld(camera.worldToScreen(sampleWorld))
    expect(roundTrip.x).toBeCloseTo(sampleWorld.x, 10)
    expect(roundTrip.y).toBeCloseTo(sampleWorld.y, 10)
  })
})
