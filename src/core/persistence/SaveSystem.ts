import type { Vector2D } from '../../shared/types'
import type { RankedLadderState } from '../ai/RankedLadderSystem'
import {
  ACADEMY_HOUSE_IDS,
  createDefaultWizardAppearance,
  type AcademyHouseId,
  type HairColorId,
  type HairStyleId,
  type SkinToneId,
  type WizardAppearance,
} from '../character/HouseSystem'
import { COMBO_TRIALS, type ComboTrialId } from '../combat/ComboTrialSystem'
import type { UltimateId } from '../combat/UltimateSystem'
import { SPELL_CATALOG, type SpellId } from '../combat/Spells'
import { recalculateWizardStats } from '../entities/Wizard'
import type { ResourceWallet } from '../inventory/ResourceTypes'
import type { AttributeKey, AttributeValues, StatSourceBreakdown } from '../progression/StatsTypes'
import { SIDEQUEST_LIST } from '../quests/QuestCatalog'
import { createInitialQuestLog } from '../quests/QuestSystem'
import type { QuestId, QuestProgressState, QuestStatus } from '../quests/QuestTypes'
import type { SecretTrialState } from '../quests/SecretTrialSystem'
import {
  createDefaultGrimoireState,
  type GrimoireState,
  type SpellDeckId,
  type SpellLoadoutTuple,
} from '../spells/GrimoireSystem'
import {
  createInitialSpellMasteryMap,
  MAX_SPELL_MASTERY_LEVEL,
  type SpellMasteryMap,
} from '../spells/SpellMasterySystem'
import {
  WAND_RARITY_CONFIG,
  WAND_SLOTS,
  type EquippedWandState,
  type WandPartInstance,
  type WandPartSlot,
  type WandPassiveId,
  type WandRarity,
} from '../wand/WandTypes'
import { CASTLE_ROOMS } from '../world/CastleRooms'
import type { RoomId } from '../world/RoomTypes'
import type { WorldManager } from '../world/WorldManager'

export const CURRENT_SAVE_SCHEMA_VERSION = 2
export const SAVE_SCHEMA_VERSION = CURRENT_SAVE_SCHEMA_VERSION

export interface SaveSlotData {
  schemaVersion: number
  savedAtIso: string
  currentRoomId: RoomId
  wizardPosition: Vector2D
  appearance: WizardAppearance
  claimedHouseWelcomeChest: boolean
  statSources: StatSourceBreakdown
  equippedSpells: [SpellId, SpellId, SpellId, SpellId]
  grimoire: GrimoireState
  equippedUltimate: UltimateId
  spellMastery: SpellMasteryMap
  completedComboTrialIds: ComboTrialId[]
  equippedWand: EquippedWandState
  wandInventory: WandPartInstance[]
  wallet: ResourceWallet
  questLog: Record<QuestId, QuestProgressState>
  rankedLadder: RankedLadderState
  secretTrial: SecretTrialState
  bossStats: { firstKillCompleted: boolean; totalKills: number }
  worldFlags: {
    secretPassageUnlocked: boolean
    secretChestOpened: boolean
    discoveredRooms: RoomId[]
  }
}

export type OathbladeSaveData = SaveSlotData

const ATTRIBUTE_KEYS: readonly AttributeKey[] = ['hp', 'attack', 'defense', 'magic', 'critDamage', 'goldGain']
const WALLET_KEYS: readonly (keyof ResourceWallet)[] = [
  'runes',
  'coins',
  'mysteriousShards',
  'refineMaterials',
  'bossFragments',
  'rarePieceShards',
  'epicPieceShards',
]
const ULTIMATE_IDS: readonly UltimateId[] = ['astral_beam', 'meteor_shower', 'phoenix_aegis']

function normalizeUltimateId(raw: unknown): UltimateId | null {
  if (raw === 'judgment_beam') return 'astral_beam'
  if (raw === 'arcane_meteor') return 'meteor_shower'
  if (typeof raw === 'string' && ULTIMATE_IDS.includes(raw as UltimateId)) {
    return raw as UltimateId
  }
  return null
}
const QUEST_STATUSES: readonly QuestStatus[] = ['in_progress', 'ready_to_claim', 'claimed']
const PASSIVE_IDS: readonly WandPassiveId[] = [
  'arc_amplification',
  'frost_resonance',
  'pyre_catalyst',
  'aegis_efficiency',
  'golden_fortune',
  'sovereign_aura',
]

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value)
}

