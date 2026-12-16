import type { Rect, Vector2D } from '../../shared/types'
import { Camera2D } from '../engine/Camera2D'
import { SpatialColliderGrid } from '../physics/SpatialColliderGrid'
import {
  purchaseVillageShopItem,
  VILLAGE_SHOPS,
  type ActiveVillageBuff,
  type HighRiskContract,
  type SurpriseCandyEffect,
  type VillageShopId,
} from '../economy/VillageShopsSystem'
import {
  getActiveWalkInBuildingIds,
  getBrumaAltaSubRegionAt,
  type BrumaAltaSubRegion,
  type WalkInBuildingId,
} from './BrumaAltaWorld'
import { canFastTravelTo, getFastTravelSpawnPosition } from './FastTravelSystem'
import { getNavigationRoute, type NavigationRouteSummary } from './CastleNavigationSystem'
import { createSecretTrialState, createMirrorOathOpponent, grantSecretTrialExclusiveReward, type SecretTrialVictorySummary } from '../quests/SecretTrialSystem'
import { createFirstBoss } from '../bosses/BossAI'
import type { BossEntityState } from '../bosses/BossTypes'
import { rollBossVictoryRewards, type BossVictorySummary } from '../bosses/BossLoot'
import { DEFAULT_INITIAL_PATRONOS, type ResourceWallet } from '../inventory/ResourceTypes'
import { craftWorkshopRecipe } from '../inventory/CraftingFusionSystem'
import { executeRefineTransfer } from '../wand/WandTransferSystem'
import { clampWizardVitals, createWizard, recalculateWizardStats, updateWizardMovement, type WizardState } from '../entities/Wizard'
import { ACADEMY_HOUSES, type WizardAppearance } from '../character/HouseSystem'
import {
  assignSpellToLoadoutSlot,
  createDefaultGrimoireState,
  type GrimoireState,
  type SpellDeckId,
  type SpellLoadoutTuple,
} from '../spells/GrimoireSystem'
import {
  createInitialSpellMasteryMap,
  upgradeSpellMastery,
  type SpellMasteryMap,
} from '../spells/SpellMasterySystem'
import type { SpellId } from '../combat/Spells'
import { SPELLS } from '../combat/Spells'
import {
  addGemToBag,
  cloneRelicGearState,
  computeDetailedCombatPower,
  computeRelicAndGemBonuses,
  createInitialRelicGearState,
  dismantleInventoryItem,
  enhanceEquippedItem,
  equipFromInventorySlot,
  equipInventoryItem,
  fuseThreeGems,
  GEM_CATALOG,
  GEM_TYPES,
  grantEquipmentDropToInventory,
  moveInventorySlot,
  RELIC_SLOT_CATALOG,
  socketGemIntoSlot,
  summonArcaneEquipment,
  unequipSlotToInventory,
  unlockNextInventoryPage,
  unsocketGemFromSlot,
  upgradeRelicSlotInState,
  type CombatPowerBreakdown,
  type GemType,
  type PowerSurgeEvent,
  type RelicGearState,
  type RelicSlotId,
} from '../progression/RelicAndPowerSystem'
import {
  applyWandCeremonyResult,
  awakenWandTier,
  computeWandStats,
  forgeOrSelectWandBlueprint,
  forgeWandOfWands,
  grantMythicBossElderFragments,
  grantTop1DuelingElderFragments,
  refineWandLevels,
  summonWandOfWandsAstralChest,
  toggleWandOfWandsEquip,
  WAND_CORE_CATALOG,
  WAND_RARITY_TIER_META,
  WAND_WOOD_CATALOG,
  type WandCoreId,
  type WandWoodId,
} from '../progression/WandSystem'
import {
  ATTRIBUTE_KEYS,
  calculateAttributeResetCoinFee,
  calculateTotalInvestedCoins,
  computeAttributeMilestoneBonuses,
  evaluateWizardBuildArchetype,
  previewAttributeSteps,
  resetAttributeTraining,
  trainAttributeSteps,
} from '../progression/AttributeTrainingSystem'
import { computeEquippedWandEffects, createStarterWandLoadout } from '../wand/WandCalculator'
import { computeWizardStats } from '../progression/StatsCalculator'
import type { WandPartSlot, WandPartInstance } from '../wand/WandTypes'
import { awakenWandPart, refineWandPart } from '../wand/WandRefiningSystem'
import { CASSIAN_PROFILE, createRivalDuelist } from '../ai/DuelistAI'
import type { RivalDuelistState } from '../ai/DuelistTypes'
import { RANKED_DUELISTS } from '../ai/RankedDuelistCatalog'
import { canChallengeRank, createRankedLadder, resolveRankedDuelVictory } from '../ai/RankedLadderSystem'
import { createTrainingDummy } from '../entities/CombatTarget'
import { updateCombat, type WorldCombatContext } from '../combat/CombatSystem'
import { isGuardBroken } from '../combat/StabilitySystem'
import { wantsShield } from '../combat/ShieldSystem'
import { updateWizardDash } from '../combat/DashSystem'
import type { CombatVisualEvent, ProjectileEntity } from '../combat/Projectile'
import type { PendingMeteorStrike, UltimateId } from '../combat/UltimateSystem'
import { CombatTelemetryTracker } from '../combat/CombatTelemetry'
import {
  createInitialComboTrialState,
  recordComboTrialEvent as applyComboTrialEvent,
  startComboTrial,
  updateComboTrialTimer,
  type ComboTrialEvent,
  type ComboTrialId,
  type ComboTrialProgressState,
} from '../combat/ComboTrialSystem'
import type { ElementalReactionId } from '../combat/ElementalReactions'
import type { PlayerInputFrame } from '../input/InputState'
import { resolveWizardCollisions, type WallCollider } from '../physics/Collision'
import { CASTLE_ROOMS } from './CastleRooms'
import {
  advanceDayNightTime,
  evaluateDayNightSnapshot,
  getNextDayPhaseTime,
  INITIAL_WORLD_TIME_NORMALIZED,
  type DayNightSnapshot,
} from './DayNightCycleSystem'
import {
  createInitialMovingStaircaseState,
  isPointSupportedByStaircase,
  triggerManualStairShift,
  updateMovingStaircase,
  type MovingStaircaseState,
} from './MovingStaircaseSystem'
import { resolveEntityMovement } from './WalkabilityValidator'
import { ATTRIBUTE_DISPLAY_INFO, previewAttributeUpgrade, purchaseAttributeUpgrade } from '../progression/TrainingSystem'
import type { AttributeKey } from '../progression/StatsTypes'
import type { InteractionPayload, InteractiveProp, RoomDefinition, RoomId } from './RoomTypes'

import { claimQuestReward, createInitialQuestLog, recordQuestEvent } from '../quests/QuestSystem'
import {
  equipWardrobeItem,
  mergeWizardAppearanceIntoBase,
  syncWardrobeUnlocksFromProgress,
  updateBaseAppearance,
  type WardrobeBaseAppearance,
  type WardrobeSlot,
  type WardrobeUnlockNotice,
} from '../appearance/WardrobeSystem'
import {
  applyCosmeticOverride,
  clearSlotDyes,
  deleteOutfitPreset,
  hideVisualEquipment,
  loadOutfitPreset,
  removeCosmeticOverride,
  restoreDefaultAppearance,
  saveOutfitPreset,
  setSlotDyeChannel,
  showVisualEquipment,
  syncTransmogFromRelicGear,
  syncTransmogFromWardrobe,
  syncWardrobeSlotEquipToTransmog,
  unlockAppearance,
  type VisualSlotId,
} from '../appearance/TransmogSystem'
import type { DyeChannelId } from '../appearance/DyeCatalog'
import {
  computeVisualDescriptorId,
  resolveCharacterVisualDescriptor,
  type CharacterVisualDescriptor,
} from '../appearance/VisualDescriptor'
import {
  advanceInteractiveQuestStep,
  claimExpandedQuestReward,
  countExpandedReadyQuests,
  createInitialExpandedQuestState,
  findInteractiveQuestForProp,
  getQuestTargetRoomId,
  recordExpandedQuestEvent,
  rerollTemporaryQuest,
  resolveInteractiveQuestChoice,
  tickQuests,
  type ActiveQuestInteractionModal,
  type ExpandedQuestEvent,
  type ExpandedQuestState,
} from '../quests/QuestEngine'
import type { QuestId, QuestTriggerEvent } from '../quests/QuestTypes'

const panelDescriptions = {
  quest_board: 'Entre os avisos de aula há pedidos assinados por alunos de todas as alas. Um lacre da Academia identifica cada encomenda.',
  wand_bench: 'Núcleos de cristal, cabos de madeira e fios de prata repousam na bancada do artesão. Há um encaixe de veludo para examinar uma varinha.',
  grimoire_lectern: 'O grimório está aberto sobre o atril. As margens guardam anotações de antigos duelistas sobre o traçado das runas.',
  fast_travel_hearth: 'Chamas esmeralda dançam sem calor sobre a pedra rúnica. Escolha uma lareira já descoberta para viajar instantaneamente.',
}

function distanceToRect({ x, y }: Vector2D, rect: Rect): number {
  return Math.hypot(Math.max(rect.x - x, 0, x - rect.x - rect.width),
    Math.max(rect.y - y, 0, y - rect.y - rect.height))
}

