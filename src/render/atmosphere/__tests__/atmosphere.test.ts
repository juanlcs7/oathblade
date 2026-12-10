import { describe, expect, it } from 'vitest'
import { createFirstBoss } from '../../../core/bosses/BossAI'
import type { ProjectileEntity } from '../../../core/combat/Projectile'
import { createWizard } from '../../../core/entities/Wizard'
import { CASTLE_ROOMS } from '../../../core/world/CastleRooms'
import type { RoomId } from '../../../core/world/RoomTypes'
import {
  AmbientParticleSystem,
  MAX_AMBIENT_PARTICLES,
  resolveRoomAtmosphereProfile,
} from '../AmbientParticleSystem'
import { collectRoomLightSources } from '../DynamicLightingRenderer'

const ALL_ROOMS: readonly RoomId[] = [
  'central_courtyard',
  'dueling_club',
  'wand_workshop',
  'library',
  'boss_sanctum',
  'secret_chamber',
]

describe('AmbientParticleSystem e perfis atmosféricos', () => {
  it('resolveRoomAtmosphereProfile retorna perfis válidos para as 6 salas com vinheta reduzida em combate', () => {
    for (const roomId of ALL_ROOMS) {
      const profile = resolveRoomAtmosphereProfile(roomId)
      expect(profile.roomId).toBe(roomId)
      expect(profile.particleCount).toBeGreaterThanOrEqual(28)
      expect(profile.particleCount).toBeLessThanOrEqual(MAX_AMBIENT_PARTICLES)
      expect(profile.primaryColor).toMatch(/^#[0-9a-f]{6}$/i)
      expect(profile.secondaryColor).toMatch(/^#[0-9a-f]{6}$/i)
      expect(profile.sizeRange.min).toBeGreaterThanOrEqual(2)
      expect(profile.sizeRange.max).toBeLessThanOrEqual(4)
    }

    expect(resolveRoomAtmosphereProfile('dueling_club').vignetteAlpha).toBeLessThanOrEqual(0.16)
    expect(resolveRoomAtmosphereProfile('boss_sanctum').vignetteAlpha).toBeLessThanOrEqual(0.16)
    expect(resolveRoomAtmosphereProfile('central_courtyard').vignetteAlpha).toBeCloseTo(0.24)
    expect(resolveRoomAtmosphereProfile('secret_chamber').vignetteAlpha).toBeCloseTo(0.24)
  })

  it('inicializa e atualiza partículas de boss_sanctum mantendo todas dentro de [0, width] x [0, height]', () => {
    const system = new AmbientParticleSystem()
    const bounds = { width: 1500, height: 1100 }
    system.resetForRoom('boss_sanctum', bounds)

    const initial = system.particles.map(p => ({ x: p.x, y: p.y }))
    expect(initial.length).toBe(resolveRoomAtmosphereProfile('boss_sanctum').particleCount)
    expect(initial.length).toBeLessThanOrEqual(MAX_AMBIENT_PARTICLES)

    for (let i = 0; i < 60; i++) {
      system.update(0.016, bounds, 1.65)
    }

    const updated = system.particles
    expect(updated.length).toBe(initial.length)
    let movedCount = 0
    for (let i = 0; i < updated.length; i++) {
      const p = updated[i]
      expect(p.x).toBeGreaterThanOrEqual(0)
      expect(p.x).toBeLessThanOrEqual(bounds.width)
      expect(p.y).toBeGreaterThanOrEqual(0)
      expect(p.y).toBeLessThanOrEqual(bounds.height)
      if (p.x !== initial[i].x || p.y !== initial[i].y) movedCount++
    }
    expect(movedCount).toBe(updated.length)
  })
})

describe('DynamicLightingRenderer - collectRoomLightSources', () => {
  it('gera luz para a varinha do bruxo, lareiras, projéteis e boss', () => {
    const wizard = createWizard(0, 0)
    const room = CASTLE_ROOMS.boss_sanctum
    const projectile: ProjectileEntity = {
      id: 'ignis-1',
      ownerId: wizard.id,
      kind: 'ignis_bolt',
      position: { x: 120, y: 40 },
      velocity: { x: 400, y: 0 },
      radius: 10,
      damage: 26,
      stabilityDamage: 20,
      magicGainOnHit: 0,
      remainingLife: 1.2,
    }
    const boss = createFirstBoss()

    const lights = collectRoomLightSources({
      roomId: room.id,
      wizard,
      props: room.props,
      exits: room.portals,
      projectiles: [projectile],
      boss,
      timeSec: 1.5,
    })

    // 1 varinha + 2 props luminosos (boss_altar + fast_travel_hearth) + 1 portal + 1 projétil + 1 boss
    expect(lights.length).toBe(6)
    expect(lights[0].color).toBe(wizard.wandVisualTheme.primaryColor)
    expect(lights.some(l => l.x === projectile.position.x && l.y === projectile.position.y)).toBe(true)
    expect(lights.some(l => l.x === boss.position.x && l.color === '#38bdf8')).toBe(true)

    // Na Fase de Fúria do Boss, o halo muda para carmesim (#ef4444)
    boss.enraged = true
    const enragedLights = collectRoomLightSources({
      roomId: room.id,
      wizard,
      props: room.props,
      exits: room.portals,
      projectiles: [],
      boss,
      timeSec: 1.5,
    })
    expect(enragedLights.some(l => l.x === boss.position.x && l.color === '#ef4444')).toBe(true)
  })
})
