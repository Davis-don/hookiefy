// src/components/dashboard/DashboardSidebar.tsx

import { type ReactNode } from 'react'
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

type NavItem = {
  label: string
  to: string
  icon: ReactNode
  end?: boolean
}

const ICON_SIZE = 26
const ACCOUNT_ICON_SIZE = 22

const PRIMARY: NavItem[] = [
  { label: 'Dashboard',     to: '/account/individual',               icon: <FiHome size={ICON_SIZE} />,     end: true },
  { label: 'Activity',      to: '/account/individual/activity',      icon: <FiActivity size={ICON_SIZE} /> },
  { label: 'Businesses',    to: '/account/individual/businesses',    icon: <FiGrid size={ICON_SIZE} /> },
  { label: 'Saved',         to: '/account/individual/saved',         icon: <FiBookmark size={ICON_SIZE} /> },
  { label: 'Notifications', to: '/account/individual/notifications', icon: <FiBell size={ICON_SIZE} /> },
]

const ACCOUNT: NavItem[] = [
  { label: 'My Profile',     to: '/account/individual/profile',  icon: <FiUser size={ACCOUNT_ICON_SIZE} /> },
  { label: 'Settings',       to: '/account/individual/settings', icon: <FiSettings size={ACCOUNT_ICON_SIZE} /> },
  { label: 'Security',       to: '/account/individual/security', icon: <FiShield size={ACCOUNT_ICON_SIZE} /> },
  { label: 'Help & Support', to: '/account/individual/help',     icon: <FiHelpCircle size={ACCOUNT_ICON_SIZE} /> },
]

function DashboardSidebar() {
  const navigate = useNavigate()
  const { data: user } = useCurrentUser()
  const clearTokens = useAuthStore((s) => s.clearTokens)

  const initials =
    ((user?.first_name?.[0] ?? '') + (user?.last_name?.[0] ?? '')).toUpperCase() || '?'

  const handleSignOut = () => {
    clearTokens()
    navigate('/signin', { replace: true })
  }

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

        {/* Primary nav */}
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

        {/* Account nav */}
        <nav className="dash-rail-nav dash-rail-account" aria-label="Account">
          <div className="dash-rail-heading">Account</div>

          {ACCOUNT.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `dash-rail-link dash-rail-link--account${isActive ? ' is-active' : ''}`
              }
            >
              <span className="dash-rail-icon" aria-hidden="true">
                {item.icon}
              </span>
              <span className="dash-rail-label">{item.label}</span>
            </NavLink>
          ))}

          <div className="dash-rail-sep" />

          <button
            type="button"
            className="dash-rail-link dash-rail-link--account is-danger"
            onClick={handleSignOut}
          >
            <span className="dash-rail-icon" aria-hidden="true">
              <FiPower size={ACCOUNT_ICON_SIZE} />
            </span>
            <span className="dash-rail-label">Sign Out</span>
          </button>
        </nav>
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
          aria-label="Go to my profile"
          title="My Profile"
          onClick={() => navigate('/account/individual/profile')}
        >
          {initials}
        </button>
      </nav>
    </>
  )
}

export default DashboardSidebar