export class WorldManager implements WorldCombatContext {
  readonly wizard: WizardState
  readonly grimoire: GrimoireState = createDefaultGrimoireState()
  readonly spellMastery: SpellMasteryMap = createInitialSpellMasteryMap()
  readonly relicGear: RelicGearState = createInitialRelicGearState()
  lastPowerSurge: PowerSurgeEvent | null = null
  private nextPowerSurgeId = 1
  readonly comboTrials: ComboTrialProgressState = createInitialComboTrialState()
  readonly combatTelemetry = new CombatTelemetryTracker()
  private elapsedWorldSec = 0
  readonly questLog = createInitialQuestLog()
  expandedQuests: ExpandedQuestState = createInitialExpandedQuestState()
  activeQuestChoiceModal: ActiveQuestInteractionModal | null = null
  readonly rankedLadder = createRankedLadder()
  private rankedRewardPaid = false
  readonly secretTrial = createSecretTrialState()
  lastSecretTrialVictory: SecretTrialVictorySummary | null = null
  boss: BossEntityState | null = null
  bossKillCount = 0
  lastBossVictory: BossVictorySummary | null = null
  private bossRewardPaid = false
  private lootSeed = 0x0a7b1ade
  readonly wandInventory: WandPartInstance[]
  duelingMode: 'dummies' | 'rival' = 'dummies'
  rival: RivalDuelistState | null = null
  private readonly dummies = Object.values(CASTLE_ROOMS).flatMap(room =>
    room.props.filter(prop => prop.kind === 'training_dummy').map(({ id, label, bounds }) =>
      createTrainingDummy(id, room.id, label, { x: bounds.x + bounds.width / 2, y: bounds.y + bounds.height / 2 })))
  readonly projectiles: ProjectileEntity[] = []
  readonly combatEvents: CombatVisualEvent[] = []
  readonly pendingMeteorStrikes: PendingMeteorStrike[] = []
  beamClash: import('../combat/BeamClashSystem').BeamClashState | null = null
  nextProjectileId = 1
  portalCooldown = 0
  herbologyHarvestCooldownRemaining = 0
  houseHourglassesCooldownRemaining = 0
  potionsCauldronCooldownRemaining = 0
  studyFocusRemaining = 0
  claimedHouseWelcomeChest = false
  houseBlessingRemaining = 0
  worldTimeNormalized = INITIAL_WORLD_TIME_NORMALIZED
  readonly movingStaircase: MovingStaircaseState = createInitialMovingStaircaseState()
  lastStairShiftStarted = false
  lastTransitionEvent: { from: RoomId; to: RoomId; roomName: string } | null = null
  trackedDestinationRoomId: RoomId | null = null
  currentSubRegion: BrumaAltaSubRegion | null = null
  activeBuildingIds: WalkInBuildingId[] = []
  readonly spatialGrid = new SpatialColliderGrid(256)
  isSitting = false
  activeSeatId: string | null = null
  readonly activeVillageBuffs: ActiveVillageBuff[] = []
  readonly rareIngredients: Record<string, number> = {}
  readonly highRiskContracts: HighRiskContract[] = []
  lastSurpriseCandy: { id: number; effect: SurpriseCandyEffect; timestampMs: number } | null = null
  private nextCandyEventId = 1
  lastWandOfWandsCelebration: { id: number; timestampMs: number; message: string } | null = null
  private nextCelebrationId = 1
  random = (): number => (this.bossLootRng ? this.bossLootRng() : this.nextLootRandom())
  lockedTargetId: string | null = null
  secretWallUnlocked = false
  secretChestOpened = false
  readonly wallet: ResourceWallet = {
    runes: 0,
    coins: 0,
    mysteriousShards: 0,
    refineMaterials: 45,
    bossFragments: 4,
    rarePieceShards: 0,
    epicPieceShards: 0,
    patronos: DEFAULT_INITIAL_PATRONOS,
  }
  get sessionRewards() { return this.wallet }
  activeInteraction: InteractionPayload | null = null
  discoveredRooms: RoomId[]
  readonly camera = new Camera2D({ width: 1280, height: 720 })
  cameraSnapVersion = 0
  private room: RoomDefinition
  private colliders: WallCollider[] = []
  projectileWalls: WallCollider[] = []

  constructor(roomId: RoomId = 'central_courtyard', private readonly bossLootRng?: () => number) {
    this.room = CASTLE_ROOMS[roomId]
    this.discoveredRooms = roomId === 'central_courtyard' ? ['central_courtyard'] : ['central_courtyard', roomId]
    const starter = createStarterWandLoadout()
    this.wandInventory = starter.inventory
    this.wizard = createWizard(this.room.spawnPoint.x, this.room.spawnPoint.y, starter.equipped)
    this.grimoire.decks.deck_1 = [...this.wizard.equippedSpells]
    this.camera.position = { ...this.wizard.position }
    this.camera.target = this.wizard.position
    this.prepareRoom()
  }

  private markRoomDiscovered(roomId: RoomId): void {
    if (!this.discoveredRooms.includes(roomId)) {
      this.discoveredRooms.push(roomId)
    }
  }

  get hasActiveEncounter(): boolean {
    const activeBoss = this.boss !== null && this.boss.hp > 0 && this.wizard.hp > 0
    const activeRanked = this.rankedLadder.activeRank !== null && (this.rival === null || this.rival.hp > 0) && this.wizard.hp > 0
    const activeTrial = this.secretTrial.status === 'active'
    const activeRival = this.duelingMode === 'rival' && this.rival !== null && this.rival.hp > 0 && this.wizard.hp > 0
    return activeBoss || activeRanked || activeTrial || activeRival
  }

  setMapDestination(roomId: RoomId | null): void {
    if (roomId === null || roomId === this.currentRoomId) {
      this.trackedDestinationRoomId = null
      return
    }
    this.trackedDestinationRoomId = roomId
  }

  clearMapDestination(): void {
    this.trackedDestinationRoomId = null
  }

  getTrackedNavigationRoute(): NavigationRouteSummary | null {
    if (!this.trackedDestinationRoomId) return null
    if (this.trackedDestinationRoomId === this.currentRoomId) {
      this.trackedDestinationRoomId = null
      return null
    }
    const includeSecret =
      this.secretWallUnlocked || this.discoveredRooms.includes('secret_chamber')
    return getNavigationRoute(this.currentRoomId, this.trackedDestinationRoomId, includeSecret)
  }

  isPlayerNearFastTravelHearth(): boolean {
    if (
      this.activeInteraction?.type === 'panel' &&
      this.activeInteraction.panelKind === 'fast_travel_hearth'
    ) {
      return true
    }
    const hearths = this.room.props.filter(prop => prop.kind === 'fast_travel_hearth')
    return hearths.some(
      hearth => distanceToRect(this.wizard.position, hearth.bounds) <= hearth.interactRadius + 24,
    )
  }

  triggerHearthFlameArrival(): void {
    this.combatEvents.push({ type: 'fast_travel', position: { ...this.wizard.position } })
  }

  openFastTravel(): void {
    this.activeInteraction = {
      type: 'panel',
      panelKind: 'fast_travel_hearth',
      title: 'Rede de Lareiras Arcanas',
      description: panelDescriptions.fast_travel_hearth,
    }
  }

  fastTravelViaHearth(targetRoomId: RoomId): { ok: boolean; reason?: string } {
    if (!this.isPlayerNearFastTravelHearth()) {
      return { ok: false, reason: 'Aproxime-se de uma Lareira Arcana para viajar.' }
    }
    const check = canFastTravelTo(targetRoomId, {
      currentRoomId: this.currentRoomId,
      discoveredRooms: this.discoveredRooms,
      hasActiveEncounter: this.hasActiveEncounter,
      playerHouseId: this.wizard.appearance.houseId,
    })
    if (!check.allowed) {
      return { ok: false, reason: check.reason }
    }
    const from = this.room.id
    this.clearTransientRoomState()
    this.room = CASTLE_ROOMS[targetRoomId]
    this.markRoomDiscovered(targetRoomId)
    this.recordExpandedQuestProgress({ type: 'room_entered', roomId: targetRoomId })
    if (this.trackedDestinationRoomId === targetRoomId) {
      this.trackedDestinationRoomId = null
    }
    const spawn = getFastTravelSpawnPosition(targetRoomId)
    this.wizard.position = { ...spawn }
    this.wizard.velocity = { x: 0, y: 0 }
    this.portalCooldown = 0.6
    this.lastTransitionEvent = { from, to: this.room.id, roomName: this.room.name }
    this.prepareRoom()
    this.camera.setBossFocus(null)
    this.camera.position = { ...this.wizard.position }
    this.camera.target = this.wizard.position
    this.cameraSnapVersion++
    this.triggerHearthFlameArrival()
    return { ok: true }
  }

  fastTravelToRoom(targetRoomId: RoomId): boolean {
    return this.fastTravelViaHearth(targetRoomId).ok
  }

  private clearTransientRoomState(): void {
    for (const target of this.combatTargets) target.telegraphBeamTimer = 0
    if (this.boss) {
      this.boss.hazardZones = []
      this.boss.activePattern = null
      this.boss.telegraphBeamTimer = 0
    }
    this.boss = null
    this.lastBossVictory = null
    this.bossRewardPaid = false
    if (this.secretTrial.status === 'active') {
      this.secretTrial.status = this.secretTrial.rewardClaimed ? 'completed' : 'not_started'
    }
    this.rival = null
    this.duelingMode = 'dummies'
    this.rankedLadder.activeRank = null
    this.rankedLadder.lastVictorySummary = null
    this.rankedRewardPaid = false
    this.lastSecretTrialVictory = null
    this.beamClash = null
    this.activeInteraction = null
    this.lockedTargetId = null
    this.projectiles.length = 0
    this.combatEvents.length = 0
    this.pendingMeteorStrikes.length = 0
    this.combatTelemetry.reset()
    this.cancelComboTrial()
    this.wizard.statuses = {}
    this.wizard.phoenixAegisRemaining = 0
    this.wizard.dashTimer = 0
    this.wizard.shieldActive = false
    this.wizard.parryWindowRemaining = 0
    this.wizard.velocity = { x: 0, y: 0 }
  }

