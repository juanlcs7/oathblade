import { describe, expect, it } from 'vitest'
import {
  computeNextModalState,
  extractTargetStatusBadges,
  getComboReadySpellIds,
  KEYBOARD_SHORTCUT_GROUPS,
  resolveHudPresentationMode,
  resolveModalShortcutFromKey,
} from '../input/KeybindingsConfig'

describe('KeybindingsConfig e Detector de Sinergias em Tempo Real', () => {
  it('resolveModalShortcutFromKey e computeNextModalState alternam, trocam e fecham painéis corretamente', () => {
    expect(KEYBOARD_SHORTCUT_GROUPS).toHaveLength(3)

    const gAction = resolveModalShortcutFromKey('KeyG')
    expect(gAction).toBe('toggle_grimoire')
    const opened = computeNextModalState(null, gAction!)
    expect(opened).toBe('grimoire')

    // Pressionar G novamente fecha o painel
    expect(computeNextModalState(opened, gAction!)).toBeNull()

    // Pressionar M enquanto Grimório está aberto alterna direto para o Mapa
    const mAction = resolveModalShortcutFromKey('KeyM')
    expect(mAction).toBe('toggle_map')
    expect(computeNextModalState('grimoire', mAction!)).toBe('map')

    // Pressionar Escape fecha qualquer modal aberto
    const escAction = resolveModalShortcutFromKey('Escape')
    expect(escAction).toBe('close_modal')
    expect(computeNextModalState('map', escAction!)).toBeNull()

    // Demais teclas mapeadas
    expect(resolveModalShortcutFromKey('KeyC')).toBe('toggle_character')
    expect(resolveModalShortcutFromKey('KeyB')).toBe('toggle_wand')
    expect(resolveModalShortcutFromKey('KeyL')).toBe('toggle_quests')
    expect(resolveModalShortcutFromKey('KeyP')).toBe('toggle_save')
    expect(resolveModalShortcutFromKey('KeyH')).toBe('toggle_shortcuts_help')
    expect(resolveModalShortcutFromKey('F1')).toBe('toggle_shortcuts_help')
    expect(resolveModalShortcutFromKey('KeyQ')).toBeNull()
  })

  it('getComboReadySpellIds destaca os feitiços equipados que detonam reações elementais no alvo atual', () => {
    const equipped = ['depulso', 'ignis', 'fulmen', 'ventus'] as const

    // Alvo com chilled > 0 destaca depulso (Estilhaçar), ignis (Vapor Escaldante) e fulmen (Prisão Cristalina)
    expect(getComboReadySpellIds(equipped, { chilled: 2.0 })).toEqual([
      'depulso',
      'ignis',
      'fulmen',
    ])

    // Alvo com burning > 0 destaca ventus (Pira Ardente) e glacius (Vapor Escaldante) quando equipados
    expect(getComboReadySpellIds(['ignis', 'glacius', 'depulso', 'ventus'], { burning: 1.5 })).toEqual([
      'glacius',
      'ventus',
    ])

    // Alvo com pulled > 0 destaca depulso (Impacto Balístico)
    expect(getComboReadySpellIds(equipped, { pulled: 0.8 })).toEqual(['depulso'])

    // Alvo sem status elementais retorna []
    expect(getComboReadySpellIds(equipped, {})).toEqual([])
    expect(getComboReadySpellIds(equipped, null)).toEqual([])
  })

  it('extractTargetStatusBadges converte status ativos ignorando zerados e desconhecidos', () => {
    const badges = extractTargetStatusBadges({
      chilled: 2.34,
      burning: 1.5,
      shield_sealed: 2.0,
      paralyzed: 0,
      stunned: -1,
    })
    expect(badges.map(b => b.label)).toEqual(['Congelado', 'Queimando', 'Escudo Selado'])
    expect(badges[0]).toMatchObject({ id: 'chilled', color: '#38bdf8', remainingSec: 2.3 })
    expect(badges[1]).toMatchObject({ id: 'burning', color: '#f97316', remainingSec: 1.5 })
    expect(badges[2]).toMatchObject({ id: 'shield_sealed', color: '#e2e8f0', remainingSec: 2.0 })
    expect(extractTargetStatusBadges(null)).toEqual([])
  })

  it('resolveHudPresentationMode alterna entre exploration_relaxed e combat_active corretamente', () => {
    // Passeando no Salão Principal com barras cheias e sem ação recente -> exploration_relaxed
    expect(
      resolveHudPresentationMode({
        roomId: 'great_hall',
        secondsSinceLastCombatAction: 8.0,
        hpRatio: 1,
        magicRatio: 1,
      }),
    ).toBe('exploration_relaxed')

    // Em sala de combate (dueling_club / boss_sanctum / secret_chamber) -> sempre combat_active
    expect(
      resolveHudPresentationMode({
        roomId: 'dueling_club',
        secondsSinceLastCombatAction: 20.0,
        hpRatio: 1,
        magicRatio: 1,
      }),
    ).toBe('combat_active')

    // Logo após conjurar feitiço em sala pacífica (< 4.5s) -> combat_active
    expect(
      resolveHudPresentationMode({
        roomId: 'great_hall',
        secondsSinceLastCombatAction: 1.2,
        hpRatio: 1,
        magicRatio: 1,
      }),
    ).toBe('combat_active')

    // Com magia ou vida abaixo do teto -> combat_active
    expect(
      resolveHudPresentationMode({
        roomId: 'castle_grounds',
        secondsSinceLastCombatAction: 10,
        hpRatio: 1,
        magicRatio: 0.85,
      }),
    ).toBe('combat_active')
  })
})
