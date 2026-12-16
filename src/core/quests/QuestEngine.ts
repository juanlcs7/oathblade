import { recalculateWizardStats, type WizardState } from '../entities/Wizard'
import type { ResourceWallet } from '../inventory/ResourceTypes'
import type { GemType } from '../progression/RelicAndPowerSystem'
import type { AttributeKey, AttributeValues } from '../progression/StatsTypes'
import type { RoomId } from '../world/RoomTypes'
import type { QuestId, QuestStatus } from './QuestTypes'

export type QuestCategory = 'interactive' | 'temporary' | 'sidequest' | 'secret_contract'

export type ExpandedQuestEventType =
  | 'parry_landed'
  | 'elemental_reaction_triggered'
  | 'guard_break_landed'
  | 'duel_won'
  | 'room_entered'
  | 'spell_cast'
  | 'relic_or_wand_upgraded'
  | 'mansion_gate_inspected'
  | 'bruma_shop_visited'

export interface ExpandedQuestEvent {
  type: ExpandedQuestEventType
  roomId?: RoomId
}

export interface QuestRewardBundle {
  coins: number
  refineMaterials?: number
  gemType?: GemType
  wandFragments?: number
  permanentReward?: Partial<AttributeValues>
  summaryText: string
}

export interface TemporaryQuestTemplate {
  templateId: string
  tier: 'flash' | 'cycle'
  title: string
  description: string
  durationSec: number
  targetCount: number
  targetRoomId: RoomId
  eventTypes: readonly ExpandedQuestEventType[]
  requiredRoomId?: RoomId
  reward: QuestRewardBundle
}

export interface TemporaryQuestInstance {
  instanceId: string
  templateId: string
  tier: 'flash' | 'cycle'
  title: string
  description: string
  durationSec: number
  remainingSec: number
  progress: number
  target: number
  targetRoomId: RoomId
  status: QuestStatus
  reward: QuestRewardBundle
}

export interface InteractiveQuestChoiceOption {
  choiceId: string
  label: string
  flavor: string
  rewardPreview: string
  reward: QuestRewardBundle
}

export interface InteractiveQuestStep {
  stepId: string
  label: string
  roomId: RoomId
  cluePropId: string
  narrativeText: string
  speakerName: string
  speakerTitle: string
}

export interface InteractiveQuestDefinition {
  id: string
  title: string
  description: string
  steps: readonly InteractiveQuestStep[]
  choiceBranch?: {
    prompt: string
    speakerName: string
    speakerTitle: string
    options: readonly [InteractiveQuestChoiceOption, InteractiveQuestChoiceOption]
  }
  defaultReward: QuestRewardBundle
}

export interface InteractiveQuestProgress {
  questId: string
  currentStepIndex: number
  awaitingChoice: boolean
  chosenOptionId: string | null
  status: QuestStatus
}

export interface ExtraSidequestDefinition {
  id: string
  title: string
  description: string
  targetCount: number
  targetRoomId: RoomId
  eventTypes: readonly ExpandedQuestEventType[]
  requiredRoomId?: RoomId
  reward: QuestRewardBundle
}

export interface ExtraSidequestProgress {
  questId: string
  currentCount: number
  status: QuestStatus
}

export interface ActiveQuestInteractionModal {
  questId: string
  questTitle: string
  speakerName: string
  speakerTitle: string
  narrativeText: string
  stepLabel: string
  isChoice: boolean
  choices?: readonly InteractiveQuestChoiceOption[]
}

export interface ExpandedQuestState {
  temporaryQuests: TemporaryQuestInstance[]
  interactiveQuests: Record<string, InteractiveQuestProgress>
  extraSidequests: Record<string, ExtraSidequestProgress>
  trackedQuestId: string | null
  nextTempSerial: number
}

export const ORIGINAL_SIDEQUEST_TARGET_ROOMS: Record<QuestId, RoomId> = {
  quest_parry_initiate: 'dueling_club',
  quest_elemental_alchemist: 'dueling_club',
  quest_guard_breaker: 'dueling_club',
  quest_castle_explorer: 'central_courtyard',
}

export const TEMPORARY_QUEST_REROLL_COST = 35

