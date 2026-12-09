import BetSetting from '../BetSetting/BetSetting'
import GameBoard from '../GameBoard/GameBoard'
import './WindowPanel.css'

function WindowPanel() {
  return (
    <main className="game-shell">
      <BetSetting />
      <GameBoard />
    </main>
  )
}

export default WindowPanel