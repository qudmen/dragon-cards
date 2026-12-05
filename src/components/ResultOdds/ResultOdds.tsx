import { useGameStore } from '../gameStore'
import './ResultOdds.css'

function ResultOdds() {
  const outcomes = useGameStore((state) => state.bottomOutcomes)
  const phase = useGameStore((state) => state.phase)
  const revealProgress = useGameStore((state) => state.revealProgress)
  const result = useGameStore((state) => state.result)

  return (
    <div className="card-row outcome-card-row" aria-label="Possible outcomes">
      {outcomes.map((multiplier, index) => {
        const isMatchRevealed =
          phase === 'result' || (phase === 'reveal' && index < revealProgress)
        const match = isMatchRevealed
          ? result?.matches.find((item) => item.position === index)
          : undefined
        const isCancelled = result?.hasLost === true && match !== undefined && match.outcome !== null

        return (
          <div
            className={`outcome-card outcome-${multiplier === null ? 'lost' : 'multiplier'}${match ? ' is-active' : ''}${match?.outcome === null ? ' is-lost-match' : ''}${isCancelled ? ' is-cancelled' : ''}`}
            key={`${multiplier ?? 'lost'}-${index}`}
          >
            <span className="outcome-card-index">0{index + 1}</span>
            <span className="outcome-card-value">
              {multiplier === null ? 'LOST' : `${multiplier}×`}
            </span>
            <span className="outcome-card-caption">
              {multiplier === null ? 'NO REWARD' : 'PAYOUT'}
            </span>
          </div>
        )
      })}
    </div>
  )
}

export default ResultOdds