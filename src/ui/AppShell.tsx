import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { gameAudio } from '../audio/ProceduralAudioEngine'
import { hydrateWorldFromSaveData, serializeWorldToSaveData } from '../core/persistence/SaveSystem'
import { cloneRelicGearState } from '../core/progression/RelicAndPowerSystem'
import { cloneWandState, normalizeWandState, WAND_CORE_CATALOG, WAND_RARITY_TIER_META, WAND_WOOD_CATALOG } from '../core/progression/WandSystem'
import { CASTLE_ROOMS } from '../core/world/CastleRooms'
import {
  clearLocalStorageSave,
  exportSaveAsJson,
  importSaveFromJson,
  loadWorldFromLocalStorage,
  saveWorldToLocalStorage,
} from '../storage/LocalSaveStorage'
import { classifyViewport } from '../core/version'
import {
  computeNextModalState,
  resolveModalShortcutFromKey,
  type HudModalId,
} from '../core/input/KeybindingsConfig'
import { CanvasShell } from '../render/CanvasShell'
import type { FrameStats, LocationInfo } from '../render/EngineRunner'
import { InputAccumulator } from '../core/input/InputAccumulator'
import { MobileTouchControls } from './controls/MobileTouchControls'
import { DesktopInputBinder } from './input/DesktopInputBinder'
import { WorldManager } from '../core/world/WorldManager'
import { InteractionOverlay } from './overlays/InteractionOverlay'
import { QuestsModal } from './screens/QuestsModal'
import { QuestInteractionModal } from './screens/QuestInteractionModal'
import {
  EXTRA_SIDEQUEST_CATALOG,
  INTERACTIVE_QUEST_CATALOG,
  formatQuestCountdown,
} from '../core/quests/QuestEngine'
import { SIDEQUEST_CATALOG } from '../core/quests/QuestCatalog'
import type { QuestId } from '../core/quests/QuestTypes'
import { RankedDuelPanel, RankedVictoryCard } from './screens/RankedDuelPanel'
import { AttributeTrainingModal } from './screens/AttributeTrainingModal'
import { WandWorkshopModal } from './screens/WandWorkshopModal'
import {
  ActiveComboTrialBanner,
  BossEncounterHud,
  BottomCombatDock,
  CastleTopRightDock,
  DuelingArenaBar,
  RoomEntryBanner,
  SecretTrialHud,
} from './hud/CombatHud'
import { VitalBarsWidget } from './hud/VitalBarsWidget'
import { PowerSurgeBanner } from './hud/PowerSurgeBanner'
import { TargetFocusFrame } from './hud/TargetFocusFrame'
import { RelicAndPowerModal } from './screens/RelicAndPowerModal'
import { ComboTrialsModal } from './screens/ComboTrialsModal'
import { RoomMinimap } from './hud/RoomMinimap'
import { SecretTrialPanel, SecretTrialVictoryCard } from './screens/SecretTrialPanel'
import { BossVictoryCard } from './screens/BossVictoryCard'
import { CastleMapModal } from './screens/CastleMapModal'
import { HearthTravelModal } from './screens/HearthTravelModal'
import { VillageShopModal } from './screens/VillageShopModal'
import { GrimoireModal } from './screens/GrimoireModal'
import { SaveManagerModal } from './screens/SaveManagerModal'
import { ShortcutsHelpModal } from './screens/ShortcutsHelpModal'
import { CharacterCreationModal } from './screens/CharacterCreationModal'
import { TitleOverlay, type SavedJourneySummary } from './screens/TitleOverlay'

function getActiveModalId(
  interaction: LocationInfo['interaction'] | null | undefined,
  saveModalOpen: boolean,
  shortcutsModalOpen: boolean,
  relicPowerModalOpen: boolean,
  mapModalOpen: boolean,
): HudModalId | null {
  if (mapModalOpen) return 'map'
  if (relicPowerModalOpen) return 'relic_power'
  if (saveModalOpen) return 'save'
  if (shortcutsModalOpen) return 'shortcuts_help'
  if (interaction?.type === 'panel') {
    switch (interaction.panelKind) {
      case 'attribute_training': return 'character'
      case 'wand_bench': return 'wand'
      case 'grimoire_lectern': return 'grimoire'
      case 'quest_board': return 'quests'
    }
  }
  return null
}

function subscribeViewport(onResize: () => void) {
  window.addEventListener('resize', onResize)
  return () => window.removeEventListener('resize', onResize)
}

function getViewportWidth() {
  return window.innerWidth
}

