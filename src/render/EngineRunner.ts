import { gameAudio, type ProceduralAudioEngine } from '../audio/ProceduralAudioEngine'
import { clampCameraToRoom, type Camera2D } from '../core/engine/Camera2D'
import { BossRenderer } from './BossRenderer'
import { SimulationClock } from '../core/engine/SimulationClock'
import type { WorldManager } from '../core/world/WorldManager'
import type { InteractionPayload, InteractiveProp, RoomId } from '../core/world/RoomTypes'
import type { Size, Vector2D } from '../shared/types'
import { renderRoom } from './RoomRenderer'
import { computeViewportBounds, isRectVisible } from './optimization/ViewportCuller'
import { getTavern1fTables, renderBrumaAltaOverlay } from './village/BrumaAltaAtlas'
import { renderTavernBarAndMerchant, renderTavernTable25D } from './village/TavernFurnitureAtlas'
import type { PlayerInputFrame } from '../core/input/InputState'
import { drawRival } from './RivalRenderer'
import { drawWizard } from './WizardRenderer'
import { WizardAnimatorController, type WizardAnimationSnapshot } from './sprites/WizardAnimator'
import { AmbientParticleSystem, renderAmbientParticles } from './atmosphere/AmbientParticleSystem'
import {
  collectRoomLightSources,
  renderDynamicLighting,
  renderScreenVignette,
} from './atmosphere/DynamicLightingRenderer'
import { getRoomVisualTheme } from './tiles/RoomThemeConfig'
import { CASTLE_ROOMS } from '../core/world/CastleRooms'
import type { DayNightSnapshot } from '../core/world/DayNightCycleSystem'
import {
  createAmbientStudentsForRoom,
  resolveRoomArchitecturalDecor,
  updateAmbientStudents,
  type AmbientStudentEntity,
  type RoomArchitecturalDecor,
} from './castle/CastleLifeSystem'
import {
  renderAmbientStudents,
  renderFloatingCandles,
  renderFloorLightBeams,
  renderWallArchitecturalDetails,
} from './castle/CastleLifeRenderer'
import type { AcademyHouseId, WizardAppearance } from '../core/character/HouseSystem'
import type { CombatPowerBreakdown, PowerSurgeEvent } from '../core/progression/RelicAndPowerSystem'
import { ProjectileRenderer } from './ProjectileRenderer'
import { CombatFeedbackManager } from './CombatFeedbackManager'
import type { WizardState } from '../core/entities/Wizard'
import { isGuardBroken } from '../core/combat/StabilitySystem'

import type { ResourceWallet } from '../core/inventory/ResourceTypes'
import type { SpellDeckId } from '../core/spells/GrimoireSystem'
import type { UltimateId } from '../core/combat/UltimateSystem'
import type { CombatTelemetrySnapshot } from '../core/combat/CombatTelemetry'
import type { ComboTrialProgressState } from '../core/combat/ComboTrialSystem'
import {
  extractTargetStatusBadges,
  getComboReadySpellIds,
  resolveHudPresentationMode,
  type HudPresentationMode,
  type TargetStatusBadge,
} from '../core/input/KeybindingsConfig'
import type { SpellId } from '../core/combat/Spells'

export interface FrameStats {
  fps: number
  zoom: number
}

export interface FocusedTargetInfo {
  id: string
  name: string
  subtitle: string
  kind: 'boss' | 'rival' | 'dummy'
  hp: number
  maxHp: number
  stability: number
  maxStability: number
  enraged?: boolean
  statusBadges: TargetStatusBadge[]
}

export interface LocationInfo extends ResourceWallet {
  secretTrial: WorldManager['secretTrial']
  lastSecretTrialVictory: WorldManager['lastSecretTrialVictory']
  trialOpponentHp: number | null
  bossRoom: boolean
  boss: { name: string; hp: number; maxHp: number; stability: number; maxStability: number; enraged: boolean } | null
  focusedTarget: FocusedTargetInfo | null
  hudMode: HudPresentationMode
  dayNight: DayNightSnapshot
  stairShiftNotice: string | null
  lastBossVictory: WorldManager['lastBossVictory']
  spellSlots: { id: WizardState['equippedSpells'][number]; remaining: number }[]
  comboReadySpells: SpellId[]
  activeDeckId: SpellDeckId
  equippedUltimate: UltimateId
  comboTrials: ComboTrialProgressState
  telemetry: CombatTelemetrySnapshot
  activeBuffs: {
    phoenixAegisSec: number
    houseBlessingSec: number
    studyFocusSec: number
  }
  vitals: Pick<WizardState, 'hp' | 'maxHp' | 'magic' | 'maxMagic' | 'stability' | 'maxStability' | 'specialCharge'> & {
    guardBroken: boolean
    dashCooldownRemaining: number
  }
  clashProgress: number | null
  duelingMode: 'dummies' | 'rival'
  duelFinished: boolean
  rankedVictory: WorldManager['rankedLadder']['lastVictorySummary']
  readyQuestCount: number
  combatPower: number
  powerBreakdown: CombatPowerBreakdown
  lastPowerSurge: PowerSurgeEvent | null
  lastWandOfWandsCelebration: WorldManager['lastWandOfWandsCelebration']
  appearance: WizardAppearance
  currentRoomId: RoomId
  discoveredRooms: RoomId[]
  hasActiveEncounter: boolean
  roomName: string
  roomZoneLabel: string
  subRegionName: string | null
  subRegionSubtitle: string | null
  isSitting: boolean
  lastSurpriseCandy: WorldManager['lastSurpriseCandy']
  houseId: AcademyHouseId
  studentName: string
  nearby: InteractiveProp | null
  interaction: InteractionPayload | null
  secretWallUnlocked: boolean
  secretChestOpened: boolean
  trackedDestinationRoomId: RoomId | null
  trackedDestinationName: string | null
  trackedNextHopName: string | null
}

