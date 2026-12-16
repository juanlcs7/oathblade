import type { WizardState } from '../entities/Wizard'
import type { ResourceWallet } from '../inventory/ResourceTypes'
import type { GemType, RelicGearState } from '../progression/RelicAndPowerSystem'

export type VillageShopId =
  | 'tres_caldeiroes'
  | 'confeitaria_lua_de_mel'
  | 'oficina_engrenagem_runa'
  | 'estalagem_javali_caolho'

export type SurpriseCandyEffectId =
  | 'mint_burst'
  | 'dragon_breath'
  | 'golden_frog'
  | 'levitating_gum'
  | 'acid_thunder'
  | 'chameleon_caramel'

export interface SurpriseCandyEffect {
  id: SurpriseCandyEffectId
  title: string
  description: string
  color: string
  durationSec: number
}

export interface ActiveVillageBuff {
  id: string
  label: string
  color: string
  remainingSec: number
  moveSpeedMult?: number
  mpRegenMult?: number
  maxHpBonusPct?: number
  coinMult?: number
  attackMult?: number
  critChanceBonus?: number
  dodgeBonus?: number
  debuffImmune?: boolean
  levitating?: boolean
  auraTint?: string
}

export interface HighRiskContract {
  id: string
  title: string
  description: string
  targetKind: 'duel' | 'boss' | 'reaction'
  targetCount: number
  progress: number
  rewardCoins: number
  rewardMaterials: number
  rewardElderFragments: number
  accepted: boolean
  claimed: boolean
}

export interface VillageShopItem {
  id: string
  shopId: VillageShopId
  name: string
  category: string
  description: string
  priceCoins: number
  pricePatronos?: number
  accentColor: string
  effectKind:
    | 'tavern_mead'
    | 'tavern_stew'
    | 'tavern_pie'
    | 'tavern_cinnamon'
    | 'antidote_lunar'
    | 'purify_lozenge'
    | 'surprise_candy'
    | 'gem'
    | 'enchant_scroll'
    | 'refine_material'
    | 'rare_ingredient'
    | 'forbidden_scroll'
    | 'high_risk_contract'
  gemType?: GemType
  gemTier?: number
  refineAmount?: number
  enchantKind?: 'attack' | 'crit' | 'cooldown'
  contractId?: string
}

export interface VillageShopMeta {
  id: VillageShopId
  name: string
  merchantName: string
  merchantRole: string
  greeting: string
  accentColor: string
  items: readonly VillageShopItem[]
}

export const SURPRISE_CANDY_EFFECTS: readonly SurpriseCandyEffect[] = [
  {
    id: 'mint_burst',
    title: 'Explosão de Hortelã',
    description: '+25% Velocidade + trilha de partículas azul-menta por 3 min.',
    color: '#2dd4bf',
    durationSec: 180,
  },
  {
    id: 'dragon_breath',
    title: 'Fôlego de Dragão',
    description: 'Baforada de faíscas + +20% Ataque Mágico por 3 min.',
    color: '#f97316',
    durationSec: 180,
  },
  {
    id: 'golden_frog',
    title: 'Sapo de Ouro Saltitante',
    description: '+25% Moedas + brilho dourado ao caminhar por 4 min.',
    color: '#fbbf24',
    durationSec: 240,
  },
  {
    id: 'levitating_gum',
    title: 'Chiclete Levitante',
    description: 'Levitação suave acima do chão + +18% Esquiva por 3 min.',
    color: '#c084fc',
    durationSec: 180,
  },
  {
    id: 'acid_thunder',
    title: 'Bala Trovão Ácida',
    description: '+15% Chance Crítica + micro-raios ao redor por 3 min.',
    color: '#38bdf8',
    durationSec: 180,
  },
  {
    id: 'chameleon_caramel',
    title: 'Caramelo Camaleão',
    description: 'Muda o brilho da aura + restaura 35% de HP e MP imediatamente!',
    color: '#f472b6',
    durationSec: 180,
  },
]

