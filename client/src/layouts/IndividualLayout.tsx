// src/layouts/IndividualLayout.tsx

import { useEffect, useState } from 'react'
import { Outlet } from 'react-router-dom'

import DashboardSidebar from '../components/dashboard/DashboardSidebar'
import DashboardHeader from '../components/dashboard/DashboardHeader'
import { useHideOnScroll } from '../hooks/useHideOnScroll'
import '../components/dashboard/dashboard.css'

type Theme = 'light' | 'dark'

const STORAGE_KEY = 'youpata-theme'

function readInitialTheme(): Theme {
  if (typeof window === 'undefined') return 'light'
  const stored = window.localStorage.getItem(STORAGE_KEY)
  return stored === 'dark' ? 'dark' : 'light'
}

function IndividualLayout() {
  const [theme, setTheme] = useState<Theme>(readInitialTheme)
  const barsHidden = useHideOnScroll()

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, theme)
  }, [theme])

  const toggleTheme = () => setTheme((t) => (t === 'light' ? 'dark' : 'light'))

  return (
    <div
      className={
        'dash-shell '
        + (theme === 'dark' ? 'is-dark' : 'is-light')
        + (barsHidden ? ' bars-hidden' : '')
      }
    >
      <DashboardSidebar />

      <div className="dash-main">
        <DashboardHeader theme={theme} onToggleTheme={toggleTheme} />

        <main className="dash-content">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

export default IndividualLayout