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

import Notifications from './features/individual/pages/Notifications'
import MyBusinesses from './features/individual/pages/MyBusinesses'
import CreateBusiness from './features/individual/pages/CreateBusiness'

import Search from './features/individual/pages/Search'
import PrepareFeed from './features/individual/pages/PrepareFeed'

// ── Detail pages (fixed routes, ID from store) ──────────
import ListingDetail from './features/listings/pages/ListingDetail'
import BusinessPublicProfile from './features/business/pages/BusinessPublicProfile'

// ── Business dashboard tabs ─────────────────────────────
import BusinessListings from './features/business/components/BusinessListings'
import BusinessSettings from './features/business/components/BusinessSettings'
import BusinessProfile from './features/business/components/BusinessProfile'
import BusinessConnections from './features/business/pages/BusinessConnections'

// ── Other dashboards ────────────────────────────────────
import Adminaccount from './features/admin/pages/Adminaccount'
import Superadminaccount from './features/superadmin/pages/Superadminaccount'

import ProtectedRoute from './components/ProtectedRoute/ProtectedRoute'
import RequireInterests from './components/ProtectedRoute/RequireInterests'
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

          {/* ── Prepare feed ─────────────────────────────
              Standalone page — no IndividualLayout.
              Opens before the dashboard when the user
              has not yet picked any interests. */}
          <Route
            path="/prepare-feed"
            element={
              <ProtectedRoute>
                <PrepareFeed />
              </ProtectedRoute>
            }
          />

          {/* ── Individual dashboard ─────────────────────
              Detail pages are fixed routes — no :id in
              the URL. The listing / business ID comes
              from the viewStore (Zustand + localStorage).

              RequireInterests blocks access until the user
              has saved at least one category in PrepareFeed. */}
          <Route
            path="/account/individual"
            element={
              <ProtectedRoute>
                <RequireInterests>
                  <IndividualLayout />
                </RequireInterests>
              </ProtectedRoute>
            }
          >
            <Route index element={<DashboardHome />} />
            <Route path="profile" element={<Profile />} />
            <Route path="notifications" element={<Notifications />} />
            <Route path="businesses" element={<MyBusinesses />} />
            <Route path="businesses/new" element={<CreateBusiness />} />
            <Route path="search" element={<Search />} />

            {/* Detail pages — fixed paths, no :id */}
            <Route
              path="listing"
              element={<ListingDetail />}
            />
            <Route
              path="business"
              element={<BusinessPublicProfile />}
            />
          </Route>

          {/* ── Business dashboard ─────────────────────── */}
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
            <Route path="connections" element={<BusinessConnections />} />
          </Route>

          {/* ── Admin dashboard ────────────────────────── */}
          <Route
            path="/account/admin"
            element={
              <ProtectedRoute requiredRole={['admin', 'superadmin']}>
                <Adminaccount />
              </ProtectedRoute>
            }
          />

          {/* ── Superadmin dashboard ───────────────────── */}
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