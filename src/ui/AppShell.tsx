import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { gameAudio } from '../audio/ProceduralAudioEngine'
import { hydrateWorldFromSaveData, serializeWorldToSaveData } from '../core/persistence/SaveSystem'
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
import { QuestBoardPanel } from './screens/QuestBoardPanel'
import { RankedDuelPanel, RankedVictoryCard } from './screens/RankedDuelPanel'
import { AttributeTrainingPanel } from './screens/AttributeTrainingPanel'
import { WandWorkshopPanel } from './screens/WandWorkshopPanel'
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
import { TargetFocusFrame } from './hud/TargetFocusFrame'
import { ComboTrialsModal } from './screens/ComboTrialsModal'
import { RoomMinimap } from './hud/RoomMinimap'
import { SecretTrialPanel, SecretTrialVictoryCard } from './screens/SecretTrialPanel'
import { BossVictoryCard } from './screens/BossVictoryCard'
import { FastTravelModal } from './screens/FastTravelModal'
import { GrimoireModal } from './screens/GrimoireModal'
import { SaveManagerModal } from './screens/SaveManagerModal'
import { ShortcutsHelpModal } from './screens/ShortcutsHelpModal'
import { CharacterCreationModal } from './screens/CharacterCreationModal'
import { TitleOverlay, type SavedJourneySummary } from './screens/TitleOverlay'