export function AppShell() {
  const viewportWidth = useSyncExternalStore(subscribeViewport, getViewportWidth)
  const profile = classifyViewport(viewportWidth)
  const compactMinimap = viewportWidth < 640
  const compactMobile = viewportWidth <= 768
  const [input] = useState(() => new InputAccumulator())
  const desktopBinderRef = useRef<DesktopInputBinder | null>(null)
  const [{ world, initialSavedSummary }] = useState(() => {
    const instance = new WorldManager('central_courtyard', Math.random)
    const saved = loadWorldFromLocalStorage()
    if (saved) {
      hydrateWorldFromSaveData(instance, saved)
      const summary: SavedJourneySummary = {
        roomName: CASTLE_ROOMS[saved.currentRoomId].name,
        combatPower: instance.wizard.computedStats.combatPower,
        savedAtIso: saved.savedAtIso,
        studentName: instance.wizard.appearance.studentName,
        houseId: instance.wizard.appearance.houseId,
      }
      return { world: instance, initialSavedSummary: summary }
    }
    return { world: instance, initialSavedSummary: null as SavedJourneySummary | null }
  })
  const [showTitleOverlay, setShowTitleOverlay] = useState(true)
  const [creationModalMode, setCreationModalMode] = useState<'new_journey' | 'customize' | null>(null)
  const [lastSavedAtIso, setLastSavedAtIso] = useState<string | null>(initialSavedSummary?.savedAtIso ?? null)
  const [saveModalOpen, setSaveModalOpen] = useState(false)
  const [shortcutsModalOpen, setShortcutsModalOpen] = useState(false)
  const [relicPowerModalOpen, setRelicPowerModalOpen] = useState(false)
  const [mapModalOpen, setMapModalOpen] = useState(false)
  const [relicModalRevision, setRelicModalRevision] = useState(0)
  const [wandModalRevision, setWandModalRevision] = useState(0)
  const [attrModalRevision, setAttrModalRevision] = useState(0)
  const [, setQuestRevision] = useState(0)
  const [, setShopRevision] = useState(0)
  const [supremeBannerText, setSupremeBannerText] = useState<string | null>(null)
  const [candyBanner, setCandyBanner] = useState<{ title: string; color: string } | null>(null)
  const [wardrobeBanner, setWardrobeBanner] = useState<string | null>(null)
  const lastCelebrationIdRef = useRef<number | null>(null)
  const lastCandyIdRef = useRef<number | null>(null)
  const lastWardrobeUnlockIdRef = useRef<number | null>(null)
  const [menuDrawerOpen, setMenuDrawerOpen] = useState(false)
  const [muted, setMuted] = useState(() => gameAudio.isMuted())
  const triggerAutoSave = useCallback(() => {
    const saved = saveWorldToLocalStorage(world)
    setLastSavedAtIso(saved.savedAtIso)
  }, [world])
  const connectInput = useCallback((canvas: HTMLCanvasElement) => {
    const desktop = new DesktopInputBinder(canvas, input)
    desktop.attach()
    desktopBinderRef.current = desktop
    return {
      consumeTick: desktop.consumeTick,
      detach: () => {
        if (desktopBinderRef.current === desktop) desktopBinderRef.current = null
        desktop.detach()
      },
    }
  }, [input])
  const [forceTouch, setForceTouch] = useState(false)
  const [, setStats] = useState<FrameStats | null>(null)
  const [location, setLocation] = useState<LocationInfo | null>(null)

  const clearAllInputs = useCallback(() => {
    desktopBinderRef.current?.reset()
    input.reset('desktop')
    input.reset('touch')
  }, [input])

  const activeModal = getActiveModalId(location?.interaction, saveModalOpen, shortcutsModalOpen, relicPowerModalOpen, mapModalOpen)

  const applyModalTransition = useCallback((nextModal: string | null) => {
    clearAllInputs()
    setMenuDrawerOpen(false)
    setSaveModalOpen(false)
    setShortcutsModalOpen(false)
    setRelicPowerModalOpen(false)
    setMapModalOpen(false)
    if (nextModal === null) {
      world.closeInteraction()
      world.closeQuestInteractionModal()
      return
    }
    gameAudio.playUiCue('button')
    switch (nextModal) {
      case 'character':
        world.openAttributeTraining()
        break
      case 'relic_power':
        world.closeInteraction()
        setRelicPowerModalOpen(true)
        break
      case 'wand':
        world.openWandWorkshop()
        break
      case 'grimoire':
        world.openGrimoire()
        break
      case 'map':
        world.closeInteraction()
        setMapModalOpen(true)
        break
      case 'quests':
        world.openQuestBoard()
        break
      case 'save':
        world.closeInteraction()
        setSaveModalOpen(true)
        break
      case 'shortcuts_help':
        world.closeInteraction()
        setShortcutsModalOpen(true)
        break
    }
  }, [clearAllInputs, world])

  const toggleHudModal = useCallback((modal: HudModalId) => {
    const next = activeModal === modal ? null : modal
    applyModalTransition(next)
  }, [activeModal, applyModalTransition])

  useEffect(() => {
    const celeb = location?.lastWandOfWandsCelebration
    if (!celeb || celeb.id === lastCelebrationIdRef.current) return
    if (Date.now() - celeb.timestampMs > 6500) return
    lastCelebrationIdRef.current = celeb.id
    setSupremeBannerText(celeb.message)
    gameAudio.playUiCue('quest_claim')
    const timer = window.setTimeout(() => setSupremeBannerText(null), 5800)
    return () => window.clearTimeout(timer)
  }, [location?.lastWandOfWandsCelebration?.id])

  useEffect(() => {
    const candy = location?.lastSurpriseCandy
    if (!candy || candy.id === lastCandyIdRef.current) return
    if (Date.now() - candy.timestampMs > 5000) return
    lastCandyIdRef.current = candy.id
    setCandyBanner({ title: `✦ Doce Surpresa: ${candy.effect.title}!`, color: candy.effect.color })
    const timer = window.setTimeout(() => setCandyBanner(null), 4200)
    return () => window.clearTimeout(timer)
  }, [location?.lastSurpriseCandy?.id])

  useEffect(() => {
    clearAllInputs()
  }, [location?.interaction, saveModalOpen, shortcutsModalOpen, relicPowerModalOpen, mapModalOpen, showTitleOverlay, creationModalMode, clearAllInputs])

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey || event.repeat) return
      if (showTitleOverlay || creationModalMode) return
      const target = event.target
      if (
        target instanceof Element &&
        (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT' || (target as HTMLElement).isContentEditable)
      ) {
        return
      }
      if (event.code === 'Tab' && !activeModal && !location?.interaction) {
        event.preventDefault()
        const nextDeck = world.grimoire.activeDeckId === 'deck_1' ? 'deck_2' : 'deck_1'
        world.selectSpellDeck(nextDeck)
        gameAudio.playUiCue('button')
        triggerAutoSave()
        return
      }
      if (event.code === 'KeyT' && !activeModal && !location?.interaction) {
        event.preventDefault()
        world.cycleNextDayPhase()
        gameAudio.playUiCue('button')
        return
      }
      const action = resolveModalShortcutFromKey(event.code)
      if (!action) return
      event.preventDefault()
      const next = computeNextModalState(activeModal, action)
      applyModalTransition(next)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [activeModal, applyModalTransition, creationModalMode, location?.interaction, showTitleOverlay, triggerAutoSave, world])

  const latestWardrobeUnlock = world.lastUnlockedWardrobeItem
  useEffect(() => {
    if (!latestWardrobeUnlock) return
    if (lastWardrobeUnlockIdRef.current === latestWardrobeUnlock.id) return
    if (Date.now() - latestWardrobeUnlock.timestampMs > 6000) return
    lastWardrobeUnlockIdRef.current = latestWardrobeUnlock.id
    setWardrobeBanner(latestWardrobeUnlock.itemName)
    const tid = window.setTimeout(() => setWardrobeBanner(null), 4500)
    return () => window.clearTimeout(tid)
  }, [latestWardrobeUnlock])

  const unlockAudio = useCallback(() => {
    gameAudio.unlockAudio()
  }, [])

  const hudHidden = activeModal !== null || location?.interaction?.type === 'panel' || world.activeQuestChoiceModal !== null

  const showTouchControls =
    !!location &&
    !hudHidden &&
    !showTitleOverlay &&
    !creationModalMode &&
    !saveModalOpen &&
    !shortcutsModalOpen &&
    !relicPowerModalOpen &&
    !location.interaction &&
    !location.rankedVictory &&
    !location.lastBossVictory &&
    !location.lastSecretTrialVictory &&
    (forceTouch || profile !== 'desktop')

  return (
    <main className="app-shell" onPointerDown={unlockAudio} onKeyDown={unlockAudio}>
      <div className="canvas-layer">
        <CanvasShell world={world} connectInput={connectInput} onStats={setStats} onLocation={setLocation} onAutoSave={triggerAutoSave} />
      </div>
      <div className="hud-layer">
        {showTouchControls && location && (
          <MobileTouchControls
            input={input}
            slots={location.spellSlots}
            comboReadySpells={location.comboReadySpells}
            magic={location.vitals.magic}
            specialCharge={location.vitals.specialCharge}
            equippedUltimate={location.equippedUltimate}
            clashActive={location.clashProgress !== null}
          />
        )}
        {!hudHidden && (
          <div className="hud-top-bar">
            {location && (
              <VitalBarsWidget
                appearance={location.appearance}
                combatPower={location.combatPower}
                powerBreakdown={location.powerBreakdown}
                coins={location.coins}
                runes={location.runes}
                patronos={location.patronos}
                vitals={location.vitals}
                activeBuffs={location.activeBuffs}
                comboTrialActive={location.comboTrials.activeTrialId !== null}
                onOpenPowerModal={() => toggleHudModal('relic_power')}
              />
            )}
            {location && (
              <TargetFocusFrame
                target={location.focusedTarget}
                currentRoomId={location.currentRoomId}
                duelingMode={location.duelingMode}
                rankedActive={world.rankedLadder.activeRank !== null}
                rivalPc={world.rival ? Math.round(world.rival.maxHp * 0.6 + world.rival.attack * 14 + world.rival.defense * 12) : undefined}
                telemetry={location.telemetry}
              />
            )}
            {location && (
              <CastleTopRightDock
                roomName={location.roomName}
                roomZoneLabel={location.roomZoneLabel}
                houseId={location.houseId}
                dayNight={location.dayNight}
                readyQuestCount={location.readyQuestCount}
                canUpgradeAnyAttribute={world.getAttributeTrainingSummary().previews1.some(p => p.canAffordAll)}
                wandWoodId={world.wizard.wand.woodId}
                wandCoreId={world.wizard.wand.coreId}
                wandOfWandsEquipped={world.wizard.wand.wandOfWandsEquipped}
                lastSavedAtIso={lastSavedAtIso}
                activeModal={activeModal}
                muted={muted}
                forceTouch={forceTouch}
                compactMobile={compactMobile}
                menuDrawerOpen={menuDrawerOpen}
                onToggleMenuDrawer={() => setMenuDrawerOpen(v => !v)}
                onToggleMute={() => {
                  const nextMuted = gameAudio.toggleMute()
                  setMuted(nextMuted)
                  if (!nextMuted) gameAudio.playUiCue('button')
                }}
                onToggleTouch={() => {
                  gameAudio.playUiCue('button')
                  setForceTouch(value => !value)
                }}
                onCycleDayPhase={() => {
                  world.cycleNextDayPhase()
                  gameAudio.playUiCue('button')
                }}
                onOpenModal={toggleHudModal}
                trackedQuest={(() => {
                  const tid = world.expandedQuests.trackedQuestId
                  if (!tid) return null
                  const temp = world.expandedQuests.temporaryQuests.find(q => q.instanceId === tid || q.templateId === tid)
                  if (temp) {
                    return {
                      title: temp.title,
                      objectiveText: temp.status === 'ready_to_claim' ? 'Pronta para resgatar!' : `${temp.progress}/${temp.target}`,
                      timerText: formatQuestCountdown(temp.remainingSec),
                      readyToClaim: temp.status === 'ready_to_claim',
                    }
                  }
                  const inter = INTERACTIVE_QUEST_CATALOG.find(q => q.id === tid)
                  if (inter) {
                    const p = world.expandedQuests.interactiveQuests[inter.id]
                    if (!p || p.status === 'claimed') return null
                    const step = inter.steps[Math.min(inter.steps.length - 1, p.currentStepIndex)]
                    return {
                      title: inter.title,
                      objectiveText:
                        p.status === 'ready_to_claim'
                          ? 'Pronta para resgatar!'
                          : p.awaitingChoice
                            ? 'Decisão pendente'
                            : step?.label ?? 'Explorar',
                      readyToClaim: p.status === 'ready_to_claim',
                    }
                  }
                  if (tid in world.questLog) {
                    const qid = tid as QuestId
                    const p = world.questLog[qid]
                    const def = SIDEQUEST_CATALOG[qid]
                    if (p.status === 'claimed') return null
                    return {
                      title: def.title,
                      objectiveText: p.status === 'ready_to_claim' ? 'Pronta para resgatar!' : `${p.currentCount}/${def.targetCount}`,
                      readyToClaim: p.status === 'ready_to_claim',
                    }
                  }
                  const extra = EXTRA_SIDEQUEST_CATALOG.find(q => q.id === tid)
                  if (extra) {
                    const p = world.expandedQuests.extraSidequests[extra.id]
                    if (!p || p.status === 'claimed') return null
                    return {
                      title: extra.title,
                      objectiveText: p.status === 'ready_to_claim' ? 'Pronta para resgatar!' : `${p.currentCount}/${extra.targetCount}`,
                      readyToClaim: p.status === 'ready_to_claim',
                    }
                  }
                  return null
                })()}
                minimap={
                  <div className="minimap-and-compass">
                    <RoomMinimap
                      world={world}
                      compact={compactMinimap}
                      roomName={location.roomName}
                    />
                    {location.trackedDestinationRoomId && location.trackedDestinationName && (
                      <div className="hud-route-compass" role="status" aria-live="polite">
                        <div className="hud-route-compass-text">
                          <span className="hud-route-dest">
                            ⚑ Destino: <strong>{location.trackedDestinationName}</strong>
                          </span>
                          {location.trackedNextHopName && (
                            <span className="hud-route-next">
                              Siga para: <strong>{location.trackedNextHopName}</strong>
                            </span>
                          )}
                        </div>
                        <button
                          type="button"
                          className="hud-route-clear-btn"
                          title="Remover rota marcada"
                          aria-label="Remover rota marcada"
                          onClick={() => {
                            gameAudio.playUiCue('button')
                            world.clearMapDestination()
                          }}
                        >
                          ×
                        </button>
                      </div>
                    )}
                  </div>
                }
              />
            )}
          </div>
        )}
        {location && (
          <PowerSurgeBanner surge={location.lastPowerSurge} />
        )}
        {supremeBannerText && (
          <div className="wand-supreme-celebration-banner" role="alert" aria-live="assertive">
            <span className="supreme-banner-star" aria-hidden="true">✦</span>
            <strong>{supremeBannerText}</strong>
            <span className="supreme-banner-star" aria-hidden="true">✦</span>
          </div>
        )}
        {candyBanner && (
          <div
            className="room-entry-banner"
            style={{ borderColor: candyBanner.color, color: candyBanner.color }}
            role="status"
            aria-live="polite"
          >
            <strong>{candyBanner.title}</strong>
          </div>
        )}
        {wardrobeBanner && (
          <div
            className="room-entry-banner"
            style={{ borderColor: '#fbbf24', color: '#fef08a' }}
            role="status"
            aria-live="polite"
          >
            <strong>✦ Novo Visual Desbloqueado: {wardrobeBanner} — Pressione [C] para vestir!</strong>
          </div>
        )}
        {!hudHidden && location && (
          <RoomEntryBanner
            roomId={location.currentRoomId}
            roomName={location.roomName}
            roomZoneLabel={location.roomZoneLabel}
          />
        )}
        {!hudHidden && location?.stairShiftNotice && (
          <div className="room-entry-banner" role="status" aria-live="polite">
            <strong>{location.stairShiftNotice}</strong>
          </div>
        )}
        {!hudHidden && location && world.currentRoomId === 'dueling_club' && (
          <DuelingArenaBar
            duelingMode={location.duelingMode}
            duelFinished={location.duelFinished}
            rankedActive={world.rankedLadder.activeRank !== null}
            rivalName={world.rival ? world.rival.name + ' · ' + world.rival.title : undefined}
            specialCharge={location.vitals.specialCharge}
            telemetry={location.telemetry}
            onMode={mode => {
              gameAudio.playUiCue('button')
              if (mode === 'rival' && world.rankedLadder.activeRank !== null) world.startRankedDuel(world.rankedLadder.activeRank)
              else world.setDuelingMode(mode)
            }}
            onRanking={() => { gameAudio.playUiCue('button'); world.openRankedLadder() }}
            onComboTrials={() => { gameAudio.playUiCue('button'); world.openComboTrials() }}
            onTrain={() => { gameAudio.playUiCue('upgrade'); world.fillTrainingSpecial() }}
          />
        )}
        {!hudHidden && location && !forceTouch && profile === 'desktop' && !showTitleOverlay && !creationModalMode && (
          <BottomCombatDock
            slots={location.spellSlots}
            comboReadySpells={location.comboReadySpells}
            magic={location.vitals.magic}
            specialCharge={location.vitals.specialCharge}
            dashCooldownRemaining={location.vitals.dashCooldownRemaining}
            equippedUltimate={location.equippedUltimate}
            activeDeckLabel={location.activeDeckId === 'deck_1' ? 'Deck I' : 'Deck II'}
            clashProgress={location.clashProgress}
            hudMode={location.hudMode}
            onSwitchDeck={() => {
              gameAudio.playUiCue('button')
              world.selectSpellDeck(location.activeDeckId === 'deck_1' ? 'deck_2' : 'deck_1')
              triggerAutoSave()
            }}
          />
        )}
        {location?.comboTrials.activeTrialId && (
          <ActiveComboTrialBanner
            progress={location.comboTrials}
            onCancel={() => {
              gameAudio.playUiCue('button')
              world.cancelComboTrial()
            }}
          />
        )}
        {location?.secretTrial.status === 'active' && <SecretTrialHud trial={location.secretTrial} hp={location.trialOpponentHp ?? 0}
          onAbandon={() => { input.reset('desktop'); input.reset('touch'); world.abandonSecretTrial() }} />}
        {location?.lastSecretTrialVictory && <SecretTrialVictoryCard summary={location.lastSecretTrialVictory}
          onRetry={() => { input.reset('desktop'); input.reset('touch'); world.startSecretTrial() }}
          onClose={() => world.dismissSecretTrialVictory()} />}
        {location?.bossRoom && !location.lastBossVictory && <BossEncounterHud boss={location.boss} defeated={location.vitals.hp <= 0}
          onStart={() => { input.reset('desktop'); input.reset('touch'); world.startBossEncounter() }}
          onReturn={() => { world.returnFromBoss(); triggerAutoSave() }} />}
        {location?.lastBossVictory && <BossVictoryCard summary={location.lastBossVictory}
          onRetry={() => { input.reset('desktop'); input.reset('touch'); world.startBossEncounter() }}
          onReturn={() => { world.returnFromBoss(); triggerAutoSave() }} />}
        {location?.rankedVictory && !location.interaction && <RankedVictoryCard summary={location.rankedVictory}
          onChallenge={rank => { input.reset('desktop'); input.reset('touch'); world.startRankedDuel(rank) }}
          onClose={() => world.dismissRankedVictory()} />}
        {location && activeModal !== 'wand' && activeModal !== 'character' && activeModal !== 'quests' && !world.activeQuestChoiceModal && <InteractionOverlay location={location} hidePrompt={hudHidden}
          training={location.interaction?.type === 'panel' && location.interaction.panelKind === 'combo_trials' ?
            <ComboTrialsModal
              progress={location.comboTrials}
              onStartTrial={trialId => {
                input.reset('desktop')
                input.reset('touch')
                gameAudio.playUiCue('upgrade')
                world.beginComboTrial(trialId)
              }}
              onClose={() => world.closeInteraction()}
            /> :
            location.interaction?.type === 'panel' && location.interaction.panelKind === 'grimoire_lectern' ?
            <GrimoireModal
              grimoire={world.grimoire}
              equippedUltimate={location.equippedUltimate}
              spellMastery={world.spellMastery}
              runes={location.runes}
              coins={location.coins}
              onSelectDeck={deckId => {
                gameAudio.playUiCue('button')
                world.selectSpellDeck(deckId)
                triggerAutoSave()
              }}
              onEquipSlot={(slotIndex, spellId) => {
                gameAudio.playUiCue('upgrade')
                world.equipSpellInGrimoireSlot(slotIndex, spellId)
                triggerAutoSave()
              }}
              onSelectUltimate={ultimateId => {
                gameAudio.playUiCue('upgrade')
                world.selectUltimate(ultimateId)
                triggerAutoSave()
              }}
              onUpgradeMastery={spellId => {
                if (world.upgradeSpellMasteryLevel(spellId)) {
                  gameAudio.playUiCue('upgrade')
                  triggerAutoSave()
                }
              }}
              onClose={() => world.closeInteraction()}
            /> :
            location.interaction?.type === 'panel' && location.interaction.panelKind === 'village_shop' ?
            <VillageShopModal
              shopId={location.interaction.shopId}
              coins={world.wallet.coins}
              patronos={world.wallet.patronos}
              onBuy={itemId => {
                const res = world.buyFromVillageShop(
                  (location.interaction as { shopId: import('../core/economy/VillageShopsSystem').VillageShopId }).shopId,
                  itemId,
                )
                if (res.ok) {
                  gameAudio.playUiCue(res.surpriseEffect ? 'quest_claim' : 'upgrade')
                  triggerAutoSave()
                  setShopRevision(r => r + 1)
                  return { ok: true, message: res.message }
                }
                return { ok: false, message: res.reason }
              }}
              onClose={() => world.closeInteraction()}
            /> :
            location.interaction?.type === 'panel' && location.interaction.panelKind === 'fast_travel_hearth' ?
            <HearthTravelModal
              currentRoomId={location.currentRoomId}
              discoveredRooms={location.discoveredRooms}
              hasActiveEncounter={location.hasActiveEncounter}
              playerHouseId={world.appearance.houseId}
              onTravel={roomId => {
                input.reset('desktop')
                input.reset('touch')
                if (world.fastTravelViaHearth(roomId).ok) triggerAutoSave()
              }}
              onClose={() => world.closeInteraction()}
            /> :
            location.interaction?.type === 'panel' && location.interaction.panelKind === 'secret_trial_altar' ?
            <SecretTrialPanel trial={world.secretTrial}
              onStart={() => { input.reset('desktop'); input.reset('touch'); world.startSecretTrial() }} onClose={() => world.closeInteraction()} /> :
            location.interaction?.type === 'panel' && location.interaction.panelKind === 'duel_ladder' ?
            <RankedDuelPanel ladder={world.rankedLadder} pc={location.combatPower} runes={location.runes}
              onChallenge={rank => { input.reset('desktop'); input.reset('touch'); world.startRankedDuel(rank) }} onClose={() => world.closeInteraction()} /> : undefined}
          onInteract={() => input.triggerInteract()} onClose={() => world.closeInteraction()} />}
        {activeModal === 'quests' && location && (
          <QuestsModal
            questLog={world.questLog}
            expandedQuests={world.expandedQuests}
            bonuses={world.wizard.statSources.questBonuses}
            secretTrial={world.secretTrial}
            highRiskContracts={world.highRiskContracts}
            coins={world.wallet.coins}
            onClaim={questId => {
              const res = world.claimAnyQuest(questId)
              if (res.ok) {
                gameAudio.playUiCue('quest_claim')
                triggerAutoSave()
                setQuestRevision(r => r + 1)
              }
            }}
            onRerollTemp={slotIndex => {
              const res = world.rerollTemporaryQuestSlot(slotIndex)
              if (res.ok) {
                gameAudio.playUiCue('button')
                triggerAutoSave()
                setQuestRevision(r => r + 1)
              }
            }}
            onTrack={questId => {
              gameAudio.playUiCue('button')
              world.setTrackedQuest(questId)
              triggerAutoSave()
              setQuestRevision(r => r + 1)
            }}
            onRoute={questId => {
              gameAudio.playUiCue('button')
              world.routeToQuestRoom(questId)
              triggerAutoSave()
              setQuestRevision(r => r + 1)
            }}
            onClose={() => world.closeInteraction()}
          />
        )}
        {world.activeQuestChoiceModal && (
          <QuestInteractionModal
            modal={world.activeQuestChoiceModal}
            onSelectChoice={choiceId => {
              const res = world.resolveActiveQuestChoice(choiceId)
              if (res.ok) {
                gameAudio.playUiCue('quest_claim')
                triggerAutoSave()
                setQuestRevision(r => r + 1)
              }
            }}
            onClose={() => {
              gameAudio.playUiCue('button')
              world.closeQuestInteractionModal()
              setQuestRevision(r => r + 1)
            }}
          />
        )}
        {activeModal === 'character' && location && (() => {
          const trainingSummary = world.getAttributeTrainingSummary()
          return (
            <AttributeTrainingModal
              revision={attrModalRevision}
              appearance={world.appearance}
              combatPower={world.wizard.computedStats.combatPower}
              coins={world.wallet.coins}
              patronos={world.wallet.patronos}
              summary={{
                archetype: trainingSummary.archetype,
                unlockedMilestonesCount: trainingSummary.milestoneSummary.unlockedCount,
                totalInvestedCoins: trainingSummary.totalInvestedCoins,
                resetCoinsFee: trainingSummary.resetCoinsFee,
                previews1: trainingSummary.previews1,
                previews5: trainingSummary.previews5,
              }}
              wardrobe={world.wizard.wardrobe}
              transmog={world.wizard.transmog}
              wand={world.wizard.wand}
              onToggleTransmogHidden={(slot, hidden) => {
                if (hidden) world.hideTransmogSlot(slot)
                else world.showTransmogSlot(slot)
                gameAudio.playUiCue('button')
                triggerAutoSave()
                setAttrModalRevision(r => r + 1)
              }}
              onUpdateWardrobeBase={partial => {
                const res = world.updateWizardBaseAppearance(partial)
                if (res.ok) {
                  gameAudio.playUiCue('button')
                  triggerAutoSave()
                  setAttrModalRevision(r => r + 1)
                }
                return res
              }}
              onEquipWardrobeItem={(slot, itemId) => {
                const res = world.equipWardrobePiece(slot, itemId)
                if (res.ok) {
                  gameAudio.playUiCue('upgrade')
                  triggerAutoSave()
                  setAttrModalRevision(r => r + 1)
                }
                return res
              }}
              onTrain={(attr, steps) => {
                const res = world.trainAttribute(attr, steps)
                if (res.ok) {
                  gameAudio.playUiCue(res.unlockedMilestones.length > 0 ? 'quest_claim' : 'upgrade')
                  triggerAutoSave()
                  setAttrModalRevision(r => r + 1)
                  const unlockedTitle =
                    res.unlockedMilestones.length > 0
                      ? res.unlockedMilestones[res.unlockedMilestones.length - 1].title
                      : undefined
                  return {
                    ok: true,
                    pcDelta: res.pcDelta,
                    unlockedMilestoneTitle: unlockedTitle,
                    message: unlockedTitle
                      ? `✦ Marco Desbloqueado: ${unlockedTitle}! (+${res.levelsGained} Nv · +${res.pcDelta} PC)`
                      : `Treinado +${res.levelsGained} Nv (Nv. ${res.newLevel}) · +${res.pcDelta} PC!`,
                  }
                }
                return { ok: false, message: res.reason }
              }}
              onReset={currency => {
                const res = world.resetAttributes(currency)
                if (res.ok) {
                  gameAudio.playUiCue('quest_claim')
                  triggerAutoSave()
                  setAttrModalRevision(r => r + 1)
                  return {
                    ok: true,
                    message: `Build redistribuída! ${res.refundedCoins} Moedas reembolsadas.`,
                  }
                }
                return { ok: false, message: res.reason }
              }}
              onClose={() => {
                clearAllInputs()
                world.closeInteraction()
              }}
            />
          )
        })()}
        {activeModal === 'wand' && location && (
          <WandWorkshopModal
            revision={wandModalRevision}
            wand={normalizeWandState(cloneWandState(world.wizard.wand))}
            totalCombatPower={world.wizard.computedStats.combatPower}
            coins={world.wallet.coins}
            refineMaterials={world.wallet.refineMaterials}
            patronos={world.wallet.patronos}
            highestUnlockedDuelRank={world.rankedLadder.highestUnlockedRank}
            onSummonAstralChest={count => {
              const res = world.summonWandOfWandsChest(count)
              if (res.ok) {
                gameAudio.playUiCue(res.wonFullWand || res.totalFragmentsGained > 0 ? 'quest_claim' : 'upgrade')
                triggerAutoSave()
                setWandModalRevision(r => r + 1)
                return {
                  ok: true,
                  rolls: res.rolls,
                  message: res.wonFullWand
                    ? '✦ MILAGRE ARCANA! Você obteve a Varinha das Varinhas completa!'
                    : res.totalFragmentsGained > 0
                      ? `✦ Baú Astral concedeu +${res.totalFragmentsGained} Fragmentos da Varinha das Varinhas!`
                      : `Baú Astral (${count}x) aberto: +${res.coinsGained} Moedas, +${res.materialsGained} Refino, +${res.gemsGained} Gemas.`,
                }
              }
              return { ok: false, message: res.reason }
            }}
            onForgeWandOfWands={() => {
              const res = world.forgeWandOfWandsRelic()
              if (res.ok) {
                gameAudio.playUiCue('quest_claim')
                triggerAutoSave()
                setWandModalRevision(r => r + 1)
                return { ok: true, message: '✦ A Varinha das Varinhas foi forjada e equipada!' }
              }
              return { ok: false, message: res.reason }
            }}
            onToggleWandOfWandsEquip={() => {
              const res = world.toggleWandOfWandsEquipped()
              if (res.ok) {
                gameAudio.playUiCue('upgrade')
                triggerAutoSave()
                setWandModalRevision(r => r + 1)
                return {
                  ok: true,
                  message: res.equipped
                    ? '✦ Varinha das Varinhas equipada (Eco do Destino ativo)!'
                    : 'Varinha pessoal restaurada.',
                }
              }
              return { ok: false, message: res.reason }
            }}
            onRefine={steps => {
              const res = world.refineWand(steps)
              if (res.ok) {
                gameAudio.playUiCue('upgrade')
                triggerAutoSave()
                setWandModalRevision(r => r + 1)
                return {
                  ok: true,
                  message: `Varinha refinada +${res.levelsGained} (agora Nv. ${res.newLevel})${res.hitRarityCap ? ' · Pronto para Despertar!' : '!'}`,
                }
              }
              return { ok: false, message: res.reason }
            }}
            onAwaken={usePatronos => {
              const res = world.awakenWand(usePatronos)
              if (res.ok) {
                gameAudio.playUiCue('quest_claim')
                triggerAutoSave()
                setWandModalRevision(r => r + 1)
                return {
                  ok: true,
                  message: `Despertar concluído! Varinha elevada para ${WAND_RARITY_TIER_META[res.newTier].name} (Nv. ${res.newLevel})!`,
                }
              }
              return { ok: false, message: res.reason }
            }}
            onForgeBlueprint={(woodId, coreId, currency) => {
              const res = world.forgeWandBlueprint(woodId, coreId, currency)
              if (res.ok) {
                gameAudio.playUiCue(res.unlockedNew ? 'quest_claim' : 'button')
                triggerAutoSave()
                setWandModalRevision(r => r + 1)
                const label = `${WAND_WOOD_CATALOG[woodId].name} & ${WAND_CORE_CATALOG[coreId].name}`
                return {
                  ok: true,
                  message: res.unlockedNew ? `Nova varinha forjada: ${label}!` : `Varinha equipada: ${label}.`,
                }
              }
              return { ok: false, message: res.reason }
            }}
            onCompleteCeremony={answers => {
              const res = world.completeWandCeremony(answers)
              gameAudio.playUiCue('quest_claim')
              triggerAutoSave()
              setWandModalRevision(r => r + 1)
              return {
                blueprint: res.blueprint,
                message: `${res.blueprint.affinityTitle} despertada (+15% PC da Varinha)!`,
              }
            }}
            onClose={() => {
              clearAllInputs()
              world.closeInteraction()
            }}
          />
        )}
        {mapModalOpen && location && (
          <CastleMapModal
            currentRoomId={location.currentRoomId}
            discoveredRooms={location.discoveredRooms}
            trackedDestinationRoomId={location.trackedDestinationRoomId}
            playerHouseId={world.appearance.houseId}
            readyQuestCount={location.readyQuestCount}
            secretWallUnlocked={location.secretWallUnlocked}
            onSetDestination={roomId => {
              gameAudio.playUiCue('button')
              world.setMapDestination(roomId)
            }}
            onClose={() => {
              clearAllInputs()
              setMapModalOpen(false)
            }}
          />
        )}
        {relicPowerModalOpen && location && (
          <RelicAndPowerModal
            revision={relicModalRevision}
            appearance={world.appearance}
            equippedWand={world.wizard.equippedWand}
            wandPrimaryColor={world.wizard.wandVisualTheme.primaryColor}
            relicGear={cloneRelicGearState(world.relicGear)}
            breakdown={world.getCombatPowerBreakdown()}
            coins={world.wallet.coins}
            refineMaterials={world.wallet.refineMaterials}
            patronos={world.wallet.patronos}
            onEnhanceSlot={slotId => {
              const res = world.enhanceEquippedItem(slotId)
              if (res.ok) {
                gameAudio.playUiCue('upgrade')
                triggerAutoSave()
                setRelicModalRevision(r => r + 1)
                return { ok: true, message: `${res.item.name} aprimorado para +${res.item.enhanceLevel}!` }
              }
              return { ok: false, message: res.reason }
            }}
            onEquipItem={itemUid => {
              const res = world.equipInventoryItem(itemUid)
              if (res.ok) {
                gameAudio.playUiCue('upgrade')
                triggerAutoSave()
                setRelicModalRevision(r => r + 1)
                return {
                  ok: true,
                  slotIndex: res.slotIndex,
                  previousUid: res.previous?.uid ?? null,
                  message: `${res.equipped.name} equipado!`,
                }
              }
              return { ok: false, message: res.reason }
            }}
            onEquipFromSlot={(fromIndex, targetSlot) => {
              const res = world.equipFromInventorySlot(fromIndex, targetSlot)
              if (res.ok) {
                gameAudio.playUiCue('upgrade')
                triggerAutoSave()
                setRelicModalRevision(r => r + 1)
                return {
                  ok: true,
                  slotIndex: res.slotIndex,
                  previousUid: res.previous?.uid ?? null,
                  equippedSlot: res.equipped.slot,
                  message: `${res.equipped.name} equipado!`,
                }
              }
              return { ok: false, message: res.reason }
            }}
            onMoveInventorySlot={(fromIndex, toIndex) => {
              const res = world.moveInventorySlot(fromIndex, toIndex)
              if (res.ok) {
                gameAudio.playUiCue('button')
                triggerAutoSave()
                setRelicModalRevision(r => r + 1)
                return { ok: true }
              }
              return { ok: false, message: res.reason }
            }}
            onUnequipSlot={(slotId, targetIndex) => {
              const res = world.unequipToInventorySlot(slotId, targetIndex)
              if (res.ok) {
                gameAudio.playUiCue(res.swappedEquipped ? 'upgrade' : 'button')
                triggerAutoSave()
                setRelicModalRevision(r => r + 1)
                return {
                  ok: true,
                  slotIndex: res.slotIndex,
                  message: res.swappedEquipped
                    ? `${res.swappedEquipped.name} equipado e ${res.removed.name} guardado no inventário.`
                    : `${res.removed.name} guardado no inventário.`,
                }
              }
              return { ok: false, message: res.reason }
            }}
            onDismantleItem={itemUid => {
              const res = world.dismantleInventoryItem(itemUid)
              if (res.ok) {
                gameAudio.playUiCue('button')
                triggerAutoSave()
                setRelicModalRevision(r => r + 1)
                return {
                  ok: true,
                  message: `${res.dismantledName} desmantelado: +${res.gainedCoins} Moedas e +${res.gainedMaterials} Refino.`,
                }
              }
              return { ok: false, message: res.reason }
            }}
            onSummonEquipment={currency => {
              const res = world.summonArcaneEquipment(currency)
              if (res.ok) {
                gameAudio.playUiCue('quest_claim')
                triggerAutoSave()
                setRelicModalRevision(r => r + 1)
                return {
                  ok: true,
                  itemUid: res.item.uid,
                  slotIndex: res.slotIndex,
                  message: `Você forjou ${res.item.name} (${res.item.rarity.toUpperCase()})!`,
                }
              }
              return { ok: false, message: res.reason }
            }}
            onUnlockNextPage={() => {
              const res = world.unlockNextInventoryPage()
              if (res.ok) {
                gameAudio.playUiCue('quest_claim')
                triggerAutoSave()
                setRelicModalRevision(r => r + 1)
                return {
                  ok: true,
                  message: `Página ${res.newUnlockedPages} desbloqueada (+16 slots)!`,
                }
              }
              return { ok: false, message: res.reason }
            }}
            onAddPatronos={(amount, reason) => {
              world.addPatronos(amount, reason)
              gameAudio.playUiCue('quest_claim')
              triggerAutoSave()
              setRelicModalRevision(r => r + 1)
            }}
            onSocketGem={(slotId, type, tier) => {
              if (world.socketGem(slotId, type, tier)) {
                gameAudio.playUiCue('upgrade')
                triggerAutoSave()
                setRelicModalRevision(r => r + 1)
              }
            }}
            onUnsocketGem={slotId => {
              if (world.unsocketGem(slotId)) {
                gameAudio.playUiCue('button')
                triggerAutoSave()
                setRelicModalRevision(r => r + 1)
              }
            }}
            onFuseGems={(type, tier) => {
              if (world.fuseGems(type, tier)) {
                gameAudio.playUiCue('quest_claim')
                triggerAutoSave()
                setRelicModalRevision(r => r + 1)
              }
            }}
            onNavigateModal={modal => applyModalTransition(modal)}
            onClose={() => {
              clearAllInputs()
              setRelicPowerModalOpen(false)
            }}
          />
        )}
        {shortcutsModalOpen && (
          <ShortcutsHelpModal
            onClose={() => {
              clearAllInputs()
              setShortcutsModalOpen(false)
            }}
          />
        )}
        {saveModalOpen && location && (
          <SaveManagerModal
            savedAtIso={lastSavedAtIso}
            roomName={location.roomName}
            combatPower={location.combatPower}
            onSaveNow={triggerAutoSave}
            onExportJson={() => exportSaveAsJson(world)}
            onImportJson={raw => {
              const result = importSaveFromJson(raw, world)
              if (result.ok) {
                setLastSavedAtIso(loadWorldFromLocalStorage()?.savedAtIso ?? new Date().toISOString())
              }
              return result
            }}
            onOpenCharacterCreation={() => {
              gameAudio.playUiCue('button')
              setSaveModalOpen(false)
              setCreationModalMode('customize')
            }}
            onResetProgress={() => {
              clearLocalStorageSave()
              const fresh = serializeWorldToSaveData(
                new WorldManager('central_courtyard', Math.random),
                new Date().toISOString(),
              )
              hydrateWorldFromSaveData(world, fresh)
              setLastSavedAtIso(null)
            }}
            onClose={() => {
              clearAllInputs()
              setSaveModalOpen(false)
            }}
          />
        )}
        {showTitleOverlay && (
          <TitleOverlay
            savedSummary={initialSavedSummary}
            onContinue={() => {
              gameAudio.unlockAudio()
              gameAudio.playUiCue('button')
              clearAllInputs()
              setShowTitleOverlay(false)
            }}
            onNewJourney={() => {
              gameAudio.unlockAudio()
              gameAudio.playUiCue('button')
              clearAllInputs()
              setShowTitleOverlay(false)
              setCreationModalMode('new_journey')
            }}
          />
        )}
        {creationModalMode && (
          <CharacterCreationModal
            initialAppearance={world.appearance}
            wandPrimaryColor={world.wizard.wandVisualTheme.primaryColor}
            onComplete={appearance => {
              gameAudio.playUiCue('quest_claim')
              if (creationModalMode === 'new_journey' && initialSavedSummary) {
                clearLocalStorageSave()
                const fresh = serializeWorldToSaveData(
                  new WorldManager('central_courtyard', Math.random),
                  new Date().toISOString(),
                )
                hydrateWorldFromSaveData(world, fresh)
              }
              world.applyCharacterProfile(appearance)
              triggerAutoSave()
              clearAllInputs()
              setCreationModalMode(null)
            }}
            onCancel={
              creationModalMode === 'customize'
                ? () => {
                    clearAllInputs()
                    setCreationModalMode(null)
                  }
                : undefined
            }
          />
        )}
      </div>
    </main>
  )
}
