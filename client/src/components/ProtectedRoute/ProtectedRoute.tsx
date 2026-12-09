// src/components/ProtectedRoute/ProtectedRoute.tsx

import { Navigate, useLocation } from 'react-router-dom'

import { useCurrentUser } from '../../hooks/useCurrentUser'
import { useAuthStore } from '../../store/authStore'
import './protected-route.css'


type ProtectedRouteProps = {
  children: React.ReactNode

  /**
   * Optional role(s) allowed to access this route.
   * If omitted, any authenticated user is allowed.
   *
   * Example: requiredRole="superadmin"
   *          requiredRole={['admin', 'superadmin']}
   */
  requiredRole?: string | string[]
}


function ProtectedRoute({ children, requiredRole }: ProtectedRouteProps) {
  const location = useLocation()
  const access = useAuthStore((s) => s.access)
  const { data: user, isLoading } = useCurrentUser()

  // ── 1. No token → redirect to sign-in ────────────────────
  if (!access) {
    return (
      <Navigate
        to="/signin"
        state={{ from: location.pathname }}
        replace
      />
    )
  }

  // ── 2. Fetching user → show loader ──────────────────────
  if (isLoading) {
    return (
      <div className="route-loading">
        <div className="route-loading-spinner" />
        <p>Loading…</p>
      </div>
    )
  }

  // ── 3. Token exists but user fetch failed → invalid ─────
  // (expired token, revoked, backend rejects)
  if (!user) {
    return (
      <Navigate
        to="/signin"
        state={{ from: location.pathname }}
        replace
      />
    )
  }

  // ── 4. Role check ──────────────────────────────────────
  if (requiredRole) {
    const allowed = Array.isArray(requiredRole)
      ? requiredRole
      : [requiredRole]

    if (!allowed.includes(user.role)) {
      return (
        <Navigate
          to="/"
          state={{ unauthorized: true }}
          replace
        />
      )
    }
  }

  // ── 5. Authorized — render children ────────────────────
  return <>{children}</>
}

export default ProtectedRoute