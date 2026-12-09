import type { ChangeEvent } from 'react'
import { isRoundLocked, useGameStore } from '../gameStore'
import { useShallow } from 'zustand/react/shallow'
import './BetAmount.css'
import formatMoney from '../../functions/formatMoney'

const MIN_BET = 1
const MAX_BET = 1000

function normalizeBet(amount: number): number {
  if (!Number.isFinite(amount))
    return MIN_BET
  return Math.min(MAX_BET, Math.max(MIN_BET, Math.round(amount * 100) / 100))
}

function BetAmount() {
  const { amount, phase, setBetAmount } = useGameStore(
    useShallow((state) => ({
      amount: state.betAmount,
      phase: state.phase,
      setBetAmount: state.setBetAmount,
    })),
  )
  const isLocked = isRoundLocked(phase)

  const updateBet = (nextAmount: number) => {
    setBetAmount(formatMoney(normalizeBet(nextAmount)))
  }

  const handleAmountChange = (event: ChangeEvent<HTMLInputElement>) => {
    const value = event.currentTarget.value
    if (value === '' || /^\d*(?:\.\d{0,2})?$/.test(value)) {
      if (value === '' || value === '.') {
        setBetAmount(value)
        return
      }

      const parsedAmount = Number(value)
      setBetAmount(parsedAmount > MAX_BET ? formatMoney(MAX_BET) : value)
    }
  }

  const handleBetAmountBlur = () => updateBet(Number(amount))
  const handleHalfBetClick = () => updateBet((Number(amount) || MIN_BET) / 2)
  const handleDoubleBetClick = () => updateBet((Number(amount) || MIN_BET) * 2)
  const handleMaxBetClick = () => updateBet(MAX_BET)

  return (
    <section className="bet-section">
      <div className="bet-title-row">
        <h2>Bet Amount</h2>
        <span className="bet-currency" aria-hidden="true">$</span>
      </div>
      <label className="bet-limit" htmlFor="bet-amount">Max Bet: 1000.00</label>
      <div className="amount-field">
        <input
          id="bet-amount"
          type="number"
          value={amount}
          min={MIN_BET}
          max={MAX_BET}
          step="0.01"
          disabled={isLocked}
          onChange={handleAmountChange}
          onBlur={handleBetAmountBlur}
        />
        <div className="quick-bets" aria-label="Quick bet amounts">
          <button
            type="button"
            disabled={isLocked}
            onClick={handleHalfBetClick}
          >
            1/2
          </button>
          <button
            type="button"
            disabled={isLocked}
            onClick={handleDoubleBetClick}
          >
            x2
          </button>
          <button type="button" disabled={isLocked} onClick={handleMaxBetClick}>
            Max
          </button>
        </div>
      </div>
    </section>
  )
}

export default BetAmount