export type ConsumeTickInput = (camera: Camera2D, position: Vector2D) => PlayerInputFrame

function interpolate(from: number, to: number, alpha: number): number {
  return from + (to - from) * alpha
}

function interpolatePoint(from: Vector2D, to: Vector2D, alpha: number): Vector2D {
  return { x: interpolate(from.x, to.x, alpha), y: interpolate(from.y, to.y, alpha) }
}

export class EngineRunner {
  private readonly clock = new SimulationClock()
  private readonly camera: Camera2D
  private nearby: InteractiveProp | null = null
  private published: LocationInfo | null = null
  private readonly sparks = new ProjectileRenderer()
  private readonly bossRenderer = new BossRenderer()
  private framedBoss: WorldManager['boss'] = null
  private framedTrialRival: WorldManager['rival'] = null
  private roomFadeAlpha = 0
  private readonly ambientParticles = new AmbientParticleSystem()
  private ambientStudents: AmbientStudentEntity[] = []
  private roomDecor: RoomArchitecturalDecor
  private previousWizardPosition: Vector2D
  private previousCameraPosition: Vector2D
  private previousZoom: number
  private frameId: number | null = null
  private lastFrame: number | null = null
  private readonly feedback = new CombatFeedbackManager()
  private sampleTime = 0
  private sampleFrames = 0
  private currentRoomId: RoomId
  private lastCameraSnapVersion: number
  private readonly seenSparkIds = new Set<string>()
  private readonly wizardAnimator = new WizardAnimatorController()
  private wizardAnimSnapshot: WizardAnimationSnapshot
  private secondsSinceLastCombatAction = 10

  constructor(
    private readonly ctx: CanvasRenderingContext2D,
    viewport: Size,
    private readonly onStats: (stats: FrameStats) => void,
    private readonly consumeInput: ConsumeTickInput,
    private readonly onLocation: (location: LocationInfo) => void,
    private readonly world: WorldManager,
    private readonly onAutoSave?: () => void,
    private readonly audio: ProceduralAudioEngine = gameAudio,
  ) {
    this.previousWizardPosition = { ...world.wizard.position }
    this.previousCameraPosition = { ...world.wizard.position }
    this.camera = world.camera
    this.camera.setViewport(viewport)
    this.camera.position = { ...this.world.wizard.position }
    this.camera.target = this.world.wizard.position
    this.camera.setRoomBounds(this.world.currentRoom.size, true)
    this.previousCameraPosition = { ...this.camera.position }
    this.previousZoom = this.camera.zoom
    this.currentRoomId = world.currentRoomId
    this.lastCameraSnapVersion = world.cameraSnapVersion
    this.wizardAnimSnapshot = this.wizardAnimator.update(world.wizard, false, 0)
    this.ambientParticles.resetForRoom(this.world.currentRoomId, this.getCurrentRoomBounds())
    this.ambientStudents = createAmbientStudentsForRoom(this.world.currentRoom, this.world.movingStaircase)
    this.roomDecor = resolveRoomArchitecturalDecor(this.world.currentRoom)
  }

  private getCurrentRoomBounds() {
    const { width, height } = this.world.currentRoom.size
    return { width, height, originX: -width / 2, originY: -height / 2 }
  }

  setViewport(viewport: Size): void {
    this.camera.setViewport(viewport)
    this.previousCameraPosition = { ...this.camera.position }
    this.previousZoom = this.camera.zoom
  }

  start(): void {
    if (this.frameId !== null) return
    this.nearby = this.world.getNearbyInteractable()
    this.publishLocation()
    this.frameId = requestAnimationFrame(this.frame)
  }

  stop(): void {
    if (this.frameId !== null) cancelAnimationFrame(this.frameId)
    this.frameId = null
    this.lastFrame = null
    this.sampleTime = 0
    this.sampleFrames = 0
  }

