// src/components/dashboard/DashboardHeader.tsx

import { useLocation, useNavigate } from 'react-router-dom'
import { FiSun, FiMoon, FiSearch } from 'react-icons/fi'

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
  search: 'Search',
}

function DashboardHeader({ theme, onToggleTheme }: HeaderProps) {
  const location = useLocation()
  const navigate = useNavigate()

  const segment = location.pathname
    .replace('/account/individual', '')
    .split('/')
    .filter(Boolean)[0]

  const title = segment ? TITLES[segment] ?? 'Dashboard' : 'Dashboard'

  return (
    <header className="dash-header">
      <h1 className="dash-header-title">{title}</h1>

      <div className="dash-header-actions">
        <button
          type="button"
          className="dash-icon-btn"
          onClick={() => navigate('/account/individual/search')}
          aria-label="Search"
          title="Search"
        >
          <FiSearch size={20} />
        </button>

        <button
          type="button"
          className="dash-icon-btn"
          onClick={onToggleTheme}
          aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
          title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
        >
          {theme === 'light' ? <FiMoon size={20} /> : <FiSun size={20} />}
        </button>
      </div>
    </header>
  )
}

export default DashboardHeader