  applyHydratedWorldState(params: {
    roomId: RoomId
    discoveredRooms: RoomId[]
    secretWallUnlocked: boolean
    secretChestOpened: boolean
    bossKillCount: number
  }): void {
    this.clearTransientRoomState()
    this.secretWallUnlocked = params.secretWallUnlocked
    this.secretChestOpened = params.secretChestOpened
    this.bossKillCount = params.bossKillCount
    this.room = CASTLE_ROOMS[params.roomId]
    const uniqueRooms: RoomId[] = []
    for (const id of [...params.discoveredRooms, params.roomId]) {
      if (id in CASTLE_ROOMS && !uniqueRooms.includes(id)) uniqueRooms.push(id)
    }
    this.discoveredRooms = uniqueRooms
    for (const dummy of this.dummies) {
      dummy.hp = dummy.maxHp
      dummy.stability = dummy.maxStability
      dummy.statuses = {}
      dummy.guardBrokenTimer = 0
      dummy.telegraphBeamTimer = 0
      dummy.respawnTimer = 0
    }
    this.portalCooldown = 0
    this.lastTransitionEvent = null
    this.prepareRoom()
    this.camera.setBossFocus(null)
    this.camera.position = { ...this.wizard.position }
    this.camera.target = this.wizard.position
    this.cameraSnapVersion++
  }

  get appearance(): WizardAppearance {
    return this.wizard.appearance
  }

  applyCharacterProfile(appearance: WizardAppearance): void {
    const cleanName = appearance.studentName.trim() || 'Aprendiz'
    this.wizard.appearance = {
      ...appearance,
      studentName: cleanName,
    }
    this.wizard.wardrobe.base = mergeWizardAppearanceIntoBase(
      this.wizard.wardrobe.base,
      this.wizard.appearance,
    )
  }

  get combatTargets() {
    if (this.currentRoomId === 'boss_sanctum') return this.boss ? [this.boss] : []
    return this.duelingMode === 'rival' && this.rival ? [this.rival] : this.dummies
  }

  openSecretTrialAltar(): void {
    if (this.currentRoomId !== 'secret_chamber' || this.secretTrial.status === 'active') return
    this.activeInteraction = { type: 'panel', panelKind: 'secret_trial_altar',
      title: 'Altar do Juramento Oculto', description: 'Vença a Égide Reflexiva com Parry e reações elementais.' }
  }

  private restoreTrialWizard(): void {
    const w = this.wizard
    w.position = { x: -100, y: 90 }
    w.velocity = { x: 0, y: 0 }
    w.hp = w.maxHp
    w.magic = w.maxMagic
    w.stability = w.maxStability
    w.statuses = {}
    w.guardBrokenTimer = w.stabilityRegenDelayRemaining = 0
    w.primaryCooldownRemaining = w.dashTimer = w.dashCooldownRemaining = w.invulnerableTimer = 0
    w.parryWindowRemaining = w.shieldLockoutTimer = 0
    w.shieldActive = false
    w.specialCharge = 0
    w.spellCooldowns = [0, 0, 0, 0]
  }

  startSecretTrial(): boolean {
    if (this.currentRoomId !== 'secret_chamber' || this.secretTrial.status === 'active') return false
    this.restoreTrialWizard()
    this.secretTrial.status = 'active'
    this.secretTrial.attempts++
    this.secretTrial.parryHitsLanded = this.secretTrial.reactionHitsLanded = 0
    this.lastSecretTrialVictory = null
    this.rival = createMirrorOathOpponent({ x: 80, y: 90 })
    this.rival.mirrorOathProgress = this.secretTrial
    this.duelingMode = 'rival'
    this.activeInteraction = null
    this.beamClash = null
    this.lockedTargetId = null
    this.projectiles.length = this.combatEvents.length = 0
    return true
  }

  abandonSecretTrial(): void {
    if (this.secretTrial.status !== 'active') return
    this.secretTrial.status = this.secretTrial.rewardClaimed ? 'completed' : 'not_started'
    this.rival = null
    this.duelingMode = 'dummies'
    this.lastSecretTrialVictory = null
    this.activeInteraction = null
    this.beamClash = null
    this.lockedTargetId = null
    this.projectiles.length = this.combatEvents.length = 0
    this.restoreTrialWizard()
  }

  awardSecretTrialReward(): void {
    if (this.secretTrial.status !== 'active' || !this.rival?.isMirrorOathTrial || this.rival.hp > 0 || this.wizard.hp <= 0) return
    this.lastSecretTrialVictory = grantSecretTrialExclusiveReward({
      trialState: this.secretTrial, wizard: this.wizard, wallet: this.wallet, wandInventory: this.wandInventory,
    }) ?? { coinsEarned: this.awardCoins(120), bossFragmentsEarned: 0, exclusivePartName: '' }
    this.secretTrial.status = 'completed'
    this.projectiles.length = 0
    this.beamClash = null
    this.rival.telegraphBeamTimer = 0
    this.wizard.velocity = { x: 0, y: 0 }
    this.combatEvents.push({ type: 'coins_earned', position: { ...this.rival.position }, amount: this.lastSecretTrialVictory.coinsEarned })
  }

  dismissSecretTrialVictory(): void {
    this.lastSecretTrialVictory = null
  }

  startBossEncounter(): boolean {
    if (this.currentRoomId !== 'boss_sanctum') return false
    this.boss = createFirstBoss()
    this.lastBossVictory = null
    this.bossRewardPaid = false
    this.activeInteraction = null
    this.projectiles.length = this.combatEvents.length = 0
    this.beamClash = null
    const w = this.wizard
    w.position = { x: -270, y: -80 }
    w.velocity = { x: 0, y: 0 }
    w.statuses = {}
    w.hp = w.maxHp
    w.magic = w.maxMagic
    w.stability = w.maxStability
    w.guardBrokenTimer = w.stabilityRegenDelayRemaining = 0
    w.primaryCooldownRemaining = w.dashTimer = w.dashCooldownRemaining = w.invulnerableTimer = 0
    w.parryWindowRemaining = w.shieldLockoutTimer = 0
    w.shieldActive = false
    w.specialCharge = 0
    w.spellCooldowns = [0, 0, 0, 0]
    this.lockedTargetId = null
    return true
  }

  awardBossReward(): void {
    if (!this.boss || this.boss.hp > 0 || this.wizard.hp <= 0 || this.bossRewardPaid) return
    this.bossRewardPaid = true
    this.lastBossVictory = rollBossVictoryRewards({
      boss: this.boss, isFirstKill: this.bossKillCount === 0, wizard: this.wizard,
      wallet: this.wallet, wandInventory: this.wandInventory,
      rng: this.bossLootRng ?? (() => {
        this.lootSeed = (Math.imul(1664525, this.lootSeed) + 1013904223) >>> 0
        return this.lootSeed / 4294967296
      }),
    })
    this.bossKillCount++
    const droppedGem = this.grantTier1Gem()
    grantEquipmentDropToInventory(this.relicGear, 'epic', () => this.nextLootRandom())
    grantMythicBossElderFragments(this.wizard.wand, () => this.nextLootRandom())
    this.boss.hazardZones = []
    this.boss.activePattern = null
    this.boss.telegraphBeamTimer = 0
    this.projectiles.length = 0
    this.beamClash = null
    this.combatEvents.push({ type: 'coins_earned', amount: this.lastBossVictory.coinsEarned, position: { ...this.boss.position } })
    void droppedGem
  }

  returnFromBoss(): void {
    if (this.currentRoomId !== 'boss_sanctum') return
    this.clearTransientRoomState()
    this.room = CASTLE_ROOMS.central_courtyard
    this.wizard.position = { x: -416, y: 440 }
    this.wizard.hp = Math.max(1, this.wizard.hp)
    this.portalCooldown = 0.6
    this.lastTransitionEvent = { from: 'boss_sanctum', to: 'central_courtyard', roomName: this.room.name }
    this.markRoomDiscovered('central_courtyard')
    this.prepareRoom()
    this.camera.setBossFocus(null)
    this.camera.position = { ...this.wizard.position }
    this.camera.target = this.wizard.position
    this.cameraSnapVersion++
  }

  setDuelingMode(mode: 'dummies' | 'rival'): void {
    if (this.currentRoomId !== 'dueling_club') return
    this.rankedLadder.activeRank = null
    this.rankedLadder.lastVictorySummary = null
    this.duelingMode = mode
    this.beamClash = null
    this.projectiles.length = this.combatEvents.length = 0
    this.rival = mode === 'rival' ? createRivalDuelist(CASSIAN_PROFILE, { x: 0, y: -60 }) : null
    this.wizard.statuses = {}
    if (mode === 'rival') {
      this.wizard.hp = this.wizard.maxHp
      this.wizard.position = { ...this.room.spawnPoint }
      this.wizard.velocity = { x: 0, y: 0 }
    }
    this.room = CASTLE_ROOMS.dueling_club
    this.prepareRoom()
  }

  openRankedLadder(): void {
    if (this.currentRoomId !== 'dueling_club') return
    this.activeInteraction = { type: 'panel', panelKind: 'duel_ladder', title: 'Clube de Duelos Ranqueado', description: 'Desafie os seis duelistas da Academia.' }
  }

  startRankedDuel(rank: number): boolean {
    if (this.currentRoomId !== 'dueling_club' || !canChallengeRank(this.rankedLadder, rank)) return false
    const entry = RANKED_DUELISTS.find(e => e.rank === rank)!
    this.setDuelingMode('rival')
    this.rival = createRivalDuelist(entry, { x: 0, y: -60 })
    this.rankedLadder.activeRank = rank
    this.rankedRewardPaid = false
    this.activeInteraction = null
    const w = this.wizard
    w.hp = w.maxHp
    w.magic = w.maxMagic
    w.stability = w.maxStability
    w.guardBrokenTimer = w.stabilityRegenDelayRemaining = 0
    w.primaryCooldownRemaining = w.dashTimer = w.dashCooldownRemaining = w.invulnerableTimer = 0
    w.parryWindowRemaining = w.shieldLockoutTimer = 0
    w.shieldActive = false
    w.specialCharge = 0
    w.spellCooldowns = [0, 0, 0, 0]
    return true
  }

  dismissRankedVictory(): void {
    this.rankedLadder.lastVictorySummary = null
  }

