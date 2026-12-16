import { describe, expect, it } from 'vitest'
import { computeNextModalState, resolveModalShortcutFromKey } from '../input/KeybindingsConfig'
import { hydrateWorldFromSaveData, parseAndMigrateSaveData, serializeWorldToSaveData } from '../persistence/SaveSystem'
import {
  addGemToBag,
  addItemToFirstFreeSlot,
  createEquipmentInstance,
  createInitialRelicGearState,
  EQUIPMENT_TEMPLATES,
  fuseThreeGems,
  getOccupiedInventoryItems,
  getUnlockedInventoryCapacity,
  resolvePowerTier,
  socketGemIntoSlot,
  SUMMON_PATRONOS_COST,
  TOTAL_INVENTORY_SLOTS,
  unsocketGemFromSlot,
} from '../progression/RelicAndPowerSystem'
import { WorldManager } from '../world/WorldManager'

describe('Sistema de Relíquias, Gemas e Poder de Combate (Legend Online)', () => {
  it('fuseThreeGems consome 3 gemas do mesmo tipo/tier para gerar 1 do tier seguinte e falha com menos de 3', () => {
    const bag: Record<string, number> = { ruby_1: 3 }
    const fused = fuseThreeGems(bag, 'ruby', 1)
    expect(fused.success).toBe(true)
    expect(fused.resultGem).toEqual({ type: 'ruby', tier: 2 })
    expect(fused.gemBag.ruby_1).toBeUndefined()
    expect(fused.gemBag.ruby_2).toBe(1)

    // Tentar fundir apenas 2 gemas deve falhar sem alterar o saldo
    const bagWithTwo: Record<string, number> = { ruby_1: 2 }
    const failed = fuseThreeGems(bagWithTwo, 'ruby', 1)
    expect(failed.success).toBe(false)
    expect(failed.reason).toBe('insufficient_gems')
    expect(failed.gemBag.ruby_1).toBe(2)
    expect(failed.gemBag.ruby_2).toBeUndefined()

    // Tier 5 já é o máximo e não pode ser fundido
    const maxTier = fuseThreeGems({ ruby_5: 3 }, 'ruby', 5)
    expect(maxTier.success).toBe(false)
    expect(maxTier.reason).toBe('invalid_tier')
  })

  it('socketGemIntoSlot e upgradeRelicSlot aumentam atributos reais, combatPower e disparam lastPowerSurge', () => {
    const world = new WorldManager('central_courtyard')
    world.wallet.coins = 1500
    world.wallet.refineMaterials = 20

    const initialPc = world.wizard.computedStats.combatPower
    const initialAttack = world.wizard.computedStats.attack
    const initialMaxHp = world.wizard.computedStats.maxHp
    const initialMaxMagic = world.wizard.computedStats.maxMagic
    const initialMaxStability = world.wizard.maxStability

    // Estado inicial já possui 3 gemas Nv. 1 (ruby_1, sapphire_1, emerald_1)
    expect(world.relicGear.gemBag.ruby_1).toBe(1)
    expect(world.relicGear.gemBag.sapphire_1).toBe(1)
    expect(world.relicGear.gemBag.emerald_1).toBe(1)

    // Engastar Rubi Nv. 1 no Foco da Varinha -> +6 Ataque, +35 PC, lastPowerSurge.delta === 35
    expect(world.socketGem('wand_focus', 'ruby', 1)).toBe(true)
    expect(world.wizard.computedStats.attack).toBe(initialAttack + 6)
    expect(world.wizard.computedStats.combatPower).toBe(initialPc + 35)
    expect(world.lastPowerSurge).not.toBeNull()
    expect(world.lastPowerSurge!.delta).toBe(35)
    expect(world.lastPowerSurge!.previousPc).toBe(initialPc)
    expect(world.lastPowerSurge!.newPc).toBe(initialPc + 35)

    // Engastar Safira Nv. 1 no Anel -> +10 Magia, -2% recarga, +35 PC
    expect(world.socketGem('runic_ring', 'sapphire', 1)).toBe(true)
    expect(world.wizard.computedStats.maxMagic).toBe(initialMaxMagic + 10)
    expect(world.wizard.spellCooldownMultiplier).toBeCloseTo(0.98, 4)

    // Engastar Esmeralda Nv. 1 no Manto -> +18 Vida Máx, +35 PC
    expect(world.socketGem('house_cloak', 'emerald', 1)).toBe(true)
    expect(world.wizard.computedStats.maxHp).toBe(initialMaxHp + 18)

    // Adicionar e engastar Topázio Nv. 1 no Amuleto -> +12 Estabilidade e +4 Defesa
    const defenseBeforeTopaz = world.wizard.computedStats.defense
    addGemToBag(world.relicGear.gemBag, 'topaz', 1, 1)
    expect(world.socketGem('astral_amulet', 'topaz', 1)).toBe(true)
    expect(world.wizard.maxStability).toBe(initialMaxStability + 12)
    expect(world.wizard.computedStats.defense).toBe(defenseBeforeTopaz + 4)

    // Aprimorar Foco da Varinha (Nv. 1 -> 2): aumenta Ataque, Magia e combatPower + dispara PowerSurge
    const pcBeforeUpgrade = world.wizard.computedStats.combatPower
    const atkBeforeUpgrade = world.wizard.computedStats.attack
    const mpBeforeUpgrade = world.wizard.computedStats.maxMagic
    expect(world.upgradeRelicSlot('wand_focus')).toBe(true)
    expect(world.relicGear.slots.wand_focus.level).toBe(2)
    expect(world.wizard.computedStats.attack).toBeGreaterThan(atkBeforeUpgrade)
    expect(world.wizard.computedStats.maxMagic).toBeGreaterThan(mpBeforeUpgrade)
    expect(world.wizard.computedStats.combatPower).toBeGreaterThan(pcBeforeUpgrade)
    expect(world.lastPowerSurge!.delta).toBeGreaterThan(0)

    // Breakdown bate exatamente com wizard.computedStats.combatPower
    const breakdown = world.getCombatPowerBreakdown()
    expect(breakdown.totalPc).toBe(world.wizard.computedStats.combatPower)
    expect(
      breakdown.attributesPc +
        breakdown.wandAndMasteryPc +
        breakdown.relicGearPc +
        breakdown.socketedGemsPc +
        breakdown.academyRankPc,
    ).toBe(breakdown.totalPc)

    // Remover gema devolve à bolsa
    expect(world.unsocketGem('wand_focus')).toBe(true)
    expect(world.relicGear.slots.wand_focus.socketedGem).toBeNull()
    expect(world.relicGear.gemBag.ruby_1).toBe(1)

    // Expiração limpa do banner de PowerSurge após 4.2s
    expect(world.lastPowerSurge).not.toBeNull()
    const ts = world.lastPowerSurge!.timestampMs
    expect(world.clearExpiredPowerSurge(ts + 3900)).toBe(false)
    expect(world.lastPowerSurge).not.toBeNull()
    expect(world.clearExpiredPowerSurge(ts + 4300)).toBe(true)
    expect(world.lastPowerSurge).toBeNull()
  })

  it('classifica corretamente as 5 Patentes de Poder e suporta atalho KeyV + persistência v2', () => {
    expect(resolvePowerTier(0).title).toBe('Iniciado Arcano')
    expect(resolvePowerTier(699).title).toBe('Iniciado Arcano')
    expect(resolvePowerTier(700).title).toBe('Duelista da Academia')
    expect(resolvePowerTier(1200).title).toBe('Guardião de Elite')
    expect(resolvePowerTier(1800).title).toBe('Grão-Mestre Elemental')
    expect(resolvePowerTier(2600).title).toBe('Soberano de Hogwarts')

    // Atalho KeyV
    const vAction = resolveModalShortcutFromKey('KeyV')
    expect(vAction).toBe('toggle_relic_power')
    expect(computeNextModalState(null, vAction!)).toBe('relic_power')
    expect(computeNextModalState('relic_power', vAction!)).toBeNull()

    // Pure helpers socket/unsocket
    const pureState = createInitialRelicGearState()
    expect(socketGemIntoSlot(pureState, 'wand_focus', 'ruby', 1).success).toBe(true)
    expect(unsocketGemFromSlot(pureState, 'wand_focus').success).toBe(true)
    expect(pureState.gemBag.ruby_1).toBe(1)

    // Round-trip de save v2 preservando relicGear e combatPower
    const world = new WorldManager('central_courtyard')
    world.wallet.coins = 500
    world.wallet.refineMaterials = 10
    expect(world.upgradeRelicSlot('house_cloak')).toBe(true)
    expect(world.socketGem('house_cloak', 'emerald', 1)).toBe(true)

    const saved = serializeWorldToSaveData(world, '2026-12-10T20:00:00.000Z')
    const parsed = parseAndMigrateSaveData(JSON.stringify(saved))
    expect(parsed.ok).toBe(true)
    if (!parsed.ok) return

    const restored = new WorldManager('central_courtyard')
    hydrateWorldFromSaveData(restored, parsed.data)
    expect(restored.relicGear.slots.house_cloak.level).toBe(2)
    expect(restored.relicGear.slots.house_cloak.socketedGem).toEqual({ type: 'emerald', tier: 1 })
    expect(restored.wizard.computedStats.combatPower).toBe(world.wizard.computedStats.combatPower)
    expect(restored.wizard.computedStats.maxHp).toBe(world.wizard.computedStats.maxHp)
  })

  it('unlockNextInventoryPage desbloqueia Página 2 por 60 Patronos e falha se saldo for insuficiente', () => {
    const world = new WorldManager('central_courtyard')
    expect(world.wallet.patronos).toBe(120)
    expect(world.relicGear.inventory.unlockedPages).toBe(1)
    expect(getUnlockedInventoryCapacity(world.relicGear.inventory)).toBe(16)

    // Desbloqueia Página 2 -> 60 Patronos, capacidade sobe para 32
    const unlock2 = world.unlockNextInventoryPage()
    expect(unlock2).toMatchObject({ ok: true, newUnlockedPages: 2, spentPatronos: 60 })
    expect(world.wallet.patronos).toBe(60)
    expect(getUnlockedInventoryCapacity(world.relicGear.inventory)).toBe(32)

    // Tentar desbloquear Página 3 (custa 120) com apenas 60 Patronos falha
    const unlock3Fail = world.unlockNextInventoryPage()
    expect(unlock3Fail.ok).toBe(false)
    expect(world.relicGear.inventory.unlockedPages).toBe(2)
    expect(world.wallet.patronos).toBe(60)
  })

  it('equipInventoryItem, unequipSlotToInventory e summonArcaneEquipment aumentam ataque/PC e respeitam capacidade', () => {
    const world = new WorldManager('central_courtyard')
    expect(world.relicGear.inventory.items.length).toBe(4)

    // Adiciona um item Épico ao inventário e equipa
    const epicWandTpl = EQUIPMENT_TEMPLATES.find(t => t.templateId === 'wand_dragon_heart')!
    const epicItem = createEquipmentInstance(epicWandTpl, 'eq_test_epic_wand', 0, null)
    expect(addItemToFirstFreeSlot(world.relicGear, epicItem)).toBeGreaterThanOrEqual(0)

    const atkBefore = world.wizard.computedStats.attack
    const pcBefore = world.wizard.computedStats.combatPower
    const prevEquippedUid = world.relicGear.equippedItems.wand_focus!.uid

    const eqRes = world.equipInventoryItem('eq_test_epic_wand')
    expect(eqRes.ok).toBe(true)
    expect(world.wizard.computedStats.attack).toBeGreaterThan(atkBefore)
    expect(world.wizard.computedStats.combatPower).toBeGreaterThan(pcBefore)
    expect(world.lastPowerSurge!.delta).toBeGreaterThan(0)
    // Item anterior foi devolvido ao inventário
    expect(getOccupiedInventoryItems(world.relicGear).some(i => i.uid === prevEquippedUid)).toBe(true)

    // Desequipar retorna ao inventário
    const unRes = world.unequipSlotToInventory('wand_focus')
    expect(unRes.ok).toBe(true)
    expect(world.relicGear.equippedItems.wand_focus).toBeNull()
    expect(getOccupiedInventoryItems(world.relicGear).some(i => i.uid === 'eq_test_epic_wand')).toBe(true)

    // Invocar com Patronos debita 45 Patronos e gera item Épico/Lendário/Mítico diretamente em inventory.slots
    const patronosBefore = world.wallet.patronos
    const countBefore = getOccupiedInventoryItems(world.relicGear).length
    const summonRes = world.summonArcaneEquipment('patronos')
    expect(summonRes.ok).toBe(true)
    if (summonRes.ok) {
      expect(['epic', 'legendary', 'mythic']).toContain(summonRes.item.rarity)
      expect(world.relicGear.inventory.slots[summonRes.slotIndex]?.uid).toBe(summonRes.item.uid)
    }
    expect(world.wallet.patronos).toBe(patronosBefore - SUMMON_PATRONOS_COST)
    expect(getOccupiedInventoryItems(world.relicGear).length).toBe(countBefore + 1)

    // Encher todos os 16 slots da Página 1 bloqueia novos summons até desbloquear Página 2
    let fillCounter = 0
    while (getOccupiedInventoryItems(world.relicGear).length < 16) {
      addItemToFirstFreeSlot(
        world.relicGear,
        createEquipmentInstance(epicWandTpl, `eq_fill_${fillCounter++}`, 0, null),
      )
    }
    world.addPatronos(200, 'test')
    const fullSummon = world.summonArcaneEquipment('patronos')
    expect(fullSummon.ok).toBe(false)
    const fullUnequip = world.unequipSlotToInventory('house_cloak')
    expect(fullUnequip.ok).toBe(false)
  })

  it('moveInventorySlot move e troca itens entre slots, bloqueia slots trancados e equipFromInventorySlot devolve item anterior no mesmo índice', () => {
    const world = new WorldManager('central_courtyard')
    expect(world.relicGear.inventory.slots.length).toBe(TOTAL_INVENTORY_SLOTS)

    const item0 = world.relicGear.inventory.slots[0]!
    const item2 = world.relicGear.inventory.slots[2]!
    expect(item0).not.toBeNull()
    expect(item2).not.toBeNull()
    expect(world.relicGear.inventory.slots[5]).toBeNull()

    // Mover item do slot 0 para o slot vazio 5
    const moveRes = world.moveInventorySlot(0, 5)
    expect(moveRes.ok).toBe(true)
    expect(world.relicGear.inventory.slots[0]).toBeNull()
    expect(world.relicGear.inventory.slots[5]?.uid).toBe(item0.uid)

    // Trocar itens entre slot 2 e slot 5
    const swapRes = world.moveInventorySlot(2, 5)
    expect(swapRes.ok).toBe(true)
    expect(world.relicGear.inventory.slots[2]?.uid).toBe(item0.uid)
    expect(world.relicGear.inventory.slots[5]?.uid).toBe(item2.uid)

    // Bloquear movimentação para slot bloqueado (>= 16 quando unlockedPages === 1)
    const lockedRes = world.moveInventorySlot(2, 16)
    expect(lockedRes.ok).toBe(false)
    expect(world.relicGear.inventory.slots[2]?.uid).toBe(item0.uid)
    expect(world.relicGear.inventory.slots[16]).toBeNull()

    // Equipar item do slot 3 coloca o item anteriormente equipado exatamente no slot 3 e sobe PC na hora
    const itemAt3 = world.relicGear.inventory.slots[3]!
    expect(itemAt3).not.toBeNull()
    const prevEquipped = world.relicGear.equippedItems[itemAt3.slot]!
    const pcBefore = world.wizard.computedStats.combatPower
    const equipRes = world.equipFromInventorySlot(3, itemAt3.slot)
    expect(equipRes.ok).toBe(true)
    expect(world.relicGear.equippedItems[itemAt3.slot]?.uid).toBe(itemAt3.uid)
    expect(world.relicGear.inventory.slots[3]?.uid).toBe(prevEquipped.uid)
    expect(world.wizard.computedStats.combatPower).toBeGreaterThan(pcBefore)
  })

  it('migra saves legados sem patronos ou inventory preenchendo 120 Patronos e unlockedPages = 1', () => {
    const world = new WorldManager('central_courtyard')
    const raw = serializeWorldToSaveData(world, '2026-12-11T00:00:00.000Z')
    const legacy = JSON.parse(JSON.stringify(raw))
    delete legacy.wallet.patronos
    delete legacy.relicGear.inventory
    delete legacy.relicGear.equippedItems

    const parsed = parseAndMigrateSaveData(JSON.stringify(legacy))
    expect(parsed.ok).toBe(true)
    if (!parsed.ok) return
    expect(parsed.data.wallet.patronos).toBe(120)
    expect(parsed.data.relicGear?.inventory.unlockedPages).toBe(1)

    const restored = new WorldManager('central_courtyard')
    hydrateWorldFromSaveData(restored, parsed.data)
    expect(restored.wallet.patronos).toBe(120)
    expect(restored.relicGear.inventory.unlockedPages).toBe(1)
  })
})
