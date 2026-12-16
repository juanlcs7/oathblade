import type { SpellId } from '../combat/Spells'
import type { RoomId } from '../world/RoomTypes'

export type ModalShortcutAction =
  | 'toggle_character'
  | 'toggle_relic_power'
  | 'toggle_wand'
  | 'toggle_grimoire'
  | 'toggle_map'
  | 'toggle_quests'
  | 'toggle_save'
  | 'toggle_shortcuts_help'
  | 'close_modal'

export type HudModalId =
  | 'character'
  | 'relic_power'
  | 'wand'
  | 'grimoire'
  | 'map'
  | 'quests'
  | 'save'
  | 'shortcuts_help'

export interface KeyboardShortcutEntry {
  keys: string
  label: string
  description: string
}

export interface KeyboardShortcutGroup {
  id: 'combat' | 'spells' | 'castle'
  title: string
  items: KeyboardShortcutEntry[]
}

export const KEYBOARD_SHORTCUT_GROUPS: readonly KeyboardShortcutGroup[] = [
  {
    id: 'combat',
    title: 'Combate & Movimento',
    items: [
      { keys: 'WASD / Setas', label: 'Mover', description: 'Deslocar o bruxo pelas alas e jardins.' },
      { keys: 'Clique Esq. / J', label: 'Faísca Arcana', description: 'Disparo primário rápido que gera Magia.' },
      { keys: 'Clique Dir. / Shift / K', label: 'Protego', description: 'Escudo frontal; ativação exata (180ms) executa Parry.' },
      { keys: 'Espaço', label: 'Esquiva (Dash)', description: 'Arrancada rápida com breve invulnerabilidade.' },
      { keys: 'X', label: 'Ataque Supremo', description: 'Dispara o Supremo equipado com 100% de carga.' },
      { keys: 'Enter', label: 'Interagir', description: 'Abre baús, bancadas, altares, lareiras e diálogos.' },
    ],
  },
  {
    id: 'spells',
    title: 'Magias & Decks',
    items: [
      { keys: 'Q / 1', label: 'Feitiço Slot 1', description: 'Conjura o primeiro feitiço do deck ativo.' },
      { keys: 'E / 2', label: 'Feitiço Slot 2', description: 'Conjura o segundo feitiço do deck ativo.' },
      { keys: 'R / 3', label: 'Feitiço Slot 3', description: 'Conjura o terceiro feitiço do deck ativo.' },
      { keys: 'F / 4', label: 'Feitiço Slot 4', description: 'Conjura o quarto feitiço do deck ativo.' },
      { keys: 'Tab', label: 'Alternar Deck', description: 'Troca instantaneamente entre Deck I e Deck II.' },
    ],
  },
  {
    id: 'castle',
    title: 'Castelo & Menus',
    items: [
      { keys: 'C', label: 'Ficha & Atributos', description: 'Abre ou fecha o treino de atributos do bruxo.' },
      { keys: 'V', label: 'Poder, Relíquias & Gemas', description: 'Abre equipamentos arcanos, engaste/fusão de gemas e Raio-X de PC.' },
      { keys: 'B', label: 'Oficina da Varinha', description: 'Abre ou fecha o painel de refino e peças da varinha.' },
      { keys: 'G', label: 'Grimório & Supremos', description: 'Abre ou fecha os decks, supremos e maestria rúnica.' },
      { keys: 'M', label: 'Mapa do Castelo', description: 'Abre ou fecha o mapa por andares e viagem rápida.' },
      { keys: 'L', label: 'Quests & Desafios', description: 'Abre ou fecha o mural de sidequests permanentes.' },
      { keys: 'P', label: 'Save & Opções', description: 'Abre ou fecha backup JSON, reset e criação visual.' },
      { keys: 'T', label: 'Avançar Dia / Noite', description: 'Alterna o horário mágico entre Amanhecer, Dia, Entardecer e Noite.' },
      { keys: 'H / F1', label: 'Guia de Atalhos', description: 'Abre ou fecha esta referência rápida de teclas.' },
      { keys: 'Esc', label: 'Fechar Janela', description: 'Fecha qualquer painel aberto e retoma o combate.' },
    ],
  },
]

