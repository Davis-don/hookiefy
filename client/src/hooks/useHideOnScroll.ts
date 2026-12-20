// src/hooks/useHideOnScroll.ts

import { useEffect, useState } from 'react'

/**
 * Returns `true` when the user is scrolling DOWN, `false` when
 * scrolling UP or near the top of the page.
 *
 * - Only activates below the `minWidth` breakpoint (mobile).
 * - Ignores tiny scrolls (< threshold) to avoid jitter.
 * - Always returns `false` (i.e. visible) near the top.
 */
export function useHideOnScroll(options?: {
  threshold?: number   // px scrolled before a direction change counts
  topZone?: number     // px from top where bars are always shown
  minWidth?: number    // matches the CSS breakpoint (900px)
}): boolean {
  const threshold = options?.threshold ?? 6
  const topZone = options?.topZone ?? 150     // ← was 40, now 150
  const minWidth = options?.minWidth ?? 900

  const [hidden, setHidden] = useState(false)

  useEffect(() => {
    let lastY = window.scrollY
    let ticking = false

    const isMobile = () => window.innerWidth <= minWidth

    const onScroll = () => {
      if (ticking) return
      ticking = true

      window.requestAnimationFrame(() => {
        const y = window.scrollY
        const delta = y - lastY

        // Ignore tiny movements
        if (Math.abs(delta) < threshold) {
          ticking = false
          return
        }

        // Don't hide on desktop, or near the top of the page
        if (!isMobile() || y < topZone) {
          setHidden(false)
        } else if (delta > 0) {
          // Scrolling down → hide
          setHidden(true)
        } else {
          // Scrolling up → show
          setHidden(false)
        }

        lastY = y
        ticking = false
      })
    }

    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [threshold, topZone, minWidth])

  return hidden
}