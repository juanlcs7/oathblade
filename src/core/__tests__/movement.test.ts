import { describe, expect, it } from 'vitest'
import { GAME_CONFIG } from '../../shared/types'
import { createWizard, updateWizardMovement, type MovementIntent, type WizardState } from '../entities/Wizard'
import { resolveCircleRectCollision, resolveWizardCollisions, type WallCollider } from '../physics/Collision'
import { CASTLE_ROOMS } from '../world/CastleRooms'

const { FIXED_DT } = GAME_CONFIG
const pillar: WallCollider = { id: 'pillar', bounds: { x: 0, y: 0, width: 64, height: 64 } }

function step(wizard: WizardState, intent: MovementIntent, walls: WallCollider[] = []) {
  updateWizardMovement(wizard, intent, FIXED_DT)
  resolveWizardCollisions(wizard, walls)
}

describe('Movimento do bruxo', () => {
  it('acelera até a mesma velocidade escalar no eixo e na diagonal', () => {
    const axial = createWizard(0, 0)
    const diagonal = createWizard(0, 0)
    for (let i = 0; i < 90; i++) {
      step(axial, { moveX: 1, moveY: 0, aimDirection: null })
      step(diagonal, { moveX: 1, moveY: 1, aimDirection: null })
    }
    expect(axial.velocity.x).toBeCloseTo(240, 8)
    expect(Math.hypot(diagonal.velocity.x, diagonal.velocity.y)).toBeCloseTo(axial.velocity.x, 8)
    expect(diagonal.velocity.x).toBeCloseTo(diagonal.velocity.y)
    expect(diagonal.facingAngle).toBeCloseTo(Math.PI / 4)
  })

  it('respeita a mira durante o movimento e desacelera ao soltar as teclas', () => {
    const wizard = createWizard(0, 0)
    step(wizard, { moveX: 1, moveY: 0, aimDirection: { x: 0, y: -1 } })
    const speed = wizard.velocity.x
    expect(speed).toBeGreaterThan(0)
    expect(speed).toBeLessThan(wizard.moveSpeed)
    const idle = { moveX: 0, moveY: 0, aimDirection: null }
    step(wizard, idle)
    expect(wizard.velocity.x).toBeLessThan(speed)
    expect(wizard.velocity.x).toBeGreaterThan(0)
    for (let i = 0; i < 60; i++) step(wizard, idle)
    expect(wizard.velocity).toEqual({ x: 0, y: 0 })
    expect(wizard.facingAngle).toBeCloseTo(-Math.PI / 2)
  })
})

describe('Colisão deslizante', () => {
  it('bloqueia o eixo Y e preserva o movimento em X durante o contato', () => {
    const wall = { id: 'south', bounds: { x: -500, y: 0, width: 1200, height: 24 } }
    const wizard = createWizard(0, -40)
    const free = createWizard(0, -40)
    const diagonal = { moveX: 1, moveY: 1, aimDirection: null }
    for (let i = 0; i < 100; i++) {
      step(wizard, diagonal, [wall])
      step(free, diagonal)
      expect(wizard.position.y).toBeLessThanOrEqual(-wizard.radius)
    }
    expect(wizard.position.y).toBe(-wizard.radius)
    expect(wizard.velocity.y).toBe(0)
    expect(wizard.position.x).toBeCloseTo(free.position.x, 8)
  })

  it('contorna a quina de um pilar mantendo a distância mínima a cada tick', () => {
    const wizard = createWizard(-40, -64)
    let touchedCorner = false
    for (let i = 0; i < 120; i++) {
      step(wizard, { moveX: 0.7, moveY: 1, aimDirection: null }, [pillar])
      const { x, y } = wizard.position
      const distance = Math.hypot(x - Math.max(0, Math.min(x, 64)), y - Math.max(0, Math.min(y, 64)))
      expect(distance).toBeGreaterThanOrEqual(wizard.radius - 1e-8)
      if (x < 0 && y < 0 && Math.abs(distance - wizard.radius) < 1e-8) touchedCorner = true
    }
    expect(touchedCorner).toBe(true)
    expect(wizard.position.x).toBeGreaterThan(64 + wizard.radius)
    expect(wizard.position.y).toBeGreaterThan(64)
  })

  it.each([[0, 0], [64, 32], [32, 1], [32, 32]])('expulsa um centro em (%i, %i) pela face mais próxima', (x, y) => {
    const result = resolveCircleRectCollision({ x, y }, 18, pillar.bounds)
    expect(Math.hypot(result.x - x, result.y - y)).toBeCloseTo(18 + Math.min(x, 64 - x, y, 64 - y))
    expect(resolveCircleRectCollision(result, 18, pillar.bounds)).toEqual(result)
  })

  it('mantém o bruxo dentro da arena no encontro das paredes e permite recuar', () => {
    const wizard = createWizard(500, 300)
    const { walls } = CASTLE_ROOMS.dueling_club
    for (let i = 0; i < 120; i++) step(wizard, { moveX: 1, moveY: 1, aimDirection: null }, walls)
    expect(wizard.position).toEqual({ x: 650 - 24 - 18, y: 450 - 24 - 18 })
    step(wizard, { moveX: -1, moveY: -1, aimDirection: null }, walls)
    expect(wizard.velocity.x).toBeLessThan(0)
    expect(wizard.velocity.y).toBeLessThan(0)
  })
})
