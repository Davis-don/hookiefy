// src/components/dashboard/DashboardHeader.tsx
import { useEffect, useRef, useState } from 'react'
import { NavLink, useLocation, useNavigate } from 'react-router-dom'
import {
  FiSun, FiMoon, FiSearch, FiMenu,
  FiUser, FiPower,
} from 'react-icons/fi'

import ProfileAvatar from '../ProfileAvatar/ProfileAvatar'
import { useAuthStore } from '../../store/authStore'

type Theme = 'light' | 'dark'
type HeaderProps = { theme: Theme; onToggleTheme: () => void }

const TITLES: Record<string, string> = {
  profile: 'Profile',
  notifications: 'Notifications',
  create: 'Create',
  businesses: 'My Businesses',
  search: 'Search',
  listing: 'Discover',
  business: 'Discover',
}

/* Account menu — shown in the mobile 3-lines popover */
const ACCOUNT = [
  { label: 'Profile', to: '/account/individual/profile', icon: <FiUser size={18} /> },
]

function DashboardHeader({ theme, onToggleTheme }: HeaderProps) {
  const location = useLocation()
  const navigate = useNavigate()
  const clearTokens = useAuthStore((s) => s.clearTokens)

  const [menuOpen, setMenuOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement | null>(null)

  // Close popover on outside click
  useEffect(() => {
    if (!menuOpen) return
    const onClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false)
      }
    }
    document.addEventListener('mousedown', onClick)
    return () => document.removeEventListener('mousedown', onClick)
  }, [menuOpen])

  // Close popover on route change
  useEffect(() => { setMenuOpen(false) }, [location.pathname])

  const segment = location.pathname
    .replace('/account/individual', '')
    .split('/')
    .filter(Boolean)[0]
  const title = segment ? TITLES[segment] ?? 'Discover' : 'Discover'

  const handleSignOut = () => {
    setMenuOpen(false)
    clearTokens()
    navigate('/signin', { replace: true })
  }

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

        {/* 3-lines menu — mobile only */}
        <div className="dash-menu" ref={menuRef}>
          <button
            type="button"
            className="dash-icon-btn dash-menu-btn"
            onClick={() => setMenuOpen((v) => !v)}
            aria-label="Open menu"
            aria-haspopup="menu"
            aria-expanded={menuOpen}
            title="Menu"
          >
            <FiMenu size={20} />
          </button>

          {menuOpen && (
            <div className="dash-menu-popover" role="menu">
              {ACCOUNT.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className="dash-menu-item"
                  onClick={() => setMenuOpen(false)}
                  role="menuitem"
                >
                  <span className="dash-menu-icon">{item.icon}</span>
                  {item.label}
                </NavLink>
              ))}

              <div className="dash-menu-sep" />

              <button
                type="button"
                className="dash-menu-item is-danger"
                onClick={handleSignOut}
                role="menuitem"
              >
                <span className="dash-menu-icon"><FiPower size={18} /></span>
                Sign Out
              </button>
            </div>
          )}
        </div>

        {/* Avatar — desktop only */}
        <ProfileAvatar
          size={44}
          className="dash-header-avatar"
          ariaLabel="Go to my profile"
          title="My Profile"
          onClick={() => navigate('/account/individual/profile')}
        />
      </div>
    </header>
  )
}

export default DashboardHeader