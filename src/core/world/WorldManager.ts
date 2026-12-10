import type { Rect, Vector2D } from '../../shared/types'
import { Camera2D } from '../engine/Camera2D'
import { canFastTravelTo, getFastTravelSpawnPosition } from './FastTravelSystem'
import { createSecretTrialState, createMirrorOathOpponent, grantSecretTrialExclusiveReward, type SecretTrialVictorySummary } from '../quests/SecretTrialSystem'
import { createFirstBoss } from '../bosses/BossAI'
import type { BossEntityState } from '../bosses/BossTypes'
import { rollBossVictoryRewards, type BossVictorySummary } from '../bosses/BossLoot'
import type { ResourceWallet } from '../inventory/ResourceTypes'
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
import { ATTRIBUTE_DISPLAY_INFO, previewAttributeUpgrade, purchaseAttributeUpgrade } from '../progression/TrainingSystem'
import type { AttributeKey } from '../progression/StatsTypes'
import type { InteractionPayload, InteractiveProp, RoomDefinition, RoomId } from './RoomTypes'

import { claimQuestReward, createInitialQuestLog, recordQuestEvent } from '../quests/QuestSystem'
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
  readonly comboTrials: ComboTrialProgressState = createInitialComboTrialState()
  readonly combatTelemetry = new CombatTelemetryTracker()
  private elapsedWorldSec = 0
  readonly questLog = createInitialQuestLog()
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
  lockedTargetId: string | null = null
  secretWallUnlocked = false
  secretChestOpened = false
  readonly wallet: ResourceWallet = { runes: 0, coins: 0, mysteriousShards: 0, refineMaterials: 45, bossFragments: 4, rarePieceShards: 0, epicPieceShards: 0 }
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

  openFastTravel(): void {
    this.activeInteraction = {
      type: 'panel',
      panelKind: 'fast_travel_hearth',
      title: 'Lareiras do Castelo',
      description: panelDescriptions.fast_travel_hearth,
    }
  }

  fastTravelToRoom(targetRoomId: RoomId): boolean {
    const check = canFastTravelTo(targetRoomId, {
      currentRoomId: this.currentRoomId,
      discoveredRooms: this.discoveredRooms,
      hasActiveEncounter: this.hasActiveEncounter,
      playerHouseId: this.wizard.appearance.houseId,
    })
    if (!check.allowed) return false
    const from = this.room.id
    this.clearTransientRoomState()
    this.room = CASTLE_ROOMS[targetRoomId]
    this.markRoomDiscovered(targetRoomId)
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
    this.combatEvents.push({ type: 'fast_travel', position: { ...this.wizard.position } })
    return true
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
    this.boss.hazardZones = []
    this.boss.activePattern = null
    this.boss.telegraphBeamTimer = 0
    this.projectiles.length = 0
    this.beamClash = null
    this.combatEvents.push({ type: 'coins_earned', amount: this.lastBossVictory.coinsEarned, position: { ...this.boss.position } })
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
    this.projectileWalls = [...this.room.walls, ...solids.filter(prop => prop.kind !== 'training_dummy')]
    this.lockedTargetId = null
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
    this.elapsedWorldSec += dt
    this.worldTimeNormalized = advanceDayNightTime(this.worldTimeNormalized, dt)
    this.lastStairShiftStarted = false
    if (this.room.id === 'grand_staircase') {
      const stairUpdate = updateMovingStaircase(this.movingStaircase, dt, wizard)
      if (stairUpdate.didStartShift) this.lastStairShiftStarted = true
    }
    updateComboTrialTimer(this.comboTrials, dt)
    const prevX = wizard.position.x
    const prevY = wizard.position.y
    const pace = (wantsShield(wizard, inputFrame, dt) ? 0.7 : 1) * (wizard.statuses.chilled ? 0.6 : 1)
    if (wizard.dashTimer > 0) {
      wizard.position.x += wizard.velocity.x * dt
      wizard.position.y += wizard.velocity.y * dt
    } else updateWizardMovement(wizard, { moveX: inputFrame.move.x * pace, moveY: inputFrame.move.y * pace, aimDirection: inputFrame.aimDirection }, dt)
    resolveWizardCollisions(wizard, this.colliders)
    if (
      this.room.id === 'grand_staircase' &&
      this.movingStaircase.phase !== 'shifting' &&
      !isPointSupportedByStaircase(this.movingStaircase, wizard.position.x, wizard.position.y, this.room.size.width, this.room.size.height) &&
      isPointSupportedByStaircase(this.movingStaircase, prevX, prevY, this.room.size.width, this.room.size.height)
    ) {
      wizard.position.x = prevX
      wizard.position.y = prevY
      wizard.velocity.x = 0
      wizard.velocity.y = 0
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

  upgradeWizardAttribute(attr: AttributeKey): boolean {
    const result = purchaseAttributeUpgrade(this.wizard, this.wallet, attr)
    if (result.success && this.activeInteraction?.type === 'panel' && this.activeInteraction.panelKind === 'attribute_training') {
      this.activeInteraction = { ...this.activeInteraction, stats: this.wizard.computedStats }
    }
    return result.success
  }

  get readyQuestCount(): number {
    return Object.values(this.questLog).filter(quest => quest.status === 'ready_to_claim').length
  }

  recordQuestEvent(event: QuestTriggerEvent) { return recordQuestEvent(this.questLog, event) }

  claimSidequest(id: QuestId) { return claimQuestReward(id, this.questLog, this.wizard, this.wallet) }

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
    return upgradeSpellMastery(spellId, this.spellMastery, this.wallet).success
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
    this.refreshWand()
    return true
  }

  transferWandPartRefinement(sourceInstanceId: string, targetInstanceId: string): boolean {
    const pieces = [...Object.values(this.wizard.equippedWand), ...this.wandInventory]
    const source = pieces.find(p => p.instanceId === sourceInstanceId)
    const target = pieces.find(p => p.instanceId === targetInstanceId)
    if (!source || !target || !executeRefineTransfer(source, target, this.wallet).success) return false
    this.refreshWand()
    return true
  }

  craftRecipe(recipeId: string): boolean {
    return craftWorkshopRecipe(recipeId, this.wallet, this.wandInventory, Object.values(this.wizard.equippedWand)).success
  }

  refineEquippedWandPart(slot: WandPartSlot): boolean {
    if (!refineWandPart(this.wizard.equippedWand[slot], this.wallet).success) return false
    this.refreshWand()
    return true
  }

  awakenEquippedWandPart(slot: WandPartSlot): boolean {
    if (!awakenWandPart(this.wizard.equippedWand[slot], this.wallet).success) return false
    this.refreshWand()
    return true
  }

  private refreshWand(): void {
    recalculateWizardStats(this.wizard)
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
          this.activeInteraction = { type: 'chest_opened', title, rewardText: 'Você encontrou 150 moedas e 1 estilhaço misterioso.' }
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
            this.combatEvents.push({ type: 'coins_earned', position: { ...this.wizard.position }, amount: 100 })
            this.activeInteraction = {
              type: 'chest_opened',
              title,
              rewardText: 'Você abriu seu Baú Pessoal da Casa: +100 Moedas, +2 Runas, 100% de Vida/Magia restaurados e Bênção da Casa (+8% Moedas por 120s)!',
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
      case 'npc':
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

  closeInteraction(): void {
    this.activeInteraction = null
  }
}
