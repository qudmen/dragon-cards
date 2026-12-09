import { useState, type DragEvent } from 'react'
import { useShallow } from 'zustand/react/shallow'
import { isRoundLocked, useGameStore } from '../gameStore'
import { motion } from 'motion/react'
import './BottomCards.css'

function BottomCards() {
  const { cards, selectedCardId, phase, revealProgress, result, handleBottomCardClick, reorderBottomCards } = useGameStore(
    useShallow((state) => ({
      cards: state.bottomCards,
      selectedCardId: state.selectedBottomCardId,
      phase: state.phase,
      revealProgress: state.revealProgress,
      result: state.result,
      handleBottomCardClick: state.handleBottomCardClick,
      reorderBottomCards: state.reorderBottomCards,
    })),
  )
  const canMoveCards = !isRoundLocked(phase)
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

        const handleDragStart = (event: DragEvent<HTMLButtonElement>) => {
          event.dataTransfer.effectAllowed = 'move'
          event.dataTransfer.setData('text/plain', card.id)
          setDraggedCardId(card.id)
        }

        const handleCardClick = () => handleBottomCardClick(card.id)
        const handleDragEnter = () => setDropTargetId(card.id)
        const handleDragOver = (event: DragEvent<HTMLButtonElement>) => {
          event.preventDefault()
          event.dataTransfer.dropEffect = 'move'
        }
        const handleDrop = (event: DragEvent<HTMLButtonElement>) => {
          event.preventDefault()
          const sourceCardId = event.dataTransfer.getData('text/plain')
          if (sourceCardId) {
            reorderBottomCards(sourceCardId, card.id)
          }
          setDraggedCardId(null)
          setDropTargetId(null)
        }
        const handleDragEnd = () => {
          setDraggedCardId(null)
          setDropTargetId(null)
        }
        const handleMoveLeft = () => moveCard(index, -1)
        const handleMoveRight = () => moveCard(index, 1)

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
            aria-label={`${canMoveCards ? `Select ${card.name} to swap.` : `${card.name} dragon card`}`}
            aria-pressed={selectedCardId === card.id}
            onClick={handleCardClick}
            onDragStartCapture={handleDragStart}
            onDragEnter={handleDragEnter}
            onDragOver={handleDragOver}
            onDrop={handleDrop}
            onDragEnd={handleDragEnd}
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
              onClick={handleMoveLeft}
            >
              ←
            </button>
            <button
              type="button"
              aria-label={`Move ${card.name} right`}
              disabled={!canMoveCards || index === cards.length - 1}
              onClick={handleMoveRight}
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