function isRoomId(value: unknown): value is RoomId {
  return typeof value === 'string' && value in CASTLE_ROOMS
}

function cloneAttributeValues(values: AttributeValues): AttributeValues {
  return {
    hp: values.hp,
    attack: values.attack,
    defense: values.defense,
    magic: values.magic,
    critDamage: values.critDamage,
    goldGain: values.goldGain,
  }
}

function cloneStatSources(sources: StatSourceBreakdown): StatSourceBreakdown {
  return {
    trainingLevels: cloneAttributeValues(sources.trainingLevels),
    wandBonuses: cloneAttributeValues(sources.wandBonuses),
    questBonuses: cloneAttributeValues(sources.questBonuses),
  }
}

function cloneWandPart(part: WandPartInstance): WandPartInstance {
  return {
    instanceId: part.instanceId,
    templateId: part.templateId,
    name: part.name,
    slot: part.slot,
    rarity: part.rarity,
    level: part.level,
    awakeningTier: part.awakeningTier,
    passives: [...part.passives],
    ...(part.visualTheme ? { visualTheme: { ...part.visualTheme } } : {}),
  }
}

function cloneEquippedWand(equipped: EquippedWandState): EquippedWandState {
  return {
    wood: cloneWandPart(equipped.wood),
    core: cloneWandPart(equipped.core),
    grip: cloneWandPart(equipped.grip),
    tip: cloneWandPart(equipped.tip),
  }
}

function cloneQuestLog(questLog: Record<QuestId, QuestProgressState>): Record<QuestId, QuestProgressState> {
  const result = {} as Record<QuestId, QuestProgressState>
  for (const quest of SIDEQUEST_LIST) {
    const entry = questLog[quest.id]
    result[quest.id] = entry
      ? { questId: quest.id, currentCount: entry.currentCount, status: entry.status }
      : { questId: quest.id, currentCount: 0, status: 'in_progress' }
  }
  return result
}

function cloneRankedLadder(ladder: RankedLadderState): RankedLadderState {
  return {
    highestUnlockedRank: ladder.highestUnlockedRank,
    defeatedRanks: { ...ladder.defeatedRanks },
    activeRank: ladder.activeRank,
    lastVictorySummary: ladder.lastVictorySummary ? { ...ladder.lastVictorySummary } : null,
  }
}

function parseAttributeValues(raw: unknown): AttributeValues | null {
  if (!isRecord(raw)) return null
  const out = {} as AttributeValues
  for (const key of ATTRIBUTE_KEYS) {
    if (!isFiniteNumber(raw[key])) return null
    out[key] = raw[key]
  }
  return out
}

function parseWandPart(raw: unknown, expectedSlot?: WandPartSlot): WandPartInstance | null {
  if (!isRecord(raw)) return null
  if (typeof raw.instanceId !== 'string' || !raw.instanceId) return null
  if (typeof raw.templateId !== 'string' || !raw.templateId) return null
  if (typeof raw.name !== 'string' || !raw.name) return null
  if (typeof raw.slot !== 'string' || !WAND_SLOTS.includes(raw.slot as WandPartSlot)) return null
  if (expectedSlot && raw.slot !== expectedSlot) return null
  if (typeof raw.rarity !== 'string' || !(raw.rarity in WAND_RARITY_CONFIG)) return null
  if (!isFiniteNumber(raw.level) || raw.level < 1) return null
  if (!isFiniteNumber(raw.awakeningTier) || raw.awakeningTier < 0) return null
  if (!Array.isArray(raw.passives) || raw.passives.some(p => typeof p !== 'string' || !PASSIVE_IDS.includes(p as WandPassiveId))) {
    return null
  }
  const part: WandPartInstance = {
    instanceId: raw.instanceId,
    templateId: raw.templateId,
    name: raw.name,
    slot: raw.slot as WandPartSlot,
    rarity: raw.rarity as WandRarity,
    level: raw.level,
    awakeningTier: raw.awakeningTier,
    passives: [...(raw.passives as WandPassiveId[])],
  }
  if (raw.visualTheme !== undefined) {
    if (!isRecord(raw.visualTheme)) return null
    part.visualTheme = {
      ...(typeof raw.visualTheme.primaryColor === 'string' ? { primaryColor: raw.visualTheme.primaryColor } : {}),
      ...(typeof raw.visualTheme.trailColor === 'string' ? { trailColor: raw.visualTheme.trailColor } : {}),
      ...(typeof raw.visualTheme.shieldColor === 'string' ? { shieldColor: raw.visualTheme.shieldColor } : {}),
      ...(typeof raw.visualTheme.hasUltimateAura === 'boolean' ? { hasUltimateAura: raw.visualTheme.hasUltimateAura } : {}),
    }
  }
  return part
}