  private getComboReadySpells(): SpellId[] {
    const locked = this.world.lockedTargetId
      ? this.world.combatTargets.find(t => t.roomId === this.world.currentRoomId && t.id === this.world.lockedTargetId && t.hp > 0)
      : this.world.combatTargets.find(t => t.roomId === this.world.currentRoomId && t.hp > 0)
    return getComboReadySpellIds(this.world.wizard.equippedSpells, locked?.statuses ?? null)
  }

  private getFocusedTargetInfo(): FocusedTargetInfo | null {
    const boss = this.world.currentRoomId === 'boss_sanctum' ? this.world.boss : null
    if (boss && boss.hp > 0) {
      return {
        id: boss.id,
        name: boss.name,
        subtitle: boss.enraged ? 'Guardião do Selo • FASE DE FÚRIA' : 'Guardião do Selo',
        kind: 'boss',
        hp: boss.hp,
        maxHp: boss.maxHp,
        stability: Math.floor(boss.stability),
        maxStability: boss.maxStability,
        enraged: boss.enraged,
        statusBadges: extractTargetStatusBadges(boss.statuses),
      }
    }
    const rival = this.world.rival && this.world.rival.roomId === this.world.currentRoomId && this.world.rival.hp > 0
      ? this.world.rival
      : null
    if (rival) {
      const rank = this.world.rankedLadder.activeRank
      return {
        id: rival.id,
        name: rival.name,
        subtitle: rival.isMirrorOathTrial ? 'Provação Secreta' : rank ? `Rank #${rank} • ${rival.title}` : rival.title,
        kind: 'rival',
        hp: rival.hp,
        maxHp: rival.maxHp,
        stability: Math.floor(rival.stability),
        maxStability: rival.maxStability,
        statusBadges: extractTargetStatusBadges(rival.statuses),
      }
    }
    const locked = this.world.lockedTargetId
      ? this.world.combatTargets.find(t => t.roomId === this.world.currentRoomId && t.id === this.world.lockedTargetId && t.hp > 0)
      : null
    if (locked) {
      return {
        id: locked.id,
        name: locked.name,
        subtitle: 'Alvo de Treino',
        kind: 'dummy',
        hp: locked.hp,
        maxHp: locked.maxHp,
        stability: Math.floor(locked.stability),
        maxStability: locked.maxStability,
        statusBadges: extractTargetStatusBadges(locked.statuses),
      }
    }
    return null
  }

  private getCurrentHudMode(): HudPresentationMode {
    const { wizard } = this.world
    return resolveHudPresentationMode({
      roomId: this.world.currentRoomId,
      secondsSinceLastCombatAction: this.secondsSinceLastCombatAction,
      hpRatio: wizard.maxHp > 0 ? wizard.hp / wizard.maxHp : 1,
      magicRatio: wizard.maxMagic > 0 ? wizard.magic / wizard.maxMagic : 1,
    })
  }

  private getStairShiftNotice(): string | null {
    if (this.world.currentRoomId !== 'grand_staircase') return null
    if (this.world.movingStaircase.phase === 'warning') return 'As escadas vão mudar de posição em instantes...'
    if (this.world.movingStaircase.phase === 'shifting') return 'As escadas estão girando!'
    return null
  }

