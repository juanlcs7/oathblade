import { useLayoutEffect, useRef } from 'react'
import type { BossVictorySummary } from '../../core/bosses/BossLoot'

export function BossVictoryCard({ summary, onRetry, onReturn }: {
  summary: BossVictorySummary; onRetry: () => void; onReturn: () => void
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useLayoutEffect(() => {
    const dialog = ref.current!
    dialog.showModal()
    return () => dialog.close()
  }, [])
  return <dialog ref={ref} className="interaction-dialog ranked-victory" aria-labelledby="boss-victory-title"
    onCancel={event => { event.preventDefault(); onReturn() }}>
    <strong id="boss-victory-title">Vitória sobre {summary.bossName}</strong>
    <span>{summary.isFirstKill ? 'Primeira vitória' : 'Guardião derrotado novamente'}</span>
    <span>+{summary.coinsEarned} moedas</span>
    <span>+{summary.bossFragments} Fragmentos de Boss</span>
    <span>+{summary.refineMaterials} Materiais de Refino</span>
    <span>+{summary.epicPieceShards} Estilhaços Épicos</span>
    {summary.droppedPart && <strong className="boss-drop">{summary.droppedPart.name}</strong>}
    <div>
      <button onClick={onRetry}>Enfrentar Novamente</button>
      <button onClick={onReturn}>Voltar ao Pátio</button>
    </div>
  </dialog>
}