const SKIN_TONES: readonly SkinToneId[] = ['fair', 'warm', 'olive', 'brown', 'deep']
const HAIR_STYLES: readonly HairStyleId[] = ['short_messy', 'side_part', 'long_flowing', 'tied_bun']
const HAIR_COLORS: readonly HairColorId[] = ['black', 'chestnut', 'auburn', 'blonde', 'silver']
const VALID_COMBO_TRIAL_IDS = new Set<ComboTrialId>(COMBO_TRIALS.map(t => t.id))
const ALL_SPELL_IDS = Object.keys(SPELL_CATALOG) as SpellId[]

function sanitizeAppearance(raw: unknown): WizardAppearance {
  const defaults = createDefaultWizardAppearance()
  if (!isRecord(raw)) return defaults
  const studentName = typeof raw.studentName === 'string' && raw.studentName.trim() ? raw.studentName.trim() : defaults.studentName
  const skinToneId = typeof raw.skinToneId === 'string' && SKIN_TONES.includes(raw.skinToneId as SkinToneId)
    ? (raw.skinToneId as SkinToneId) : defaults.skinToneId
  const hairStyleId = typeof raw.hairStyleId === 'string' && HAIR_STYLES.includes(raw.hairStyleId as HairStyleId)
    ? (raw.hairStyleId as HairStyleId) : defaults.hairStyleId
  const hairColorId = typeof raw.hairColorId === 'string' && HAIR_COLORS.includes(raw.hairColorId as HairColorId)
    ? (raw.hairColorId as HairColorId) : defaults.hairColorId
  const houseId = typeof raw.houseId === 'string' && ACADEMY_HOUSE_IDS.includes(raw.houseId as AcademyHouseId)
    ? (raw.houseId as AcademyHouseId) : defaults.houseId
  return { studentName, skinToneId, hairStyleId, hairColorId, houseId }
}

function isValidLoadoutTuple(raw: unknown): raw is SpellLoadoutTuple {
  return (
    Array.isArray(raw) &&
    raw.length === 4 &&
    raw.every(spell => typeof spell === 'string' && spell in SPELL_CATALOG)
  )
}

function sanitizeGrimoire(raw: unknown, fallbackActive: SpellLoadoutTuple): GrimoireState {
  const defaults = createDefaultGrimoireState()
  if (!isRecord(raw)) {
    return {
      activeDeckId: 'deck_1',
      decks: {
        deck_1: [...fallbackActive],
        deck_2: [...defaults.decks.deck_2],
      },
    }
  }
  const activeDeckId: SpellDeckId = raw.activeDeckId === 'deck_2' ? 'deck_2' : 'deck_1'
  const rawDecks = isRecord(raw.decks) ? raw.decks : {}
  const deck1: SpellLoadoutTuple = isValidLoadoutTuple(rawDecks.deck_1)
    ? [...rawDecks.deck_1]
    : activeDeckId === 'deck_1' ? [...fallbackActive] : [...defaults.decks.deck_1]
  const deck2: SpellLoadoutTuple = isValidLoadoutTuple(rawDecks.deck_2)
    ? [...rawDecks.deck_2]
    : activeDeckId === 'deck_2' ? [...fallbackActive] : [...defaults.decks.deck_2]
  return {
    activeDeckId,
    decks: { deck_1: deck1, deck_2: deck2 },
  }
}