const KEY_TO_MODAL_ACTION: Record<string, ModalShortcutAction> = {
  KeyC: 'toggle_character',
  KeyV: 'toggle_relic_power',
  KeyB: 'toggle_wand',
  KeyG: 'toggle_grimoire',
  KeyM: 'toggle_map',
  KeyL: 'toggle_quests',
  KeyP: 'toggle_save',
  KeyH: 'toggle_shortcuts_help',
  F1: 'toggle_shortcuts_help',
  Escape: 'close_modal',
}

const ACTION_TO_MODAL_ID: Record<Exclude<ModalShortcutAction, 'close_modal'>, HudModalId> = {
  toggle_character: 'character',
  toggle_relic_power: 'relic_power',
  toggle_wand: 'wand',
  toggle_grimoire: 'grimoire',
  toggle_map: 'map',
  toggle_quests: 'quests',
  toggle_save: 'save',
  toggle_shortcuts_help: 'shortcuts_help',
}

export function resolveModalShortcutFromKey(code: string): ModalShortcutAction | null {
  return KEY_TO_MODAL_ACTION[code] ?? null
}

export function computeNextModalState(
  currentModal: string | null,
  action: ModalShortcutAction,
): string | null {
  if (action === 'close_modal') return null
  const targetModal = ACTION_TO_MODAL_ID[action]
  return currentModal === targetModal ? null : targetModal
}

export function getComboReadySpellIds(
  equippedSpells: readonly SpellId[],
  targetStatuses: Partial<Record<string, number>> | null,
): SpellId[] {
  if (!targetStatuses) return []
  const readySet = new Set<SpellId>()

  if ((targetStatuses.chilled ?? 0) > 0) {
    readySet.add('depulso')
    readySet.add('ignis')
    readySet.add('fulmen')
  }
  if ((targetStatuses.burning ?? 0) > 0) {
    readySet.add('ventus')
    readySet.add('glacius')
  }
  if ((targetStatuses.paralyzed ?? 0) > 0 || (targetStatuses.stunned ?? 0) > 0) {
    readySet.add('ventus')
    readySet.add('glacius')
  }
  if ((targetStatuses.pulled ?? 0) > 0) {
    readySet.add('depulso')
  }

  if (readySet.size === 0) return []
  const result: SpellId[] = []
  for (const spellId of equippedSpells) {
    if (readySet.has(spellId) && !result.includes(spellId)) {
      result.push(spellId)
    }
  }
  return result
}

export interface TargetStatusBadge {
  id: string
  label: string
  color: string
  remainingSec: number
}

const STATUS_BADGE_META: Record<string, { label: string; color: string }> = {
  chilled: { label: 'Congelado', color: '#38bdf8' },
  burning: { label: 'Queimando', color: '#f97316' },
  paralyzed: { label: 'Paralisado', color: '#facc15' },
  stunned: { label: 'Atordoado', color: '#ef4444' },
  shield_sealed: { label: 'Escudo Selado', color: '#e2e8f0' },
  crystallized: { label: 'Cristalizado', color: '#a855f7' },
  rooted: { label: 'Enraizado', color: '#22d3ee' },
}

export function extractTargetStatusBadges(
  statuses: Partial<Record<string, number>> | null | undefined,
): TargetStatusBadge[] {
  if (!statuses) return []
  const badges: TargetStatusBadge[] = []
  for (const [id, meta] of Object.entries(STATUS_BADGE_META)) {
    const remaining = statuses[id]
    if (typeof remaining === 'number' && Number.isFinite(remaining) && remaining > 0) {
      badges.push({
        id,
        label: meta.label,
        color: meta.color,
        remainingSec: Math.round(remaining * 10) / 10,
      })
    }
  }
  return badges
}

const COMBAT_ACTIVE_ROOMS = new Set<RoomId>(['dueling_club', 'boss_sanctum', 'secret_chamber'])

export type HudPresentationMode = 'combat_active' | 'exploration_relaxed'

export function resolveHudPresentationMode(params: {
  roomId: RoomId
  secondsSinceLastCombatAction: number
  hpRatio: number
  magicRatio: number
}): HudPresentationMode {
  if (COMBAT_ACTIVE_ROOMS.has(params.roomId)) return 'combat_active'
  if (params.secondsSinceLastCombatAction < 4.5) return 'combat_active'
  if (params.hpRatio < 0.99 || params.magicRatio < 0.95) return 'combat_active'
  return 'exploration_relaxed'
}