  awardRivalReward(): number {
    const rank = this.rankedLadder.activeRank
    if (rank !== null) {
      if (this.rankedRewardPaid || !this.rival || this.rival.hp > 0 || this.wizard.hp <= 0) return 0
      this.rankedRewardPaid = true
      resolveRankedDuelVictory(this.rankedLadder, rank, this.wizard, this.wallet)
      this.grantTier1Gem()
      grantEquipmentDropToInventory(this.relicGear, rank >= 4 ? 'epic' : 'rare', () => this.nextLootRandom())
      if (rank >= 6) {
        grantTop1DuelingElderFragments(this.wizard.wand, () => this.nextLootRandom())
      }
      this.syncWizardCombatPower(`Vitória Rank #${rank}`)
      return this.rankedLadder.lastVictorySummary?.coinsEarned ?? 0
    }
    this.wallet.refineMaterials += 4
    return this.awardCoins(CASSIAN_PROFILE.coinReward)
  }

  get dayNightSnapshot(): DayNightSnapshot {
    return evaluateDayNightSnapshot(this.worldTimeNormalized)
  }

  cycleNextDayPhase(): DayNightSnapshot {
    this.worldTimeNormalized = getNextDayPhaseTime(this.worldTimeNormalized)
    return this.dayNightSnapshot
  }

  get currentRoomId(): RoomId { return this.room.id }
  get currentRoom(): RoomDefinition { return this.room }

  private prepareRoom() {
    if (this.room.props.some(p => p.kind === 'training_dummy')) {
      this.room = { ...this.room, props: this.room.props.filter(p => this.duelingMode !== 'rival' || p.kind !== 'training_dummy') }
    }
    if (this.room.id === 'central_courtyard') {
      const courtyard = CASTLE_ROOMS.central_courtyard
      this.room = {
        ...courtyard,
        portals: courtyard.portals.filter(p => this.secretWallUnlocked || p.targetRoomId !== 'secret_chamber'),
        props: courtyard.props.map(p => p.kind === 'secret_wall' ? { ...p, solid: !this.secretWallUnlocked } : p),
      }
    }
    const solids = this.room.props.filter(prop => prop.solid !== false)
    this.colliders = [...this.room.walls, ...solids]
    this.spatialGrid.buildFromColliders(this.colliders)
    this.projectileWalls = [...this.room.walls, ...solids.filter(prop => prop.kind !== 'training_dummy')]
    this.lockedTargetId = null
    this.isSitting = false
    this.activeSeatId = null
    this.updateBrumaAltaZoneTracking()
    this.camera.setRoomBounds(this.room.size, true)
  }

  private updateBrumaAltaZoneTracking(): void {
    if (this.room.id !== 'bruma_alta_valley') {
      this.currentSubRegion = null
      this.activeBuildingIds = []
      return
    }
    const { x, y } = this.wizard.position
    this.currentSubRegion = getBrumaAltaSubRegionAt(x, y)
    this.activeBuildingIds = getActiveWalkInBuildingIds(x, y)
  }

  update(dt: number, inputFrame: PlayerInputFrame): void {
    const { wizard } = this
    if (wizard.hp <= 0 && this.secretTrial.status === 'active') { this.abandonSecretTrial(); return }
    if (wizard.hp <= 0 || this.rankedLadder.lastVictorySummary || this.lastBossVictory || this.lastSecretTrialVictory) {
      wizard.velocity = { x: 0, y: 0 }
      return
    }
    if (!this.beamClash?.active && !this.activeInteraction && updateWizardDash(wizard, inputFrame, dt)) {
      this.combatEvents.push({ type: 'dash', position: { ...wizard.position } })
    }
    if (this.beamClash?.active || this.activeInteraction !== null || isGuardBroken(wizard)) {
      wizard.velocity.x = 0
      wizard.velocity.y = 0
      updateCombat(dt, this, inputFrame)
      if (wizard.hp <= 0 && this.secretTrial.status === 'active') this.abandonSecretTrial()
      return
    }
    if (!Number.isFinite(dt) || dt <= 0) return
    if (this.lastPowerSurge) {
      this.clearExpiredPowerSurge(Date.now())
    }
    this.elapsedWorldSec += dt
    this.worldTimeNormalized = advanceDayNightTime(this.worldTimeNormalized, dt)
    this.lastStairShiftStarted = false
    if (this.room.id === 'grand_staircase') {
      const stairUpdate = updateMovingStaircase(this.movingStaircase, dt, wizard)
      if (stairUpdate.didStartShift) this.lastStairShiftStarted = true
    }
    updateComboTrialTimer(this.comboTrials, dt)
    tickQuests(this.expandedQuests, dt)
    // Atualiza buffs ativos das lojas da Vila de Bruma-Alta
    for (let i = this.activeVillageBuffs.length - 1; i >= 0; i--) {
      this.activeVillageBuffs[i].remainingSec -= dt
      if (this.activeVillageBuffs[i].remainingSec <= 0) {
        this.activeVillageBuffs.splice(i, 1)
      }
    }
    // Se estiver sentado em uma cadeira da taverna: recupera HP/MP passivamente e levanta ao mover
    if (this.isSitting) {
      if (Math.hypot(inputFrame.move.x, inputFrame.move.y) > 0.15 || inputFrame.dashJustPressed) {
        this.standUpFromSeat()
      } else {
        wizard.hp = Math.min(wizard.maxHp, wizard.hp + wizard.maxHp * 0.08 * dt)
        wizard.magic = Math.min(wizard.maxMagic, wizard.magic + wizard.maxMagic * 0.12 * dt)
        wizard.velocity = { x: 0, y: 0 }
        return
      }
    }
    const prevX = wizard.position.x
    const prevY = wizard.position.y
    const buffSpeedMult = this.activeVillageBuffs.reduce((acc, b) => acc * (b.moveSpeedMult ?? 1), 1)
    const pace = (wantsShield(wizard, inputFrame, dt) ? 0.7 : 1) * (wizard.statuses.chilled ? 0.6 : 1) * buffSpeedMult
    if (wizard.dashTimer > 0) {
      wizard.position.x += wizard.velocity.x * dt
      wizard.position.y += wizard.velocity.y * dt
    } else updateWizardMovement(wizard, { moveX: inputFrame.move.x * pace, moveY: inputFrame.move.y * pace, aimDirection: inputFrame.aimDirection }, dt)
    const nearbyWalls = this.spatialGrid.queryNearbyColliders(
      wizard.position.x,
      wizard.position.y,
      wizard.radius + 96,
    )
    resolveWizardCollisions(wizard, nearbyWalls)
    this.updateBrumaAltaZoneTracking()
    if (
      this.room.id === 'grand_staircase' &&
      this.movingStaircase.phase !== 'shifting' &&
      !isPointSupportedByStaircase(this.movingStaircase, wizard.position.x, wizard.position.y, this.room.size.width, this.room.size.height) &&
      isPointSupportedByStaircase(this.movingStaircase, prevX, prevY, this.room.size.width, this.room.size.height)
    ) {
      const slid = resolveEntityMovement(
        this.room,
        prevX,
        prevY,
        wizard.position.x,
        wizard.position.y,
        wizard.radius,
        this.movingStaircase,
        { checkSolidProps: false },
      )
      wizard.position.x = slid.x
      wizard.position.y = slid.y
      if (slid.x === prevX) wizard.velocity.x = 0
      if (slid.y === prevY) wizard.velocity.y = 0
    }
    this.portalCooldown = Math.max(0, this.portalCooldown - dt)
    this.herbologyHarvestCooldownRemaining = Math.max(0, this.herbologyHarvestCooldownRemaining - dt)
    this.houseHourglassesCooldownRemaining = Math.max(0, this.houseHourglassesCooldownRemaining - dt)
    this.potionsCauldronCooldownRemaining = Math.max(0, this.potionsCauldronCooldownRemaining - dt)
    this.studyFocusRemaining = Math.max(0, this.studyFocusRemaining - dt)
    this.houseBlessingRemaining = Math.max(0, this.houseBlessingRemaining - dt)
    if (inputFrame.interactJustPressed && this.interactWithNearby()) {
      wizard.velocity = { x: 0, y: 0 }
    }
    updateCombat(dt, this, inputFrame)
    if (wizard.hp <= 0 && this.secretTrial.status === 'active') { this.abandonSecretTrial(); return }
    if (this.lastSecretTrialVictory) return
    this.syncTargetProps()
    if (this.beamClash?.active || this.activeInteraction || this.portalCooldown > 0) return

    const door = this.room.portals.find(portal => distanceToRect(wizard.position, portal.bounds) <= wizard.radius)
    if (!door) {
      clampWizardVitals(wizard)
      return
    }
    const from = this.room.id
    this.clearTransientRoomState()
    this.room = CASTLE_ROOMS[door.targetRoomId]
    this.markRoomDiscovered(this.room.id)
    this.recordExpandedQuestProgress({ type: 'room_entered', roomId: this.room.id })
    if (this.trackedDestinationRoomId === this.room.id) {
      this.trackedDestinationRoomId = null
    }
    wizard.position = { ...door.targetSpawn }
    wizard.velocity = { x: 0, y: 0 }
    this.portalCooldown = 0.6
    this.lastTransitionEvent = { from, to: this.room.id, roomName: this.room.name }
    this.prepareRoom()
    clampWizardVitals(wizard)
  }

  awardTrainingReward(): number {
    this.wallet.refineMaterials += 3
    return this.awardCoins(25)
  }

  awardCoins(baseAmount: number): number {
    const blessingMult = this.houseBlessingRemaining > 0 ? 1.08 : 1
    const earned = Math.round(baseAmount * this.wizard.computedStats.goldMultiplier * blessingMult)
    this.wallet.coins += earned
    return earned
  }

  getAttributeUpgradePreviews() {
    return (Object.keys(ATTRIBUTE_DISPLAY_INFO) as AttributeKey[]).map(attr => previewAttributeUpgrade(this.wizard, attr, this.wallet.coins))
  }

  previewAttributeTraining(attr: AttributeKey, steps: 1 | 5) {
    return previewAttributeSteps(this.wizard, attr, steps, this.wallet.coins)
  }