export const HIGH_RISK_CONTRACTS_CATALOG: readonly Omit<HighRiskContract, 'progress' | 'accepted' | 'claimed'>[] = [
  {
    id: 'contract_arena_duelist',
    title: 'Caçada ao Duelista da Arena',
    description: 'Vença 1 duelo ranqueado no Clube de Duelos sem recuar.',
    targetKind: 'duel',
    targetCount: 1,
    rewardCoins: 420,
    rewardMaterials: 8,
    rewardElderFragments: 2,
  },
  {
    id: 'contract_guardian_hunt',
    title: 'Abate do Guardião das Runas',
    description: 'Derrote o Guardião na Câmara do Guardião.',
    targetKind: 'boss',
    targetCount: 1,
    rewardCoins: 650,
    rewardMaterials: 14,
    rewardElderFragments: 3,
  },
  {
    id: 'contract_elemental_storm',
    title: 'Tempestade Elemental Clandestina',
    description: 'Ative 3 Reações Elementais em combate.',
    targetKind: 'reaction',
    targetCount: 3,
    rewardCoins: 340,
    rewardMaterials: 6,
    rewardElderFragments: 1,
  },
]

export const VILLAGE_SHOPS: Record<VillageShopId, VillageShopMeta> = {
  tres_caldeiroes: {
    id: 'tres_caldeiroes',
    name: 'Taverna dos Três Caldeirões',
    merchantName: 'Estalajadeira Clara',
    merchantRole: 'Anfitriã da Taverna',
    greeting: 'Entre e aqueça-se junto ao fogo! Um hidromel dourado ou ensopado renova qualquer bruxo.',
    accentColor: '#f59e0b',
    items: [
      {
        id: 'mead_golden',
        shopId: 'tres_caldeiroes',
        name: 'Caneca de Hidromel Dourado',
        category: 'Bebidas',
        description: 'Restaura 100% MP + +18% Regeneração de MP por 10 min.',
        priceCoins: 65,
        accentColor: '#fbbf24',
        effectKind: 'tavern_mead',
      },
      {
        id: 'mountain_stew',
        shopId: 'tres_caldeiroes',
        name: 'Ensopado Quente das Montanhas',
        category: 'Pratos Quentes',
        description: 'Restaura 100% HP + +15% HP Máximo por 10 min.',
        priceCoins: 80,
        accentColor: '#f97316',
        effectKind: 'tavern_stew',
      },
      {
        id: 'roasted_pumpkin_pie',
        shopId: 'tres_caldeiroes',
        name: 'Torta de Abóbora Assada',
        category: 'Pratos Quentes',
        description: '+12% Ganho de XP e Moedas por 10 min.',
        priceCoins: 90,
        accentColor: '#ea580c',
        effectKind: 'tavern_pie',
      },
      {
        id: 'cinnamon_spark_elixir',
        shopId: 'tres_caldeiroes',
        name: 'Elixir Espumante de Canela',
        category: 'Bebidas',
        description: '+15% Velocidade de Movimento e Conjuração por 8 min.',
        priceCoins: 110,
        accentColor: '#ef4444',
        effectKind: 'tavern_cinnamon',
      },
    ],
  },
  confeitaria_lua_de_mel: {
    id: 'confeitaria_lua_de_mel',
    name: 'Confeitaria Lua de Mel',
    merchantName: 'Mestre Ambrosio',
    merchantRole: 'Mestre Confeiteiro',
    greeting: 'Ohoho! Antídotos suaves ou prefere arriscar a sorte nos nossos Doces Surpresa de Bruma-Alta?',
    accentColor: '#f472b6',
    items: [
      {
        id: 'lunar_nectar_antidote',
        shopId: 'confeitaria_lua_de_mel',
        name: 'Antídoto de Néctar Lunar',
        category: 'Antídotos',
        description: 'Remove veneno, queimadura, lentidão e maldições + imunidade a debuffs (2 min).',
        priceCoins: 75,
        accentColor: '#38bdf8',
        effectKind: 'antidote_lunar',
      },
      {
        id: 'purifying_lozenge',
        shopId: 'confeitaria_lua_de_mel',
        name: 'Pastilha Purificadora',
        category: 'Antídotos',
        description: 'Remove todos os efeitos negativos e restaura 40% de HP e MP.',
        priceCoins: 60,
        accentColor: '#2dd4bf',
        effectKind: 'purify_lozenge',
      },
      {
        id: 'bruma_surprise_box',
        shopId: 'confeitaria_lua_de_mel',
        name: 'Caixa de Doces Surpresa de Bruma-Alta',
        category: 'Doces Surpresa',
        description: 'Sorteia 1 de 6 efeitos surpresa mágicos (Hortelã, Dragão, Sapo de Ouro, Levitação, Trovão ou Camaleão)!',
        priceCoins: 85,
        accentColor: '#f472b6',
        effectKind: 'surprise_candy',
      },
      {
        id: 'stellar_chocolate_frog',
        shopId: 'confeitaria_lua_de_mel',
        name: 'Sapo de Chocolate Estelar',
        category: 'Doces Surpresa',
        description: 'Salta da embalagem! Cura 20% HP/MP + ativa 1 efeito surpresa aleatório.',
        priceCoins: 95,
        accentColor: '#fbbf24',
        effectKind: 'surprise_candy',
      },
      {
        id: 'fizzing_candy',
        shopId: 'confeitaria_lua_de_mel',
        name: 'Bala Efervescente',
        category: 'Doces Surpresa',
        description: 'Estala na língua com faíscas arcanas e ativa 1 efeito surpresa imediato!',
        priceCoins: 70,
        accentColor: '#c084fc',
        effectKind: 'surprise_candy',
      },
    ],
  },
  oficina_engrenagem_runa: {
    id: 'oficina_engrenagem_runa',
    name: 'Oficina Engrenagem & Runa',
    merchantName: 'Artífice Vespera',
    merchantRole: 'Mestra Encantadora',
    greeting: 'Precisão rúnica e gemas puras. Tudo o que sua varinha precisa está nestas prateleiras.',
    accentColor: '#38bdf8',
    items: [
      {
        id: 'gem_ruby_t1',
        shopId: 'oficina_engrenagem_runa',
        name: 'Rubi Ígneo Nv. 1',
        category: 'Gemas',
        description: 'Gema de Ataque (+6 Dano / +35 PC). Enviada direto à sua Bolsa de Gemas [V].',
        priceCoins: 140,
        accentColor: '#ef4444',
        effectKind: 'gem',
        gemType: 'ruby',
        gemTier: 1,
      },
      {
        id: 'gem_sapphire_t2',
        shopId: 'oficina_engrenagem_runa',
        name: 'Safira Astral Nv. 2',
        category: 'Gemas',
        description: 'Gema de Magia & Recarga Nv. 2 (+70 PC). Enviada à Bolsa de Gemas [V].',
        priceCoins: 360,
        accentColor: '#38bdf8',
        effectKind: 'gem',
        gemType: 'sapphire',
        gemTier: 2,
      },
      {
        id: 'gem_emerald_t3',
        shopId: 'oficina_engrenagem_runa',
        name: 'Esmeralda Vital Nv. 3',
        category: 'Gemas',
        description: 'Gema Rara de Vida Máxima Nv. 3 (+105 PC). Enviada à Bolsa de Gemas [V].',
        priceCoins: 0,
        pricePatronos: 45,
        accentColor: '#10b981',
        effectKind: 'gem',
        gemType: 'emerald',
        gemTier: 3,
      },
      {
        id: 'scroll_arcane_edge',
        shopId: 'oficina_engrenagem_runa',
        name: 'Pergaminho de Encantamento: Fio Arcano',
        category: 'Encantamentos',
        description: 'Imbui sua varinha com +15% Ataque Mágico e +10% Crítico por 10 min.',
        priceCoins: 180,
        accentColor: '#a855f7',
        effectKind: 'enchant_scroll',
        enchantKind: 'attack',
      },
      {
        id: 'mat_star_dust',
        shopId: 'oficina_engrenagem_runa',
        name: 'Pó Estelar (5× Refino)',
        category: 'Refino',
        description: 'Concede +5 Materiais de Refino para evoluir sua varinha na Oficina [B].',
        priceCoins: 150,
        accentColor: '#fde047',
        effectKind: 'refine_material',
        refineAmount: 5,
      },
      {
        id: 'mat_ancestral_sap',
        shopId: 'oficina_engrenagem_runa',
        name: 'Núcleo Cristalino & Seiva Ancestral (15× Refino)',
        category: 'Refino',
        description: 'Pacote avançado: +15 Materiais de Refino de Varinha.',
        priceCoins: 420,
        accentColor: '#22d3ee',
        effectKind: 'refine_material',
        refineAmount: 15,
      },
    ],
  },
  estalagem_javali_caolho: {
    id: 'estalagem_javali_caolho',
    name: 'Estalagem do Javali Caolho',
    merchantName: 'Velho Gorin',
    merchantRole: 'Estalajadeiro Clandestino',
    greeting: 'Mantenha a voz baixa. Aqui negociamos ingredientes proibidos e contratos que o Castelo prefere ignorar.',
    accentColor: '#ef4444',
    items: [
      {
        id: 'rare_basilisk_tear',
        shopId: 'estalagem_javali_caolho',
        name: 'Lágrima de Basilisco',
        category: 'Ingredientes Raros',
        description: 'Ingrediente raríssimo guardado na bolsa + +18% Ataque Mágico por 6 min.',
        priceCoins: 240,
        accentColor: '#10b981',
        effectKind: 'rare_ingredient',
      },
      {
        id: 'rare_black_mandrake',
        shopId: 'estalagem_javali_caolho',
        name: 'Raiz de Mandrágora Negra',
        category: 'Ingredientes Raros',
        description: 'Ingrediente raro + restaura 100% HP/MP e imunidade a atordoamento (4 min).',
        priceCoins: 220,
        accentColor: '#a855f7',
        effectKind: 'rare_ingredient',
      },
      {
        id: 'rare_phoenix_ash',
        shopId: 'estalagem_javali_caolho',
        name: 'Cinza de Fênix',
        category: 'Ingredientes Raros',
        description: 'Ingrediente lendário + ativa Égide da Fênix (escudo solar) + +10% Crítico.',
        priceCoins: 0,
        pricePatronos: 35,
        accentColor: '#f59e0b',
        effectKind: 'rare_ingredient',
      },
      {
        id: 'forbidden_crimson_scroll',
        shopId: 'estalagem_javali_caolho',
        name: 'Pergaminho Proibido: Fúria Abissal',
        category: 'Pergaminhos Proibidos',
        description: 'Carrega +60% do Feitiço Supremo [X] instantaneamente + +25% Dano por 3 min.',
        priceCoins: 260,
        accentColor: '#ef4444',
        effectKind: 'forbidden_scroll',
      },
      {
        id: 'contract_arena_duelist',
        shopId: 'estalagem_javali_caolho',
        name: 'Contrato: Caçada ao Duelista da Arena',
        category: 'Contratos de Alto Risco',
        description: 'Vença 1 duelo ranqueado. Recompensa: 420 Moedas, 8 Refino e +2 Fragmentos da Varinha das Varinhas.',
        priceCoins: 50,
        accentColor: '#fbbf24',
        effectKind: 'high_risk_contract',
        contractId: 'contract_arena_duelist',
      },
      {
        id: 'contract_guardian_hunt',
        shopId: 'estalagem_javali_caolho',
        name: 'Contrato: Abate do Guardião das Runas',
        category: 'Contratos de Alto Risco',
        description: 'Derrote o Chefe Guardião. Recompensa: 650 Moedas, 14 Refino e +3 Fragmentos da Varinha das Varinhas.',
        priceCoins: 80,
        accentColor: '#f97316',
        effectKind: 'high_risk_contract',
        contractId: 'contract_guardian_hunt',
      },
    ],
  },
}

