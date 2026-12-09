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

import Individualaccount from './features/individual/pages/Individualaccount'
import Businessaccount from './features/business/pages/Businessaccount'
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
              Role-gated per dashboard
              ================================ */}

          {/* Individual dashboard */}
          <Route
            path="/account/individual"
            element={
              <ProtectedRoute requiredRole="individual">
                <Individualaccount />
              </ProtectedRoute>
            }
          />

          {/* Business dashboard */}
          <Route
            path="/account/business"
            element={
              <ProtectedRoute requiredRole="business">
                <Businessaccount />
              </ProtectedRoute>
            }
          />

          {/* Admin dashboard — admin OR superadmin can view */}
          <Route
            path="/account/admin"
            element={
              <ProtectedRoute requiredRole={['admin', 'superadmin']}>
                <Adminaccount />
              </ProtectedRoute>
            }
          />

          {/* Superadmin dashboard — superadmin only */}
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