  trainAttribute(attr: AttributeKey, steps: 1 | 5) {
    const previousPc = this.wizard.computedStats.combatPower
    const res = trainAttributeSteps(this.wizard, this.wallet, attr, steps)
    if (!res.ok) return res
    const milestoneSuffix =
      res.unlockedMilestones.length > 0
        ? ` · Marco: ${res.unlockedMilestones[res.unlockedMilestones.length - 1].title}!`
        : ''
    this.syncWizardCombatPower(
      `${ATTRIBUTE_DISPLAY_INFO[attr].label} Nv. ${res.newLevel}${milestoneSuffix}`,
      previousPc,
    )
    if (this.activeInteraction?.type === 'panel' && this.activeInteraction.panelKind === 'attribute_training') {
      this.activeInteraction = { ...this.activeInteraction, stats: this.wizard.computedStats }
    }
    return {
      ...res,
      pcDelta: Math.max(0, this.wizard.computedStats.combatPower - previousPc),
    }
  }

  resetAttributes(currency: 'coins' | 'patronos') {
    const res = resetAttributeTraining(this.wizard, this.wallet, currency)
    if (!res.ok) return res
    this.syncWizardCombatPower()
    if (this.activeInteraction?.type === 'panel' && this.activeInteraction.panelKind === 'attribute_training') {
      this.activeInteraction = { ...this.activeInteraction, stats: this.wizard.computedStats }
    }
    return res
  }

  getAttributeTrainingSummary() {
    const levels = { ...this.wizard.statSources.trainingLevels }
    const archetype = evaluateWizardBuildArchetype(levels)
    const milestoneSummary = computeAttributeMilestoneBonuses(levels)
    const totalInvestedCoins = calculateTotalInvestedCoins(levels)
    const resetCoinsFee = calculateAttributeResetCoinFee(levels)
    const previews1 = ATTRIBUTE_KEYS.map(attr => previewAttributeSteps(this.wizard, attr, 1, this.wallet.coins))
    const previews5 = ATTRIBUTE_KEYS.map(attr => previewAttributeSteps(this.wizard, attr, 5, this.wallet.coins))
    return {
      levels,
      archetype,
      milestoneSummary,
      totalInvestedCoins,
      resetCoinsFee,
      previews1,
      previews5,
    }
  }

  upgradeWizardAttribute(attr: AttributeKey): boolean {
    const previousPc = this.wizard.computedStats.combatPower
    const result = purchaseAttributeUpgrade(this.wizard, this.wallet, attr)
    if (result.success) {
      this.syncWizardCombatPower(`${ATTRIBUTE_DISPLAY_INFO[attr].label} Nv. ${result.newLevel}`, previousPc)
      if (this.activeInteraction?.type === 'panel' && this.activeInteraction.panelKind === 'attribute_training') {
        this.activeInteraction = { ...this.activeInteraction, stats: this.wizard.computedStats }
      }
    }
    return result.success
  }

  get readyQuestCount(): number {
    const baseReady = Object.values(this.questLog).filter(quest => quest.status === 'ready_to_claim').length
    return baseReady + countExpandedReadyQuests(this.expandedQuests)
  }

  recordQuestEvent(event: QuestTriggerEvent) {
    const res = recordQuestEvent(this.questLog, event)
    if (
      event.type === 'parry_landed' ||
      event.type === 'elemental_reaction_triggered' ||
      event.type === 'guard_break_landed'
    ) {
      recordExpandedQuestEvent(this.expandedQuests, { type: event.type, roomId: this.room.id })
    }
    return res
  }

  recordExpandedQuestProgress(event: ExpandedQuestEvent): string[] {
    return recordExpandedQuestEvent(this.expandedQuests, { ...event, roomId: event.roomId ?? this.room.id })
  }

  setTrackedQuest(questId: string | null): void {
    this.expandedQuests.trackedQuestId = questId
  }

  routeToQuestRoom(questId: string): { ok: boolean; targetRoomId: RoomId | null } {
    const targetRoomId = getQuestTargetRoomId(this.expandedQuests, questId)
    if (!targetRoomId) return { ok: false, targetRoomId: null }
    this.setTrackedQuest(questId)
    this.setMapDestination(targetRoomId)
    return { ok: true, targetRoomId }
  }

  rerollTemporaryQuestSlot(slotIndex: number) {
    return rerollTemporaryQuest(this.expandedQuests, this.wallet, slotIndex)
  }

  resolveActiveQuestChoice(choiceId: string) {
    if (!this.activeQuestChoiceModal) return { ok: false, reason: 'Nenhuma escolha de missão ativa.' }
    const res = resolveInteractiveQuestChoice(this.expandedQuests, this.activeQuestChoiceModal.questId, choiceId)
    if (res.ok) {
      this.activeQuestChoiceModal = null
    }
    return res
  }

  closeQuestInteractionModal(): void {
    this.activeQuestChoiceModal = null
  }

  claimAnyQuest(questId: string): { ok: boolean; pcDelta: number; reason?: string } {
    if (questId in this.questLog) {
      const res = this.claimSidequest(questId as QuestId)
      return { ok: res.success, pcDelta: res.pcDelta, reason: res.reason }
    }
    const previousPc = this.wizard.computedStats.combatPower
    const res = claimExpandedQuestReward(this.expandedQuests, questId, this.wizard, this.wallet, {
      onGrantGem: gemType => {
        const key = `${gemType}_1`
        this.relicGear.gemBag[key] = (this.relicGear.gemBag[key] ?? 0) + 1
      },
      onGrantWandFragments: amount => {
        this.wizard.wand.elderWandFragments = Math.max(0, (this.wizard.wand.elderWandFragments ?? 0) + amount)
      },
    })
    if (res.ok) {
      this.syncWizardCombatPower(res.title ? `Missão: ${res.title}` : 'Recompensa de Missão', previousPc)
      this.syncWardrobeUnlocks()
    }
    return { ok: res.ok, pcDelta: res.pcDelta, reason: res.reason }
  }

  claimSidequest(id: QuestId) {
    const previousPc = this.wizard.computedStats.combatPower
    const res = claimQuestReward(id, this.questLog, this.wizard, this.wallet)
    if (res.success) {
      this.syncWizardCombatPower('Recompensa de Quest', previousPc)
      this.syncWardrobeUnlocks()
    }
    return res
  }

  get lastUnlockedWardrobeItem(): WardrobeUnlockNotice | null {
    return this.wizard.wardrobe.lastUnlockedItem
  }

  syncWardrobeUnlocks() {
    let rankedWins = 0
    for (const wins of Object.values(this.rankedLadder.defeatedRanks)) {
      if (wins > 0) rankedWins += wins
    }
    const unlocked = syncWardrobeUnlocksFromProgress(this.wizard.wardrobe, {
      secretTrialCompleted: this.secretTrial.status === 'completed' || this.secretTrial.rewardClaimed,
      observatoryQuestClaimed: this.expandedQuests.interactiveQuests.interactive_observatory_mystery?.status === 'claimed',
      brumaOrderQuestClaimed: this.expandedQuests.interactiveQuests.interactive_bruma_order?.status === 'claimed',
      parryOrAlchemistClaimed:
        this.questLog.quest_parry_initiate.status === 'claimed' ||
        this.questLog.quest_elemental_alchemist.status === 'claimed',
      rankedDuelWins: rankedWins,
      hasWandOfWands: this.wizard.wand.hasWandOfWands,
      purchasedShopIds: this.wizard.wardrobe.purchasedShopIds,
    })
    syncTransmogFromWardrobe(this.wizard.transmog, this.wizard.wardrobe)
    syncTransmogFromRelicGear(this.wizard.transmog, this.relicGear)
    return unlocked
  }

  equipWardrobePiece(slot: WardrobeSlot, itemId: string) {
    const res = equipWardrobeItem(this.wizard.wardrobe, slot, itemId)
    if (res.ok) {
      syncWardrobeSlotEquipToTransmog(this.wizard.transmog, slot, itemId)
    }
    return res
  }

  updateWizardBaseAppearance(partial: Partial<WardrobeBaseAppearance>) {
    const res = updateBaseAppearance(this.wizard.wardrobe, partial)
    if (res.ok) {
      // Mantém wizard.appearance 100% sincronizado com os tipos canônicos unificados (sem descartar opções)
      if (partial.skinTone) this.wizard.appearance.skinToneId = partial.skinTone
      if (partial.hairStyle) this.wizard.appearance.hairStyleId = partial.hairStyle
      if (partial.hairColor) this.wizard.appearance.hairColorId = partial.hairColor
      if (partial.faceAccessory !== undefined) {
        if (partial.faceAccessory === 'none') {
          removeCosmeticOverride(this.wizard.transmog, 'face_accessory')
          hideVisualEquipment(this.wizard.transmog, 'face_accessory')
        } else {
          const faceAppId = `face_${partial.faceAccessory}`
          unlockAppearance(this.wizard.transmog, faceAppId)
          applyCosmeticOverride(this.wizard.transmog, 'face_accessory', faceAppId)
        }
      }
    }
    return res
  }

  // === OPERAÇÕES DE TRANSMOG, TINTURAS, PRESETS E DESCRITOR VISUAL ===

  getCharacterVisualDescriptor(): CharacterVisualDescriptor {
    return resolveCharacterVisualDescriptor({
      appearance: this.wizard.appearance,
      wardrobe: this.wizard.wardrobe,
      transmog: this.wizard.transmog,
      relicGear: this.relicGear,
      wand: this.wizard.wand,
    })
  }

  getCharacterVisualId(): string {
    return computeVisualDescriptorId(this.getCharacterVisualDescriptor())
  }

  applyTransmogOverride(slot: VisualSlotId, appearanceId: string) {
    return applyCosmeticOverride(this.wizard.transmog, slot, appearanceId)
  }

  clearTransmogOverride(slot: VisualSlotId) {
    return removeCosmeticOverride(this.wizard.transmog, slot)
  }

  hideTransmogSlot(slot: VisualSlotId) {
    return hideVisualEquipment(this.wizard.transmog, slot)
  }

  showTransmogSlot(slot: VisualSlotId) {
    return showVisualEquipment(this.wizard.transmog, slot)
  }