  private publishLocation() {
    const { hp, maxHp, magic, maxMagic } = this.world.wizard
    const boss = this.world.currentRoomId === 'boss_sanctum' ? this.world.boss : null
    const comboReadySpells = this.getComboReadySpells()
    const focusedTarget = this.getFocusedTargetInfo()
    const hudMode = this.getCurrentHudMode()
    this.published = {
      secretTrial: { ...this.world.secretTrial }, lastSecretTrialVictory: this.world.lastSecretTrialVictory,
      trialOpponentHp: this.world.rival?.isMirrorOathTrial ? this.world.rival.hp : null,
      bossRoom: this.world.currentRoomId === 'boss_sanctum',
      boss: boss ? { name: boss.name, hp: boss.hp, maxHp: boss.maxHp, stability: Math.floor(boss.stability), maxStability: boss.maxStability, enraged: boss.enraged } : null,
      focusedTarget,
      hudMode,
      dayNight: this.world.dayNightSnapshot,
      stairShiftNotice: this.getStairShiftNotice(),
      lastBossVictory: this.world.lastBossVictory,
      duelingMode: this.world.duelingMode, duelFinished: !!this.world.rival && (this.world.rival.hp <= 0 || hp <= 0),
      rankedVictory: this.world.rankedLadder.lastVictorySummary,
      readyQuestCount: this.world.readyQuestCount,
      combatPower: this.world.wizard.computedStats.combatPower,
      powerBreakdown: this.world.getCombatPowerBreakdown(),
      lastPowerSurge: this.world.lastPowerSurge ? { ...this.world.lastPowerSurge } : null,
      appearance: { ...this.world.wizard.appearance },
      currentRoomId: this.world.currentRoomId,
      discoveredRooms: [...this.world.discoveredRooms],
      hasActiveEncounter: this.world.hasActiveEncounter,
      clashProgress: this.world.beamClash?.progress ?? null,
      spellSlots: this.world.wizard.equippedSpells.map((id, i) => ({ id, remaining: Math.ceil(this.world.wizard.spellCooldowns[i] * 10) / 10 })),
      comboReadySpells,
      activeDeckId: this.world.grimoire.activeDeckId,
      equippedUltimate: this.world.wizard.equippedUltimate,
      comboTrials: {
        activeTrialId: this.world.comboTrials.activeTrialId,
        completedTrialIds: [...this.world.comboTrials.completedTrialIds],
        completedStepKeys: [...this.world.comboTrials.completedStepKeys],
        distinctReactionsInRun: [...this.world.comboTrials.distinctReactionsInRun],
        elapsedSec: Math.round(this.world.comboTrials.elapsedSec * 10) / 10,
      },
      telemetry: this.world.combatTelemetry.getSnapshot(),
      activeBuffs: {
        phoenixAegisSec: Math.ceil(this.world.wizard.phoenixAegisRemaining),
        houseBlessingSec: Math.ceil(this.world.houseBlessingRemaining),
        studyFocusSec: Math.ceil(this.world.studyFocusRemaining),
      },
      vitals: { hp, maxHp, magic: Math.floor(magic), maxMagic, stability: Math.floor(this.world.wizard.stability),
        specialCharge: this.world.wizard.specialCharge, maxStability: this.world.wizard.maxStability,
        guardBroken: isGuardBroken(this.world.wizard),
        dashCooldownRemaining: Math.ceil(this.world.wizard.dashCooldownRemaining * 10) / 10 },
      roomName: this.world.currentSubRegion?.name ?? this.world.currentRoom.name,
      roomZoneLabel: this.world.currentSubRegion?.subtitle ?? this.world.currentRoom.zoneLabel,
      subRegionName: this.world.currentSubRegion?.name ?? null,
      subRegionSubtitle: this.world.currentSubRegion?.subtitle ?? null,
      isSitting: this.world.isSitting,
      lastSurpriseCandy: this.world.lastSurpriseCandy,
      houseId: this.world.wizard.appearance.houseId,
      studentName: this.world.wizard.appearance.studentName,
      nearby: this.nearby, interaction: this.world.activeInteraction,
      secretWallUnlocked: this.world.secretWallUnlocked, secretChestOpened: this.world.secretChestOpened,
      lastWandOfWandsCelebration: this.world.lastWandOfWandsCelebration,
      trackedDestinationRoomId: this.world.trackedDestinationRoomId,
      trackedDestinationName: this.world.trackedDestinationRoomId
        ? CASTLE_ROOMS[this.world.trackedDestinationRoomId].name
        : null,
      trackedNextHopName: (() => {
        const route = this.world.getTrackedNavigationRoute()
        return route?.nextHopRoomId ? CASTLE_ROOMS[route.nextHopRoomId].name : null
      })(),
      ...this.world.wallet,
    }
    this.onLocation(this.published)
  }

  private syncExternalSnap(): boolean {
    const changedRoom = this.world.currentRoomId !== this.currentRoomId
    const snapped = this.world.cameraSnapVersion !== this.lastCameraSnapVersion
    if (!changedRoom && !snapped) return false
    const { wizard } = this.world
    if (changedRoom) {
      this.sparks.clear()
      this.feedback.clear()
      this.currentRoomId = this.world.currentRoomId
      this.ambientParticles.resetForRoom(this.currentRoomId, this.getCurrentRoomBounds())
      this.ambientStudents = createAmbientStudentsForRoom(this.world.currentRoom, this.world.movingStaircase)
      this.roomDecor = resolveRoomArchitecturalDecor(this.world.currentRoom)
      this.roomFadeAlpha = 0.75
    }
    this.camera.position = { ...wizard.position }
    this.camera.target = wizard.position
    this.camera.setRoomBounds(this.world.currentRoom.size, true)
    this.previousWizardPosition = { ...wizard.position }
    this.previousCameraPosition = { ...this.camera.position }
    this.previousZoom = this.camera.zoom
    this.lastCameraSnapVersion = this.world.cameraSnapVersion
    return true
  }

