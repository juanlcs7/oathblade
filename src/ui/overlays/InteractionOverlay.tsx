import { useLayoutEffect, useRef, type ReactNode } from 'react'
import type { InteractionPayload } from '../../core/world/RoomTypes'
import type { LocationInfo } from '../../render/EngineRunner'

function actionLabel({ nearby, secretWallUnlocked, secretChestOpened }: LocationInfo) {
  if (!nearby) return undefined
  switch (nearby.kind) {
    case 'npc': return `Falar com ${nearby.label}`
    case 'ancient_torch': return secretWallUnlocked ? 'Examinar Tocha Antiga' : 'Acender Tocha Antiga'
    case 'secret_chest': return secretChestOpened ? 'Examinar Baú' : 'Abrir Baú'
    case 'secret_trial_altar': return 'Examinar Altar do Juramento'
    case 'boss_altar': return 'Invocar Guardião'
    case 'duel_ladder': return 'Abrir Placar Ranqueado'
    case 'quest_board': return 'Ler Mural da Academia'
    case 'wand_bench': return 'Abrir Bancada da Varinha'
    case 'grimoire_lectern': return 'Abrir Grimório'
    case 'training_dummy': return 'Examinar Boneco de Treino'
    case 'fast_travel_hearth': return 'Usar Lareira Arcana'
    default: return `Interagir com ${nearby.label}`
  }
}

function InteractionDialog({ payload, onClose, training }: { payload: InteractionPayload; onClose: () => void; training?: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null)
  useLayoutEffect(() => {
    const dialog = ref.current!
    dialog.showModal()
    return () => dialog.close()
  }, [])
  return (
    <dialog ref={ref} className={training ? 'interaction-dialog training-dialog' : 'interaction-dialog'} aria-labelledby="interaction-title"
      onCancel={event => { event.preventDefault(); onClose() }}>
      {training ?? <>
      <h2 id="interaction-title">{payload.title}</h2>
      {payload.type === 'dialogue' && payload.lines.map((line, i) => <p key={i}>{line}</p>)}
      {payload.type === 'panel' && <p>{payload.description}</p>}
      {payload.type === 'secret_unlocked' && <p>{payload.message}</p>}
      {payload.type === 'chest_opened' && <p>{payload.rewardText}</p>}
      <button type="button" autoFocus onClick={onClose}>Fechar</button>
      </>}
    </dialog>
  )
}

export function InteractionOverlay({ location, onInteract, onClose, training, hidePrompt = false }: {
  training?: ReactNode
  location: LocationInfo; onInteract: () => void; onClose: () => void; hidePrompt?: boolean
}) {
  if (location.interaction) return <InteractionDialog payload={location.interaction} onClose={onClose} training={training} />
  if (hidePrompt) return null
  const label = actionLabel(location)
  return label ? (
    <button type="button" className="interact-button interact-prompt-pill" onClick={onInteract}>
      <kbd className="keycap-mini">Enter</kbd>
      <span>{label}</span>
    </button>
  ) : null
}
