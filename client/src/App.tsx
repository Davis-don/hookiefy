// src/App.tsx

import { useEffect } from 'react'
import {
  BrowserRouter as Router,
  Routes,
  Route,
  useLocation,
} from 'react-router-dom'

import Homepage from './pages/Homepage'
import Mainlayout from './layouts/Mainlayout'
import Signin from './pages/Signin'
import Join from './pages/Join'
import Terms from './pages/Terms'
import Privacy from './pages/Privacy'
import Cookies from './pages/Cookies'

// ── Layouts ─────────────────────────────────────────────
import IndividualLayout from './layouts/IndividualLayout'
import BusinessLayout from './layouts/BusinessLayout'

// ── Individual dashboard pages ──────────────────────────
import DashboardHome from './features/individual/pages/DashboardHome'
import Profile from './features/individual/pages/Profile'
import Activity from './features/individual/pages/Activity'
import SavedItems from './features/individual/pages/SavedItems'
import Notifications from './features/individual/pages/Notifications'
import MyBusinesses from './features/individual/pages/MyBusinesses'
import CreateBusiness from './features/individual/pages/CreateBusiness'
import Settings from './features/individual/pages/Settings'
import Security from './features/individual/pages/Security'
import HelpSupport from './features/individual/pages/HelpSupport'
import Search from './features/individual/pages/Search'

// ── Business dashboard tabs ─────────────────────────────
import BusinessListings from './features/business/components/BusinessListings'
import BusinessSettings from './features/business/components/BusinessSettings'
import BusinessProfile from './features/business/components/BusinessProfile'

// ── Other dashboards ────────────────────────────────────
import Adminaccount from './features/admin/pages/Adminaccount'
import Superadminaccount from './features/superadmin/pages/Superadminaccount'

import ProtectedRoute from './components/ProtectedRoute/ProtectedRoute'
import AppToaster from './components/toaster/Toast'

import { useCurrentUser } from './hooks/useCurrentUser'
import { useAuthStore } from './store/authStore'


// ============================================================
// SCROLL TO TOP ON ROUTE CHANGE
// ============================================================

function ScrollToTop() {
  const { pathname, hash } = useLocation()

  useEffect(() => {
    if (hash) return
    window.scrollTo({ top: 0, behavior: 'auto' })
  }, [pathname, hash])

  return null
}


// ============================================================
// AUTH BOOTSTRAP
// Fetches user from backend on load. If token is invalid,
// clears it so the app knows we're logged out.
// ============================================================

function AuthBootstrap() {
  const { isError } = useCurrentUser()
  const clearTokens = useAuthStore((s) => s.clearTokens)

  useEffect(() => {
    if (isError) clearTokens()
  }, [isError, clearTokens])

  return null
}


// ============================================================
// APP
// ============================================================

function App() {
  return (
    <div className="app">
      <Router>
        <ScrollToTop />
        <AuthBootstrap />

        <Routes>
          {/* ================================
              PUBLIC ROUTES
              ================================ */}
          <Route
            path="/"
            element={
              <Mainlayout>
                <Homepage />
              </Mainlayout>
            }
          />
          <Route path="/signin" element={<Signin />} />
          <Route path="/join" element={<Join />} />
          <Route path="/terms" element={<Terms />} />
          <Route path="/privacy" element={<Privacy />} />
          <Route path="/cookies" element={<Cookies />} />

          {/* ================================
              PROTECTED ROUTES
              ================================ */}

          {/* ── Individual dashboard ─────────────────────
              Nested layout. Child paths are RELATIVE (no
              leading slash) so they render inside
              IndividualLayout's <Outlet />. */}
          <Route
            path="/account/individual"
            element={
              <ProtectedRoute>
                <IndividualLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<DashboardHome />} />
            <Route path="profile" element={<Profile />} />
            <Route path="activity" element={<Activity />} />
            <Route path="saved" element={<SavedItems />} />
            <Route path="notifications" element={<Notifications />} />
            <Route path="businesses" element={<MyBusinesses />} />
            <Route path="businesses/new" element={<CreateBusiness />} />
            <Route path="settings" element={<Settings />} />
            <Route path="security" element={<Security />} />
            <Route path="help" element={<HelpSupport />} />
            <Route path="search" element={<Search />} />
          </Route>

          {/* ── Business dashboard ───────────────────────
              Per-business context. Sidebar/header come from
              BusinessLayout; every tab reads `business`
              from <Outlet context>. Three tabs only:
              Listings · Settings · Profile. */}
          <Route
            path="/account/business/:businessId"
            element={
              <ProtectedRoute>
                <BusinessLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<BusinessListings />} />
            <Route path="settings" element={<BusinessSettings />} />
            <Route path="profile" element={<BusinessProfile />} />
          </Route>

          {/* ── Admin dashboard ──────────────────────────
              admin OR superadmin can view */}
          <Route
            path="/account/admin"
            element={
              <ProtectedRoute requiredRole={['admin', 'superadmin']}>
                <Adminaccount />
              </ProtectedRoute>
            }
          />

          {/* ── Superadmin dashboard ─────────────────────
              superadmin only */}
          <Route
            path="/account/superadmin"
            element={
              <ProtectedRoute requiredRole="superadmin">
                <Superadminaccount />
              </ProtectedRoute>
            }
          />
        </Routes>

        <AppToaster />
      </Router>
    </div>
  )
}

export default App