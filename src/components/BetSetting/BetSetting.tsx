import { useState } from 'react'
import BetAmount from '../BetAmount/BetAmount'
import RiskButtons from '../RiskButtons/RiskButtons'
import BalancePlayer from '../BalancePlayer/BalancePlayer'
import { useGameStore } from '../gameStore'

import './BetSetting.css'

function BetSetting() {
  const phase = useGameStore((state) => state.phase)
  const balance = useGameStore((state) => state.balance)
  const startRound = useGameStore((state) => state.startRound)
  const [message, setMessage] = useState('')

  const handleRoundAction = () => {
    setMessage('')

    const status = startRound()
    if (status === 'invalid-bet') {
      setMessage('Enter a bet from 1.00 to 1000.00 (up to 2 decimal places).')
    } else if (status === 'insufficient-balance') {
      setMessage('Your balance is lower than this bet.')
    }
  }

  const isAnimating = phase === 'arrange' || phase === 'reveal'
  const buttonLabel = phase === 'arrange'
    ? 'Resetting cards...'
    : phase === 'reveal'
      ? 'Revealing cards...'
      : 'Place Bet'

  return (
    <aside className="bet-panel" aria-label="Bet settings">
      <BetAmount />
      <RiskButtons />
      <button
        className="place-bet-button"
        type="button"
        disabled={isAnimating || balance < 1}
        onClick={handleRoundAction}
      >
        <span>{buttonLabel}</span>
      </button>
      {message && <p className="round-message is-error" role="alert">{message}</p>}
      <BalancePlayer />
    </aside>
  )
}

export default BetSetting