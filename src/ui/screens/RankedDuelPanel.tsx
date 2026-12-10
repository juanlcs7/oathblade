import { useLayoutEffect, useRef } from 'react'
import { RANKED_DUELISTS } from '../../core/ai/RankedDuelistCatalog'
import { canChallengeRank, type RankedLadderState } from '../../core/ai/RankedLadderSystem'

export function RankedDuelPanel({ ladder, pc, runes, onChallenge, onClose }: {
  ladder: RankedLadderState; pc: number; runes: number
  onChallenge: (rank: number) => void; onClose: () => void
}) {
  return <>
    <header className="training-header">
      <div><h2 id="interaction-title">Clube Ranqueado</h2>
        <p className="training-balance">PC {pc} · Runas {runes}</p></div>
      <button type="button" onClick={onClose}>Fechar</button>
    </header>
    <div className="training-grid ranked-grid">
      {RANKED_DUELISTS.map(entry => <article className="training-card ranked-card" key={entry.rank}>
        <header><h3>#{entry.rank} {entry.name}</h3></header>
        <p>{entry.title}</p>
        <p className={pc >= entry.recommendedPc ? 'pc-ready' : 'pc-low'}>PC Recomendado: {entry.recommendedPc}</p>
        <p className="first-win">1ª Vitória · {entry.firstWinCoins} moedas + {entry.firstWinRunes} runas
          {!!entry.firstWinRareShards && <> + {entry.firstWinRareShards} estilhaços raros</>}</p>
        <p>Vitória Repetida · {entry.repeatWinCoins} moedas + {entry.repeatWinRunes} runas</p>
        <p>{ladder.defeatedRanks[entry.rank] ?? 0} vitórias · Moedas recebem seu bônus de ouro.</p>
        <button type="button" disabled={!canChallengeRank(ladder, entry.rank)} onClick={() => onChallenge(entry.rank)}>
          {canChallengeRank(ladder, entry.rank) ? 'Desafiar' : 'Bloqueado (Vença Rank ' + (entry.rank - 1) + ')'}
        </button>
      </article>)}
    </div>
  </>
}

export function RankedVictoryCard({ summary, onChallenge, onClose }: {
  summary: NonNullable<RankedLadderState['lastVictorySummary']>
  onChallenge: (rank: number) => void; onClose: () => void
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useLayoutEffect(() => {
    const dialog = ref.current!
    dialog.showModal()
    return () => dialog.close()
  }, [])
  return <dialog ref={ref} className="interaction-dialog ranked-victory" aria-label="Vitória Ranqueada"
    onCancel={event => { event.preventDefault(); onClose() }}>
    <strong role="status">Vitória Ranqueada · #{summary.rank}</strong>
    <span>{summary.opponentName} · {summary.isFirstWin ? 'Primeira vitória' : 'Revanche vencida'}</span>
    <span>+{summary.coinsEarned} moedas · +{summary.runesEarned} runas
      {summary.shardsEarned > 0 && <> · +{summary.shardsEarned} estilhaços raros</>}</span>
    {summary.unlockedNextRank && <span>Rank {summary.unlockedNextRank} desbloqueado</span>}
    <div>
      {summary.unlockedNextRank && <button onClick={() => onChallenge(summary.unlockedNextRank!)}>Próximo Rank</button>}
      <button onClick={() => onChallenge(summary.rank)}>Desafiar Novamente</button>
      <button onClick={onClose}>Fechar</button>
    </div>
  </dialog>
}