export const TEMPORARY_QUEST_POOL: readonly TemporaryQuestTemplate[] = [
  {
    templateId: 'temp_elemental_hunt',
    tier: 'flash',
    title: 'Caçada Elemental Expressa',
    description: 'Detone 4 Reações Elementais em combate no Clube de Duelos ou contra inimigos.',
    durationSec: 15 * 60,
    targetCount: 4,
    targetRoomId: 'dueling_club',
    eventTypes: ['elemental_reaction_triggered'],
    reward: {
      coins: 160,
      refineMaterials: 2,
      gemType: 'ruby',
      summaryText: '+160 Moedas • +2 Refino • 1 Rubi Nv.1',
    },
  },
  {
    templateId: 'temp_duel_patrol',
    tier: 'flash',
    title: 'Patrulha de Duelos',
    description: 'Vença 3 duelos ou quebre a postura de rivais no Clube de Duelos.',
    durationSec: 15 * 60,
    targetCount: 3,
    targetRoomId: 'dueling_club',
    eventTypes: ['duel_won', 'guard_break_landed'],
    reward: {
      coins: 220,
      refineMaterials: 3,
      wandFragments: 1,
      summaryText: '+220 Moedas • +3 Refino • +1 Frag. Varinha',
    },
  },
  {
    templateId: 'temp_arcane_crystals',
    tier: 'flash',
    title: 'Coleta de Cristais Arcanos',
    description: 'Canalize 10 feitiços arcanos para cristalizar mana pura na Academia.',
    durationSec: 15 * 60,
    targetCount: 10,
    targetRoomId: 'charms_classroom',
    eventTypes: ['spell_cast'],
    reward: {
      coins: 150,
      refineMaterials: 2,
      gemType: 'sapphire',
      summaryText: '+150 Moedas • +2 Refino • 1 Safira Nv.1',
    },
  },
  {
    templateId: 'temp_bruma_delivery',
    tier: 'cycle',
    title: 'Entrega Quente de Bruma-Alta',
    description: 'Visite a Vila de Bruma-Alta e colete suprimentos com um mercador local.',
    durationSec: 30 * 60,
    targetCount: 1,
    targetRoomId: 'bruma_alta_valley',
    eventTypes: ['bruma_shop_visited', 'room_entered'],
    requiredRoomId: 'bruma_alta_valley',
    reward: {
      coins: 240,
      refineMaterials: 3,
      gemType: 'emerald',
      summaryText: '+240 Moedas • +3 Refino • 1 Esmeralda Nv.1',
    },
  },
  {
    templateId: 'temp_parry_master',
    tier: 'cycle',
    title: 'Mestre da Esquiva e Parry',
    description: 'Encaixe 5 Parries perfeitos (Protego) durante treinos ou duelos.',
    durationSec: 30 * 60,
    targetCount: 5,
    targetRoomId: 'dueling_club',
    eventTypes: ['parry_landed'],
    reward: {
      coins: 280,
      refineMaterials: 4,
      wandFragments: 2,
      summaryText: '+280 Moedas • +4 Refino • +2 Frag. Varinha',
    },
  },
  {
    templateId: 'temp_potions_run',
    tier: 'cycle',
    title: 'Ronda Alquímica do Ciclo',
    description: 'Inspecione a Masmorra de Poções durante o ciclo atual.',
    durationSec: 30 * 60,
    targetCount: 1,
    targetRoomId: 'potions_dungeon',
    eventTypes: ['room_entered'],
    requiredRoomId: 'potions_dungeon',
    reward: {
      coins: 190,
      refineMaterials: 2,
      gemType: 'topaz',
      summaryText: '+190 Moedas • +2 Refino • 1 Topázio Nv.1',
    },
  },
]