function sanitizeSpellMastery(raw: unknown): SpellMasteryMap {
  const mastery = createInitialSpellMasteryMap()
  if (!isRecord(raw)) return mastery
  for (const id of ALL_SPELL_IDS) {
    const val = raw[id]
    if (isFiniteNumber(val)) {
      mastery[id] = Math.max(1, Math.min(MAX_SPELL_MASTERY_LEVEL, Math.floor(val)))
    }
  }
  return mastery
}

function sanitizeCompletedComboTrials(raw: unknown): ComboTrialId[] {
  if (!Array.isArray(raw)) return []
  const result: ComboTrialId[] = []
  for (const item of raw) {
    if (typeof item === 'string' && VALID_COMBO_TRIAL_IDS.has(item as ComboTrialId)) {
      const id = item as ComboTrialId
      if (!result.includes(id)) result.push(id)
    }
  }
  return result
}

export function serializeWorldToSaveData(world: WorldManager, nowIso: string): SaveSlotData {
  return {
    schemaVersion: SAVE_SCHEMA_VERSION,
    savedAtIso: nowIso,
    currentRoomId: world.currentRoomId,
    wizardPosition: { x: world.wizard.position.x, y: world.wizard.position.y },
    appearance: { ...world.wizard.appearance },
    claimedHouseWelcomeChest: world.claimedHouseWelcomeChest,
    statSources: cloneStatSources(world.wizard.statSources),
    equippedSpells: [...world.wizard.equippedSpells],
    grimoire: {
      activeDeckId: world.grimoire.activeDeckId,
      decks: {
        deck_1: [...world.grimoire.decks.deck_1],
        deck_2: [...world.grimoire.decks.deck_2],
      },
    },
    equippedUltimate: world.wizard.equippedUltimate,
    spellMastery: { ...world.spellMastery },
    completedComboTrialIds: [...world.comboTrials.completedTrialIds],
    equippedWand: cloneEquippedWand(world.wizard.equippedWand),
    wandInventory: world.wandInventory.map(cloneWandPart),
    wallet: { ...world.wallet },
    questLog: cloneQuestLog(world.questLog),
    rankedLadder: cloneRankedLadder(world.rankedLadder),
    secretTrial: { ...world.secretTrial },
    bossStats: {
      firstKillCompleted: world.bossKillCount > 0,
      totalKills: world.bossKillCount,
    },
    worldFlags: {
      secretPassageUnlocked: world.secretWallUnlocked,
      secretChestOpened: world.secretChestOpened,
      discoveredRooms: [...world.discoveredRooms],
    },
  }
}

