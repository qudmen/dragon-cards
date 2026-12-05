import { useState } from 'react'
import { useGameStore } from '../gameStore'
import { motion } from 'motion/react'
import './BottomCards.css'

function BottomCards() {
  const cards = useGameStore((state) => state.bottomCards)
  const selectedCardId = useGameStore((state) => state.selectedBottomCardId)
  const phase = useGameStore((state) => state.phase)
  const revealProgress = useGameStore((state) => state.revealProgress)
  const result = useGameStore((state) => state.result)
  const handleBottomCardClick = useGameStore((state) => state.handleBottomCardClick)
  const reorderBottomCards = useGameStore((state) => state.reorderBottomCards)
  const canMoveCards = phase !== 'arrange' && phase !== 'reveal'
  const [draggedCardId, setDraggedCardId] = useState<string | null>(null)
  const [dropTargetId, setDropTargetId] = useState<string | null>(null)

  const moveCard = (cardIndex: number, direction: -1 | 1) => {
    const targetCard = cards[cardIndex + direction]
    if (targetCard) {
      reorderBottomCards(cards[cardIndex].id, targetCard.id)
    }
  }

  return (
    <div className="card-row bottom-card-row" aria-label="Same six dragon cards">
      {cards.map((card, index) => {
        const isMatchRevealed =
          phase === 'result' || (phase === 'reveal' && index < revealProgress)
        const match = isMatchRevealed
          ? result?.matches.find((item) => item.position === index)
          : undefined
        const isCancelled = result?.hasLost === true && match !== undefined && match.outcome !== null

        return (
        <motion.div
          layout
          transition={{ layout: { duration: 0.35, ease: 'easeInOut' } }}
          className={`bottom-card-slot${draggedCardId === card.id ? ' is-dragging' : ''}${dropTargetId === card.id ? ' is-drop-target' : ''}${match ? ' is-active' : ''}${match?.outcome === null ? ' is-lost-match' : ''}${isCancelled ? ' is-cancelled' : ''}`}
          key={card.id}
        >
          <motion.button
            className={`dragon-card${selectedCardId === card.id ? ' is-selected' : ''}`}
            type="button"
            draggable={canMoveCards}
            disabled={!canMoveCards}
            aria-label={`${canMoveCards ? `Select ${card.name} to swap. Use left and right arrow keys to move.` : `${card.name} dragon card`}`}
            aria-pressed={selectedCardId === card.id}
            onClick={() => handleBottomCardClick(card.id)}
            onKeyDown={(event) => {
              if (event.key === 'ArrowLeft' && index > 0) {
                event.preventDefault()
                moveCard(index, -1)
              } else if (event.key === 'ArrowRight' && index < cards.length - 1) {
                event.preventDefault()
                moveCard(index, 1)
              }
            }}
            onDragStartCapture={(event) => {
              event.dataTransfer.effectAllowed = 'move'
              event.dataTransfer.setData('text/plain', card.id)
              setDraggedCardId(card.id)
            }}
            onDragEnter={() => setDropTargetId(card.id)}
            onDragOver={(event) => {
              event.preventDefault()
              event.dataTransfer.dropEffect = 'move'
            }}
            onDrop={(event) => {
              event.preventDefault()
              const sourceCardId = event.dataTransfer.getData('text/plain')
              if (sourceCardId) {
                reorderBottomCards(sourceCardId, card.id)
              }
              setDraggedCardId(null)
              setDropTargetId(null)
            }}
            onDragEnd={() => {
              setDraggedCardId(null)
              setDropTargetId(null)
            }}
          >
            <span className="dragon-card-number">{card.number}</span>
            <img className="dragon-card-image" src={card.image} alt="" />
            <span className="dragon-card-name">{card.name}</span>
          </motion.button>
          <div className="card-move-controls" aria-label={`Move ${card.name}`}>
            <button
              type="button"
              aria-label={`Move ${card.name} left`}
              disabled={!canMoveCards || index === 0}
              onClick={() => moveCard(index, -1)}
            >
              ←
            </button>
            <button
              type="button"
              aria-label={`Move ${card.name} right`}
              disabled={!canMoveCards || index === cards.length - 1}
              onClick={() => moveCard(index, 1)}
            >
              →
            </button>
          </div>
        </motion.div>
        )
      })}
    </div>
  )
}

export default BottomCards