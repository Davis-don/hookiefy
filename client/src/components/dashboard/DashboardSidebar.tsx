// src/components/dashboard/DashboardSidebar.tsx

import { useEffect, useRef, useState, type ReactNode } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import {
  FiHome,
  FiActivity,
  FiGrid,
  FiBookmark,
  FiBell,
  FiUser,
  FiSettings,
  FiShield,
  FiHelpCircle,
  FiPower,
} from 'react-icons/fi'

import { useCurrentUser } from '../../hooks/useCurrentUser'
import { useAuthStore } from '../../store/authStore'

// ════════════════════════════════════════════════════════
// Navigation config
// ════════════════════════════════════════════════════════

type NavItem = {
  label: string
  to: string
  icon: ReactNode
  end?: boolean
}

const ICON_SIZE = 26

const PRIMARY: NavItem[] = [
  { label: 'Dashboard',     to: '/account/individual',               icon: <FiHome size={ICON_SIZE} />,     end: true },
  { label: 'Activity',      to: '/account/individual/activity',      icon: <FiActivity size={ICON_SIZE} /> },
  { label: 'Businesses',    to: '/account/individual/businesses',    icon: <FiGrid size={ICON_SIZE} /> },
  { label: 'Saved',         to: '/account/individual/saved',         icon: <FiBookmark size={ICON_SIZE} /> },
  { label: 'Notifications', to: '/account/individual/notifications', icon: <FiBell size={ICON_SIZE} /> },
]

const PROFILE_MENU: NavItem[] = [
  { label: 'My Profile',     to: '/account/individual/profile',  icon: <FiUser size={20} /> },
  { label: 'Settings',       to: '/account/individual/settings', icon: <FiSettings size={20} /> },
  { label: 'Security',       to: '/account/individual/security', icon: <FiShield size={20} /> },
  { label: 'Help & Support', to: '/account/individual/help',     icon: <FiHelpCircle size={20} /> },
]

// ════════════════════════════════════════════════════════
// Component
// ════════════════════════════════════════════════════════

function DashboardSidebar() {
  const navigate = useNavigate()
  const { data: user } = useCurrentUser()
  const clearTokens = useAuthStore((s) => s.clearTokens)

  const [menuOpen, setMenuOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement | null>(null)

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

  const handleSignOut = () => {
    setMenuOpen(false)
    clearTokens()
    navigate('/signin', { replace: true })
  }

  const initials =
    (user?.first_name?.[0] ?? '') + (user?.last_name?.[0] ?? '')

  return (
    <>
      {/* ════════ DESKTOP SIDEBAR ════════ */}
      <aside className="dash-rail">
        <button
          type="button"
          className="dash-rail-brand"
          onClick={() => navigate('/')}
          aria-label="Youpata home"
        >
          Y
        </button>

        <nav className="dash-rail-nav">
          {PRIMARY.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `dash-rail-link${isActive ? ' is-active' : ''}`
              }
            >
              <span className="dash-rail-icon" aria-hidden="true">
                {item.icon}
              </span>
              <span className="dash-rail-label">{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="dash-rail-footer" ref={menuRef}>
          <button
            type="button"
            className="dash-avatar-btn"
            aria-label="Account menu"
            onClick={() => setMenuOpen((v) => !v)}
          >
            {initials.toUpperCase() || '?'}
          </button>

          {menuOpen && (
            <div className="dash-profile-menu" role="menu">
              {PROFILE_MENU.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className="dash-profile-menu-item"
                  onClick={() => setMenuOpen(false)}
                  role="menuitem"
                >
                  <span className="dash-profile-menu-icon" aria-hidden="true">
                    {item.icon}
                  </span>
                  {item.label}
                </NavLink>
              ))}
              <div className="dash-profile-menu-sep" />
              <button
                type="button"
                className="dash-profile-menu-item is-danger"
                onClick={handleSignOut}
                role="menuitem"
              >
                <span className="dash-profile-menu-icon" aria-hidden="true">
                  <FiPower size={20} />
                </span>
                Sign Out
              </button>
            </div>
          )}
        </div>
      </aside>

      {/* ════════ MOBILE BOTTOM BAR ════════ */}
      <nav className="dash-bottom-bar">
        {PRIMARY.slice(0, 4).map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) =>
              `dash-bottom-link${isActive ? ' is-active' : ''}`
            }
            aria-label={item.label}
          >
            <span aria-hidden="true">{item.icon}</span>
          </NavLink>
        ))}

        <button
          type="button"
          className="dash-bottom-avatar"
          aria-label="Account menu"
          onClick={() => setMenuOpen((v) => !v)}
        >
          {initials.toUpperCase() || '?'}
        </button>

        {menuOpen && (
          <div className="dash-profile-menu dash-profile-menu--bottom" role="menu">
            {PROFILE_MENU.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className="dash-profile-menu-item"
                onClick={() => setMenuOpen(false)}
                role="menuitem"
              >
                <span className="dash-profile-menu-icon" aria-hidden="true">
                  {item.icon}
                </span>
                {item.label}
              </NavLink>
            ))}
            <div className="dash-profile-menu-sep" />
            <button
              type="button"
              className="dash-profile-menu-item is-danger"
              onClick={handleSignOut}
              role="menuitem"
            >
              <span className="dash-profile-menu-icon" aria-hidden="true">
                <FiPower size={20} />
              </span>
              Sign Out
            </button>
          </div>
        )}
      </nav>
    </>
  )
}

export default DashboardSidebar