  setTransmogSlotDye(slot: VisualSlotId, channel: DyeChannelId, dyeId: string | null) {
    return setSlotDyeChannel(this.wizard.transmog, slot, channel, dyeId)
  }

  clearTransmogSlotDyes(slot: VisualSlotId) {
    return clearSlotDyes(this.wizard.transmog, slot)
  }

  restoreDefaultTransmog() {
    return restoreDefaultAppearance(this.wizard.transmog)
  }

  saveTransmogPreset(name: string, presetId?: string) {
    return saveOutfitPreset(this.wizard.transmog, name, presetId)
  }

  loadTransmogPreset(presetId: string) {
    return loadOutfitPreset(this.wizard.transmog, presetId)
  }

  deleteTransmogPreset(presetId: string) {
    return deleteOutfitPreset(this.wizard.transmog, presetId)
  }

  openAttributeTraining(title = 'Treinamento de atributos'): void {
    this.activeInteraction = { type: 'panel', panelKind: 'attribute_training', title, description: title, stats: this.wizard.computedStats }
  }

  openQuestBoard(title = 'Mural de Sidequests'): void {
    this.activeInteraction = { type: 'panel', panelKind: 'quest_board', title, description: panelDescriptions.quest_board, stats: this.wizard.computedStats }
  }

  openWandWorkshop(title = 'Bancada da Varinha'): void {
    this.activeInteraction = { type: 'panel', panelKind: 'wand_bench', title, description: panelDescriptions.wand_bench }
  }

  openGrimoire(title = 'Atril do Grimório'): void {
    this.activeInteraction = { type: 'panel', panelKind: 'grimoire_lectern', title, description: panelDescriptions.grimoire_lectern }
  }

  equipSpellInGrimoireSlot(slotIndex: 0 | 1 | 2 | 3, spellId: SpellId): SpellLoadoutTuple {
    const activeDeck = this.grimoire.activeDeckId
    const updated = assignSpellToLoadoutSlot(this.grimoire.decks[activeDeck], slotIndex, spellId)
    this.grimoire.decks[activeDeck] = updated
    this.wizard.equippedSpells = [...updated]
    this.wizard.spellCooldowns = [0, 0, 0, 0]
    return [...updated]
  }

  selectSpellDeck(deckId: SpellDeckId): SpellLoadoutTuple {
    this.grimoire.activeDeckId = deckId
    const next = this.grimoire.decks[deckId]
    this.wizard.equippedSpells = [...next]
    this.wizard.spellCooldowns = [0, 0, 0, 0]
    return [...next]
  }

  selectUltimate(ultimateId: UltimateId): UltimateId {
    this.wizard.equippedUltimate = ultimateId
    return ultimateId
  }

  upgradeSpellMasteryLevel(spellId: SpellId): boolean {
    const previousPc = this.wizard.computedStats.combatPower
    const res = upgradeSpellMastery(spellId, this.spellMastery, this.wallet)
    if (res.success) {
      this.syncWizardCombatPower(`Maestria ${SPELLS[spellId].name} Nv. ${res.newLevel}`, previousPc)
    }
    return res.success
  }

  private getAcademyRankIndex(): number {
    let count = 0
    for (const wins of Object.values(this.rankedLadder.defeatedRanks)) {
      if (wins > 0) count++
    }
    return count
  }

  private nextLootRandom(): number {
    this.lootSeed = (Math.imul(1664525, this.lootSeed) + 1013904223) >>> 0
    return this.lootSeed / 4294967296
  }

  private grantTier1Gem(): GemType {
    const idx = Math.floor(this.nextLootRandom() * GEM_TYPES.length)
    const gemType = GEM_TYPES[idx]
    addGemToBag(this.relicGear.gemBag, gemType, 1, 1)
    return gemType
  }

  addPatronos(amount: number, _reason?: string): number {
    if (!Number.isFinite(amount) || amount <= 0) return this.wallet.patronos
    this.wallet.patronos += Math.floor(amount)
    return this.wallet.patronos
  }

  spendPatronos(amount: number): boolean {
    if (!Number.isFinite(amount) || amount <= 0) return false
    const whole = Math.floor(amount)
    if (this.wallet.patronos < whole) return false
    this.wallet.patronos -= whole
    return true
  }

  getCombatPowerBreakdown(): CombatPowerBreakdown {
    return computeDetailedCombatPower(
      this.wizard,
      this.wizard.equippedWand,
      this.spellMastery,
      this.relicGear,
      this.getAcademyRankIndex(),
      this.wizard.wand,
    )
  }

  getWandStats() {
    return computeWandStats(this.wizard.wand)
  }

  refineWand(steps: 1 | 5) {
    const previousPc = this.wizard.computedStats.combatPower
    const res = refineWandLevels(this.wizard.wand, this.wallet, steps)
    if (!res.ok) return res
    this.syncWizardCombatPower(`Varinha Refinada Nv. ${res.newLevel}`, previousPc)
    return res
  }

  awakenWand(usePatronos = false) {
    const previousPc = this.wizard.computedStats.combatPower
    const res = awakenWandTier(this.wizard.wand, this.wallet, usePatronos)
    if (!res.ok) return res
    const tierName = WAND_RARITY_TIER_META[res.newTier].shortLabel
    this.syncWizardCombatPower(`Varinha Despertada: ${tierName} Nv. ${res.newLevel}`, previousPc)
    return res
  }

  completeWandCeremony(answers: [number, number, number]) {
    const previousPc = this.wizard.computedStats.combatPower
    const res = applyWandCeremonyResult(this.wizard.wand, answers)
    this.syncWizardCombatPower(`Cerimônia: ${WAND_WOOD_CATALOG[res.blueprint.woodId].name} & ${WAND_CORE_CATALOG[res.blueprint.coreId].name}`, previousPc)
    return res
  }

  forgeWandBlueprint(woodId: WandWoodId, coreId: WandCoreId, currency: 'coins' | 'patronos') {
    const previousPc = this.wizard.computedStats.combatPower
    const res = forgeOrSelectWandBlueprint(this.wizard.wand, this.wallet, woodId, coreId, currency)
    if (!res.ok) return res
    const label = `${WAND_WOOD_CATALOG[woodId].name} & ${WAND_CORE_CATALOG[coreId].name}`
    this.syncWizardCombatPower(res.unlockedNew ? `Varinha Forjada: ${label}` : `Varinha Equipada: ${label}`, previousPc)
    return res
  }

  summonWandOfWandsChest(count: 1 | 5, rng?: () => number) {
    const previousPc = this.wizard.computedStats.combatPower
    const res = summonWandOfWandsAstralChest(
      this.wizard.wand,
      this.wallet,
      this.relicGear.gemBag,
      count,
      rng ?? (() => this.nextLootRandom()),
    )
    if (res.ok && res.wonFullWand) {
      this.syncWizardCombatPower('Relíquia Suprema: Varinha das Varinhas!', previousPc)
      this.lastWandOfWandsCelebration = {
        id: this.nextCelebrationId++,
        timestampMs: Date.now(),
        message: 'RELÍQUIA SUPREMA DESPERTADA — A Varinha das Varinhas reconheceu seu mestre!',
      }
    }
    return res
  }

  forgeWandOfWandsRelic() {
    const previousPc = this.wizard.computedStats.combatPower
    const res = forgeWandOfWands(this.wizard.wand)
    if (res.ok) {
      this.syncWizardCombatPower('Relíquia Suprema: Varinha das Varinhas!', previousPc)
      this.lastWandOfWandsCelebration = {
        id: this.nextCelebrationId++,
        timestampMs: Date.now(),
        message: 'RELÍQUIA SUPREMA DESPERTADA — A Varinha das Varinhas reconheceu seu mestre!',
      }
    }
    return res
  }

  toggleWandOfWandsEquipped() {
    const previousPc = this.wizard.computedStats.combatPower
    const res = toggleWandOfWandsEquip(this.wizard.wand)
    if (res.ok) {
      this.syncWizardCombatPower(
        res.equipped ? 'Varinha das Varinhas Equipada' : 'Varinha Pessoal Equipada',
        previousPc,
      )
    }
    return res
  }

  syncWizardCombatPower(reason?: string, explicitPreviousPc?: number): CombatPowerBreakdown {
    const previousPc = explicitPreviousPc ?? this.wizard.computedStats.combatPower
    const bonuses = computeRelicAndGemBonuses(this.relicGear)
    const wandStats = computeWandStats(this.wizard.wand)
    const breakdown = this.getCombatPowerBreakdown()
    recalculateWizardStats(this.wizard, {
      relicBonuses: bonuses.attributes,
      stabilityBonus: bonuses.stabilityBonus + wandStats.stabilityDelta,
      cooldownReduction: bonuses.cooldownReduction,
      combatPowerOverride: breakdown.totalPc,
    })
    if (reason && breakdown.totalPc > previousPc) {
      this.lastPowerSurge = {
        id: this.nextPowerSurgeId++,
        previousPc,
        newPc: breakdown.totalPc,
        delta: breakdown.totalPc - previousPc,
        reason,
        timestampMs: Date.now(),
      }
    }
    return breakdown
  }

  clearExpiredPowerSurge(nowMs = Date.now(), ttlMs = 4200): boolean {
    if (!this.lastPowerSurge) return false
    if (nowMs - this.lastPowerSurge.timestampMs > ttlMs) {
      this.lastPowerSurge = null
      return true
    }
    return false
  }

  replaceRelicGearState(nextState: RelicGearState): void {
    const cloned = cloneRelicGearState(nextState)
    this.relicGear.slots = cloned.slots
    this.relicGear.equippedItems = cloned.equippedItems
    this.relicGear.inventory = cloned.inventory
    this.relicGear.gemBag = cloned.gemBag
    this.syncWizardCombatPower()
  }

  unlockNextInventoryPage() {
    return unlockNextInventoryPage(this.relicGear, this.wallet)
  }

  moveInventorySlot(fromIndex: number, toIndex: number) {
    return moveInventorySlot(this.relicGear, fromIndex, toIndex)
  }

