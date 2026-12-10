import type { QuestDefinition, QuestId } from './QuestTypes'

export const SIDEQUEST_CATALOG: Record<QuestId, QuestDefinition> = {
  quest_parry_initiate: { id: 'quest_parry_initiate', title: 'Reflexos de Protego',
    description: 'Encaixe 3 Parries Mágicos (180ms) contra projéteis inimigos.', targetCount: 3,
    permanentReward: { hp: 25 }, rewardSummaryText: '+25 Vida Máxima (Permanente)', coinReward: 80 },
  quest_elemental_alchemist: { id: 'quest_elemental_alchemist', title: 'Alquimista de Combos',
    description: 'Detone 3 Reações Elementais em combate.', targetCount: 3,
    permanentReward: { attack: 4 }, rewardSummaryText: '+4 Ataque (Permanente)', coinReward: 100 },
  quest_guard_breaker: { id: 'quest_guard_breaker', title: 'Ruptura de Postura',
    description: 'Quebre a barra de Estabilidade de oponentes 2 vezes.', targetCount: 2,
    permanentReward: { defense: 3, critDamage: 0.03 }, rewardSummaryText: '+3 Defesa e +3% Dano Crítico (Permanente)' },
  quest_castle_explorer: { id: 'quest_castle_explorer', title: 'Segredos dos Fundadores',
    description: 'Encontre a passagem oculta e abra o Baú Secreto no Pátio Central.', targetCount: 1,
    permanentReward: { magic: 20, goldGain: 0.05 }, rewardSummaryText: '+20 Magia Máxima e +5% Ganho de Ouro (Permanente)' },
}
export const SIDEQUEST_LIST = Object.values(SIDEQUEST_CATALOG)
