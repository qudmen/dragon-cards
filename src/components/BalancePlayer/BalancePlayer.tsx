import { useGameStore } from '../gameStore'
import formatMoney from '../../functions/formatMoney'
import './BalancePlayer.css'

function BalancePlayer() {
  const balance = useGameStore((state) => state.balance)

  return (
    <section className="balance-card" aria-label="Current balance">
      <div className="balance-label">
        <span>Balance:</span>
        <span className="balance-amount">{formatMoney(balance)}</span>
      </div>
    </section>
  )
}

export default BalancePlayer