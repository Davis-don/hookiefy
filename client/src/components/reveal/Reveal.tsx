import { useEffect, useRef, useState } from 'react'
import './reveal.css'

type RevealProps = {
  children: React.ReactNode
  className?: string
  /** min scale at the start (0.7 = 70%) */
  minScale?: number
  /** how far up the viewport (in %) the animation completes */
  triggerRange?: number
  /** lerp smoothing — 0.05 slow & dreamy, 0.1 smooth, 0.2 snappy */
  smoothing?: number
}

function Reveal({
  children,
  className = '',
  minScale = 0.7,
  triggerRange = 55,
  smoothing = 0.1,
}: RevealProps) {
  const ref = useRef<HTMLDivElement>(null)
  const [progress, setProgress] = useState(0)
  const targetRef = useRef(0)

  useEffect(() => {
    const el = ref.current
    if (!el) return

    let raf = 0

    const computeTarget = () => {
      const rect = el.getBoundingClientRect()
      const vh = window.innerHeight
      const start = vh
      const end = (vh * triggerRange) / 100
      const raw = (start - rect.top) / (start - end)
      targetRef.current = Math.max(0, Math.min(1, raw))
    }

    const animate = () => {
      setProgress((prev) => {
        const diff = targetRef.current - prev
        if (Math.abs(diff) < 0.001) return targetRef.current
        return prev + diff * smoothing
      })
      raf = requestAnimationFrame(animate)
    }

    const onScroll = () => computeTarget()

    computeTarget()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    raf = requestAnimationFrame(animate)

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [triggerRange, smoothing])

  const scale = minScale + (1 - minScale) * progress
  const opacity = Math.min(1, progress * 1.15) // slightly earlier fade-in
  const translateY = (1 - progress) * 30 // rise 30px as it grows

  return (
    <div
      ref={ref}
      className={`reveal ${className}`}
      style={{
        transform: `translateY(${translateY}px) scale(${scale})`,
        opacity,
      }}
    >
      {children}
    </div>
  )
}

export default Reveal