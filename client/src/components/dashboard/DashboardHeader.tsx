// src/components/dashboard/DashboardHeader.tsx
import { useEffect, useState } from 'react'
import { NavLink, useLocation, useNavigate } from 'react-router-dom'
import {
  FiSun, FiMoon, FiSearch, FiMenu, FiX,
  FiUser, FiSettings, FiShield, FiHelpCircle, FiPower,
  FiHome, FiActivity, FiGrid, FiBookmark, FiBell,
} from 'react-icons/fi'

import { useAuthStore } from '../../store/authStore'

type Theme = 'light' | 'dark'
type HeaderProps = { theme: Theme; onToggleTheme: () => void }

const TITLES: Record<string, string> = {
  profile: 'My Profile', activity: 'My Activity', saved: 'Saved Items',
  notifications: 'Notifications', businesses: 'My Businesses',
  new: 'Create Business', settings: 'Settings', security: 'Security',
  help: 'Help & Support', search: 'Search',
}

/* ── ONE unique nav list. `group` controls where the divider goes. ── */
const NAV = [
  // Primary
  { label: 'Dashboard',     to: '/account/individual',               icon: <FiHome size={20} />,     end: true, group: 'primary' },
  { label: 'Activity',      to: '/account/individual/activity',      icon: <FiActivity size={20} />,            group: 'primary' },
  { label: 'Businesses',    to: '/account/individual/businesses',    icon: <FiGrid size={20} />,                group: 'primary' },
  { label: 'Saved',         to: '/account/individual/saved',         icon: <FiBookmark size={20} />,            group: 'primary' },
  { label: 'Notifications', to: '/account/individual/notifications', icon: <FiBell size={20} />,                group: 'primary' },

  // Account (only the ones NOT already in primary)
  { label: 'My Profile',     to: '/account/individual/profile',  icon: <FiUser size={20} />,       group: 'account' },
  { label: 'Settings',       to: '/account/individual/settings', icon: <FiSettings size={20} />,   group: 'account' },
  { label: 'Security',       to: '/account/individual/security', icon: <FiShield size={20} />,     group: 'account' },
  { label: 'Help & Support', to: '/account/individual/help',     icon: <FiHelpCircle size={20} />, group: 'account' },
]

function DashboardHeader({ theme, onToggleTheme }: HeaderProps) {
  const location = useLocation()
  const navigate = useNavigate()
  const clearTokens = useAuthStore((s) => s.clearTokens)

  const [navOpen, setNavOpen] = useState(false)

  useEffect(() => { setNavOpen(false) }, [location.pathname])

  const segment = location.pathname
    .replace('/account/individual', '')
    .split('/')
    .filter(Boolean)[0]
  const title = segment ? TITLES[segment] ?? 'Dashboard' : 'Dashboard'

  const handleSignOut = () => {
    setNavOpen(false)
    clearTokens()
    navigate('/signin', { replace: true })
  }

  const primary = NAV.filter((n) => n.group === 'primary')
  const account = NAV.filter((n) => n.group === 'account')

  return (
    <>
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

          <button
            type="button"
            className="dash-icon-btn dash-menu-btn"
            onClick={() => setNavOpen(true)}
            aria-label="Open menu"
            aria-haspopup="dialog"
            aria-expanded={navOpen}
            title="Menu"
          >
            <FiMenu size={20} />
          </button>
        </div>
      </header>

      {navOpen && (
        <div className="dash-drawer-overlay" onClick={() => setNavOpen(false)}>
          <nav
            className="dash-drawer"
            onClick={(e) => e.stopPropagation()}
            aria-label="Main menu"
          >
            <div className="dash-drawer-head">
              <span className="dash-drawer-title">Menu</span>
              <button
                type="button"
                className="dash-icon-btn"
                onClick={() => setNavOpen(false)}
                aria-label="Close menu"
              >
                <FiX size={20} />
              </button>
            </div>

            {/* Primary — unique links only */}
            {primary.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `dash-drawer-link${isActive ? ' is-active' : ''}`
                }
                onClick={() => setNavOpen(false)}
              >
                <span className="dash-drawer-icon">{item.icon}</span>
                {item.label}
              </NavLink>
            ))}

            <div className="dash-drawer-sep" />

            {/* Account — no overlap with primary above */}
            {account.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `dash-drawer-link${isActive ? ' is-active' : ''}`
                }
                onClick={() => setNavOpen(false)}
              >
                <span className="dash-drawer-icon">{item.icon}</span>
                {item.label}
              </NavLink>
            ))}

            <div className="dash-drawer-sep" />

            <button
              type="button"
              className="dash-drawer-link is-danger"
              onClick={handleSignOut}
            >
              <span className="dash-drawer-icon"><FiPower size={20} /></span>
              Sign Out
            </button>
          </nav>
        </div>
      )}
    </>
  )
}

export default DashboardHeader