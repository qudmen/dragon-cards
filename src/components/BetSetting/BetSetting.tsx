import { useState } from 'react'
import { useShallow } from 'zustand/react/shallow'
import BetAmount from '../BetAmount/BetAmount'
import RiskButtons from '../RiskButtons/RiskButtons'
import BalancePlayer from '../BalancePlayer/BalancePlayer'
import { isRoundLocked, useGameStore } from '../gameStore'

import './BetSetting.css'

function BetSetting() {
  const { phase, balance, startRound } = useGameStore(
    useShallow((state) => ({
      phase: state.phase,
      balance: state.balance,
      startRound: state.startRound,
    })),
  )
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

  const isAnimating = isRoundLocked(phase)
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