  private tick = (dt: number) => {
    const { wizard } = this.world
    const hadRankedVictory = this.published?.rankedVictory !== null
    const hadBossVictory = this.published?.lastBossVictory !== null
    const hadTrialVictory = this.published?.lastSecretTrialVictory !== null
    const hadSecretWall = this.published?.secretWallUnlocked ?? false
    const hadSecretChest = this.published?.secretChestOpened ?? false
    this.syncExternalSnap()
    const previousRoom = this.currentRoomId
    this.previousCameraPosition = { ...this.camera.position }
    this.previousZoom = this.camera.zoom
    this.previousWizardPosition = { ...wizard.position }
    const eventStart = this.world.combatEvents.length
    this.world.update(dt, this.consumeInput(this.camera, wizard.position))
    if (this.world.lastStairShiftStarted) {
      this.audio.playUiCue('stair_shift')
    }
    let justCastSpellOrSpark = false
    if (this.world.projectiles.length === 0) {
      this.seenSparkIds.clear()
    } else {
      for (const shot of this.world.projectiles) {
        if (shot.kind === 'arcane_spark' && !this.seenSparkIds.has(shot.id)) {
          this.seenSparkIds.add(shot.id)
          if (shot.ownerId === wizard.id) justCastSpellOrSpark = true
          this.audio.playCombatEvent({ type: 'arcane_spark', position: { ...shot.position } })
        }
      }
    }
    if (!justCastSpellOrSpark) {
      for (let i = eventStart; i < this.world.combatEvents.length; i++) {
        const type = this.world.combatEvents[i].type
        if (
          type === 'arcane_spark' ||
          type === 'spell_cast' ||
          type === 'cone_wave' ||
          type === 'beam_fire' ||
          type === 'ultimate_beam' ||
          type === 'meteor_impact' ||
          type === 'phoenix_wave'
        ) {
          justCastSpellOrSpark = true
          break
        }
      }
    }
    this.wizardAnimSnapshot = this.wizardAnimator.update(wizard, justCastSpellOrSpark, dt)
    if (justCastSpellOrSpark || wizard.shieldActive || wizard.dashTimer > 0) {
      this.secondsSinceLastCombatAction = 0
    } else {
      this.secondsSinceLastCombatAction = Math.min(30, this.secondsSinceLastCombatAction + dt)
    }
    const changedRoom = this.world.currentRoomId !== previousRoom
    this.syncExternalSnap()
    if (
      changedRoom ||
      (!hadRankedVictory && this.world.rankedLadder.lastVictorySummary !== null) ||
      (!hadBossVictory && this.world.lastBossVictory !== null) ||
      (!hadTrialVictory && this.world.lastSecretTrialVictory !== null) ||
      (!hadSecretWall && this.world.secretWallUnlocked) ||
      (!hadSecretChest && this.world.secretChestOpened)
    ) {
      this.onAutoSave?.()
    }
    this.camera.setBossFocus(this.world.currentRoomId === 'boss_sanctum' && this.world.boss && this.world.boss.hp > 0 && wizard.hp > 0 ? this.world.boss.position : null)
    this.camera.target = wizard.position
    const trialRival = this.world.rival?.isMirrorOathTrial ? this.world.rival : null
    if ((this.world.boss !== this.framedBoss && this.world.boss) || (trialRival && trialRival !== this.framedTrialRival)) {
      // A new encounter relocates the player. Snap the visual framing before resuming smooth follow.
      this.camera.update(10)
      this.previousCameraPosition = { ...this.camera.position }
      this.previousZoom = this.camera.zoom
      this.previousWizardPosition = { ...wizard.position }
    }
    this.framedBoss = this.world.boss
    this.framedTrialRival = trialRival
    this.camera.update(dt)
    const nearby = this.world.getNearbyInteractable()
    const vitals = this.published?.vitals
    if (changedRoom || nearby !== this.nearby || this.published?.interaction !== this.world.activeInteraction
      || wizard.spellCooldowns.some((cd, i) => Math.ceil(cd * 10) / 10 !== this.published?.spellSlots[i].remaining)
      || wizard.equippedSpells.some((id, i) => id !== this.published?.spellSlots[i].id)
      || this.published?.activeDeckId !== this.world.grimoire.activeDeckId
      || this.published?.equippedUltimate !== wizard.equippedUltimate
      || this.published?.comboTrials.activeTrialId !== this.world.comboTrials.activeTrialId
      || this.published?.comboTrials.completedStepKeys.length !== this.world.comboTrials.completedStepKeys.length
      || this.published?.comboTrials.completedTrialIds.length !== this.world.comboTrials.completedTrialIds.length
      || this.published?.comboTrials.elapsedSec !== Math.round(this.world.comboTrials.elapsedSec * 10) / 10
      || this.published?.telemetry.rollingDps !== this.world.combatTelemetry.rollingDps
      || this.published?.telemetry.lastReactionId !== this.world.combatTelemetry.lastReactionId
      || vitals?.magic !== Math.floor(wizard.magic) || vitals.hp !== wizard.hp
      || vitals.stability !== Math.floor(wizard.stability) || vitals.maxStability !== wizard.maxStability
      || vitals.specialCharge !== wizard.specialCharge || this.published?.clashProgress !== (this.world.beamClash?.progress ?? null)
      || this.published?.coins !== this.world.wallet.coins || this.published.mysteriousShards !== this.world.wallet.mysteriousShards
      || this.published.refineMaterials !== this.world.wallet.refineMaterials || this.published.bossFragments !== this.world.wallet.bossFragments
      || this.published.rarePieceShards !== this.world.wallet.rarePieceShards || this.published.epicPieceShards !== this.world.wallet.epicPieceShards
      || this.published.patronos !== this.world.wallet.patronos
      || this.published.duelingMode !== this.world.duelingMode || this.published.duelFinished !== (!!this.world.rival && (this.world.rival.hp <= 0 || wizard.hp <= 0))
      || this.published.secretTrial.status !== this.world.secretTrial.status
      || this.published.secretTrial.attempts !== this.world.secretTrial.attempts
      || this.published.secretTrial.parryHitsLanded !== this.world.secretTrial.parryHitsLanded
      || this.published.secretTrial.reactionHitsLanded !== this.world.secretTrial.reactionHitsLanded
      || this.published.lastSecretTrialVictory !== this.world.lastSecretTrialVictory
      || this.published.trialOpponentHp !== (this.world.rival?.isMirrorOathTrial ? this.world.rival.hp : null)
      || this.published.boss?.hp !== this.world.boss?.hp
      || this.published.boss?.enraged !== this.world.boss?.enraged
      || this.published.boss?.stability !== (this.world.boss ? Math.floor(this.world.boss.stability) : undefined)
      || this.published.lastBossVictory !== this.world.lastBossVictory
      || this.published.runes !== this.world.wallet.runes
      || this.published.rankedVictory !== this.world.rankedLadder.lastVictorySummary
      || this.published.readyQuestCount !== this.world.readyQuestCount
      || this.published.combatPower !== wizard.computedStats.combatPower
      || (this.published.lastPowerSurge?.id ?? null) !== (this.world.lastPowerSurge?.id ?? null)
      || this.published.appearance.skinToneId !== wizard.appearance.skinToneId
      || this.published.appearance.hairStyleId !== wizard.appearance.hairStyleId
      || this.published.appearance.hairColorId !== wizard.appearance.hairColorId
      || this.published.currentRoomId !== this.world.currentRoomId
      || this.published.houseId !== wizard.appearance.houseId
      || this.published.studentName !== wizard.appearance.studentName
      || this.published.activeBuffs.phoenixAegisSec !== Math.ceil(wizard.phoenixAegisRemaining)
      || this.published.activeBuffs.houseBlessingSec !== Math.ceil(this.world.houseBlessingRemaining)
      || this.published.activeBuffs.studyFocusSec !== Math.ceil(this.world.studyFocusRemaining)
      || this.published.comboReadySpells.join(',') !== this.getComboReadySpells().join(',')
      || this.published.hudMode !== this.getCurrentHudMode()
      || this.published.dayNight.clockLabel !== this.world.dayNightSnapshot.clockLabel
      || this.published.dayNight.phase !== this.world.dayNightSnapshot.phase
      || this.published.stairShiftNotice !== this.getStairShiftNotice()
      || this.published.focusedTarget?.id !== this.getFocusedTargetInfo()?.id
      || this.published.focusedTarget?.hp !== this.getFocusedTargetInfo()?.hp
      || this.published.focusedTarget?.stability !== this.getFocusedTargetInfo()?.stability
      || (this.published.focusedTarget?.statusBadges.map(b => `${b.id}:${b.remainingSec}`).join(',') ?? '')
        !== (this.getFocusedTargetInfo()?.statusBadges.map(b => `${b.id}:${b.remainingSec}`).join(',') ?? '')
      || this.published.vitals.dashCooldownRemaining !== Math.ceil(wizard.dashCooldownRemaining * 10) / 10
      || this.published.hasActiveEncounter !== this.world.hasActiveEncounter
      || this.published.discoveredRooms.length !== this.world.discoveredRooms.length
      || vitals.guardBroken !== isGuardBroken(wizard)
      || vitals.maxMagic !== wizard.maxMagic || vitals.maxHp !== wizard.maxHp) {
      this.nearby = nearby
      this.publishLocation()
    }
  }

