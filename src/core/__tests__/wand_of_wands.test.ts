import { describe, expect, it } from 'vitest'
import { addSpecialCharge } from '../combat/SpecialSystem'
import type { PlayerInputFrame } from '../input/InputState'
import {
  ASTRAL_CHEST_COST_1X,
  ASTRAL_CHEST_COST_5X,
  computeWandStats,
  createInitialWandState,
  forgeWandOfWands,
  grantMythicBossElderFragments,
  grantTop1DuelingElderFragments,
  MAX_WAND_LEVEL,
  summonWandOfWandsAstralChest,
  toggleWandOfWandsEquip,
  WAND_OF_WANDS_FRAGMENTS_REQUIRED,
} from '../progression/WandSystem'
import { WorldManager } from '../world/WorldManager'

describe('Varinha das Varinhas (Relíquia Top 1% — 100 Fragmentos & Eco do Destino)', () => {
  it('forgeWandOfWands bloqueia com < 100 fragmentos, forja com 100 e supera uma varinha Mítica Nv. 99 padrão', () => {
    const world = new WorldManager('wand_workshop')
    world.wizard.wand.rarityTier = 'mythic'
    world.wizard.wand.upgradeLevel = MAX_WAND_LEVEL
    world.syncWizardCombatPower()
    const mythicPc = world.wizard.computedStats.combatPower
    const mythicWandStats = computeWandStats(world.wizard.wand)

    // Com 99 fragmentos deve bloquear
    world.wizard.wand.elderWandFragments = WAND_OF_WANDS_FRAGMENTS_REQUIRED - 1
    expect(world.forgeWandOfWandsRelic().ok).toBe(false)
    expect(world.wizard.wand.hasWandOfWands).toBe(false)

    // Com 100 fragmentos forja, consome 100, equipa automaticamente e eleva PC acima da Mítica Nv. 99
    world.wizard.wand.elderWandFragments = WAND_OF_WANDS_FRAGMENTS_REQUIRED
    const forged = world.forgeWandOfWandsRelic()
    expect(forged.ok).toBe(true)
    expect(world.wizard.wand.elderWandFragments).toBe(0)
    expect(world.wizard.wand.hasWandOfWands).toBe(true)
    expect(world.wizard.wand.wandOfWandsEquipped).toBe(true)
    expect(world.lastWandOfWandsCelebration).not.toBeNull()

    const supremeStats = computeWandStats(world.wizard.wand)
    expect(supremeStats.wandOfWandsActive).toBe(true)
    expect(supremeStats.wandCombatPower).toBeGreaterThan(Math.round(mythicWandStats.wandCombatPower * 1.2))
    expect(world.wizard.computedStats.combatPower).toBeGreaterThan(mythicPc)

    // Alternar equipamento funciona
    const toggledOff = toggleWandOfWandsEquip(world.wizard.wand)
    expect(toggledOff.ok && !toggledOff.equipped).toBe(true)
    const toggledOn = toggleWandOfWandsEquip(world.wizard.wand)
    expect(toggledOn.ok && toggledOn.equipped).toBe(true)
  })

  it('summonWandOfWandsAstralChest debita Patronos e entrega recompensas, fragmentos ou relíquia completa', () => {
    const wand = createInitialWandState()
    const wallet = { coins: 0, refineMaterials: 0, patronos: 100 }
    const gemBag: Record<string, number> = {}

    // Saldo insuficiente (< 120)
    expect(summonWandOfWandsAstralChest(wand, wallet, gemBag, 1).ok).toBe(false)
    expect(wallet.patronos).toBe(100)

    // Invocação 1x com rolagem de fragmentos (0.002 -> 5..10 fragmentos)
    wallet.patronos = ASTRAL_CHEST_COST_1X + ASTRAL_CHEST_COST_5X
    const fragRes = summonWandOfWandsAstralChest(wand, wallet, gemBag, 1, () => 0.002)
    expect(fragRes.ok).toBe(true)
    if (fragRes.ok) {
      expect(fragRes.spentPatronos).toBe(ASTRAL_CHEST_COST_1X)
      expect(fragRes.totalFragmentsGained).toBeGreaterThanOrEqual(5)
      expect(fragRes.totalFragmentsGained).toBeLessThanOrEqual(10)
    }

    // Invocação 5x com jackpot raríssimo (< 0.0005) entrega a relíquia completa
    let call = 0
    const seq = [0.0001, 0.2, 0.5, 0.5, 0.8, 0.8]
    const fiveRes = summonWandOfWandsAstralChest(wand, wallet, gemBag, 5, () => seq[call++ % seq.length])
    expect(fiveRes.ok).toBe(true)
    if (fiveRes.ok) {
      expect(fiveRes.spentPatronos).toBe(ASTRAL_CHEST_COST_5X)
      expect(fiveRes.wonFullWand).toBe(true)
      expect(wand.hasWandOfWands).toBe(true)
      expect(wallet.patronos).toBe(0)
    }
  })

  it('pilares de Chefes Míticos e Top 1% Clube de Duelos concedem fragmentos com proteção anti-farm', () => {
    const wand = createInitialWandState()
    // Sem varinha Mítica, chefe não dropa fragmentos
    expect(grantMythicBossElderFragments(wand, () => 0.2).granted).toBe(0)
    // Com varinha Mítica, concede 1..2 fragmentos
    wand.rarityTier = 'mythic'
    wand.upgradeLevel = 90
    const bossDrop = grantMythicBossElderFragments(wand, () => 0.2)
    expect(bossDrop.granted).toBeGreaterThanOrEqual(1)
    expect(bossDrop.granted).toBeLessThanOrEqual(2)

    // Top 1% Clube de Duelos concede 15..30 fragmentos uma única vez na temporada
    const top1First = grantTop1DuelingElderFragments(wand, () => 0.5)
    expect(top1First.alreadyClaimed).toBe(false)
    expect(top1First.granted).toBeGreaterThanOrEqual(15)
    expect(top1First.granted).toBeLessThanOrEqual(30)

    const top1Second = grantTop1DuelingElderFragments(wand, () => 0.5)
    expect(top1Second.alreadyClaimed).toBe(true)
    expect(top1Second.granted).toBe(0)
  })

  it('passiva Eco do Destino concede +20% de carga do Supremo [X] e dispara Eco Arcano gratuito (0 MP)', () => {
    // 1. Verifica bônus de +20% na carga do Supremo [X]
    const worldNormal = new WorldManager('dueling_club', () => 0.05)
    const worldSupreme = new WorldManager('dueling_club', () => 0.05)
    worldSupreme.wizard.wand.elderWandFragments = 100
    expect(forgeWandOfWands(worldSupreme.wizard.wand).ok).toBe(true)

    worldNormal.wizard.specialCharge = 0
    worldSupreme.wizard.specialCharge = 0
    addSpecialCharge(worldNormal.wizard, 10)
    addSpecialCharge(worldSupreme.wizard, 10)
    expect(worldSupreme.wizard.specialCharge).toBeCloseTo(worldNormal.wizard.specialCharge * 1.2, 4)

    // 2. Verifica disparo do Eco Arcano gratuito (0 MP extra) ao lançar feitiço ofensivo
    worldSupreme.wizard.magic = worldSupreme.wizard.maxMagic
    const input: PlayerInputFrame = {
      move: { x: 0, y: 0 },
      aimDirection: { x: 1, y: 0 },
      primaryAttackHeld: false,
      shieldHeld: false,
      shieldJustPressed: false,
      dashJustPressed: false,
      interactJustPressed: false,
      spellJustPressed: [true, false, false, false],
      ultimateJustPressed: false,
    }
    worldSupreme.update(1 / 60, input)

    const echoProj = worldSupreme.projectiles.find(p => p.id.startsWith('echo-destiny-'))
    expect(echoProj).toBeDefined()
    expect(echoProj!.damage).toBeGreaterThan(0)
  })
})