export interface VillagePurchaseContext {
  wizard: WizardState
  wallet: ResourceWallet
  relicGear: RelicGearState
  activeVillageBuffs: ActiveVillageBuff[]
  rareIngredients: Record<string, number>
  highRiskContracts: HighRiskContract[]
}

export interface VillagePurchaseResult {
  ok: boolean
  reason?: string
  message?: string
  item?: VillageShopItem
  surpriseEffect?: SurpriseCandyEffect
}

function upsertBuff(list: ActiveVillageBuff[], buff: ActiveVillageBuff): void {
  const idx = list.findIndex(b => b.id === buff.id)
  if (idx >= 0) list[idx] = buff
  else list.push(buff)
}

export function purchaseVillageShopItem(
  ctx: VillagePurchaseContext,
  shopId: VillageShopId,
  itemId: string,
  rng: () => number = Math.random,
): VillagePurchaseResult {
  const shop = VILLAGE_SHOPS[shopId]
  const item = shop?.items.find(entry => entry.id === itemId)
  if (!shop || !item) {
    return { ok: false, reason: 'Item não encontrado nesta loja.' }
  }

  const patronosCost = item.pricePatronos ?? 0
  if (patronosCost > 0) {
    if (ctx.wallet.patronos < patronosCost) {
      return { ok: false, reason: `Patronos insuficientes (${ctx.wallet.patronos}/${patronosCost}).` }
    }
  } else if (ctx.wallet.coins < item.priceCoins) {
    return { ok: false, reason: `Moedas insuficientes (${ctx.wallet.coins}/${item.priceCoins}).` }
  }

  // Contrato já aceito? Não cobrar duas vezes!
  if (item.effectKind === 'high_risk_contract' && item.contractId) {
    const existing = ctx.highRiskContracts.find(c => c.id === item.contractId)
    if (existing && existing.accepted && !existing.claimed) {
      return { ok: false, reason: 'Este contrato de alto risco já está ativo no seu registro.' }
    }
  }

  // Debita o saldo
  if (patronosCost > 0) ctx.wallet.patronos -= patronosCost
  else ctx.wallet.coins -= item.priceCoins

  switch (item.effectKind) {
    case 'tavern_mead':
      ctx.wizard.magic = ctx.wizard.maxMagic
      upsertBuff(ctx.activeVillageBuffs, {
        id: 'tavern_mead',
        label: 'Hidromel Dourado (+18% MP/s)',
        color: '#fbbf24',
        remainingSec: 600,
        mpRegenMult: 1.18,
      })
      return { ok: true, item, message: '100% MP restaurado + +18% Regeneração de MP por 10 min!' }

    case 'tavern_stew':
      ctx.wizard.hp = ctx.wizard.maxHp
      upsertBuff(ctx.activeVillageBuffs, {
        id: 'tavern_stew',
        label: 'Ensopado (+15% HP Máx)',
        color: '#f97316',
        remainingSec: 600,
        maxHpBonusPct: 0.15,
      })
      return { ok: true, item, message: '100% HP restaurado + +15% HP Máximo por 10 min!' }

    case 'tavern_pie':
      upsertBuff(ctx.activeVillageBuffs, {
        id: 'tavern_pie',
        label: 'Torta de Abóbora (+12% Moedas/XP)',
        color: '#ea580c',
        remainingSec: 600,
        coinMult: 1.12,
      })
      return { ok: true, item, message: 'Buff ativo: +12% Ganho de XP e Moedas por 10 min!' }

    case 'tavern_cinnamon':
      upsertBuff(ctx.activeVillageBuffs, {
        id: 'tavern_cinnamon',
        label: 'Elixir de Canela (+15% Vel.)',
        color: '#ef4444',
        remainingSec: 480,
        moveSpeedMult: 1.15,
      })
      return { ok: true, item, message: 'Buff ativo: +15% Velocidade de Movimento e Conjuração por 8 min!' }

    case 'antidote_lunar':
      ctx.wizard.statuses = {}
      upsertBuff(ctx.activeVillageBuffs, {
        id: 'antidote_lunar',
        label: 'Néctar Lunar (Imune a Debuffs)',
        color: '#38bdf8',
        remainingSec: 120,
        debuffImmune: true,
      })
      return { ok: true, item, message: 'Todos os debuffs removidos + Imunidade a debuffs por 2 min!' }

    case 'purify_lozenge':
      ctx.wizard.statuses = {}
      ctx.wizard.hp = Math.min(ctx.wizard.maxHp, Math.round(ctx.wizard.hp + ctx.wizard.maxHp * 0.4))
      ctx.wizard.magic = Math.min(ctx.wizard.maxMagic, Math.round(ctx.wizard.magic + ctx.wizard.maxMagic * 0.4))
      return { ok: true, item, message: 'Debuffs purificados e +40% HP/MP restaurados!' }

    case 'surprise_candy': {
      if (item.id === 'stellar_chocolate_frog') {
        ctx.wizard.hp = Math.min(ctx.wizard.maxHp, Math.round(ctx.wizard.hp + ctx.wizard.maxHp * 0.2))
        ctx.wizard.magic = Math.min(ctx.wizard.maxMagic, Math.round(ctx.wizard.magic + ctx.wizard.maxMagic * 0.2))
      }
      const effect = SURPRISE_CANDY_EFFECTS[Math.floor(rng() * SURPRISE_CANDY_EFFECTS.length)]
      const buff: ActiveVillageBuff = {
        id: `candy_${effect.id}`,
        label: effect.title,
        color: effect.color,
        remainingSec: effect.durationSec,
        auraTint: effect.color,
      }
      if (effect.id === 'mint_burst') buff.moveSpeedMult = 1.25
      if (effect.id === 'dragon_breath') buff.attackMult = 1.2
      if (effect.id === 'golden_frog') buff.coinMult = 1.25
      if (effect.id === 'levitating_gum') {
        buff.levitating = true
        buff.dodgeBonus = 0.18
      }
      if (effect.id === 'acid_thunder') buff.critChanceBonus = 0.15
      if (effect.id === 'chameleon_caramel') {
        ctx.wizard.hp = Math.min(ctx.wizard.maxHp, Math.round(ctx.wizard.hp + ctx.wizard.maxHp * 0.35))
        ctx.wizard.magic = Math.min(ctx.wizard.maxMagic, Math.round(ctx.wizard.magic + ctx.wizard.maxMagic * 0.35))
      }
      upsertBuff(ctx.activeVillageBuffs, buff)
      return {
        ok: true,
        item,
        surpriseEffect: effect,
        message: `✦ Doce Surpresa: ${effect.title}! ${effect.description}`,
      }
    }

    case 'gem': {
      const key = `${item.gemType ?? 'ruby'}_${item.gemTier ?? 1}`
      ctx.relicGear.gemBag[key] = (ctx.relicGear.gemBag[key] ?? 0) + 1
      return { ok: true, item, message: `${item.name} adicionada à Bolsa de Gemas [V]!` }
    }

    case 'enchant_scroll':
      upsertBuff(ctx.activeVillageBuffs, {
        id: 'enchant_arcane_edge',
        label: 'Fio Arcano (+15% ATQ / +10% Crit)',
        color: '#a855f7',
        remainingSec: 600,
        attackMult: 1.15,
        critChanceBonus: 0.1,
      })
      return { ok: true, item, message: 'Encantamento aplicado: +15% ATQ Mágico e +10% Crítico por 10 min!' }

    case 'refine_material': {
      const amount = item.refineAmount ?? 5
      ctx.wallet.refineMaterials += amount
      return { ok: true, item, message: `+${amount} Materiais de Refino adicionados ao seu estoque!` }
    }

    case 'rare_ingredient': {
      ctx.rareIngredients[item.id] = (ctx.rareIngredients[item.id] ?? 0) + 1
      if (item.id === 'rare_basilisk_tear') {
        upsertBuff(ctx.activeVillageBuffs, {
          id: 'rare_basilisk',
          label: 'Lágrima de Basilisco (+18% ATQ)',
          color: '#10b981',
          remainingSec: 360,
          attackMult: 1.18,
        })
      } else if (item.id === 'rare_black_mandrake') {
        ctx.wizard.hp = ctx.wizard.maxHp
        ctx.wizard.magic = ctx.wizard.maxMagic
        upsertBuff(ctx.activeVillageBuffs, {
          id: 'rare_mandrake',
          label: 'Mandrágora Negra (Imune)',
          color: '#a855f7',
          remainingSec: 240,
          debuffImmune: true,
        })
      } else {
        ctx.wizard.phoenixAegisRemaining = Math.max(ctx.wizard.phoenixAegisRemaining, 30)
      }
      return { ok: true, item, message: `${item.name} guardada na bolsa e essência ativada!` }
    }

    case 'forbidden_scroll':
      ctx.wizard.specialCharge = Math.min(100, ctx.wizard.specialCharge + 60)
      upsertBuff(ctx.activeVillageBuffs, {
        id: 'forbidden_fury',
        label: 'Fúria Abissal (+25% Dano)',
        color: '#ef4444',
        remainingSec: 180,
        attackMult: 1.25,
      })
      return { ok: true, item, message: 'Pergaminho Proibido ativado: +60% Supremo [X] e +25% Dano por 3 min!' }

    case 'high_risk_contract': {
      const def = HIGH_RISK_CONTRACTS_CATALOG.find(c => c.id === item.contractId)
      if (!def) return { ok: false, reason: 'Contrato indisponível.' }
      const existing = ctx.highRiskContracts.find(c => c.id === def.id)
      if (existing) {
        existing.accepted = true
        existing.claimed = false
        existing.progress = 0
      } else {
        ctx.highRiskContracts.push({ ...def, progress: 0, accepted: true, claimed: false })
      }
      return { ok: true, item, message: `Contrato aceito: "${def.title}"! Cumpra o alvo para receber a recompensa.` }
    }
  }
}