export function parseAndMigrateSaveData(
  rawInput: unknown,
): { ok: true; data: SaveSlotData } | { ok: false; error: string } {
  let parsed: unknown
  if (typeof rawInput === 'string') {
    if (!rawInput.trim()) {
      return { ok: false, error: 'Nenhum conteúdo de save informado.' }
    }
    try {
      parsed = JSON.parse(rawInput)
    } catch {
      return { ok: false, error: 'Arquivo de save corrompido ou JSON inválido.' }
    }
  } else {
    parsed = rawInput
  }
  if (!isRecord(parsed)) {
    return { ok: false, error: 'Estrutura do save inválida.' }
  }
  if (parsed.schemaVersion !== 1 && parsed.schemaVersion !== SAVE_SCHEMA_VERSION) {
    return {
      ok: false,
      error: `Versão de save não suportada (${String(parsed.schemaVersion ?? 'desconhecida')}).`,
    }
  }
  if (!isRoomId(parsed.currentRoomId)) {
    return { ok: false, error: 'Campo obrigatório inválido ou ausente: currentRoomId.' }
  }
  if (!isRecord(parsed.wizardPosition) || !isFiniteNumber(parsed.wizardPosition.x) || !isFiniteNumber(parsed.wizardPosition.y)) {
    return { ok: false, error: 'Posição do bruxo inválida no save.' }
  }
  if (!isRecord(parsed.statSources)) {
    return { ok: false, error: 'Campo obrigatório ausente: statSources.' }
  }
  const trainingLevels = parseAttributeValues(parsed.statSources.trainingLevels)
  const wandBonuses = parseAttributeValues(parsed.statSources.wandBonuses)
  const questBonuses = parseAttributeValues(parsed.statSources.questBonuses)
  if (!trainingLevels || !wandBonuses || !questBonuses) {
    return { ok: false, error: 'Atributos corrompidos em statSources.' }
  }
  if (!isRecord(parsed.equippedWand)) {
    return { ok: false, error: 'Campo obrigatório ausente: equippedWand.' }
  }
  const wood = parseWandPart(parsed.equippedWand.wood, 'wood')
  const core = parseWandPart(parsed.equippedWand.core, 'core')
  const grip = parseWandPart(parsed.equippedWand.grip, 'grip')
  const tip = parseWandPart(parsed.equippedWand.tip, 'tip')
  if (!wood || !core || !grip || !tip) {
    return { ok: false, error: 'Peças da varinha equipada estão inválidas ou incompletas.' }
  }
  if (!Array.isArray(parsed.wandInventory)) {
    return { ok: false, error: 'Inventário da varinha inválido.' }
  }
  const wandInventory: WandPartInstance[] = []
  for (const item of parsed.wandInventory) {
    const part = parseWandPart(item)
    if (!part) return { ok: false, error: 'Há uma peça corrompida no inventário da varinha.' }
    wandInventory.push(part)
  }
  if (!isRecord(parsed.wallet)) {
    return { ok: false, error: 'Campo obrigatório ausente: wallet.' }
  }
  const wallet = {} as ResourceWallet
  for (const key of WALLET_KEYS) {
    if (!isFiniteNumber(parsed.wallet[key]) || parsed.wallet[key] < 0) {
      return { ok: false, error: `Recurso inválido na carteira: ${key}.` }
    }
    wallet[key] = parsed.wallet[key]
  }
  if (
    !Array.isArray(parsed.equippedSpells) ||
    parsed.equippedSpells.length !== 4 ||
    parsed.equippedSpells.some(spell => typeof spell !== 'string' || !(spell in SPELL_CATALOG))
  ) {
    return { ok: false, error: 'Conjunto de feitiços equipados inválido.' }
  }
  const equippedUltimate = normalizeUltimateId(parsed.equippedUltimate)
  if (!equippedUltimate) {
    return { ok: false, error: 'Ultimate equipada inválida.' }
  }
  if (!isRecord(parsed.questLog)) {
    return { ok: false, error: 'Registro de quests inválido.' }
  }
  const questLog = createInitialQuestLog()
  for (const quest of SIDEQUEST_LIST) {
    const rawEntry = parsed.questLog[quest.id]
    if (!isRecord(rawEntry)) continue
    if (!isFiniteNumber(rawEntry.currentCount) || rawEntry.currentCount < 0) {
      return { ok: false, error: `Progresso inválido na quest ${quest.id}.` }
    }
    if (typeof rawEntry.status !== 'string' || !QUEST_STATUSES.includes(rawEntry.status as QuestStatus)) {
      return { ok: false, error: `Status inválido na quest ${quest.id}.` }
    }
    questLog[quest.id] = {
      questId: quest.id,
      currentCount: rawEntry.currentCount,
      status: rawEntry.status as QuestStatus,
    }
  }
  if (!isRecord(parsed.rankedLadder) || !isFiniteNumber(parsed.rankedLadder.highestUnlockedRank) || !isRecord(parsed.rankedLadder.defeatedRanks)) {
    return { ok: false, error: 'Estado do Clube Ranqueado inválido.' }
  }
  const defeatedRanks: Record<number, number> = {}
  for (const [rankKey, wins] of Object.entries(parsed.rankedLadder.defeatedRanks)) {
    const rankNum = Number(rankKey)
    if (!Number.isInteger(rankNum) || !isFiniteNumber(wins) || wins < 0) {
      return { ok: false, error: 'Registro de vitórias ranqueadas inválido.' }
    }
    defeatedRanks[rankNum] = wins
  }
  if (!isRecord(parsed.secretTrial) || parsed.secretTrial.trialId !== 'trial_mirror_oath') {
    return { ok: false, error: 'Estado da provação secreta inválido.' }
  }
  const trialStatus = parsed.secretTrial.status
  if (trialStatus !== 'not_started' && trialStatus !== 'active' && trialStatus !== 'completed') {
    return { ok: false, error: 'Status da provação secreta inválido.' }
  }
  if (
    !isFiniteNumber(parsed.secretTrial.attempts) ||
    !isFiniteNumber(parsed.secretTrial.parryHitsLanded) ||
    !isFiniteNumber(parsed.secretTrial.reactionHitsLanded) ||
    typeof parsed.secretTrial.rewardClaimed !== 'boolean'
  ) {
    return { ok: false, error: 'Contadores da provação secreta inválidos.' }
  }
  if (!isRecord(parsed.bossStats) || typeof parsed.bossStats.firstKillCompleted !== 'boolean' || !isFiniteNumber(parsed.bossStats.totalKills)) {
    return { ok: false, error: 'Estatísticas do boss inválidas.' }
  }
  if (
    !isRecord(parsed.worldFlags) ||
    typeof parsed.worldFlags.secretPassageUnlocked !== 'boolean' ||
    typeof parsed.worldFlags.secretChestOpened !== 'boolean' ||
    !Array.isArray(parsed.worldFlags.discoveredRooms)
  ) {
    return { ok: false, error: 'Flags de mundo inválidas.' }
  }
  const discoveredRooms: RoomId[] = []
  for (const roomId of parsed.worldFlags.discoveredRooms) {
    if (!isRoomId(roomId)) {
      return { ok: false, error: 'Sala desconhecida em discoveredRooms.' }
    }
    if (!discoveredRooms.includes(roomId)) discoveredRooms.push(roomId)
  }
  if (!discoveredRooms.includes(parsed.currentRoomId)) {
    discoveredRooms.push(parsed.currentRoomId)
  }

  const isV1 = parsed.schemaVersion === 1
  const equippedSpellsTuple = [...(parsed.equippedSpells as [SpellId, SpellId, SpellId, SpellId])] as SpellLoadoutTuple
  const appearance = isV1 ? createDefaultWizardAppearance() : sanitizeAppearance(parsed.appearance)
  const claimedHouseWelcomeChest = isV1 ? false : parsed.claimedHouseWelcomeChest === true
  const grimoire = isV1
    ? {
        activeDeckId: 'deck_1' as SpellDeckId,
        decks: {
          deck_1: [...equippedSpellsTuple] as SpellLoadoutTuple,
          deck_2: [...createDefaultGrimoireState().decks.deck_2] as SpellLoadoutTuple,
        },
      }
    : sanitizeGrimoire(parsed.grimoire, equippedSpellsTuple)
  const spellMastery = isV1 ? createInitialSpellMasteryMap() : sanitizeSpellMastery(parsed.spellMastery)
  const completedComboTrialIds = isV1 ? [] : sanitizeCompletedComboTrials(parsed.completedComboTrialIds)
  const activeEquippedSpells = [...grimoire.decks[grimoire.activeDeckId]] as SpellLoadoutTuple

  return {
    ok: true,
    data: {
      schemaVersion: SAVE_SCHEMA_VERSION,
      savedAtIso: typeof parsed.savedAtIso === 'string' ? parsed.savedAtIso : new Date(0).toISOString(),
      currentRoomId: parsed.currentRoomId,
      wizardPosition: { x: parsed.wizardPosition.x, y: parsed.wizardPosition.y },
      appearance,
      claimedHouseWelcomeChest,
      statSources: { trainingLevels, wandBonuses, questBonuses },
      equippedSpells: activeEquippedSpells,
      grimoire,
      equippedUltimate,
      spellMastery,
      completedComboTrialIds,
      equippedWand: { wood, core, grip, tip },
      wandInventory,
      wallet,
      questLog,
      rankedLadder: {
        highestUnlockedRank: Math.max(1, Math.min(6, Math.floor(parsed.rankedLadder.highestUnlockedRank))),
        defeatedRanks,
        activeRank: isFiniteNumber(parsed.rankedLadder.activeRank) ? parsed.rankedLadder.activeRank : null,
        lastVictorySummary: null,
      },
      secretTrial: {
        trialId: 'trial_mirror_oath',
        status: trialStatus,
        attempts: parsed.secretTrial.attempts,
        parryHitsLanded: parsed.secretTrial.parryHitsLanded,
        reactionHitsLanded: parsed.secretTrial.reactionHitsLanded,
        rewardClaimed: parsed.secretTrial.rewardClaimed,
      },
      bossStats: {
        firstKillCompleted: parsed.bossStats.firstKillCompleted,
        totalKills: Math.max(0, Math.floor(parsed.bossStats.totalKills)),
      },
      worldFlags: {
        secretPassageUnlocked: parsed.worldFlags.secretPassageUnlocked,
        secretChestOpened: parsed.worldFlags.secretChestOpened,
        discoveredRooms,
      },
    },
  }
}