  private frame = (timestamp: number) => {
    const delta = this.lastFrame === null ? 0 : (timestamp - this.lastFrame) / 1000
    const simulationDelta = Math.max(0, timestamp - Math.max(this.lastFrame ?? timestamp, this.feedback.hitstopUntil)) / 1000
    this.lastFrame = timestamp
    if (this.syncExternalSnap()) {
      this.nearby = this.world.getNearbyInteractable()
      this.publishLocation()
    }
    const alpha = this.clock.advance(simulationDelta, this.tick)
    if (
      this.syncExternalSnap() ||
      this.published?.combatPower !== this.world.wizard.computedStats.combatPower ||
      (this.published?.lastPowerSurge?.id ?? null) !== (this.world.lastPowerSurge?.id ?? null) ||
      (this.published?.lastWandOfWandsCelebration?.id ?? null) !== (this.world.lastWandOfWandsCelebration?.id ?? null) ||
      (this.published?.subRegionName ?? null) !== (this.world.currentSubRegion?.name ?? null) ||
      (this.published?.isSitting ?? false) !== this.world.isSitting ||
      (this.published?.lastSurpriseCandy?.id ?? null) !== (this.world.lastSurpriseCandy?.id ?? null) ||
      (this.published?.trackedDestinationRoomId ?? null) !== this.world.trackedDestinationRoomId
    ) {
      this.nearby = this.world.getNearbyInteractable()
      this.publishLocation()
    }
    const zoom = interpolate(this.previousZoom, this.camera.zoom, alpha)
    const rawCameraPosition = interpolatePoint(this.previousCameraPosition, this.camera.position, alpha)
    const cameraPosition = clampCameraToRoom(
      rawCameraPosition,
      this.camera.viewport,
      zoom,
      this.world.currentRoom.size,
    )
    const { wizard } = this.world
    const wizardPosition = interpolatePoint(this.previousWizardPosition, wizard.position, alpha)
    const { ctx } = this
    const { width, height } = this.camera.viewport
    const timeSec = timestamp / 1000
    const activeBoss = this.world.currentRoomId === 'boss_sanctum' ? this.world.boss : null
    const particleIntensity = activeBoss && activeBoss.hp > 0 && activeBoss.enraged ? 1.65 : 1
    this.ambientParticles.update(delta, this.getCurrentRoomBounds(), particleIntensity)
    updateAmbientStudents(this.ambientStudents, delta, this.world.currentRoom, this.world.movingStaircase)
    if (this.roomFadeAlpha > 0) {
      this.roomFadeAlpha = Math.max(0, this.roomFadeAlpha - (delta * 0.75) / 0.22)
    }

    const dayNight = this.world.dayNightSnapshot
    const theme = getRoomVisualTheme(this.world.currentRoomId)

    ctx.save()
    ctx.imageSmoothingEnabled = false
    ctx.fillStyle = '#0b0e17'
    ctx.fillRect(0, 0, width, height)
    const events = this.world.consumeCombatEvents()
    for (const event of events) {
      this.audio.playCombatEvent(event)
    }
    this.feedback.update(events, timestamp, delta)
    this.feedback.shake(ctx)
    ctx.translate(Math.round(width / 2), Math.round(height / 2))
    ctx.scale(zoom, zoom)
    ctx.translate(-Math.round(cameraPosition.x), -Math.round(cameraPosition.y))
    renderRoom(ctx, this.world.currentRoom, zoom, this.nearby, this.world, {
      cameraPosition,
      viewport: this.camera.viewport,
      timeSec,
      dayNight,
      wizardPosition,
      trackedNextPortalId: this.world.getTrackedNavigationRoute()?.nextPortal?.id ?? null,
    })
    renderFloorLightBeams(ctx, this.roomDecor, timeSec)
    renderWallArchitecturalDetails(ctx, this.roomDecor, timeSec)
    if (this.world.currentRoomId === 'bruma_alta_valley') {
      const vpBounds = computeViewportBounds(cameraPosition, this.camera.viewport, zoom, 32)
      // CAMADA 4 — Y-Sorting Dinâmico (Jogador, NPCs ambientais, Estalajadeira Clara + Balcão e Mesas da Taverna)
      const ySorted: Array<{ sortY: number; draw: () => void }> = []
      for (const student of this.ambientStudents) {
        ySorted.push({
          sortY: student.y,
          draw: () => renderAmbientStudents(ctx, [student], timeSec),
        })
      }
      const claraProp = this.world.currentRoom.props.find(p => p.id === 'bruma_shop_cauldrons')
      if (claraProp && isRectVisible(vpBounds, claraProp.bounds.x - 32, claraProp.bounds.y - 16, claraProp.bounds.width + 48, claraProp.bounds.height + 32, 32)) {
        const isNearClara = this.nearby === claraProp
        ySorted.push({
          sortY: claraProp.bounds.y + claraProp.bounds.height - 6,
          draw: () => {
            if (isNearClara) {
              const { x, y, width: bw, height: bh } = claraProp.bounds
              const cx = x + bw / 2
              const cy = y + bh / 2
              ctx.save()
              const ring = ctx.createRadialGradient(cx, cy + bh * 0.25, 4, cx, cy + bh * 0.25, Math.max(bw, bh) * 0.72)
              ring.addColorStop(0, 'rgba(253, 224, 71, 0.28)')
              ring.addColorStop(1, 'rgba(253, 224, 71, 0)')
              ctx.fillStyle = ring
              ctx.beginPath()
              ctx.ellipse(cx, cy + bh * 0.25, bw * 0.72, bh * 0.52, 0, 0, Math.PI * 2)
              ctx.fill()
              ctx.restore()
            }
            renderTavernBarAndMerchant(ctx, claraProp.bounds, timeSec)
          },
        })
      }
      for (const tb of getTavern1fTables()) {
        if (!isRectVisible(vpBounds, tb.x, tb.y, tb.w, tb.h, 32)) continue
        ySorted.push({
          sortY: tb.y + tb.h - 10,
          draw: () => renderTavernTable25D(ctx, tb.x, tb.y, tb.w, tb.h, tb.variant, timeSec),
        })
      }
      const inCombatStance = this.world.rival !== null
      ySorted.push({
        sortY: wizardPosition.y,
        draw: () =>
          drawWizard(
            ctx,
            { ...wizard, position: wizardPosition },
            timestamp,
            this.wizardAnimSnapshot,
            this.world.isSitting,
            inCombatStance,
          ),
      })
      ySorted.sort((a, b) => a.sortY - b.sortY)
      for (const entry of ySorted) entry.draw()
      // OVERLAY SUPERIOR — Postes, Placas, Telhados (Roof-Fade) e Neve exclusivamente externa
      renderBrumaAltaOverlay(ctx, vpBounds, this.world.activeBuildingIds, timeSec)
    } else {
      renderAmbientStudents(ctx, this.ambientStudents, timeSec)
      this.bossRenderer.draw(ctx, activeBoss, events, timestamp)
      if (this.world.rival && this.world.currentRoomId === this.world.rival.roomId) drawRival(ctx, this.world.rival, timestamp)
      const inCombatStance =
        this.world.currentRoomId === 'dueling_club' ||
        this.world.currentRoomId === 'boss_sanctum' ||
        this.world.rival !== null
      drawWizard(
        ctx,
        { ...wizard, position: wizardPosition },
        timestamp,
        this.wizardAnimSnapshot,
        this.world.isSitting,
        inCombatStance,
      )
    }
    renderFloatingCandles(ctx, this.roomDecor, timeSec)
    this.sparks.draw(ctx, this.world.projectiles, events, timestamp, this.world.beamClash, wizard, this.world.pendingMeteorStrikes)

    const safeZoom = Math.max(0.25, zoom)
    const halfW = width / (2 * safeZoom) + 32
    const halfH = height / (2 * safeZoom) + 32
    renderAmbientParticles(
      ctx,
      this.ambientParticles.particles,
      this.ambientParticles.currentProfile,
      {
        left: cameraPosition.x - halfW,
        right: cameraPosition.x + halfW,
        top: cameraPosition.y - halfH,
        bottom: cameraPosition.y + halfH,
      },
    )
    const lights = collectRoomLightSources({
      roomId: this.world.currentRoomId,
      wizard: { ...wizard, position: wizardPosition },
      props: this.world.currentRoom.props,
      exits: this.world.currentRoom.portals,
      projectiles: this.world.projectiles,
      boss: activeBoss,
      timeSec,
      secretChestOpened: this.world.secretChestOpened,
      secretWallUnlocked: this.world.secretWallUnlocked,
      decor: this.roomDecor,
      artificialLightBoost: dayNight.artificialLightBoost,
      movingStaircase: this.world.movingStaircase,
    })
    renderDynamicLighting(ctx, lights)

    this.feedback.draw(ctx, timestamp)
    ctx.restore()
    if (dayNight.ambientOverlayAlpha > 0.005) {
      const overlayScale =
        theme.enclosureKind === 'windowed_interior' || theme.enclosureKind === 'subterranean_aquatic'
          ? 0.58
          : 1
      ctx.save()
      ctx.globalAlpha = Math.min(0.45, dayNight.ambientOverlayAlpha * overlayScale)
      ctx.fillStyle = dayNight.ambientOverlayColor
      ctx.fillRect(0, 0, width, height)
      ctx.restore()
    }
    renderScreenVignette(ctx, this.camera.viewport, this.ambientParticles.currentProfile.vignetteAlpha)
    if (timestamp < this.feedback.hitstopUntil) {
      ctx.save()
      ctx.globalAlpha = 0.18 * Math.min(1, (this.feedback.hitstopUntil - timestamp) / 50)
      ctx.fillStyle = '#ffe6a3'
      ctx.fillRect(0, 0, width, height)
      ctx.restore()
    }
    if (this.roomFadeAlpha > 0.001) {
      ctx.save()
      ctx.globalAlpha = this.roomFadeAlpha
      ctx.fillStyle = '#0a101d'
      ctx.fillRect(0, 0, width, height)
      ctx.restore()
    }

    if (delta > 0) {
      this.sampleTime += delta
      this.sampleFrames++
    }
    if (this.sampleTime >= 0.5) {
      this.onStats({ fps: Math.round(this.sampleFrames / this.sampleTime), zoom })
      this.sampleTime = 0
      this.sampleFrames = 0
    }
    this.frameId = requestAnimationFrame(this.frame)
  }
}
