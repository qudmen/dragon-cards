import { useGameStore } from '../gameStore'
import './UpperCards.css'

function UpperCards() {
  const cards = useGameStore((state) => state.topCards)
  const phase = useGameStore((state) => state.phase)
  const revealProgress = useGameStore((state) => state.revealProgress)
  const result = useGameStore((state) => state.result)

  return (
    <div
      className="card-row upper-card-row"
      aria-label={phase === 'result' ? 'Revealed dragon cards' : 'Six face-down dragon cards'}
    >
      {cards.map((card, index) => {
        const isCardRevealed =
          phase === 'result' || (phase === 'reveal' && index < revealProgress)
        const match = isCardRevealed
          ? result?.matches.find((item) => item.position === index)
          : undefined
        const isCancelled = result?.hasLost === true && match !== undefined && match.outcome !== null

        return (
          <div
            className={`dragon-card${isCardRevealed ? ' is-revealed' : ''}${match ? ' is-active' : ''}${match?.outcome === null ? ' is-lost-match' : ''}${isCancelled ? ' is-cancelled' : ''}`}
            key={card.id}
            aria-label={`Dragon card ${card.number}${match ? ', matching pair' : ''}`}
          >
            <div className="dragon-card-inner">
              <div className="dragon-card-face dragon-card-back">
                <img
                  className="dragon-card-image"
                  src="https://dragon-cards.vercel.app/evogaming/evogaming-dragon-card/cards/backface.png"
                  alt=""
                />
              </div>
              <div className="dragon-card-face dragon-card-front">
                <img className="dragon-card-image" src={card.image} alt="" />
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}

export default UpperCards