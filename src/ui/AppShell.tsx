import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { gameAudio } from '../audio/ProceduralAudioEngine'
import { computeAdaptiveZoom } from '../core/engine/Camera2D'
import { hydrateWorldFromSaveData, serializeWorldToSaveData } from '../core/persistence/SaveSystem'
import { CASTLE_ROOMS } from '../core/world/CastleRooms'
import {
  clearLocalStorageSave,
  exportSaveAsJson,
  importSaveFromJson,
  loadWorldFromLocalStorage,
  saveWorldToLocalStorage,
} from '../storage/LocalSaveStorage'
import { classifyViewport, ENGINE_VERSION } from '../core/version'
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
import { BossEncounterHud, CombatHud, HudHeader, SecretTrialHud } from './hud/CombatHud'
import { RoomMinimap } from './hud/RoomMinimap'
import { SecretTrialPanel, SecretTrialVictoryCard } from './screens/SecretTrialPanel'
import { BossVictoryCard } from './screens/BossVictoryCard'
import { FastTravelModal } from './screens/FastTravelModal'
import { SaveManagerModal } from './screens/SaveManagerModal'
import { TitleOverlay, type SavedJourneySummary } from './screens/TitleOverlay'
import { SPELL_LOADOUT_PRESETS } from '../core/combat/Spells'

const profileLabels = { mobile: 'Mobile', tablet: 'Tablet', desktop: 'Desktop' }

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
      }
      return { world: instance, initialSavedSummary: summary }
    }
    return { world: instance, initialSavedSummary: null as SavedJourneySummary | null }
  })
  const [showTitleOverlay, setShowTitleOverlay] = useState(true)
  const [lastSavedAtIso, setLastSavedAtIso] = useState<string | null>(initialSavedSummary?.savedAtIso ?? null)
  const [saveModalOpen, setSaveModalOpen] = useState(false)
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
  const [stats, setStats] = useState<FrameStats | null>(null)
  const [location, setLocation] = useState<LocationInfo | null>(null)
  const zoom = stats?.zoom ?? computeAdaptiveZoom({ width: viewportWidth, height: window.innerHeight })

  const clearAllInputs = useCallback(() => {
    desktopBinderRef.current?.reset()
    input.reset('desktop')
    input.reset('touch')
  }, [input])

  useEffect(() => {
    clearAllInputs()
  }, [location?.interaction, saveModalOpen, showTitleOverlay, clearAllInputs])

  const unlockAudio = useCallback(() => {
    gameAudio.unlockAudio()
  }, [])

  return (
    <main className="app-shell" onPointerDown={unlockAudio} onKeyDown={unlockAudio}>
      <div className="canvas-layer">
        <CanvasShell world={world} connectInput={connectInput} onStats={setStats} onLocation={setLocation} onAutoSave={triggerAutoSave} />
      </div>
      <div className="hud-layer">
        {location && !showTitleOverlay && !saveModalOpen && !location.interaction && !location.rankedVictory && !location.lastBossVictory && !location.lastSecretTrialVictory && (forceTouch || profile !== 'desktop') && <MobileTouchControls input={input}
          slots={location.spellSlots} magic={location.vitals.magic} specialCharge={location.vitals.specialCharge}
          clashActive={location.clashProgress !== null} />}
        <HudHeader
          roomName={location?.roomName ?? world.currentRoom.name}
          combatPower={location?.combatPower ?? world.wizard.computedStats.combatPower}
          coins={location?.coins ?? 0}
          runes={location?.runes ?? 0}
          readyQuestCount={location?.readyQuestCount ?? 0}
          muted={muted}
          forceTouch={forceTouch}
          statusMeta={`v${ENGINE_VERSION} · ${profileLabels[profile]} · ${stats?.fps ?? '—'} FPS · ${zoom.toFixed(2)}x`}
          onToggleMute={() => {
            const nextMuted = gameAudio.toggleMute()
            setMuted(nextMuted)
            if (!nextMuted) gameAudio.playUiCue('button')
          }}
          onToggleTouch={() => {
            gameAudio.playUiCue('button')
            setForceTouch(value => !value)
          }}
          onOpenAttributes={() => {
            gameAudio.playUiCue('button')
            world.openAttributeTraining()
          }}
          onOpenWand={() => {
            gameAudio.playUiCue('button')
            world.openWandWorkshop()
          }}
          onOpenQuests={() => {
            gameAudio.playUiCue('button')
            world.openQuestBoard()
          }}
          onOpenMap={() => {
            input.reset('desktop')
            input.reset('touch')
            gameAudio.playUiCue('button')
            world.openFastTravel()
          }}
          onOpenSave={() => {
            input.reset('desktop')
            input.reset('touch')
            gameAudio.playUiCue('button')
            setSaveModalOpen(true)
          }}
        />
        <div className="hud-subrow">
          {location && <CombatHud {...location.vitals} slots={!forceTouch && profile === 'desktop' ? location.spellSlots : undefined}
            deck={world.currentRoomId === 'dueling_club' ? (location.spellSlots[0].id === 'ignis' ? 'Gelo/Cinética' : 'Natureza/Raio') : undefined}
            duelingMode={location.duelingMode} duelFinished={location.duelFinished}
            rankedActive={world.rankedLadder.activeRank !== null}
            rivalName={world.rival ? world.rival.name + ' · ' + world.rival.title : undefined}
            onRanking={() => { gameAudio.playUiCue('button'); world.openRankedLadder() }}
            onMode={mode => {
              gameAudio.playUiCue('button')
              if (mode === 'rival' && world.rankedLadder.activeRank !== null) world.startRankedDuel(world.rankedLadder.activeRank)
              else world.setDuelingMode(mode)
            }}
            clashProgress={location.clashProgress} onTrain={() => { gameAudio.playUiCue('upgrade'); world.fillTrainingSpecial() }}
            onSwitchDeck={() => {
              gameAudio.playUiCue('button')
              world.setWizardLoadout(world.wizard.equippedSpells[0] === 'ignis'
                ? SPELL_LOADOUT_PRESETS.nature_storm : SPELL_LOADOUT_PRESETS.kinetic_frost)
              triggerAutoSave()
            }} />}
          {location && (
            <RoomMinimap
              world={world}
              compact={compactMinimap}
              roomName={location.roomName}
            />
          )}
        </div>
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
          training={location.interaction?.type === 'panel' && location.interaction.panelKind === 'fast_travel_hearth' ?
            <FastTravelModal
              currentRoomId={location.currentRoomId}
              discoveredRooms={location.discoveredRooms}
              hasActiveEncounter={location.hasActiveEncounter}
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
              if (initialSavedSummary) {
                clearLocalStorageSave()
                const fresh = serializeWorldToSaveData(
                  new WorldManager('central_courtyard', Math.random),
                  new Date().toISOString(),
                )
                hydrateWorldFromSaveData(world, fresh)
                setLastSavedAtIso(null)
              }
              clearAllInputs()
              setShowTitleOverlay(false)
            }}
          />
        )}
      </div>
    </main>
  )
}