export function hydrateWorldFromSaveData(world: WorldManager, saveData: SaveSlotData): void {
  const { wizard } = world
  world.applyCharacterProfile(saveData.appearance)
  world.claimedHouseWelcomeChest = saveData.claimedHouseWelcomeChest
  world.houseBlessingRemaining = 0
  wizard.statSources = cloneStatSources(saveData.statSources)
  world.grimoire.activeDeckId = saveData.grimoire.activeDeckId
  world.grimoire.decks.deck_1 = [...saveData.grimoire.decks.deck_1]
  world.grimoire.decks.deck_2 = [...saveData.grimoire.decks.deck_2]
  wizard.equippedSpells = [...world.grimoire.decks[world.grimoire.activeDeckId]]
  wizard.equippedUltimate = saveData.equippedUltimate
  for (const id of ALL_SPELL_IDS) {
    world.spellMastery[id] = saveData.spellMastery[id] ?? 1
  }
  world.comboTrials.activeTrialId = null
  world.comboTrials.completedStepKeys = []
  world.comboTrials.distinctReactionsInRun = []
  world.comboTrials.elapsedSec = 0
  world.comboTrials.completedTrialIds = [...saveData.completedComboTrialIds]
  wizard.equippedWand = cloneEquippedWand(saveData.equippedWand)
  world.wandInventory.splice(0, world.wandInventory.length, ...saveData.wandInventory.map(cloneWandPart))
  Object.assign(world.wallet, saveData.wallet)

  for (const quest of SIDEQUEST_LIST) {
    const savedQuest = saveData.questLog[quest.id]
    world.questLog[quest.id] = savedQuest
      ? { questId: quest.id, currentCount: savedQuest.currentCount, status: savedQuest.status }
      : { questId: quest.id, currentCount: 0, status: 'in_progress' }
  }

  world.rankedLadder.highestUnlockedRank = saveData.rankedLadder.highestUnlockedRank
  world.rankedLadder.defeatedRanks = { ...saveData.rankedLadder.defeatedRanks }
  world.rankedLadder.activeRank = null
  world.rankedLadder.lastVictorySummary = null

  world.secretTrial.trialId = saveData.secretTrial.trialId
  world.secretTrial.status = saveData.secretTrial.status === 'active' ? 'not_started' : saveData.secretTrial.status
  world.secretTrial.attempts = saveData.secretTrial.attempts
  world.secretTrial.parryHitsLanded = saveData.secretTrial.parryHitsLanded
  world.secretTrial.reactionHitsLanded = saveData.secretTrial.reactionHitsLanded
  world.secretTrial.rewardClaimed = saveData.secretTrial.rewardClaimed

  recalculateWizardStats(wizard)
  wizard.hp = wizard.maxHp
  wizard.magic = wizard.maxMagic
  wizard.stability = wizard.maxStability
  wizard.position = { x: saveData.wizardPosition.x, y: saveData.wizardPosition.y }
  wizard.velocity = { x: 0, y: 0 }
  wizard.statuses = {}
  wizard.guardBrokenTimer = 0
  wizard.stabilityRegenDelayRemaining = 0
  wizard.primaryCooldownRemaining = 0
  wizard.dashTimer = 0
  wizard.dashCooldownRemaining = 0
  wizard.invulnerableTimer = 0
  wizard.parryWindowRemaining = 0
  wizard.shieldLockoutTimer = 0
  wizard.shieldActive = false
  wizard.phoenixAegisRemaining = 0
  wizard.specialCharge = 0
  wizard.spellCooldowns = [0, 0, 0, 0]

  world.applyHydratedWorldState({
    roomId: saveData.currentRoomId,
    discoveredRooms: saveData.worldFlags.discoveredRooms,
    secretWallUnlocked: saveData.worldFlags.secretPassageUnlocked,
    secretChestOpened: saveData.worldFlags.secretChestOpened,
    bossKillCount: Math.max(saveData.bossStats.totalKills, saveData.bossStats.firstKillCompleted ? 1 : 0),
  })
}