function getActiveModalId(
  interaction: LocationInfo['interaction'] | null | undefined,
  saveModalOpen: boolean,
  shortcutsModalOpen: boolean,
): HudModalId | null {
  if (saveModalOpen) return 'save'
  if (shortcutsModalOpen) return 'shortcuts_help'
  if (interaction?.type === 'panel') {
    switch (interaction.panelKind) {
      case 'attribute_training': return 'character'
      case 'wand_bench': return 'wand'
      case 'grimoire_lectern': return 'grimoire'
      case 'fast_travel_hearth': return 'map'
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

  const activeModal = getActiveModalId(location?.interaction, saveModalOpen, shortcutsModalOpen)

  const applyModalTransition = useCallback((nextModal: string | null) => {
    clearAllInputs()
    setMenuDrawerOpen(false)
    setSaveModalOpen(false)
    setShortcutsModalOpen(false)
    if (nextModal === null) {
      world.closeInteraction()
      return
    }
    gameAudio.playUiCue('button')
    switch (nextModal) {
      case 'character':
        world.openAttributeTraining()
        break
      case 'wand':
        world.openWandWorkshop()
        break
      case 'grimoire':
        world.openGrimoire()
        break
      case 'map':
        world.openFastTravel()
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
    clearAllInputs()
  }, [location?.interaction, saveModalOpen, shortcutsModalOpen, showTitleOverlay, creationModalMode, clearAllInputs])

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

  const unlockAudio = useCallback(() => {
    gameAudio.unlockAudio()
  }, [])

  const showTouchControls =
    !!location &&
    !showTitleOverlay &&
    !creationModalMode &&
    !saveModalOpen &&
    !shortcutsModalOpen &&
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
        <div className="hud-top-bar">
          {location && (
            <VitalBarsWidget
              studentName={location.studentName}
              houseId={location.houseId}
              combatPower={location.combatPower}
              coins={location.coins}
              runes={location.runes}
              vitals={location.vitals}
              activeBuffs={location.activeBuffs}
              comboTrialActive={location.comboTrials.activeTrialId !== null}
            />
          )}
          {location && (
            <TargetFocusFrame target={location.focusedTarget} />
          )}
          {location && (
            <CastleTopRightDock
              roomName={location.roomName}
              roomZoneLabel={location.roomZoneLabel}
              houseId={location.houseId}
              dayNight={location.dayNight}
              readyQuestCount={location.readyQuestCount}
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
              minimap={
                <RoomMinimap
                  world={world}
                  compact={compactMinimap}
                  roomName={location.roomName}
                />
              }
            />
          )}
        </div>
        {location && (
          <RoomEntryBanner
            roomId={location.currentRoomId}
            roomName={location.roomName}
            roomZoneLabel={location.roomZoneLabel}
          />
        )}
        {location?.stairShiftNotice && (
          <div className="room-entry-banner" role="status" aria-live="polite">
            <strong>{location.stairShiftNotice}</strong>
          </div>
        )}
        {location && world.currentRoomId === 'dueling_club' && (
          <DuelingArenaBar
            duelingMode={location.duelingMode}
            duelFinished={location.duelFinished}
            rankedActive={world.rankedLadder.activeRank !== null}
            rivalName={world.rival ? world.rival.name + ' · ' + world.rival.title : undefined}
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
        {location && !forceTouch && profile === 'desktop' && !showTitleOverlay && !creationModalMode && (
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
        {location && <InteractionOverlay location={location}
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
            location.interaction?.type === 'panel' && location.interaction.panelKind === 'fast_travel_hearth' ?
            <FastTravelModal
              currentRoomId={location.currentRoomId}
              discoveredRooms={location.discoveredRooms}
              hasActiveEncounter={location.hasActiveEncounter}
              playerHouseId={world.appearance.houseId}
              onTravel={roomId => {
                input.reset('desktop')
                input.reset('touch')
                if (world.fastTravelToRoom(roomId)) triggerAutoSave()
              }}
              onClose={() => world.closeInteraction()}
            /> :
            location.interaction?.type === 'panel' && location.interaction.panelKind === 'secret_trial_altar' ?
            <SecretTrialPanel trial={world.secretTrial}
              onStart={() => { input.reset('desktop'); input.reset('touch'); world.startSecretTrial() }} onClose={() => world.closeInteraction()} /> :
            location.interaction?.type === 'panel' && location.interaction.panelKind === 'duel_ladder' ?
            <RankedDuelPanel ladder={world.rankedLadder} pc={location.combatPower} runes={location.runes}
              onChallenge={rank => { input.reset('desktop'); input.reset('touch'); world.startRankedDuel(rank) }} onClose={() => world.closeInteraction()} /> :
            location.interaction?.type === 'panel' && location.interaction.panelKind === 'quest_board' ?
            <QuestBoardPanel log={world.questLog} bonuses={world.wizard.statSources.questBonuses} secretTrial={world.secretTrial}
              onClaim={id => {
                if (world.claimSidequest(id).success) {
                  gameAudio.playUiCue('quest_claim')
                  triggerAutoSave()
                }
              }} onClose={() => world.closeInteraction()} /> :
            location.interaction?.type === 'panel' && location.interaction.panelKind === 'attribute_training' ?
            <AttributeTrainingPanel coins={location.coins} combatPower={location.combatPower} previews={world.getAttributeUpgradePreviews()}
              onUpgrade={attr => {
                if (world.upgradeWizardAttribute(attr)) {
                  gameAudio.playUiCue('upgrade')
                  triggerAutoSave()
                }
              }} onClose={() => world.closeInteraction()} /> :
            location.interaction?.type === 'panel' && location.interaction.panelKind === 'wand_bench' ?
              <WandWorkshopPanel equipped={world.wizard.equippedWand} inventory={world.wandInventory} pc={location.combatPower} resources={location}
                onTransfer={(source, target) => {
                  const ok = world.transferWandPartRefinement(source, target)
                  if (ok) {
                    gameAudio.playUiCue('upgrade')
                    triggerAutoSave()
                  }
                  return ok
                }}
                onCraft={id => {
                  const ok = world.craftRecipe(id)
                  if (ok) {
                    gameAudio.playUiCue('upgrade')
                    triggerAutoSave()
                  }
                  return ok
                }}
                onRefine={slot => {
                  if (world.refineEquippedWandPart(slot)) {
                    gameAudio.playUiCue('upgrade')
                    triggerAutoSave()
                  }
                }}
                onAwaken={slot => {
                  if (world.awakenEquippedWandPart(slot)) {
                    gameAudio.playUiCue('upgrade')
                    triggerAutoSave()
                  }
                }}
                preview={part => world.previewWandPart(part)}
                onEquip={id => {
                  if (world.equipWandPart(id)) {
                    gameAudio.playUiCue('button')
                    triggerAutoSave()
                  }
                }}
                onClose={() => world.closeInteraction()} /> : undefined}
          onInteract={() => input.triggerInteract()} onClose={() => world.closeInteraction()} />}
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
