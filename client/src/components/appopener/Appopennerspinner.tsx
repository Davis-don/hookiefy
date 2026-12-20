import { useEffect, useState } from 'react'
import './appopenerspinner.css'
import imgbsn from '../../assets/images/business1.jpg'

const DOT_COUNT = 4
const DOT_INTERVAL_MS = 380

function Appopennerspinner() {
  const [filled, setFilled] = useState(0)

  useEffect(() => {
    // Fill dots one after another; when all 4 are filled,
    // briefly hold (the "open" moment) then loop.
    const id = setInterval(() => {
      setFilled((prev) => (prev >= DOT_COUNT ? 0 : prev + 1))
    }, DOT_INTERVAL_MS)
    return () => clearInterval(id)
  }, [])

  return (
    <div
      className="appopener-spinner"
      role="status"
      aria-label="Opening Youpata"
    >
      {/* Background image — dimmed so the loader stays readable */}
      <div
        className="appopener-bg"
        style={{ backgroundImage: `url(${imgbsn})` }}
        aria-hidden="true"
      />

      {/* Loader content on top of the image */}
      <div className="appopener-content">
        <div className="appopener-wordmark" aria-hidden="true">
          youpata
        </div>

        {/* 4 dots that fill sequentially */}
        <div className="appopener-dots" aria-hidden="true">
          {Array.from({ length: DOT_COUNT }).map((_, i) => (
            <span
              key={i}
              className={`appopener-dot ${
                i < filled ? 'is-filled' : ''
              } ${i === filled - 1 ? 'is-latest' : ''}`}
            />
          ))}
        </div>
      </div>
    </div>
  )
}

export default Appopennerspinner