export const INTERACTIVE_QUEST_CATALOG: readonly InteractiveQuestDefinition[] = [
  {
    id: 'interactive_observatory_mystery',
    title: 'O Mistério do Observatório',
    description:
      'Um astrolábio em Aethelgard começou a projetar runas desconhecidas. Investigue as pistas e decida o destino da energia estelar.',
    steps: [
      {
        stepId: 'inspect_astrolabe',
        label: 'Inspecionar o Astrolábio em Aethelgard',
        roomId: 'dormitory_aethelgard',
        cluePropId: 'clue_observatory_astrolabe',
        speakerName: 'Astrolábio Celestial',
        speakerTitle: 'Pista Arcana • Torre Aethelgard',
        narrativeText:
          'Os anéis de latão giram sozinhos, gravando uma constelação invertida no ar. Uma anotação na base menciona um tomo trancado na Biblioteca.',
      },
      {
        stepId: 'consult_library',
        label: 'Consultar o Pergaminho do Guardião na Biblioteca',
        roomId: 'library',
        cluePropId: 'clue_library_guardian_note',
        speakerName: 'Guardião da Biblioteca',
        speakerTitle: 'Arquivo Proibido • Biblioteca',
        narrativeText:
          'O pergaminho revela que o astrolábio acumula éter puro. Você pode decifrar as runas com paciência ou canalizar a descarga em combate.',
      },
    ],
    choiceBranch: {
      prompt: 'Como você deseja lidar com a anomalia estelar do Observatório?',
      speakerName: 'Guardião da Biblioteca',
      speakerTitle: 'Decisão de Missão Interativa',
      options: [
        {
          choiceId: 'decipher_runes',
          label: 'Decifrar as Runas Estelares',
          flavor: 'Estudo minucioso que expande permanentemente sua reserva arcana.',
          rewardPreview: '+15 Magia (Perm.) • +140 Moedas • +2 Refino',
          reward: {
            coins: 140,
            refineMaterials: 2,
            permanentReward: { magic: 15 },
            summaryText: '+15 Magia (Permanente) • +140 Moedas • +2 Refino',
          },
        },
        {
          choiceId: 'duel_energy',
          label: 'Testar a Energia em Duelo',
          flavor: 'Canaliza a sobrecarga diretamente na sua força ofensiva.',
          rewardPreview: '+5 Ataque (Perm.) • +180 Moedas • 1 Rubi Nv.1',
          reward: {
            coins: 180,
            gemType: 'ruby',
            permanentReward: { attack: 5 },
            summaryText: '+5 Ataque (Permanente) • +180 Moedas • 1 Rubi Nv.1',
          },
        },
      ],
    },
    defaultReward: {
      coins: 150,
      permanentReward: { magic: 12 },
      summaryText: '+12 Magia (Permanente) • +150 Moedas',
    },
  },
  {
    id: 'interactive_bruma_order',
    title: 'Encomenda Secreta de Bruma-Alta',
    description:
      'Especiarias raras foram deixadas perto da Confeitaria Lua de Mel. Recupere o pacote em Bruma-Alta e escolha a quem entregá-lo.',
    steps: [
      {
        stepId: 'talk_clara',
        label: 'Coletar o Bilhete no Balcão dos Três Caldeirões',
        roomId: 'bruma_alta_valley',
        cluePropId: 'clue_tavern_order_note',
        speakerName: 'Estalajadeira Clara',
        speakerTitle: 'Taverna dos Três Caldeirões',
        narrativeText:
          '"Psiu! Um mensageiro deixou uma caixa selada de especiarias lunares perto da Confeitaria Lua de Mel. Pegue antes que a neve a cubra!"',
      },
      {
        stepId: 'collect_spices',
        label: 'Coletar Especiarias perto da Confeitaria Lua de Mel',
        roomId: 'bruma_alta_valley',
        cluePropId: 'clue_bruma_spices',
        speakerName: 'Caixa de Especiarias Lunares',
        speakerTitle: 'Praça de Bruma-Alta',
        narrativeText:
          'O pacote brilha com pó de néctar lunar. Há dois interessados: o Professor de Poções no Castelo e o mercado clandestino do Javali Caolho.',
      },
    ],
    choiceBranch: {
      prompt: 'Para quem você entregará as Especiarias Lunares de Bruma-Alta?',
      speakerName: 'Destino da Encomenda',
      speakerTitle: 'Decisão de Missão Interativa',
      options: [
        {
          choiceId: 'deliver_potions',
          label: 'Entregar à Masmorra de Poções',
          flavor: 'Ganha um elixir restaurador permanente e respeito acadêmico.',
          rewardPreview: '+25 Vida (Perm.) • +160 Moedas • 1 Esmeralda Nv.1',
          reward: {
            coins: 160,
            gemType: 'emerald',
            permanentReward: { hp: 25 },
            summaryText: '+25 Vida (Permanente) • +160 Moedas • 1 Esmeralda Nv.1',
          },
        },
        {
          choiceId: 'trade_boar',
          label: 'Negociar no Javali Caolho',
          flavor: 'Lucro imediato e um raro fragmento contrabandeado.',
          rewardPreview: '+8% Ouro (Perm.) • +260 Moedas • +1 Frag. Varinha',
          reward: {
            coins: 260,
            wandFragments: 1,
            permanentReward: { goldGain: 0.08 },
            summaryText: '+8% Ouro (Permanente) • +260 Moedas • +1 Frag. Varinha',
          },
        },
      ],
    },
    defaultReward: {
      coins: 180,
      permanentReward: { hp: 20 },
      summaryText: '+20 Vida (Permanente) • +180 Moedas',
    },
  },
  {
    id: 'interactive_ancient_chamber',
    title: 'Ecos da Câmara Antiga',
    description:
      'Três marcas rúnicas despertaram em alas distintas do Castelo. Inspecione todas para revelar o selo completo.',
    steps: [
      {
        stepId: 'rune_courtyard',
        label: 'Investigar Marca Rúnica no Pátio Central',
        roomId: 'central_courtyard',
        cluePropId: 'clue_rune_courtyard',
        speakerName: 'Marca Rúnica do Sol',
        speakerTitle: 'Pátio Central',
        narrativeText:
          'A pedra pulsa em ouro quente. O eco aponta para os degraus móveis da Escadaria Monumental.',
      },
      {
        stepId: 'rune_staircase',
        label: 'Investigar Marca Rúnica na Escadaria Monumental',
        roomId: 'grand_staircase',
        cluePropId: 'clue_rune_staircase',
        speakerName: 'Marca Rúnica do Movimento',
        speakerTitle: 'Escadaria Monumental',
        narrativeText:
          'Um sussurro antigo ressoa pelo abismo da torre, guiando sua varinha até as profundezas da Masmorra de Poções.',
      },
      {
        stepId: 'rune_potions',
        label: 'Investigar Marca Rúnica na Masmorra de Poções',
        roomId: 'potions_dungeon',
        cluePropId: 'clue_rune_potions',
        speakerName: 'Marca Rúnica da Alquimia',
        speakerTitle: 'Masmorra de Poções',
        narrativeText:
          'As três marcas entram em ressonância! O selo dos Fundadores se completa e sua recompensa está pronta no Grimório de Missões.',
      },
    ],
    defaultReward: {
      coins: 220,
      wandFragments: 1,
      permanentReward: { defense: 4, critDamage: 0.04 },
      summaryText: '+4 Defesa e +4% Crítico (Perm.) • +220 Moedas • +1 Frag. Varinha',
    },
  },
]

