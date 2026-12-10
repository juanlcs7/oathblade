import { describe, expect, it } from 'vitest'
import { GAME_CONFIG } from '../../shared/types'
import { updateCombat } from '../combat/CombatSystem'
import { InputAccumulator } from '../input/InputAccumulator'
import {
  computeEffectiveSpellStats,
  createInitialSpellMasteryMap,
  getSpellMasteryUpgradeCost,
  MAX_SPELL_MASTERY_LEVEL,
  upgradeSpellMastery,
} from '../spells/SpellMasterySystem'
import { WorldManager } from '../world/WorldManager'

const dt = GAME_CONFIG.FIXED_DT
const idle = new InputAccumulator().consumeTickFrame()

describe('Maestria de Feitiços (Nível 1 a 5)', () => {
  it('calcula multiplicadores e redução de custo corretamente nos níveis 1, 3 e 5', () => {
    const lv1 = computeEffectiveSpellStats('ignis', 1)
    expect(lv1).toMatchObject({
      damageMultiplier: 1,
      cooldownMultiplier: 1,
      stabilityMultiplier: 1,
      magicCostReduction: 0,
      effectiveMagicCost: 22,
      hasMaxMasteryPerk: false,
    })

    const lv3 = computeEffectiveSpellStats('ignis', 3)
    expect(lv3).toMatchObject({
      damageMultiplier: 1.14,
      cooldownMultiplier: 0.92,
      stabilityMultiplier: 1.12,
      magicCostReduction: 3,
      effectiveMagicCost: 19,
      hasMaxMasteryPerk: false,
    })

    const lv5 = computeEffectiveSpellStats('ignis', 5)
    expect(lv5).toMatchObject({
      damageMultiplier: 1.28,
      cooldownMultiplier: 0.84,
      stabilityMultiplier: 1.24,
      magicCostReduction: 6,
      effectiveMagicCost: 16,
      hasMaxMasteryPerk: true,
    })
  })

  it('evolui ignis do Nível 1 ao 5 consumindo 25 Runas e 2320 Moedas e bloqueia Nível 6', () => {
    const mastery = createInitialSpellMasteryMap()
    const wallet = {
      runes: 25,
      coins: 2320,
      mysteriousShards: 0,
      refineMaterials: 0,
      bossFragments: 0,
      rarePieceShards: 0,
      epicPieceShards: 0,
    }

    expect(upgradeSpellMastery('ignis', mastery, wallet)).toEqual({ success: true, newLevel: 2 })
    expect(upgradeSpellMastery('ignis', mastery, wallet)).toEqual({ success: true, newLevel: 3 })
    expect(upgradeSpellMastery('ignis', mastery, wallet)).toEqual({ success: true, newLevel: 4 })
    expect(upgradeSpellMastery('ignis', mastery, wallet)).toEqual({ success: true, newLevel: 5 })

    expect(mastery.ignis).toBe(MAX_SPELL_MASTERY_LEVEL)
    expect(wallet.runes).toBe(0)
    expect(wallet.coins).toBe(0)
    expect(getSpellMasteryUpgradeCost(5)).toBeNull()

    wallet.runes = 99
    wallet.coins = 9999
    expect(upgradeSpellMastery('ignis', mastery, wallet)).toMatchObject({
      success: false,
      newLevel: 5,
    })
  })

  it('conjurar accio no Nível 5 recupera +6 de Magia ao atingir um boneco de treino', () => {
    const world = new WorldManager('dueling_club')
    const target = world.combatTargets[0]
    world.wizard.position = { x: 0, y: 0 }
    world.wizard.magicRegenPerSec = 0
    target.position = { x: 120, y: 0 }
    if (world.combatTargets[1]) world.combatTargets[1].position = { x: -250, y: 0 }

    world.equipSpellInGrimoireSlot(0, 'accio')
    world.spellMastery.accio = 5

    const eff = computeEffectiveSpellStats('accio', 5)
    expect(eff.effectiveMagicCost).toBe(10)
    expect(eff.hasMaxMasteryPerk).toBe(true)

    world.wizard.magic = 50
    updateCombat(dt, world, {
      ...idle,
      aimDirection: { x: 1, y: 0 },
      spellJustPressed: [true, false, false, false],
    })

    // 50 - 10 (custo efetivo Nv. 5) + 6 (Sifão Magnético Nv. 5) = 46
    expect(world.wizard.magic).toBe(46)
    expect(world.wizard.spellCooldowns[0]).toBe(eff.effectiveCooldownSec)
  })
})
