import { useEffect, useState } from 'react'
import './appopenerspinner.css'

function Appopennerspinner() {
  const [activeDot, setActiveDot] = useState(0)

  useEffect(() => {
    const interval = setInterval(() => {
      setActiveDot((prev) => (prev + 1) % 3)
    }, 500)
    return () => clearInterval(interval)
  }, [])

  return (
    <div className="appopener-spinner">
      <div className="appopener-name">youpata</div>
      <div className="appopener-dots">
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            className={`appopener-dot ${activeDot === i ? 'is-active' : ''}`}
          />
        ))}
      </div>
    </div>
  )
}

export default Appopennerspinner