export const EXTRA_SIDEQUEST_CATALOG: readonly ExtraSidequestDefinition[] = [
  {
    id: 'quest_relentless_duelist',
    title: 'Duelista Implacável',
    description: 'Vença 3 duelos ou quebre a postura de oponentes no Clube de Duelos.',
    targetCount: 3,
    targetRoomId: 'dueling_club',
    eventTypes: ['duel_won', 'guard_break_landed'],
    reward: {
      coins: 140,
      permanentReward: { attack: 5 },
      summaryText: '+5 Ataque (Permanente) • +140 Moedas',
    },
  },
  {
    id: 'quest_bruma_traveler',
    title: 'Viajante de Bruma-Alta',
    description: 'Percorra a estrada do vale até chegar à Vila de Bruma-Alta.',
    targetCount: 1,
    targetRoomId: 'bruma_alta_valley',
    eventTypes: ['room_entered'],
    requiredRoomId: 'bruma_alta_valley',
    reward: {
      coins: 110,
      permanentReward: { hp: 20, goldGain: 0.04 },
      summaryText: '+20 Vida e +4% Ouro (Permanente) • +110 Moedas',
    },
  },
  {
    id: 'quest_relic_forger',
    title: 'Forjador de Relíquias',
    description: 'Realize 2 aprimoramentos de Varinha ou Equipamentos Arcanos.',
    targetCount: 2,
    targetRoomId: 'wand_workshop',
    eventTypes: ['relic_or_wand_upgraded'],
    reward: {
      coins: 130,
      permanentReward: { defense: 4, magic: 15 },
      summaryText: '+4 Defesa e +15 Magia (Permanente) • +130 Moedas',
    },
  },
  {
    id: 'quest_mansion_survivor',
    title: 'Sobrevivente da Mansão Uivante',
    description: 'Alcance a colina sombria e inspecione o Portão da Mansão Uivante em Bruma-Alta.',
    targetCount: 1,
    targetRoomId: 'bruma_alta_valley',
    eventTypes: ['mansion_gate_inspected'],
    reward: {
      coins: 200,
      wandFragments: 1,
      permanentReward: { critDamage: 0.05 },
      summaryText: '+5% Dano Crítico (Permanente) • +200 Moedas • +1 Frag. Varinha',
    },
  },
]

function instantiateTemporaryQuest(template: TemporaryQuestTemplate, serial: number): TemporaryQuestInstance {
  return {
    instanceId: `${template.templateId}#${serial}`,
    templateId: template.templateId,
    tier: template.tier,
    title: template.title,
    description: template.description,
    durationSec: template.durationSec,
    remainingSec: template.durationSec,
    progress: 0,
    target: template.targetCount,
    targetRoomId: template.targetRoomId,
    status: 'in_progress',
    reward: { ...template.reward },
  }
}

function pickReplacementTemplate(excludeTemplateIds: Set<string>, seed: number): TemporaryQuestTemplate {
  const candidates = TEMPORARY_QUEST_POOL.filter(t => !excludeTemplateIds.has(t.templateId))
  const pool = candidates.length > 0 ? candidates : TEMPORARY_QUEST_POOL
  return pool[Math.abs(seed) % pool.length]
}

