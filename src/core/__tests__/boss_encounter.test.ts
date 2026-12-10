import { describe, expect, it } from 'vitest'
import { createFirstBoss, updateBossEncounter } from '../bosses/BossAI'
import { rollBossVictoryRewards } from '../bosses/BossLoot'
import { Camera2D, computeAdaptiveZoom } from '../engine/Camera2D'
import { WorldManager } from '../world/WorldManager'
import { InputAccumulator } from '../input/InputAccumulator'
import { wizardIncomingDamage } from '../combat/WizardDamage'
import { damageCombatTarget } from '../entities/CombatTarget'

const dt = 1 / 60
const idle = new InputAccumulator().consumeTickFrame()
function encounter() {
  const world = new WorldManager('boss_sanctum', () => 0.5)
  world.startBossEncounter()
  return { world, boss: world.boss!, wizard: world.wizard }
}
describe('Archon Vael', () => {
  it('cria os atributos e alterna leque de cinco para sete na fúria', () => {
    const { world, boss } = encounter()
    expect(boss).toMatchObject({ hp: 1800, stability: 160, radius: 30, attack: 28, defense: 18, enraged: false })
    boss.patternCooldownRemaining = 0
    updateBossEncounter(dt, world, boss)
    expect(boss.telegraphRemaining).toBe(0.75)
    expect(world.projectiles).toHaveLength(0)
    updateBossEncounter(0.75, world, boss)
    expect(world.projectiles).toHaveLength(5)
    expect(world.projectiles.every(p => p.damage === 18 && p.stabilityDamage === 24)).toBe(true)
    world.projectiles.length = 0
    boss.hp = 700
    boss.patternCycleIndex = 0
    boss.patternCooldownRemaining = 0
    updateBossEncounter(dt, world, boss)
    expect(boss.enraged).toBe(true)
    expect(world.combatEvents.filter(e => e.type === 'boss_enrage')).toHaveLength(1)
    updateBossEncounter(0.75, world, boss)
    expect(world.projectiles).toHaveLength(7)
    expect(boss.patternCooldownRemaining).toBeCloseTo(1.12)
    expect(world.combatEvents.filter(e => e.type === 'boss_enrage')).toHaveLength(1)
  })
  it.each(['inside', 'outside', 'dash'] as const)('erupção respeita telégrafo, área e invulnerabilidade (%s)', mode => {
    const { world, boss, wizard } = encounter()
    boss.patternCycleIndex = 1
    boss.patternCooldownRemaining = 0
    updateBossEncounter(dt, world, boss)
    expect(boss.hazardZones).toHaveLength(3)
    const initialHp = wizard.hp
    if (mode === 'outside') wizard.position = { x: -600, y: -400 }
    if (mode === 'dash') wizard.invulnerableTimer = 0.3
    updateBossEncounter(0.99, world, boss)
    expect(wizard.hp).toBe(initialHp)
    updateBossEncounter(0.01, world, boss)
    expect(boss.hazardZones.every(z => z.detonated)).toBe(true)
    expect(wizard.hp).toBe(mode === 'inside' ? initialHp - wizardIncomingDamage(28, false, wizard.computedStats).finalDamage : initialHp)
    expect(wizard.statuses.burning).toBe(mode === 'inside' ? 3 : undefined)
    expect(wizard.stability).toBe(mode === 'inside' ? 65 : 100)
    const hp = wizard.hp
    updateBossEncounter(dt, world, boss)
    expect(wizard.hp).toBe(hp)
    expect(boss.hazardZones).toHaveLength(0)
  })
  it('gera cinco zonas na fúria e pausa ataques durante modais', () => {
    const { world, boss } = encounter()
    boss.enraged = true
    boss.patternCycleIndex = 1
    boss.patternCooldownRemaining = 0
    world.openAttributeTraining()
    updateBossEncounter(1, world, boss)
    expect(boss.activePattern).toBeNull()
    world.closeInteraction()
    updateBossEncounter(dt, world, boss)
    expect(boss.hazardZones).toHaveLength(5)
  })
  it.each(['fulmen', 'ultimate'] as const)('inicia choque na linha do feixe com %s e cancela o disparo antigo', spell => {
    const { world, boss, wizard } = encounter()
    wizard.position = { x: 0, y: 220 }
    boss.patternCycleIndex = 2
    boss.patternCooldownRemaining = 0
    updateBossEncounter(dt, world, boss)
    expect(boss.telegraphRemaining).toBe(0.95)
    wizard.specialCharge = 100
    world.update(dt, { ...idle, aimDirection: { x: 0, y: -1 }, ultimateJustPressed: spell === 'ultimate',
      spellJustPressed: [false, false, false, spell === 'fulmen'] })
    expect(world.beamClash).toMatchObject({ active: true, opponentId: boss.id })
    expect(boss.activePattern).toBeNull()
    expect(boss.telegraphBeamTimer).toBe(0)
    world.update(dt, { ...idle, strugglePresses: 20 })
    expect(world.beamClash).toBeNull()
    expect(boss.hp).toBeLessThan(boss.maxHp)
    expect(world.combatEvents.some(e => e.type === 'enemy_beam')).toBe(false)
  })
  it('o feixe respeita a linha e os pilares', () => {
    const { world, boss, wizard } = encounter()
    wizard.position = { x: 0, y: 220 }
    boss.patternCycleIndex = 2
    boss.patternCooldownRemaining = 0
    updateBossEncounter(dt, world, boss)
    const hp = wizard.hp
    world.projectileWalls.push({ id: 'cover', bounds: { x: -50, y: 50, width: 100, height: 20 } })
    updateBossEncounter(0.95, world, boss)
    expect(wizard.hp).toBe(hp)
    expect(world.combatEvents.find(e => e.type === 'enemy_beam')?.range).toBe(130)
  })
  it('o leque pode ser rebatido por Parry', () => {
    const { world, boss, wizard } = encounter()
    wizard.position = { x: 0, y: 100 }
    boss.patternCooldownRemaining = 0
    updateBossEncounter(dt, world, boss)
    updateBossEncounter(0.75, world, boss)
    const shot = world.projectiles[2]
    world.projectiles.splice(0, world.projectiles.length, shot)
    shot.position = { x: 0, y: 58 }
    world.update(dt, { ...idle, aimDirection: { x: 0, y: -1 }, shieldHeld: true, shieldJustPressed: true })
    expect(shot.ownerId).toBe(wizard.id)
    expect(shot.deflected).toBe(true)
    expect(wizard.hp).toBe(wizard.maxHp)
  })
  it('mira assistida, morte sem respawn, recompensa única e nova tentativa', () => {
    const { world, boss, wizard } = encounter()
    wizard.position = { x: 0, y: 200 }
    world.update(dt, idle)
    expect(world.lockedTargetId).toBe(boss.id)
    damageCombatTarget(boss, boss.maxHp, true)
    world.update(dt, idle)
    expect(world.lastBossVictory).toMatchObject({ isFirstKill: true, epicPieceShards: 8 })
    const coins = world.wallet.coins
    for (let i = 0; i < 180; i++) world.update(dt, idle)
    world.awardBossReward()
    expect(boss.hp).toBe(0)
    expect(world.wallet.coins).toBe(coins)
    expect(world.bossKillCount).toBe(1)
    world.startBossEncounter()
    damageCombatTarget(world.boss!, 1800, true)
    world.update(dt, idle)
    expect(world.lastBossVictory).toMatchObject({ isFirstKill: false, epicPieceShards: 5 })
    world.returnFromBoss()
    expect(world.currentRoomId).toBe('central_courtyard')
    expect(world.boss).toBeNull()
    expect(world.lastBossVictory).toBeNull()
  })
})
describe('Loot do Guardião', () => {
  it('paga recursos e ouro multiplicado, sem peça com roll 0.50', () => {
    const { world, boss, wizard } = encounter()
    wizard.computedStats.goldMultiplier = 1.2
    const before = { ...world.wallet }
    const result = rollBossVictoryRewards({ boss, isFirstKill: true, wizard, wallet: world.wallet,
      wandInventory: world.wandInventory, rng: () => 0.5 })
    expect(result).toMatchObject({ coinsEarned: 780, bossFragments: 3, refineMaterials: 12, epicPieceShards: 8, droppedPart: null })
    expect(world.wallet.bossFragments).toBe(before.bossFragments + 3)
    expect(world.wallet.refineMaterials).toBe(before.refineMaterials + 12)
    expect(world.wallet.epicPieceShards).toBe(before.epicPieceShards + 8)
  })
  it('dropa núcleo épico a 2%, mantém IDs únicos e exclui o limiar de 5%', () => {
    const { world, boss, wizard } = encounter()
    const params = { boss, isFirstKill: false, wizard, wallet: world.wallet, wandInventory: world.wandInventory }
    const first = rollBossVictoryRewards({ ...params, rng: () => 0.02 })
    expect(first.droppedPart).toMatchObject({ slot: 'core', rarity: 'epic', passives: ['pyre_catalyst'], level: 1 })
    expect(world.wandInventory).toContain(first.droppedPart)
    world.equipWandPart(first.droppedPart!.instanceId)
    const second = rollBossVictoryRewards({ ...params, rng: () => 0.02 })
    expect(second.droppedPart?.instanceId).not.toBe(first.droppedPart?.instanceId)
    expect(rollBossVictoryRewards({ ...params, rng: () => 0.05 }).droppedPart).toBeNull()
  })
})
describe('Câmera de boss', () => {
  it.each([[390, 0.74], [800, 0.8], [1280, 0.86]])('abre o zoom em largura %s', (width, zoom) => {
    expect(computeAdaptiveZoom({ width, height: 844 }, true)).toBe(zoom)
  })
  it('pondera o foco sem alterar o alvo do jogador e restaura o zoom ao sair', () => {
    const camera = new Camera2D({ width: 390, height: 844 })
    camera.target = { x: 100, y: 200 }
    camera.setBossFocus({ x: 300, y: 400 })
    camera.update(10)
    expect(camera.position.x).toBeCloseTo(156)
    expect(camera.position.y).toBeCloseTo(256)
    expect(camera.target).toEqual({ x: 100, y: 200 })
    camera.setViewport({ width: 1280, height: 720 })
    expect(camera.targetZoom).toBe(0.86)
    camera.setBossFocus(null)
    expect(camera.targetZoom).toBe(1)
  })
  it('factory não compartilha estado entre encontros', () => {
    const first = createFirstBoss(), second = createFirstBoss()
    first.statuses.burning = 3
    first.position.x = 50
    expect(second.statuses).toEqual({})
    expect(second.position.x).toBe(0)
  })
})

