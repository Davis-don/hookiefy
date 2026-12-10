
// src/components/ProtectedRoute/ProtectedRoute.tsx

import { Navigate, useLocation } from 'react-router-dom'

import { useCurrentUser } from '../../hooks/useCurrentUser'
import { useAuthStore } from '../../store/authStore'
import './protected-route.css'


type ProtectedRouteProps = {
  children: React.ReactNode

  /**
   * Optional system role(s) allowed to access this route.
   *
   * If omitted, any authenticated user is allowed.
   *
   * Examples:
   * requiredRole="superadmin"
   * requiredRole={['admin', 'superadmin']}
   */
  requiredRole?: string | string[]
}


function ProtectedRoute({
  children,
  requiredRole,
}: ProtectedRouteProps) {
  const location = useLocation()

  const access = useAuthStore((s) => s.access)

  const {
    data: user,
    isLoading,
    isError,
  } = useCurrentUser()


  // ============================================================
  // 1. NO ACCESS TOKEN
  // ============================================================

  if (!access) {
    return (
      <Navigate
        to="/signin"
        state={{ from: location.pathname }}
        replace
      />
    )
  }


  // ============================================================
  // 2. FETCHING CURRENT USER
  // ============================================================

  if (isLoading) {
    return (
      <div className="route-loading">
        <div className="route-loading-spinner" />
        <p>Loading…</p>
      </div>
    )
  }


  // ============================================================
  // 3. INVALID OR EXPIRED SESSION
  // ============================================================

  if (isError || !user) {
    return (
      <Navigate
        to="/signin"
        state={{ from: location.pathname }}
        replace
      />
    )
  }


  // ============================================================
  // 4. SYSTEM ROLE AUTHORIZATION
  // Only applies when requiredRole is provided.
  // ============================================================

  if (requiredRole) {
    const allowedRoles = Array.isArray(requiredRole)
      ? requiredRole
      : [requiredRole]

    if (!allowedRoles.includes(user.role)) {
      return (
        <Navigate
          to="/"
          state={{ unauthorized: true }}
          replace
        />
      )
    }
  }


  // ============================================================
  // 5. AUTHORIZED
  // ============================================================

  return <>{children}</>
}


export default ProtectedRoute