export function createInitialExpandedQuestState(): ExpandedQuestState {
  const temporaryQuests: TemporaryQuestInstance[] = [
    instantiateTemporaryQuest(TEMPORARY_QUEST_POOL[0], 1),
    instantiateTemporaryQuest(TEMPORARY_QUEST_POOL[1], 2),
    instantiateTemporaryQuest(TEMPORARY_QUEST_POOL[3], 3),
  ]
  const interactiveQuests: Record<string, InteractiveQuestProgress> = {}
  for (const q of INTERACTIVE_QUEST_CATALOG) {
    interactiveQuests[q.id] = {
      questId: q.id,
      currentStepIndex: 0,
      awaitingChoice: false,
      chosenOptionId: null,
      status: 'in_progress',
    }
  }
  const extraSidequests: Record<string, ExtraSidequestProgress> = {}
  for (const q of EXTRA_SIDEQUEST_CATALOG) {
    extraSidequests[q.id] = {
      questId: q.id,
      currentCount: 0,
      status: 'in_progress',
    }
  }
  return {
    temporaryQuests,
    interactiveQuests,
    extraSidequests,
    trackedQuestId: 'interactive_observatory_mystery',
    nextTempSerial: 4,
  }
}

export function normalizeExpandedQuestState(raw?: Partial<ExpandedQuestState> | null): ExpandedQuestState {
  const base = createInitialExpandedQuestState()
  if (!raw || typeof raw !== 'object') return base

  const nextTempSerial = typeof raw.nextTempSerial === 'number' && raw.nextTempSerial >= 4 ? Math.floor(raw.nextTempSerial) : base.nextTempSerial
  const temporaryQuests: TemporaryQuestInstance[] = []
  if (Array.isArray(raw.temporaryQuests)) {
    for (const item of raw.temporaryQuests) {
      if (!item || typeof item !== 'object') continue
      const tpl = TEMPORARY_QUEST_POOL.find(t => t.templateId === item.templateId)
      if (!tpl) continue
      temporaryQuests.push({
        instanceId: typeof item.instanceId === 'string' ? item.instanceId : `${tpl.templateId}#${temporaryQuests.length + 1}`,
        templateId: tpl.templateId,
        tier: tpl.tier,
        title: tpl.title,
        description: tpl.description,
        durationSec: tpl.durationSec,
        remainingSec: typeof item.remainingSec === 'number' && item.remainingSec > 0 ? item.remainingSec : tpl.durationSec,
        progress: typeof item.progress === 'number' ? Math.max(0, Math.min(tpl.targetCount, Math.floor(item.progress))) : 0,
        target: tpl.targetCount,
        targetRoomId: tpl.targetRoomId,
        status: item.status === 'ready_to_claim' || item.status === 'claimed' ? item.status : 'in_progress',
        reward: { ...tpl.reward },
      })
      if (temporaryQuests.length === 3) break
    }
  }
  let serial = nextTempSerial
  while (temporaryQuests.length < 3) {
    const used = new Set(temporaryQuests.map(q => q.templateId))
    const tpl = pickReplacementTemplate(used, serial)
    temporaryQuests.push(instantiateTemporaryQuest(tpl, serial++))
  }

  const interactiveQuests = { ...base.interactiveQuests }
  if (raw.interactiveQuests && typeof raw.interactiveQuests === 'object') {
    for (const def of INTERACTIVE_QUEST_CATALOG) {
      const saved = raw.interactiveQuests[def.id]
      if (!saved || typeof saved !== 'object') continue
      interactiveQuests[def.id] = {
        questId: def.id,
        currentStepIndex: Math.max(0, Math.min(def.steps.length, Math.floor(saved.currentStepIndex ?? 0))),
        awaitingChoice: Boolean(saved.awaitingChoice),
        chosenOptionId: typeof saved.chosenOptionId === 'string' ? saved.chosenOptionId : null,
        status: saved.status === 'ready_to_claim' || saved.status === 'claimed' ? saved.status : 'in_progress',
      }
    }
  }

  const extraSidequests = { ...base.extraSidequests }
  if (raw.extraSidequests && typeof raw.extraSidequests === 'object') {
    for (const def of EXTRA_SIDEQUEST_CATALOG) {
      const saved = raw.extraSidequests[def.id]
      if (!saved || typeof saved !== 'object') continue
      extraSidequests[def.id] = {
        questId: def.id,
        currentCount: Math.max(0, Math.min(def.targetCount, Math.floor(saved.currentCount ?? 0))),
        status: saved.status === 'ready_to_claim' || saved.status === 'claimed' ? saved.status : 'in_progress',
      }
    }
  }

  return {
    temporaryQuests,
    interactiveQuests,
    extraSidequests,
    trackedQuestId: typeof raw.trackedQuestId === 'string' || raw.trackedQuestId === null ? raw.trackedQuestId : base.trackedQuestId,
    nextTempSerial: serial,
  }
}

