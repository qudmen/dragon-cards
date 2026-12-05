import { useGameStore } from '../gameStore'
import './BetAmount.css'

const MIN_BET = 1
const MAX_BET = 1000

function normalizeBet(amount: number): number {
  if (!Number.isFinite(amount))
    return MIN_BET
  return Math.min(MAX_BET, Math.max(MIN_BET, Math.round(amount * 100) / 100))
}

function BetAmount() {
  const amount = useGameStore((state) => state.betAmount)
  const phase = useGameStore((state) => state.phase)
  const setBetAmount = useGameStore((state) => state.setBetAmount)
  const isLocked = phase === 'arrange' || phase === 'reveal'

  const updateBet = (nextAmount: number) => {
    setBetAmount(normalizeBet(nextAmount).toFixed(2))
  }

  const handleAmountChange = (value: string) => {
    if (value === '' || /^\d*(?:\.\d{0,2})?$/.test(value)) {
      if (value === '' || value === '.') {
        setBetAmount(value)
        return
      }

      const parsedAmount = Number(value)
      setBetAmount(parsedAmount > MAX_BET ? MAX_BET.toFixed(2) : value)
    }
  }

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
          onChange={(event) => handleAmountChange(event.currentTarget.value)}
          onBlur={() => updateBet(Number(amount))}
        />
        <div className="quick-bets" aria-label="Quick bet amounts">
          <button
            type="button"
            disabled={isLocked}
            onClick={() => updateBet((Number(amount) || MIN_BET) / 2)}
          >
            1/2
          </button>
          <button
            type="button"
            disabled={isLocked}
            onClick={() => updateBet((Number(amount) || MIN_BET) * 2)}
          >
            x2
          </button>
          <button type="button" disabled={isLocked} onClick={() => updateBet(MAX_BET)}>
            Max
          </button>
        </div>
      </div>
    </section>
  )
}

export default BetAmount