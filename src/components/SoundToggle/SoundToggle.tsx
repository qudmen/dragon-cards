import { useGameStore } from '../gameStore'
import './SoundToggle.css'

function SoundToggle() {
  const soundEnabled = useGameStore((state) => state.soundEnabled)
  const setSoundEnabled = useGameStore((state) => state.setSoundEnabled)

  return (
    <button
      className="sound-indicator"
      type="button"
      aria-label={soundEnabled ? 'Turn sound off' : 'Turn sound on'}
      aria-pressed={!soundEnabled}
      onClick={() => setSoundEnabled(!soundEnabled)}
    >
      <img
        src={`https://dragon-cards.vercel.app/evogaming/evogaming-dragon-card/images/sound-${soundEnabled ? 'on' : 'off'}.svg`}
        alt=""
      />
    </button>
  )
}

export default SoundToggle