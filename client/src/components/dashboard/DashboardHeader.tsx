// src/components/dashboard/DashboardHeader.tsx

import { useLocation } from 'react-router-dom'
import { FiSun, FiMoon } from 'react-icons/fi'

type Theme = 'light' | 'dark'

type HeaderProps = {
  theme: Theme
  onToggleTheme: () => void
}

const TITLES: Record<string, string> = {
  profile: 'My Profile',
  activity: 'My Activity',
  saved: 'Saved Items',
  notifications: 'Notifications',
  businesses: 'My Businesses',
  new: 'Create Business',
  settings: 'Settings',
  security: 'Security',
  help: 'Help & Support',
}

function DashboardHeader({ theme, onToggleTheme }: HeaderProps) {
  const location = useLocation()

  const segment = location.pathname
    .replace('/account/individual', '')
    .split('/')
    .filter(Boolean)[0]

  const title = segment ? TITLES[segment] ?? 'Dashboard' : 'Dashboard'

  return (
    <header className="dash-header">
      {/* Top row: title + theme toggle */}
      <div className="dash-header-top">
        <h1 className="dash-header-title">{title}</h1>

        <button
          type="button"
          className="dash-theme-btn"
          onClick={onToggleTheme}
          aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
          title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
        >
          {theme === 'light' ? <FiMoon size={20} /> : <FiSun size={20} />}
        </button>
      </div>

      {/* Search — sits inline on desktop, stacks below on phone */}
      <div className="dash-header-search">
        <input
          className="dash-search"
          type="search"
          placeholder="Search…"
          aria-label="Search"
        />
      </div>
    </header>
  )
}

export default DashboardHeader