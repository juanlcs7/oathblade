import { describe, expect, it } from 'vitest'
import {
  analyzeDeckElementalSynergies,
  assignSpellToLoadoutSlot,
  createDefaultGrimoireState,
} from '../spells/GrimoireSystem'
import { CASTLE_ROOMS } from '../world/CastleRooms'
import { WorldManager } from '../world/WorldManager'

describe('Grimório Customizável e Sinergias Elementais', () => {
  it('realiza troca automática (swap) sem duplicatas ao equipar feitiço já presente no deck', () => {
    const initial = ['ignis', 'glacius', 'depulso', 'ventus'] as const
    const swapped = assignSpellToLoadoutSlot([...initial], 0, 'depulso')

    expect(swapped).toEqual(['depulso', 'glacius', 'ignis', 'ventus'])
    expect(new Set(swapped).size).toBe(4)

    // Equipar feitiço novo substitui apenas o slot alvo
    const replaced = assignSpellToLoadoutSlot(swapped, 3, 'fulmen')
    expect(replaced).toEqual(['depulso', 'glacius', 'ignis', 'fulmen'])
    expect(new Set(replaced).size).toBe(4)
  })

  it('preserva Deck I e Deck II independentemente e sincroniza wizard.equippedSpells', () => {
    const world = new WorldManager('library')

    const updatedDeck1 = world.equipSpellInGrimoireSlot(3, 'ventus')
    expect(updatedDeck1).toEqual(['ignis', 'glacius', 'depulso', 'ventus'])
    expect(world.wizard.equippedSpells).toEqual(['ignis', 'glacius', 'depulso', 'ventus'])

    const deck2 = world.selectSpellDeck('deck_2')
    expect(world.grimoire.activeDeckId).toBe('deck_2')
    expect(deck2).toEqual(['fulmen', 'accio', 'depulso', 'ventus'])
    expect(world.wizard.equippedSpells).toEqual(['fulmen', 'accio', 'depulso', 'ventus'])

    world.equipSpellInGrimoireSlot(0, 'ignis')
    expect(world.grimoire.decks.deck_2).toEqual(['ignis', 'accio', 'depulso', 'ventus'])

    // Voltar para Deck I preserva a edição feita no Deck I
    const restoredDeck1 = world.selectSpellDeck('deck_1')
    expect(restoredDeck1).toEqual(['ignis', 'glacius', 'depulso', 'ventus'])
    expect(world.wizard.equippedSpells).toEqual(['ignis', 'glacius', 'depulso', 'ventus'])
  })

  it('detecta corretamente as sinergias elementais do Deck I e Deck II', () => {
    const defaults = createDefaultGrimoireState()

    const deck1Synergies = analyzeDeckElementalSynergies(defaults.decks.deck_1)
    expect(deck1Synergies.map(s => s.reactionId)).toEqual(['shatter', 'blazing_pyre', 'scalding_steam'])

    const deck2Synergies = analyzeDeckElementalSynergies(defaults.decks.deck_2)
    expect(deck2Synergies.map(s => s.reactionId)).toEqual(['ballistic_impact', 'overload'])

    const noSynergy = analyzeDeckElementalSynergies(['glacius', 'ventus', 'accio', 'herbivicus'])
    expect(noSynergy).toEqual([])
  })

  it('expõe o Atril do Grimório na Biblioteca e abre o painel ao interagir', () => {
    const lectern = CASTLE_ROOMS.library.props.find(p => p.id === 'library_grimoire_lectern')
    expect(lectern).toBeDefined()
    expect(lectern?.kind).toBe('grimoire_lectern')

    const world = new WorldManager('library')
    world.wizard.position = {
      x: lectern!.bounds.x + lectern!.bounds.width / 2,
      y: lectern!.bounds.y - world.wizard.radius - 1,
    }
    expect(world.interactWithNearby()).toMatchObject({ type: 'panel', panelKind: 'grimoire_lectern' })
  })
})