/** Decrementa cronômetros das missões temporárias e renova automaticamente contratos expirados */
export function tickQuests(state: ExpandedQuestState, dtSec: number): { rotatedInstanceIds: string[] } {
  const rotatedInstanceIds: string[] = []
  if (dtSec <= 0) return { rotatedInstanceIds }

  for (let i = 0; i < state.temporaryQuests.length; i++) {
    const q = state.temporaryQuests[i]
    if (q.status === 'claimed') continue
    q.remainingSec = Math.max(0, q.remainingSec - dtSec)
    if (q.remainingSec <= 0 && q.status === 'in_progress') {
      const exclude = new Set(state.temporaryQuests.map(t => t.templateId))
      const replacement = pickReplacementTemplate(exclude, state.nextTempSerial)
      state.temporaryQuests[i] = instantiateTemporaryQuest(replacement, state.nextTempSerial++)
      rotatedInstanceIds.push(state.temporaryQuests[i].instanceId)
    }
  }
  return { rotatedInstanceIds }
}

/** Troca um contrato temporário gastando Moedas */
export function rerollTemporaryQuest(
  state: ExpandedQuestState,
  wallet: ResourceWallet,
  slotIndex: number,
  cost = TEMPORARY_QUEST_REROLL_COST,
): { ok: boolean; reason?: string; newQuest?: TemporaryQuestInstance } {
  if (slotIndex < 0 || slotIndex >= state.temporaryQuests.length) {
    return { ok: false, reason: 'Contrato temporário inválido.' }
  }
  if (wallet.coins < cost) {
    return { ok: false, reason: `Moedas insuficientes (necessário ${cost}).` }
  }
  wallet.coins -= cost
  const exclude = new Set(state.temporaryQuests.map(t => t.templateId))
  const replacement = pickReplacementTemplate(exclude, state.nextTempSerial)
  const fresh = instantiateTemporaryQuest(replacement, state.nextTempSerial++)
  state.temporaryQuests[slotIndex] = fresh
  return { ok: true, newQuest: fresh }
}

/** Registra eventos de gameplay para missões temporárias e novas sidequests */
export function recordExpandedQuestEvent(state: ExpandedQuestState, event: ExpandedQuestEvent): string[] {
  const newlyReady: string[] = []

  for (const q of state.temporaryQuests) {
    if (q.status !== 'in_progress') continue
    const tpl = TEMPORARY_QUEST_POOL.find(t => t.templateId === q.templateId)
    if (!tpl || !tpl.eventTypes.includes(event.type)) continue
    if (tpl.requiredRoomId && event.roomId && event.roomId !== tpl.requiredRoomId) continue
    if (tpl.requiredRoomId && event.type === 'room_entered' && event.roomId !== tpl.requiredRoomId) continue
    q.progress = Math.min(q.target, q.progress + 1)
    if (q.progress >= q.target) {
      q.status = 'ready_to_claim'
      newlyReady.push(q.instanceId)
    }
  }

  for (const def of EXTRA_SIDEQUEST_CATALOG) {
    const prog = state.extraSidequests[def.id]
    if (!prog || prog.status !== 'in_progress') continue
    if (!def.eventTypes.includes(event.type)) continue
    if (def.requiredRoomId && event.roomId !== def.requiredRoomId) continue
    prog.currentCount = Math.min(def.targetCount, prog.currentCount + 1)
    if (prog.currentCount >= def.targetCount) {
      prog.status = 'ready_to_claim'
      newlyReady.push(def.id)
    }
  }

  return newlyReady
}

/** Localiza uma missão interativa ativa cujo passo atual corresponde a um prop/pista do cenário */
export function findInteractiveQuestForProp(
  state: ExpandedQuestState,
  propId: string,
  roomId: RoomId,
): { def: InteractiveQuestDefinition; progress: InteractiveQuestProgress; step: InteractiveQuestStep } | null {
  for (const def of INTERACTIVE_QUEST_CATALOG) {
    const progress = state.interactiveQuests[def.id]
    if (!progress || progress.status !== 'in_progress') continue
    if (progress.awaitingChoice && def.choiceBranch) {
      const lastStep = def.steps[def.steps.length - 1]
      if (lastStep && lastStep.cluePropId === propId && lastStep.roomId === roomId) {
        return { def, progress, step: lastStep }
      }
      continue
    }
    const step = def.steps[progress.currentStepIndex]
    if (step && step.cluePropId === propId && step.roomId === roomId) {
      return { def, progress, step }
    }
  }
  return null
}

