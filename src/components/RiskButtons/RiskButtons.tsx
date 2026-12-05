import { useGameStore } from '../gameStore'
import type { RiskLevel } from '../outcomes'
import './RiskButton.css'

const riskOptions: RiskLevel[] = ['Low', 'Medium', 'High', 'Classic']

function RiskButtons() {
  const selectedRisk = useGameStore((state) => state.risk)
  const phase = useGameStore((state) => state.phase)
  const setRisk = useGameStore((state) => state.setRisk)
  const isLocked = phase === 'arrange' || phase === 'reveal'

  return (
    <section className="risk-section">
      <div className="section-heading">
        <h2>Risk</h2>
      </div>
      <div className="risk-options" role="group" aria-label="Risk level">
        {riskOptions.map((level) => (
          <button
            className={`risk-option${selectedRisk === level ? ' is-selected' : ''}`}
            key={level}
            type="button"
            disabled={isLocked}
            aria-pressed={selectedRisk === level}
            onClick={() => setRisk(level)}
          >
            <span>{level}</span>
          </button>
        ))}
      </div>
    </section>
  )
}

export default RiskButtons