  equipFromInventorySlot(fromIndex: number, targetSlot?: RelicSlotId) {
    const previousPc = this.wizard.computedStats.combatPower
    const res = equipFromInventorySlot(this.relicGear, fromIndex, targetSlot)
    if (!res.ok) return res
    this.syncWizardCombatPower(`Equipado: ${res.equipped.name}`, previousPc)
    return res
  }

  equipInventoryItem(itemUid: string) {
    const previousPc = this.wizard.computedStats.combatPower
    const res = equipInventoryItem(this.relicGear, itemUid)
    if (!res.ok) return res
    this.syncWizardCombatPower(`Equipado: ${res.equipped.name}`, previousPc)
    return res
  }

  unequipToInventorySlot(slot: RelicSlotId, targetIndex?: number) {
    const previousPc = this.wizard.computedStats.combatPower
    const res = unequipSlotToInventory(this.relicGear, slot, targetIndex)
    if (!res.ok) return res
    this.syncWizardCombatPower(res.swappedEquipped ? `Equipado: ${res.swappedEquipped.name}` : undefined, previousPc)
    return res
  }

  unequipSlotToInventory(slot: RelicSlotId, targetIndex?: number) {
    return this.unequipToInventorySlot(slot, targetIndex)
  }

  enhanceEquippedItem(slot: RelicSlotId) {
    const previousPc = this.wizard.computedStats.combatPower
    const res = enhanceEquippedItem(this.relicGear, slot, this.wallet)
    if (!res.ok) return res
    this.syncWizardCombatPower(`${res.item.name} +${res.item.enhanceLevel}`, previousPc)
    return res
  }

  dismantleInventoryItem(itemUid: string) {
    return dismantleInventoryItem(this.relicGear, itemUid, this.wallet)
  }

  summonArcaneEquipment(currency: 'coins' | 'patronos') {
    return summonArcaneEquipment(this.relicGear, this.wallet, currency, () => this.nextLootRandom())
  }

  upgradeRelicSlot(slotId: RelicSlotId): boolean {
    const previousPc = this.wizard.computedStats.combatPower
    const res = upgradeRelicSlotInState(this.relicGear, slotId, this.wallet)
    if (!res.success) return false
    const meta = RELIC_SLOT_CATALOG[slotId]
    this.syncWizardCombatPower(`${meta.name} Nv. ${res.newLevel}`, previousPc)
    return true
  }

  socketGem(slotId: RelicSlotId, type: GemType, tier: number): boolean {
    const previousPc = this.wizard.computedStats.combatPower
    const res = socketGemIntoSlot(this.relicGear, slotId, type, tier)
    if (!res.success) return false
    const gemName = GEM_CATALOG[type].name
    this.syncWizardCombatPower(`${gemName} Nv. ${tier} Engastada`, previousPc)
    return true
  }

  unsocketGem(slotId: RelicSlotId): boolean {
    const res = unsocketGemFromSlot(this.relicGear, slotId)
    if (!res.success) return false
    this.syncWizardCombatPower()
    return true
  }

  fuseGems(type: GemType, tier: number): boolean {
    const res = fuseThreeGems(this.relicGear.gemBag, type, tier)
    if (!res.success) return false
    this.relicGear.gemBag = res.gemBag
    return true
  }

  get comboTrialActive(): boolean {
    return this.comboTrials.activeTrialId !== null
  }

  openComboTrials(): void {
    this.activeInteraction = {
      type: 'panel',
      panelKind: 'combo_trials',
      title: 'Desafios de Combo',
      description: 'Pratique reações elementais e Supremos contra os bonecos de treino.',
    }
  }

  beginComboTrial(trialId: ComboTrialId): boolean {
    if (this.currentRoomId !== 'dueling_club') {
      this.clearTransientRoomState()
      this.room = CASTLE_ROOMS.dueling_club
      this.markRoomDiscovered('dueling_club')
      this.wizard.position = { ...this.room.spawnPoint }
      this.prepareRoom()
      this.camera.setBossFocus(null)
      this.camera.position = { ...this.wizard.position }
      this.camera.target = this.wizard.position
      this.cameraSnapVersion++
    }
    this.setDuelingMode('dummies')
    this.wizard.magic = this.wizard.maxMagic
    if (trialId === 'trial_ultimate_mastery') {
      this.wizard.specialCharge = 100
    }
    startComboTrial(this.comboTrials, trialId)
    this.activeInteraction = null
    return true
  }

  cancelComboTrial(): void {
    this.comboTrials.activeTrialId = null
    this.comboTrials.completedStepKeys = []
    this.comboTrials.distinctReactionsInRun = []
    this.comboTrials.elapsedSec = 0
  }

  recordComboTrialEvent(event: ComboTrialEvent): void {
    applyComboTrialEvent(this.comboTrials, event, this.wizard, this.wallet)
  }

  recordDamageDealt(amount: number, reaction?: ElementalReactionId): void {
    this.combatTelemetry.recordDamageDealt(amount, reaction, this.elapsedWorldSec)
  }

  previewWandPart(part: WandPartInstance): number {
    const effects = computeEquippedWandEffects({ ...this.wizard.equippedWand, [part.slot]: part })
    return computeWizardStats({ ...this.wizard.statSources, wandBonuses: effects.attributeBonuses }, effects.magicRegenBonus).combatPower
  }

  equipWandPart(instanceId: string): boolean {
    const i = this.wandInventory.findIndex(part => part.instanceId === instanceId)
    if (i < 0) return false
    const part = this.wandInventory[i]
    this.wandInventory[i] = this.wizard.equippedWand[part.slot]
    this.wizard.equippedWand = { ...this.wizard.equippedWand, [part.slot]: part }
    this.refreshWand(`Peça Equipada: ${part.name}`)
    return true
  }

  transferWandPartRefinement(sourceInstanceId: string, targetInstanceId: string): boolean {
    const pieces = [...Object.values(this.wizard.equippedWand), ...this.wandInventory]
    const source = pieces.find(p => p.instanceId === sourceInstanceId)
    const target = pieces.find(p => p.instanceId === targetInstanceId)
    if (!source || !target || !executeRefineTransfer(source, target, this.wallet).success) return false
    this.refreshWand('Refino Transferido')
    return true
  }

  craftRecipe(recipeId: string): boolean {
    return craftWorkshopRecipe(recipeId, this.wallet, this.wandInventory, Object.values(this.wizard.equippedWand)).success
  }

  refineEquippedWandPart(slot: WandPartSlot): boolean {
    if (!refineWandPart(this.wizard.equippedWand[slot], this.wallet).success) return false
    this.refreshWand(`Varinha Refinada Nv. ${this.wizard.equippedWand[slot].level}`)
    return true
  }

  awakenEquippedWandPart(slot: WandPartSlot): boolean {
    if (!awakenWandPart(this.wizard.equippedWand[slot], this.wallet).success) return false
    this.refreshWand(`Despertar da Varinha ★${this.wizard.equippedWand[slot].awakeningTier}`)
    return true
  }

  private refreshWand(reason?: string): void {
    this.syncWizardCombatPower(reason)
    if (this.activeInteraction?.type === 'panel' && this.activeInteraction.panelKind === 'wand_bench') {
      this.activeInteraction = { ...this.activeInteraction }
    }
  }

  fillTrainingSpecial(): void {
    if (this.currentRoomId === 'dueling_club' && !this.activeInteraction && this.rankedLadder.activeRank === null) this.wizard.specialCharge = 100
  }

  consumeCombatEvents(): CombatVisualEvent[] {
    return this.combatEvents.splice(0)
  }

  setWizardLoadout(spells: WizardState['equippedSpells']): void {
    if (this.rankedLadder.activeRank !== null && this.rival && this.rival.hp > 0 && this.wizard.hp > 0) return
    this.grimoire.decks[this.grimoire.activeDeckId] = [...spells]
    this.wizard.equippedSpells = [...spells]
    this.wizard.spellCooldowns = [0, 0, 0, 0]
  }

  private syncTargetProps() {
    for (const target of this.combatTargets) {
      if (target.roomId !== this.room.id) continue
      const i = this.room.props.findIndex(p => p.id === target.id)
      if (i < 0) continue
      const prop = this.room.props[i]
      const { width, height } = prop.bounds
      const x = target.position.x - width / 2
      const y = target.position.y - height / 2
      if (prop.bounds.x === x && prop.bounds.y === y) continue
      const moved = { ...prop, bounds: { x, y, width, height } }
      this.room.props[i] = moved
      this.colliders = this.colliders.map(c => c === prop ? moved : c)
    }
  }

  getNearbyInteractable(maxDistance = Infinity): InteractiveProp | null {
    let nearest: InteractiveProp | null = null
    let best = Infinity
    for (const prop of this.room.props) {
      if (prop.kind === 'secret_wall' || prop.interactRadius <= 0) continue
      const distance = distanceToRect(this.wizard.position, prop.bounds)
      if (distance <= Math.min(prop.interactRadius, maxDistance) && distance < best) {
        nearest = prop
        best = distance
      }
    }
    return nearest
  }

  unlockSecretPassage(triggerSource: 'interact' | 'fire_spell'): boolean {
    if (this.secretWallUnlocked || this.room.id !== 'central_courtyard') return false
    this.secretWallUnlocked = true
    this.prepareRoom()
    this.activeInteraction = {
      type: 'secret_unlocked', title: 'Passagem dos Fundadores',
      message: triggerSource === 'fire_spell'
        ? 'A tocha absorve o feitiço. As runas se apagam e a passagem se abre.'
        : 'Uma chama dourada percorre as runas. A parede recua e revela a entrada da Câmara Oculta.',
    }
    return true
  }