/** Avança a etapa atual de uma missão interativa */
export function advanceInteractiveQuestStep(
  state: ExpandedQuestState,
  questId: string,
): { ok: boolean; awaitingChoice: boolean; readyToClaim: boolean; modal?: ActiveQuestInteractionModal } {
  const def = INTERACTIVE_QUEST_CATALOG.find(q => q.id === questId)
  const prog = state.interactiveQuests[questId]
  if (!def || !prog || prog.status !== 'in_progress') {
    return { ok: false, awaitingChoice: false, readyToClaim: false }
  }

  if (prog.awaitingChoice && def.choiceBranch) {
    const lastStep = def.steps[def.steps.length - 1]
    return {
      ok: true,
      awaitingChoice: true,
      readyToClaim: false,
      modal: {
        questId: def.id,
        questTitle: def.title,
        speakerName: def.choiceBranch.speakerName,
        speakerTitle: def.choiceBranch.speakerTitle,
        narrativeText: def.choiceBranch.prompt,
        stepLabel: lastStep?.label ?? 'Decisão Final',
        isChoice: true,
        choices: def.choiceBranch.options,
      },
    }
  }

  const currentStep = def.steps[prog.currentStepIndex]
  if (!currentStep) return { ok: false, awaitingChoice: false, readyToClaim: false }

  prog.currentStepIndex = Math.min(def.steps.length, prog.currentStepIndex + 1)

  if (prog.currentStepIndex >= def.steps.length) {
    if (def.choiceBranch) {
      prog.awaitingChoice = true
      return {
        ok: true,
        awaitingChoice: true,
        readyToClaim: false,
        modal: {
          questId: def.id,
          questTitle: def.title,
          speakerName: def.choiceBranch.speakerName,
          speakerTitle: def.choiceBranch.speakerTitle,
          narrativeText: `${currentStep.narrativeText}\n\n${def.choiceBranch.prompt}`,
          stepLabel: currentStep.label,
          isChoice: true,
          choices: def.choiceBranch.options,
        },
      }
    }
    prog.status = 'ready_to_claim'
    return {
      ok: true,
      awaitingChoice: false,
      readyToClaim: true,
      modal: {
        questId: def.id,
        questTitle: def.title,
        speakerName: currentStep.speakerName,
        speakerTitle: currentStep.speakerTitle,
        narrativeText: currentStep.narrativeText,
        stepLabel: currentStep.label,
        isChoice: false,
      },
    }
  }

  return {
    ok: true,
    awaitingChoice: false,
    readyToClaim: false,
    modal: {
      questId: def.id,
      questTitle: def.title,
      speakerName: currentStep.speakerName,
      speakerTitle: currentStep.speakerTitle,
      narrativeText: currentStep.narrativeText,
      stepLabel: currentStep.label,
      isChoice: false,
    },
  }
}

/** Resolve a escolha ramificada de uma missão interativa e libera o resgate */
export function resolveInteractiveQuestChoice(
  state: ExpandedQuestState,
  questId: string,
  choiceId: string,
): { ok: boolean; reason?: string; chosenOption?: InteractiveQuestChoiceOption } {
  const def = INTERACTIVE_QUEST_CATALOG.find(q => q.id === questId)
  const prog = state.interactiveQuests[questId]
  if (!def || !prog || !def.choiceBranch) {
    return { ok: false, reason: 'Missão interativa não possui escolha disponível.' }
  }
  if (!prog.awaitingChoice || prog.status !== 'in_progress') {
    return { ok: false, reason: 'Escolha não está disponível no momento.' }
  }
  const chosenOption = def.choiceBranch.options.find(o => o.choiceId === choiceId)
  if (!chosenOption) {
    return { ok: false, reason: 'Opção de escolha inválida.' }
  }
  prog.chosenOptionId = chosenOption.choiceId
  prog.awaitingChoice = false
  prog.status = 'ready_to_claim'
  return { ok: true, chosenOption }
}

export function getInteractiveQuestReward(
  def: InteractiveQuestDefinition,
  prog: InteractiveQuestProgress,
): QuestRewardBundle {
  if (def.choiceBranch && prog.chosenOptionId) {
    const found = def.choiceBranch.options.find(o => o.choiceId === prog.chosenOptionId)
    if (found) return found.reward
  }
  return def.defaultReward
}

export function countExpandedReadyQuests(state: ExpandedQuestState): number {
  let count = 0
  for (const q of state.temporaryQuests) if (q.status === 'ready_to_claim') count++
  for (const q of Object.values(state.interactiveQuests)) if (q.status === 'ready_to_claim') count++
  for (const q of Object.values(state.extraSidequests)) if (q.status === 'ready_to_claim') count++
  return count
}

function applyRewardBundle(
  reward: QuestRewardBundle,
  wizard: WizardState,
  wallet: ResourceWallet,
  callbacks?: {
    onGrantGem?: (gemType: GemType) => void
    onGrantWandFragments?: (amount: number) => void
  },
): { pcDelta: number } {
  const { hp, magic, computedStats } = wizard
  wallet.coins += reward.coins
  if (reward.refineMaterials) wallet.refineMaterials += reward.refineMaterials
  if (reward.gemType && callbacks?.onGrantGem) callbacks.onGrantGem(reward.gemType)
  if (reward.wandFragments && callbacks?.onGrantWandFragments) callbacks.onGrantWandFragments(reward.wandFragments)

  if (reward.permanentReward) {
    const bonuses = wizard.statSources.questBonuses
    for (const key of Object.keys(reward.permanentReward) as AttributeKey[]) {
      const val = reward.permanentReward[key]
      if (typeof val === 'number') {
        bonuses[key] = Number((bonuses[key] + val).toFixed(4))
      }
    }
    recalculateWizardStats(wizard)
    wizard.hp = Math.min(wizard.maxHp, hp + (reward.permanentReward.hp ?? 0))
    wizard.magic = Math.min(wizard.maxMagic, magic + (reward.permanentReward.magic ?? 0))
  }
  return { pcDelta: wizard.computedStats.combatPower - computedStats.combatPower }
}

