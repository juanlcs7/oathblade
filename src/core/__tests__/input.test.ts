import { describe, expect, it } from 'vitest'
import { InputAccumulator } from '../input/InputAccumulator'
import { resolveAimDirection, type AimTarget } from '../input/AimAssist'

describe('InputAccumulator', () => {
  it('entrega a borda uma vez e mantém o escudo segurado nos ticks seguintes', () => {
    const input = new InputAccumulator()
    input.setAction('shield', true)
    input.setAction('dash', true)
    expect(input.consumeTickFrame()).toMatchObject({ shieldHeld: true, shieldJustPressed: true, dashJustPressed: true })
    input.setAction('shield', true)
    input.setAction('dash', true)
    expect(input.consumeTickFrame()).toMatchObject({ shieldHeld: true, shieldJustPressed: false, dashJustPressed: false })
    input.setAction('shield', false)
    expect(input.consumeTickFrame().shieldHeld).toBe(false)
    input.setAction('shield', true)
    expect(input.consumeTickFrame().shieldJustPressed).toBe(true)
  })

  it('preserva toques completos entre ticks e devolve quadros independentes', () => {
    const input = new InputAccumulator()
    for (const action of ['primary', 'shield', 'spell3', 'ultimate'] as const) {
      input.setAction(action, true, 'touch')
      input.setAction(action, false, 'touch')
    }
    const first = input.consumeTickFrame()
    expect(first).toMatchObject({
      primaryAttackHeld: true, shieldHeld: false, shieldJustPressed: true,
      spellJustPressed: [false, false, true, false], ultimateJustPressed: true,
    })
    expect(input.consumeTickFrame()).toMatchObject({
      primaryAttackHeld: false, shieldJustPressed: false,
      spellJustPressed: [false, false, false, false], ultimateJustPressed: false,
    })
    expect(first.spellJustPressed[2]).toBe(true)
  })

  it('entrega a direção do arraste no tick do feitiço após soltar o botão', () => {
    const input = new InputAccumulator()
    input.setAim({ x: 0, y: -4 }, 'touch')
    input.setAction('spell1', true, 'touch')
    input.finishTouchAim('spell1')
    input.setAction('spell1', false, 'touch')
    input.setAim(null, 'touch')
    expect(input.consumeTickFrame()).toMatchObject({ aimDirection: { x: 0, y: -1 }, spellJustPressed: [true, false, false, false] })
    expect(input.consumeTickFrame().aimDirection).toBeNull()
  })

  it('limita a magnitude combinada e preserva o estado da outra fonte no reset', () => {
    const input = new InputAccumulator()
    input.setMove({ x: 1, y: 0 })
    input.setMove({ x: 0, y: 1 }, 'touch')
    input.setAction('shield', true)
    input.setAction('dash', true, 'touch')
    const { x, y } = input.consumeTickFrame().move
    expect(Math.hypot(x, y)).toBeCloseTo(1)
    input.reset('touch')
    expect(input.consumeTickFrame()).toMatchObject({ move: { x: 1, y: 0 }, shieldHeld: true, dashJustPressed: false })
  })
})

describe('resolveAimDirection', () => {
  const targets: AimTarget[] = [
    { id: 'inativo', position: { x: 41, y: 30 }, active: false },
    { id: 'distante', position: { x: 0, y: 310 }, active: true },
    { id: 'próximo', position: { x: 40, y: 150 }, active: true },
  ]
  const params = {
    wizardPos: { x: 40, y: 30 }, currentFacingAngle: Math.PI / 2,
    manualAim: null, moveIntent: { x: -1, y: 0 }, targets,
  }

  it('prioriza e normaliza a mira manual mesmo com um alvo próximo', () => {
    expect(resolveAimDirection({ ...params, manualAim: { x: 3, y: 4 } }))
      .toEqual({ direction: { x: 0.6, y: 0.8 }, lockedTargetId: null })
  })

  it('escolhe o alvo ativo mais próximo', () => {
    expect(resolveAimDirection(params)).toEqual({ direction: { x: 0, y: 1 }, lockedTargetId: 'próximo' })
  })

  it('inclui 480 px e usa o movimento fora do alcance', () => {
    const target = { id: 'limite', active: true, position: { x: 520, y: 30 } }
    expect(resolveAimDirection({ ...params, targets: [target] }).lockedTargetId).toBe('limite')
    target.position.x++
    expect(resolveAimDirection({ ...params, targets: [target] }))
      .toEqual({ direction: { x: -1, y: 0 }, lockedTargetId: null })
  })

  it('respeita o alcance configurado e conserva o ângulo em repouso', () => {
    const aim = resolveAimDirection({ ...params, maxAssistRange: 50, moveIntent: { x: 0, y: 0 } })
    expect(aim.lockedTargetId).toBeNull()
    expect(aim.direction.x).toBeCloseTo(0)
    expect(aim.direction.y).toBeCloseTo(1)
  })
})
