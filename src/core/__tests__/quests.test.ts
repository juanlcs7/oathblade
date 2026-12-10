import { describe, expect, it } from 'vitest'
import { WorldManager } from '../world/WorldManager'
import { claimQuestReward, createInitialQuestLog, recordQuestEvent } from '../quests/QuestSystem'
import { InputAccumulator } from '../input/InputAccumulator'
import { updateCombat } from '../combat/CombatSystem'

describe('Mural de Sidequests', () => {
  it('notifica apenas no terceiro parry e limita a contagem', () => {
    const log = createInitialQuestLog()
    const parry = { type: 'parry_landed' } as const
    expect(log.quest_parry_initiate).toMatchObject({ status: 'in_progress', currentCount: 0 })
    expect(recordQuestEvent(log, parry)).toEqual([])
    expect(recordQuestEvent(log, parry)).toEqual([])
    expect(recordQuestEvent(log, parry)).toEqual(['quest_parry_initiate'])
    expect(recordQuestEvent(log, parry)).toEqual([])
    expect(log.quest_parry_initiate).toMatchObject({ status: 'ready_to_claim', currentCount: 3 })
    expect(createInitialQuestLog(true).quest_castle_explorer).toMatchObject({ status: 'ready_to_claim', currentCount: 1 })
  })

  it('Alquimista concede +4 ataque, +56 PC e 100 moedas uma vez', () => {
    const world = new WorldManager()
    const attack = world.wizard.computedStats.attack
    const claim = () => world.claimSidequest('quest_elemental_alchemist')
    expect(claim().success).toBe(false)
    for (let i = 0; i < 3; i++) world.recordQuestEvent({ type: 'elemental_reaction_triggered', reaction: 'shatter' })
    expect(world.readyQuestCount).toBe(1)
    expect(claim()).toEqual({ success: true, pcDelta: 56 })
    expect(claim()).toEqual({ success: false, reason: 'not_ready_or_already_claimed', pcDelta: 0 })
    expect(world.wizard.statSources.questBonuses.attack).toBe(4)
    expect(world.wizard.computedStats.attack).toBe(attack + 4)
    expect(world.wallet.coins).toBe(100)
    expect(world.readyQuestCount).toBe(0)
  })

  it('adiciona vida e magia atuais uma única vez, mesmo com reservas parciais', () => {
    const world = new WorldManager()
    const log = createInitialQuestLog(true)
    world.wizard.hp = 20
    world.wizard.magic = 8
    for (let i = 0; i < 3; i++) recordQuestEvent(log, { type: 'parry_landed' })
    claimQuestReward('quest_parry_initiate', log, world.wizard, world.wallet)
    claimQuestReward('quest_castle_explorer', log, world.wizard, world.wallet)
    expect(world.wizard).toMatchObject({ hp: 45, magic: 28, maxHp: 135, maxMagic: 126 })
    expect(world.wizard.statSources.questBonuses.goldGain).toBe(0.05)
    expect(world.wallet.coins).toBe(80)
  })

  it('registra parry, reação e quebra de guarda do alvo nos ticks de combate', () => {
    const world = new WorldManager('dueling_club')
    const wizard = world.wizard
    const target = world.combatTargets[0]
    wizard.position = { x: 0, y: 0 }
    target.position = { x: 80, y: 0 }
    const idle = { ...new InputAccumulator().consumeTickFrame(), aimDirection: { x: 1, y: 0 } }
    world.projectiles.push({ id: 'incoming', ownerId: target.id, kind: 'arcane_spark', damage: 10, stabilityDamage: 24,
      position: { x: 40, y: 0 }, velocity: { x: -360, y: 0 }, radius: 6, remainingLife: 1, magicGainOnHit: 0 })
    updateCombat(1 / 60, world, { ...idle, shieldHeld: true, shieldJustPressed: true })
    target.stability = 1
    updateCombat(1 / 60, world, { ...idle, spellJustPressed: [false, true, false, false] })
    updateCombat(1 / 60, world, { ...idle, spellJustPressed: [false, false, true, false] })
    expect(world.questLog.quest_parry_initiate.currentCount).toBe(1)
    expect(world.questLog.quest_elemental_alchemist.currentCount).toBeGreaterThanOrEqual(1)
    expect(world.questLog.quest_guard_breaker.currentCount).toBe(1)
  })

  it('abrir e reexaminar o baú gera um único objetivo resgatável', () => {
    const world = new WorldManager('secret_chamber')
    const prop = world.currentRoom.props.find(p => p.kind === 'secret_chest')!
    world.wizard.position = { x: prop.bounds.x - 20, y: prop.bounds.y }
    world.interactWithNearby()
    expect(world.readyQuestCount).toBe(1)
    world.claimSidequest('quest_castle_explorer')
    world.closeInteraction()
    world.interactWithNearby()
    expect(world.questLog.quest_castle_explorer).toMatchObject({ status: 'claimed', currentCount: 1 })
    expect(world.readyQuestCount).toBe(0)
  })
})
