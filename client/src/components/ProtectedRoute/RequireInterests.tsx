// src/components/ProtectedRoute/RequireInterests.tsx

import { Navigate, useLocation } from 'react-router-dom'

import { useUserInterests } from '../../features/individual/hooks/useUserInterests'
import Appopennerspinner from '../appopener/Appopennerspinner'


/**
 * Wraps routes that require the user to have completed the
 * Prepare-Feed step (i.e. saved at least one category).
 *
 * - While interests are loading → shows the app opener spinner.
 * - If interests error out → fails open (lets the user through)
 *   so a flaky API doesn't lock them out of the dashboard.
 * - If the user has zero interests → redirects to /prepare-feed.
 */
function RequireInterests({ children }: { children: React.ReactNode }) {
  const location = useLocation()
  const { data: interests, isLoading, isError } = useUserInterests()

  if (isLoading) {
    return <Appopennerspinner />
  }

  // Fail open — don't lock the user out of the dashboard if the
  // interests endpoint is temporarily down.
  if (isError) {
    return <>{children}</>
  }

  if (!interests || interests.length === 0) {
    // Remember where they were trying to go so we can send them
    // back after they finish prepare-feed.
    return (
      <Navigate
        to="/prepare-feed"
        replace
        state={{ from: location.pathname }}
      />
    )
  }

  return <>{children}</>
}

export default RequireInterests