/** Resgata recompensa de missão temporária, interativa ou sidequest expandida */
export function claimExpandedQuestReward(
  state: ExpandedQuestState,
  questId: string,
  wizard: WizardState,
  wallet: ResourceWallet,
  callbacks?: {
    onGrantGem?: (gemType: GemType) => void
    onGrantWandFragments?: (amount: number) => void
  },
): { ok: boolean; pcDelta: number; reward?: QuestRewardBundle; title?: string; reason?: string } {
  // 1. Temporárias (resgata e já sorteia novo contrato para manter sempre 3 ativos!)
  const tempIdx = state.temporaryQuests.findIndex(q => q.instanceId === questId || q.templateId === questId)
  if (tempIdx >= 0) {
    const temp = state.temporaryQuests[tempIdx]
    if (temp.status !== 'ready_to_claim') {
      return { ok: false, pcDelta: 0, reason: 'Missão temporária ainda não concluída.' }
    }
    const { pcDelta } = applyRewardBundle(temp.reward, wizard, wallet, callbacks)
    const claimedTitle = temp.title
    const claimedReward = temp.reward
    // Renova o slot com um contrato fresco após resgate
    const exclude = new Set(state.temporaryQuests.map(t => t.templateId))
    const replacement = pickReplacementTemplate(exclude, state.nextTempSerial)
    state.temporaryQuests[tempIdx] = instantiateTemporaryQuest(replacement, state.nextTempSerial++)
    return { ok: true, pcDelta, reward: claimedReward, title: claimedTitle }
  }

  // 2. Interativas
  const interDef = INTERACTIVE_QUEST_CATALOG.find(q => q.id === questId)
  if (interDef) {
    const prog = state.interactiveQuests[questId]
    if (!prog || prog.status !== 'ready_to_claim') {
      return { ok: false, pcDelta: 0, reason: 'Missão interativa ainda não está pronta para resgate.' }
    }
    const reward = getInteractiveQuestReward(interDef, prog)
    prog.status = 'claimed'
    const { pcDelta } = applyRewardBundle(reward, wizard, wallet, callbacks)
    return { ok: true, pcDelta, reward, title: interDef.title }
  }

  // 3. Sidequests expandidas
  const extraDef = EXTRA_SIDEQUEST_CATALOG.find(q => q.id === questId)
  if (extraDef) {
    const prog = state.extraSidequests[questId]
    if (!prog || prog.status !== 'ready_to_claim') {
      return { ok: false, pcDelta: 0, reason: 'Sidequest ainda não está pronta para resgate.' }
    }
    prog.status = 'claimed'
    const { pcDelta } = applyRewardBundle(extraDef.reward, wizard, wallet, callbacks)
    return { ok: true, pcDelta, reward: extraDef.reward, title: extraDef.title }
  }

  return { ok: false, pcDelta: 0, reason: 'Missão não encontrada.' }
}

export function getQuestTargetRoomId(state: ExpandedQuestState, questId: string): RoomId | null {
  if (questId in ORIGINAL_SIDEQUEST_TARGET_ROOMS) {
    return ORIGINAL_SIDEQUEST_TARGET_ROOMS[questId as QuestId]
  }
  if (questId === 'secret_trial_mirror_oath') return 'secret_chamber'
  if (questId === 'boar_contract_active') return 'bruma_alta_valley'

  const temp = state.temporaryQuests.find(q => q.instanceId === questId || q.templateId === questId)
  if (temp) return temp.targetRoomId

  const interDef = INTERACTIVE_QUEST_CATALOG.find(q => q.id === questId)
  if (interDef) {
    const prog = state.interactiveQuests[questId]
    const idx = Math.min(interDef.steps.length - 1, prog?.currentStepIndex ?? 0)
    return interDef.steps[idx]?.roomId ?? null
  }

  const extraDef = EXTRA_SIDEQUEST_CATALOG.find(q => q.id === questId)
  if (extraDef) return extraDef.targetRoomId

  return null
}

export function formatQuestCountdown(remainingSec: number): string {
  const clamped = Math.max(0, Math.ceil(remainingSec))
  const mins = Math.floor(clamped / 60)
  const secs = clamped % 60
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
}
