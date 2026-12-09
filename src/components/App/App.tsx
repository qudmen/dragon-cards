import { useEffect, useState } from 'react'
import WindowPanel from '../WindowPanel/WindowPanel'
import './App.css'

function App() {
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const timer = window.setTimeout(() => setIsLoading(false), 900)
    return () => window.clearTimeout(timer)
  }, [])

  return (
    <>
      <WindowPanel />
      {isLoading && (
        <div className="boot-loader" role="status" aria-label="Loading Qudman game">
          <div className="boot-loader-brand">
            <span className="boot-loader-mark" aria-hidden="true">Q</span>
            <span className="boot-loader-name">QUDGAMING</span>
          </div>
          <div className="boot-loader-progress" aria-hidden="true">
            <span />
          </div>
          <span className="boot-loader-caption">PREPARING GAME</span>
        </div>
      )}
    </>
  )
}

export default App