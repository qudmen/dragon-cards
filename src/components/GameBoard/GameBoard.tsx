import UpperCards from '../UpperCards/UpperCards'
import BottomCards from '../BottomCards/BottomCards'
import ResultOdds from '../ResultOdds/ResultOdds'
import SoundToggle from '../SoundToggle/SoundToggle'
import './GameBoard.css'

function GameBoard() {
  return (
    <section className="board-panel" aria-label="Dragon cards game board">
      <SoundToggle />
      <div className="board-content">
        <UpperCards />
        <BottomCards />
        <ResultOdds />
      </div>
    </section>
  )
}

export default GameBoard