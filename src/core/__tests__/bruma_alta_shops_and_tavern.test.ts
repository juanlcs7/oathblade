import { describe, expect, it } from 'vitest'
import type { PlayerInputFrame } from '../input/InputState'
import { CASTLE_ROOMS } from '../world/CastleRooms'
import { WorldManager } from '../world/WorldManager'

const idle: PlayerInputFrame = {
  move: { x: 0, y: 0 },
  aimDirection: null,
  primaryAttackHeld: false,
  shieldHeld: false,
  shieldJustPressed: false,
  dashJustPressed: false,
  interactJustPressed: false,
  spellJustPressed: [false, false, false, false],
  ultimateJustPressed: false,
}

describe('Hub Completo de Bruma-Alta: 4 Lojas Reais, Cadeiras Interativas & 2º Andar da Taverna', () => {
  it('permite compras reais nas 4 lojas debitando saldo e ativando buffs, doces surpresa, gemas, materiais e contratos', () => {
    const world = new WorldManager('bruma_alta_valley')
    world.wallet.coins = 2000
    world.wallet.patronos = 200

    // 1. Taverna dos Três Caldeirões (Hidromel restaura MP + ativa buff)
    world.wizard.magic = 5
    const mead = world.buyFromVillageShop('tres_caldeiroes', 'mead_golden')
    expect(mead.ok).toBe(true)
    expect(world.wizard.magic).toBe(world.wizard.maxMagic)
    expect(world.activeVillageBuffs.some(b => b.id === 'tavern_mead')).toBe(true)

    // 2. Confeitaria Lua de Mel (Antídoto + Doce Surpresa real)
    world.wizard.statuses.burning = 5
    const antidote = world.buyFromVillageShop('confeitaria_lua_de_mel', 'lunar_nectar_antidote')
    expect(antidote.ok).toBe(true)
    expect(world.wizard.statuses.burning).toBeUndefined()

    const candy = world.buyFromVillageShop('confeitaria_lua_de_mel', 'bruma_surprise_box', () => 0.1)
    expect(candy.ok).toBe(true)
    expect(candy.surpriseEffect).toBeDefined()
    expect(world.lastSurpriseCandy?.effect.id).toBe('mint_burst')

    // 3. Oficina Engrenagem & Runa (Gema na bolsa + Materiais de Refino)
    const rubiesBefore = world.relicGear.gemBag.ruby_1 ?? 0
    const matsBefore = world.wallet.refineMaterials
    expect(world.buyFromVillageShop('oficina_engrenagem_runa', 'gem_ruby_t1').ok).toBe(true)
    expect(world.buyFromVillageShop('oficina_engrenagem_runa', 'mat_star_dust').ok).toBe(true)
    expect(world.relicGear.gemBag.ruby_1).toBe(rubiesBefore + 1)
    expect(world.wallet.refineMaterials).toBe(matsBefore + 5)

    // 4. Estalagem do Javali Caolho (Ingrediente Raro + Pergaminho Proibido + Contrato de Alto Risco)
    expect(world.buyFromVillageShop('estalagem_javali_caolho', 'rare_basilisk_tear').ok).toBe(true)
    expect(world.rareIngredients.rare_basilisk_tear).toBe(1)

    world.wizard.specialCharge = 0
    expect(world.buyFromVillageShop('estalagem_javali_caolho', 'forbidden_crimson_scroll').ok).toBe(true)
    expect(world.wizard.specialCharge).toBeGreaterThanOrEqual(60)

    expect(world.buyFromVillageShop('estalagem_javali_caolho', 'contract_arena_duelist').ok).toBe(true)
    expect(world.highRiskContracts.some(c => c.id === 'contract_arena_duelist' && c.accepted)).toBe(true)
    // Não permite comprar contrato já ativo em duplicidade
    expect(world.buyFromVillageShop('estalagem_javali_caolho', 'contract_arena_duelist').ok).toBe(false)
  })

  it('permite sentar em cadeiras da Taverna recuperando HP/MP, levantar ao mover e subir ao 2º andar (bruma_alta_tavern_2f)', () => {
    const world = new WorldManager('bruma_alta_valley')
    const seat = CASTLE_ROOMS.bruma_alta_valley.props.find(p => p.kind === 'tavern_seat')!
    expect(seat).toBeDefined()

    // Posiciona junto à cadeira e interage para sentar
    world.wizard.position = { x: seat.bounds.x + 14, y: seat.bounds.y + 14 }
    world.wizard.hp = 40
    world.wizard.magic = 20
    world.interactWithNearby()
    expect(world.isSitting).toBe(true)
    expect(world.activeSeatId).toBe(seat.id)

    // Enquanto sentado, recupera HP e MP passivamente
    world.update(1.0, idle)
    expect(world.wizard.hp).toBeGreaterThan(40)
    expect(world.wizard.magic).toBeGreaterThan(20)

    // Mover com WASD levanta suavemente
    world.update(1 / 60, { ...idle, move: { x: 1, y: 0 } })
    expect(world.isSitting).toBe(false)
    expect(world.activeSeatId).toBeNull()

    // Sobe pela escada interna da Taverna para o 2º Andar (bruma_alta_tavern_2f)
    const stairsUp = CASTLE_ROOMS.bruma_alta_valley.portals.find(p => p.targetRoomId === 'bruma_alta_tavern_2f')!
    expect(stairsUp).toBeDefined()
    world.wizard.position = {
      x: stairsUp.bounds.x + stairsUp.bounds.width / 2,
      y: stairsUp.bounds.y + stairsUp.bounds.height / 2,
    }
    world.portalCooldown = 0
    world.update(1 / 60, idle)
    expect(world.currentRoomId).toBe('bruma_alta_tavern_2f')

    // Confirma cadeiras VIP e bardo no 2º andar
    expect(CASTLE_ROOMS.bruma_alta_tavern_2f.props.some(p => p.kind === 'tavern_seat')).toBe(true)
    expect(CASTLE_ROOMS.bruma_alta_tavern_2f.props.some(p => p.id === 'tavern2f_bard')).toBe(true)
  })
})
