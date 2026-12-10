import type { ElementalReactionId } from '../combat/ElementalReactions'
import type { SpellId } from '../combat/Spells'

export type SpellDeckId = 'deck_1' | 'deck_2'
export type SpellLoadoutTuple = [SpellId, SpellId, SpellId, SpellId]

export interface GrimoireState {
  activeDeckId: SpellDeckId
  decks: Record<SpellDeckId, SpellLoadoutTuple>
}

export interface ElementalSynergyInfo {
  reactionId: ElementalReactionId
  name: string
  pair: [SpellId, SpellId]
  description: string
}

export function createDefaultGrimoireState(): GrimoireState {
  return {
    activeDeckId: 'deck_1',
    decks: {
      deck_1: ['ignis', 'glacius', 'depulso', 'ventus'],
      deck_2: ['fulmen', 'accio', 'depulso', 'ventus'],
    },
  }
}

export function assignSpellToLoadoutSlot(
  loadout: SpellLoadoutTuple,
  slotIndex: 0 | 1 | 2 | 3,
  spellId: SpellId,
): SpellLoadoutTuple {
  const next: SpellLoadoutTuple = [loadout[0], loadout[1], loadout[2], loadout[3]]
  const existingIdx = next.indexOf(spellId)
  if (existingIdx !== -1 && existingIdx !== slotIndex) {
    next[existingIdx] = next[slotIndex]
  }
  next[slotIndex] = spellId
  return next
}

const SYNERGY_RULES: ReadonlyArray<{
  reactionId: ElementalReactionId
  name: string
  pairs: readonly [SpellId, SpellId][]
  description: string
}> = [
  {
    reactionId: 'shatter',
    name: 'Estilhaçar',
    pairs: [['glacius', 'depulso']],
    description: 'Explosão glacial de alto dano em área ao atingir alvos congelados.',
  },
  {
    reactionId: 'ballistic_impact',
    name: 'Impacto Balístico',
    pairs: [['accio', 'depulso']],
    description: 'Arremesso cinético massivo contra alvos levitados ou com guarda quebrada.',
  },
  {
    reactionId: 'blazing_pyre',
    name: 'Pira Ardente',
    pairs: [
      ['ignis', 'ventus'],
      ['ignis', 'herbivicus'],
    ],
    description: 'Redemoinho de fogo expansivo que sela o escudo e intensifica a queimadura.',
  },
  {
    reactionId: 'overload',
    name: 'Sobrecarga',
    pairs: [
      ['fulmen', 'ventus'],
      ['fulmen', 'aqua'],
    ],
    description: 'Descarga elétrica em cadeia que paralisa inimigos próximos.',
  },
  {
    reactionId: 'scalding_steam',
    name: 'Vapor Escaldante',
    pairs: [['ignis', 'glacius']],
    description: 'Explosão térmica que ignora 50% da defesa e sela o escudo do alvo por 2,5s.',
  },
  {
    reactionId: 'crystalline_prison',
    name: 'Prisão Cristalina',
    pairs: [['glacius', 'fulmen']],
    description: 'Cristaliza e imobiliza o alvo, amplificando em +20% o próximo golpe recebido.',
  },
]

export function analyzeDeckElementalSynergies(loadout: SpellLoadoutTuple): ElementalSynergyInfo[] {
  const equipped = new Set<SpellId>(loadout)
  const synergies: ElementalSynergyInfo[] = []
  for (const rule of SYNERGY_RULES) {
    const matchedPair = rule.pairs.find(([a, b]) => equipped.has(a) && equipped.has(b))
    if (matchedPair) {
      synergies.push({
        reactionId: rule.reactionId,
        name: rule.name,
        pair: [matchedPair[0], matchedPair[1]],
        description: rule.description,
      })
    }
  }
  return synergies
}