  interactWithNearby(): InteractionPayload | null {
    const prop = this.getNearbyInteractable()
    if (!prop) return null
    const title = prop.label
    switch (prop.kind) {
      case 'secret_trial_altar':
        this.openSecretTrialAltar()
        break
      case 'boss_altar':
        this.startBossEncounter()
        break
      case 'duel_ladder':
        this.openRankedLadder()
        break
      case 'quest_board':
        this.openQuestBoard(title)
        break
      case 'wand_bench':
        this.openWandWorkshop(title)
        break
      case 'grimoire_lectern':
        this.activeInteraction = { type: 'panel', panelKind: prop.kind, title, description: panelDescriptions[prop.kind] }
        break
      case 'fast_travel_hearth':
        this.openFastTravel()
        break
      case 'ancient_torch':
        if (!this.unlockSecretPassage('interact')) {
          this.activeInteraction = { type: 'dialogue', title, lines: ['A chama permanece acesa. A passagem está aberta.'] }
        }
        break
      case 'secret_chest':
        if (this.secretChestOpened) {
          this.activeInteraction = { type: 'dialogue', title, lines: ['O baú já foi saqueado. Restou apenas o forro de veludo.'] }
        } else {
          this.secretChestOpened = true
          this.recordQuestEvent({ type: 'secret_chest_opened' })
          this.wallet.coins += 150
          this.wallet.mysteriousShards += 1
          const gemType = this.grantTier1Gem()
          this.activeInteraction = {
            type: 'chest_opened',
            title,
            rewardText: `Você encontrou 150 moedas, 1 estilhaço misterioso e 1 ${GEM_CATALOG[gemType].name} Nv. 1.`,
          }
        }
        break
      case 'herbology_table': {
        if (this.herbologyHarvestCooldownRemaining > 0) {
          this.activeInteraction = {
            type: 'dialogue',
            title,
            lines: [
              `Os brotos mágicos ainda estão se regenerando. Volte em ${Math.ceil(this.herbologyHarvestCooldownRemaining)}s para nova coleta.`,
            ],
          }
        } else {
          this.wallet.refineMaterials += 2
          const coinsEarned = this.awardCoins(35)
          this.herbologyHarvestCooldownRemaining = 60
          this.combatEvents.push({ type: 'coins_earned', position: { ...this.wizard.position }, amount: coinsEarned })
          this.activeInteraction = {
            type: 'chest_opened',
            title,
            rewardText: `Você colheu +2 Materiais de Refino e +${coinsEarned} Moedas na Bancada de Herbologia.`,
          }
        }
        break
      }
      case 'house_hourglasses': {
        if (this.houseHourglassesCooldownRemaining > 0) {
          this.activeInteraction = {
            type: 'dialogue',
            title,
            lines: [
              `As gemas das Ampulhetas das Casas ainda estão se estabilizando. Volte em ${Math.ceil(this.houseHourglassesCooldownRemaining)}s.`,
            ],
          }
        } else {
          const coinsEarned = this.awardCoins(20)
          this.wizard.magic = Math.min(this.wizard.maxMagic, this.wizard.magic + 25)
          this.houseHourglassesCooldownRemaining = 60
          this.combatEvents.push({ type: 'coins_earned', position: { ...this.wizard.position }, amount: coinsEarned })
          this.activeInteraction = {
            type: 'chest_opened',
            title,
            rewardText: `As Ampulhetas das Casas concederam +${coinsEarned} Moedas e restauraram +25 de Magia.`,
          }
        }
        break
      }
      case 'charms_podium': {
        this.studyFocusRemaining = 90
        this.activeInteraction = {
          type: 'dialogue',
          title,
          lines: [
            'Você revisa as anotações de encantamentos no púlpito. Foco de Estudo ativado por 90s (+12% regeneração de Magia).',
          ],
        }
        break
      }
      case 'potions_cauldron': {
        if (this.potionsCauldronCooldownRemaining > 0) {
          this.activeInteraction = {
            type: 'dialogue',
            title,
            lines: [
              `O Caldeirão de Poções está fervendo uma nova infusão. Volte em ${Math.ceil(this.potionsCauldronCooldownRemaining)}s.`,
            ],
          }
        } else {
          this.wizard.hp = this.wizard.maxHp
          this.wizard.magic = this.wizard.maxMagic
          this.potionsCauldronCooldownRemaining = 45
          this.activeInteraction = {
            type: 'chest_opened',
            title,
            rewardText: 'Você bebeu a poção revigorante: 100% de Vida e Magia restaurados!',
          }
        }
        break
      }
      case 'house_personal_chest': {
        const chestHouse = prop.houseId
        if (chestHouse && this.wizard.appearance.houseId === chestHouse) {
          this.wizard.hp = this.wizard.maxHp
          this.wizard.magic = this.wizard.maxMagic
          this.houseBlessingRemaining = 120
          if (!this.claimedHouseWelcomeChest) {
            this.claimedHouseWelcomeChest = true
            this.wallet.coins += 100
            this.wallet.runes += 2
            const gemType = this.grantTier1Gem()
            this.combatEvents.push({ type: 'coins_earned', position: { ...this.wizard.position }, amount: 100 })
            this.activeInteraction = {
              type: 'chest_opened',
              title,
              rewardText: `Você abriu seu Baú Pessoal da Casa: +100 Moedas, +2 Runas, 1 ${GEM_CATALOG[gemType].name} Nv. 1, 100% de Vida/Magia restaurados e Bênção da Casa (+8% Moedas por 120s)!`,
            }
          } else {
            this.activeInteraction = {
              type: 'dialogue',
              title,
              lines: [
                'Você descansou em sua Sala Comunal: 100% de Vida e Magia restaurados e Bênção da Casa renovada (+8% Moedas por 120s).',
              ],
            }
          }
        } else {
          const ownerName = chestHouse ? ACADEMY_HOUSES[chestHouse].name : 'outra Casa'
          this.activeInteraction = {
            type: 'dialogue',
            title,
            lines: [
              `Este baú pertence aos estudantes de ${ownerName}. Você pode explorar a sala comunal livremente!`,
            ],
          }
        }
        break
      }
      case 'stair_control_pedestal': {
        const shifted = triggerManualStairShift(this.movingStaircase)
        if (shifted) this.lastStairShiftStarted = true
        this.activeInteraction = {
          type: 'dialogue',
          title,
          lines: [
            shifted
              ? 'As engrenagens rúnicas despertam! Os lances da Escadaria Monumental estão girando para a próxima conexão.'
              : 'Os lances da escadaria já estão em movimento. Aguarde o encaixe nos patamares.',
          ],
        }
        break
      }
      case 'village_merchant': {
        const shopId = prop.shopId ?? 'tres_caldeiroes'
        const shop = VILLAGE_SHOPS[shopId]
        this.recordExpandedQuestProgress({ type: 'bruma_shop_visited', roomId: this.room.id })
        this.activeInteraction = {
          type: 'panel',
          panelKind: 'village_shop',
          shopId,
          title: shop.name,
          description: shop.greeting,
        }
        break
      }
      case 'quest_clue': {
        const match = findInteractiveQuestForProp(this.expandedQuests, prop.id, this.room.id)
        if (match) {
          const advanced = advanceInteractiveQuestStep(this.expandedQuests, match.def.id)
          if (advanced.ok && advanced.modal) {
            this.activeQuestChoiceModal = advanced.modal
            return null
          }
        }
        this.activeInteraction = {
          type: 'dialogue',
          title,
          lines: ['Esta marca arcana já foi investigada ou pertence a outra etapa de uma missão interativa no seu Grimório [L].'],
        }
        break
      }
      case 'tavern_seat': {
        if (this.isSitting && this.activeSeatId === prop.id) {
          this.standUpFromSeat()
        } else {
          this.isSitting = true
          this.activeSeatId = prop.id
          this.wizard.position = {
            x: prop.bounds.x + prop.bounds.width / 2,
            y: prop.bounds.y + prop.bounds.height / 2,
          }
          this.wizard.velocity = { x: 0, y: 0 }
          if (typeof prop.seatFacingAngle === 'number') {
            this.wizard.facingAngle = prop.seatFacingAngle
          }
        }
        return null
      }
      case 'npc':
        if (prop.id === 'bruma_mansion_shrine') {
          this.recordExpandedQuestProgress({ type: 'mansion_gate_inspected', roomId: this.room.id })
        }
        if (prop.id === 'bruma_shop_cauldrons') {
          this.wizard.hp = this.wizard.maxHp
          this.wizard.magic = this.wizard.maxMagic
          this.houseBlessingRemaining = Math.max(this.houseBlessingRemaining, 120)
          this.studyFocusRemaining = Math.max(this.studyFocusRemaining, 90)
        } else if (prop.id === 'bruma_shop_sweets') {
          this.wizard.hp = this.wizard.maxHp
          this.wizard.magic = this.wizard.maxMagic
        }
        this.activeInteraction = { type: 'dialogue', title, lines: prop.dialogueLines ?? ['Marcas de faíscas cobrem a armadura de treino.'] }
        break
      case 'training_dummy':
        this.activeInteraction = { type: 'dialogue', title, lines: prop.dialogueLines ?? ['Marcas de faíscas cobrem a armadura de treino.'] }
        break
      case 'secret_wall':
      case 'garden_lantern':
      case 'bioluminescent_planter':
        return null
    }
    return this.activeInteraction
  }

  standUpFromSeat(): void {
    this.isSitting = false
    this.activeSeatId = null
  }

  buyFromVillageShop(shopId: VillageShopId, itemId: string, rng?: () => number) {
    const res = purchaseVillageShopItem(
      {
        wizard: this.wizard,
        wallet: this.wallet,
        relicGear: this.relicGear,
        activeVillageBuffs: this.activeVillageBuffs,
        rareIngredients: this.rareIngredients,
        highRiskContracts: this.highRiskContracts,
      },
      shopId,
      itemId,
      rng ?? (() => this.nextLootRandom()),
    )
    if (res.ok && res.surpriseEffect) {
      this.lastSurpriseCandy = {
        id: this.nextCandyEventId++,
        effect: res.surpriseEffect,
        timestampMs: Date.now(),
      }
    }
    if (res.ok) {
      if (!this.wizard.wardrobe.purchasedShopIds.includes(shopId)) {
        this.wizard.wardrobe.purchasedShopIds.push(shopId)
      }
      this.syncWardrobeUnlocks()
      this.syncWizardCombatPower()
    }
    return res
  }

  closeInteraction(): void {
    this.activeInteraction = null
  }
}
