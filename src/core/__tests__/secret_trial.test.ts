import { describe, expect, it } from 'vitest'
import { applyMirrorOathDamageRule, createMirrorOathOpponent, grantSecretTrialExclusiveReward } from '../quests/SecretTrialSystem'
import { WorldManager } from '../world/WorldManager'
import { InputAccumulator } from '../input/InputAccumulator'
import { tryTriggerSpellReaction, detonateBallisticImpact } from '../combat/ElementalReactions'
import { updateTargetStatuses } from '../combat/StatusEffects'
import { castWizardUltimate } from '../combat/SpecialSystem'
import { startBeamClash, finishBeamClash } from '../combat/BeamClashSystem'
import type { ProjectileEntity } from '../combat/Projectile'

const idle = new InputAccumulator().consumeTickFrame()
const dt = 1 / 60
const aim = { x: 1, y: 0 }
function trial() {
  const world = new WorldManager('secret_chamber')
  expect(world.startSecretTrial()).toBe(true)
  world.wizard.computedStats.goldMultiplier = 1
  freezeOpponent(world)
  return world
}
function freezeOpponent(world: WorldManager) {
  const target = world.rival!
  target.statuses.rooted = 100
  target.shieldLockoutTimer = target.primaryCooldownRemaining = 100
  for (const key of Object.keys(target.spellCooldowns) as (keyof typeof target.spellCooldowns)[]) target.spellCooldowns[key] = 100
}
function shot(world: WorldManager, enemy = false): ProjectileEntity {
  return { id: 'trial-shot-' + world.nextProjectileId++, ownerId: enemy ? world.rival!.id : world.wizard.id,
    kind: 'arcane_spark', position: { x: enemy ? world.wizard.position.x + 42 : world.rival!.position.x - 25, y: 90 },
    velocity: { x: enemy ? -640 : 640, y: 0 }, radius: 6, damage: 14, stabilityDamage: 22, remainingLife: 1.6, magicGainOnHit: 12 }
}
function landParry(world: WorldManager) {
  const count = world.secretTrial.parryHitsLanded
  const p = shot(world, true)
  world.projectiles.push(p)
  world.update(dt, { ...idle, aimDirection: aim, shieldHeld: true, shieldJustPressed: true })
  expect(p.deflected).toBe(true)
  expect(p.ownerId).toBe(world.wizard.id)
  for (let i = 0; i < 100 && world.secretTrial.parryHitsLanded === count; i++) world.update(dt, { ...idle, aimDirection: aim })
  expect(world.secretTrial.parryHitsLanded).toBe(count + 1)
}
function reaction(world: WorldManager, kind: 'shatter' | 'blazing_pyre') {
  const target = world.rival!
  target.guardBrokenTimer = 0
  if (kind === 'shatter') target.statuses.chilled = 3
  else target.statuses.rooted = 3
  return tryTriggerSpellReaction({ spellId: kind === 'shatter' ? 'depulso' : 'ignis',
    primaryTarget: target, allTargets: [target], walls: world.projectileWalls, events: world.combatEvents, wasGuardBroken: false })
}
function win(world: WorldManager) {
  landParry(world)
  landParry(world)
  expect(world.rival!.hp).toBe(180)
  expect(reaction(world, 'shatter')).toBe('shatter')
  expect(world.rival!.hp).toBe(40)
  expect(reaction(world, 'blazing_pyre')).toBe('blazing_pyre')
  world.update(dt, idle)
}
describe('Égide Reflexiva', () => {
  it.each([['direct_attack', 1], ['parry_deflect', 120], ['elemental_reaction', 140]] as const)('%s aplica %s', (source, damage) => {
    expect(applyMirrorOathDamageRule({ rawDamage: 99999, source })).toBe(damage)
  })
  it('cria Vesper na Câmara Oculta com identidade exclusiva', () => {
    const opponent = createMirrorOathOpponent({ x: 20, y: 30 })
    expect(opponent).toMatchObject({ id: 'vesper_secret_echo', roomId: 'secret_chamber', hp: 420,
      attack: 16, defense: 12, maxMagic: 140, isMirrorOathTrial: true, position: { x: 20, y: 30 } })
    expect(opponent.profile).toMatchObject({ moveSpeed: 210, reactionCooldownSec: 2.8, parryChance: 0.2 })
  })
  it('Faísca, crítico, Supremo e choque não atravessam a mitigação', () => {
    const world = trial()
    const target = world.rival!
    target.guardBrokenTimer = 2
    world.projectiles.push(shot(world))
    world.update(dt, { ...idle, aimDirection: aim })
    expect(target.hp).toBe(419)
    expect(world.combatEvents.some(e => e.type === 'mirror_aegis')).toBe(true)
    world.wizard.specialCharge = 100
    world.wizard.facingAngle = 0
    castWizardUltimate(world)
    expect(target.hp).toBe(418)
    world.beamClash = startBeamClash(world.wizard.position, target.id, target.position)
    finishBeamClash(world, true)
    expect(target.hp).toBe(417)
    expect(world.secretTrial.parryHitsLanded).toBe(0)
    expect(world.secretTrial.reactionHitsLanded).toBe(0)
  })
  it('queimadura mantém o status de combo sem virar dano por frame', () => {
    const world = trial(), target = world.rival!
    target.statuses.burning = 5
    for (let i = 0; i < 60; i++) updateTargetStatuses(target, [], dt)
    expect(target.hp).toBe(420)
    expect(target.statuses.burning).toBeGreaterThan(3)
  })
  it.each(['shatter', 'blazing_pyre', 'overload', 'ballistic_impact'] as const)('reação %s causa 140 de dano verdadeiro', kind => {
    const world = trial(), target = world.rival!
    if (kind === 'shatter' || kind === 'blazing_pyre') reaction(world, kind)
    else if (kind === 'ballistic_impact') detonateBallisticImpact(target, world.combatEvents)
    else {
      target.statuses.soaked = 4
      tryTriggerSpellReaction({ spellId: 'fulmen', primaryTarget: target, allTargets: [target],
        walls: [], events: world.combatEvents })
    }
    expect(target.hp).toBe(280)
    expect(world.secretTrial.reactionHitsLanded).toBe(1)
  })
})
describe('Fluxo da Provação Secreta', () => {
  it('dois Parries reais e duas reações vencem, premiam e não duplicam a exclusiva na repetição', () => {
    const world = trial()
    const fragments = world.wallet.bossFragments
    win(world)
    expect(world.secretTrial).toMatchObject({ status: 'completed', attempts: 1,
      parryHitsLanded: 2, reactionHitsLanded: 2, rewardClaimed: true })
    const templateId = 'tip_legendary_mirror_oath'
    const part = world.wandInventory.find(p => p.templateId === templateId)!
    expect(part).toMatchObject({ rarity: 'legendary', slot: 'tip', level: 1, awakeningTier: 0, passives: ['sovereign_aura'] })
    expect(world.wallet.coins).toBe(400)
    expect(world.wallet.bossFragments).toBe(fragments + 3)
    for (let i = 0; i < 180; i++) world.update(dt, idle)
    world.awardSecretTrialReward()
    expect(world.wallet.coins).toBe(400)
    expect(world.startSecretTrial()).toBe(true)
    freezeOpponent(world)
    win(world)
    expect(world.secretTrial.attempts).toBe(2)
    expect(world.wallet.coins).toBe(520)
    expect(world.wallet.bossFragments).toBe(fragments + 3)
    expect(world.wandInventory.filter(p => p.templateId === templateId)).toHaveLength(1)
    expect(world.lastSecretTrialVictory).toMatchObject({ coinsEarned: 120, bossFragmentsEarned: 0, exclusivePartName: '' })
  })
  it('recompensa aplica multiplicador e a função pura é idempotente', () => {
    const world = trial()
    world.wizard.computedStats.goldMultiplier = 1.2
    const params = { trialState: world.secretTrial, wizard: world.wizard, wallet: world.wallet, wandInventory: world.wandInventory }
    expect(grantSecretTrialExclusiveReward(params)?.coinsEarned).toBe(480)
    const snapshot = JSON.stringify(world.wallet)
    expect(grantSecretTrialExclusiveReward(params)).toBeNull()
    expect(JSON.stringify(world.wallet)).toBe(snapshot)
  })
  it.each(['before_tick', 'during_tick'] as const)('derrota segura %s restaura recursos sem perder itens', mode => {
    const world = trial()
    const inventory = JSON.stringify(world.wandInventory), wallet = { ...world.wallet }
    world.wizard.hp = mode === 'before_tick' ? 0 : 1
    if (mode === 'during_tick') {
      const p = shot(world, true)
      p.position.x = world.wizard.position.x + 23
      world.projectiles.push(p)
    }
    world.update(dt, idle)
    expect(world.secretTrial.status).toBe('not_started')
    expect(world.currentRoomId).toBe('secret_chamber')
    expect(world.wizard).toMatchObject({ hp: world.wizard.maxHp, magic: world.wizard.maxMagic, stability: 100 })
    expect(world.rival).toBeNull()
    expect(world.beamClash).toBeNull()
    expect(world.projectiles).toHaveLength(0)
    expect(world.wallet).toEqual(wallet)
    expect(JSON.stringify(world.wandInventory)).toBe(inventory)
    expect(world.startSecretTrial()).toBe(true)
  })
  it('altar abre o modal, valida sala e impede reinício durante tentativa ativa', () => {
    expect(new WorldManager().startSecretTrial()).toBe(false)
    const world = new WorldManager('secret_chamber')
    expect(world.interactWithNearby()).toMatchObject({ panelKind: 'secret_trial_altar' })
    expect(world.startSecretTrial()).toBe(true)
    expect(world.activeInteraction).toBeNull()
    expect(world.startSecretTrial()).toBe(false)
    expect(world.secretTrial.attempts).toBe(1)
    world.abandonSecretTrial()
    expect(world.secretTrial.status).toBe('not_started')
    expect(world.rival).toBeNull()
    expect(world.startSecretTrial()).toBe(true)
    expect(world.secretTrial.attempts).toBe(2)
  })
  it('sair pelo portal abandona o encontro sem levar Vesper ao pátio', () => {
    const world = trial()
    world.wizard.position = { x: 0, y: -250 }
    world.update(dt, idle)
    expect(world.currentRoomId).toBe('central_courtyard')
    expect(world.secretTrial.status).toBe('not_started')
    expect(world.rival).toBeNull()
    expect(world.projectiles).toHaveLength(0)
  })
})

