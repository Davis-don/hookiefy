// src/hooks/useAuth.ts

import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useNavigate, useLocation } from 'react-router-dom'
import { useAuthStore } from '../store/authStore'
import { useToast } from '../components/toaster/useToast'


// ============================================================
// API BASE
// ============================================================

const API_BASE = import.meta.env.VITE_API_URL
if (!API_BASE) throw new Error('VITE_API_URL is not set.')


// ============================================================
// TYPES
// ============================================================

export type AuthUser = {
  id: string
  email: string
  first_name: string
  last_name: string
  full_name: string
  /**
   * System-level role.
   * NOTE: `business` is legacy — a business is an entity owned by an
   * `individual`, not a separate user role. Kept here temporarily so
   * existing accounts keep working until the backend normalises to
   * `individual`. See ROLE_DASHBOARDS below.
   */
  role: 'individual' | 'business' | 'admin' | 'superadmin' | string
  auth_provider: string
  phone_number: string | null
  profile_image_url: string | null
  is_google_user: boolean
  is_active: boolean
  /** True once the user has picked interests for their home feed. */
  feed_prepared: boolean
}

export type AuthResponse = {
  message: string
  user: AuthUser
  tokens: { access: string; refresh: string }
  /** From the login/register response — true if UserInterest rows exist. */
  feed_prepared?: boolean
}

export type LoginPayload = { email: string; password: string }

export type RegisterPayload = {
  first_name: string
  last_name: string
  email: string
  password: string
  password2: string
}


// ============================================================
// ROLE → DASHBOARD MAP
// ============================================================

const ROLE_DASHBOARDS: Record<string, string> = {
  individual: '/account/individual',
  business: '/account/individual',
  admin: '/account/admin',
  superadmin: '/account/superadmin',
}

export function getDashboardForRole(role?: string): string {
  if (!role) return '/account/individual'
  return ROLE_DASHBOARDS[role] ?? '/account/individual'
}

/**
 * Resolve the post-authentication destination for a user.
 * Precedence: superadmin > admin > individual (handled by the map).
 */
export function getPostAuthPath(user?: AuthUser): string {
  if (!user) return '/account/individual'
  return getDashboardForRole(user.role)
}

/**
 * Admins and superadmins are locked to their own dashboards and must
 * never be honoured into an ordinary user route via a stale `from`.
 */
function isPrivileged(user?: AuthUser): boolean {
  return user?.role === 'admin' || user?.role === 'superadmin'
}

/**
 * Prepare-feed gate.
 * True when the user still needs to pick interests before reaching
 * the dashboard.
 */
function needsFeedSetup(data: AuthResponse): boolean {
  const flag =
    data.feed_prepared ??
    (data.user as AuthUser & { feed_prepared?: boolean }).feed_prepared
  return flag === false
}


// ============================================================
// FETCH HELPERS
// ============================================================

function extractError(data: unknown, fallback: string): string {
  if (typeof data !== 'object' || data === null) return fallback
  const obj = data as Record<string, unknown>
  return String(
    obj.message ||
    Object.values(obj).flat()[0] ||
    fallback
  )
}

async function loginUser(payload: LoginPayload): Promise<AuthResponse> {
  const res = await fetch(`${API_BASE}/account/login/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
  const data = await res.json()
  if (!res.ok) throw new Error(extractError(data, 'Sign in failed.'))
  return data
}

async function registerUser(payload: RegisterPayload): Promise<AuthResponse> {
  const res = await fetch(`${API_BASE}/account/register/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
  const data = await res.json()
  if (!res.ok) throw new Error(extractError(data, 'Registration failed.'))
  return data
}

async function googleAuth(code: string): Promise<AuthResponse> {
  const res = await fetch(`${API_BASE}/account/google/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ code }),
  })
  const data = await res.json()
  if (!res.ok) throw new Error(extractError(data, 'Google authentication failed.'))
  return data
}


// ============================================================
// THE HOOK
// ============================================================

export function useAuth() {
  const navigate = useNavigate()
  const location = useLocation()
  const queryClient = useQueryClient()
  const setTokens = useAuthStore((s) => s.setTokens)
  const { success, error } = useToast()

  // Only honour a `from` state that points into the protected app.
  const rawFrom = (location.state as { from?: string } | null)?.from
  const from =
    rawFrom && rawFrom.startsWith('/account/') ? rawFrom : undefined

  // ── Post-login: store tokens, refetch user, redirect ─────
  const onAuthSuccess = (data: AuthResponse) => {
    setTokens({
      access: data.tokens.access,
      refresh: data.tokens.refresh,
    })
    queryClient.invalidateQueries({ queryKey: ['currentUser'] })
    success(data.message || 'Login successful.')

    // 1. Feed not prepared → go to the standalone prepare-feed page
    //    first. It has no IndividualLayout; the user finishes setup
    //    there and then navigates to the dashboard.
    //    Privileged roles (admin/superadmin) are exempt — they don't
    //    use the individual feed.
    if (!isPrivileged(data.user) && needsFeedSetup(data)) {
      navigate('/prepare-feed', { replace: true })
      return
    }

    // 2. Admins/superadmins always go to their own dashboard.
    //    Everyone else may return to the protected page they
    //    originally requested, falling back to their role's
    //    default dashboard.
    const destination = isPrivileged(data.user)
      ? getPostAuthPath(data.user)
      : from ?? getPostAuthPath(data.user)

    navigate(destination, { replace: true })
  }

  // ── Email login ──────────────────────────────────────────
  const loginMutation = useMutation({
    mutationFn: loginUser,
    onSuccess: onAuthSuccess,
    onError: (err: Error) => error(err.message),
  })

  // ── Email signup ─────────────────────────────────────────
  const registerMutation = useMutation({
    mutationFn: registerUser,
    onSuccess: (data) => {
      success(data.message || 'Account created successfully.')
      navigate('/signin', { replace: true })
    },
    onError: (err: Error) => error(err.message),
  })

  // ── Google auth ──────────────────────────────────────────
  const googleMutation = useMutation({
    mutationFn: googleAuth,
    onSuccess: onAuthSuccess,
    onError: (err: Error) => error(err.message),
  })

  // ── Helpers ──────────────────────────────────────────────
  return {
    loginMutation,
    registerMutation,
    googleMutation,

    isSubmitting:
      loginMutation.isPending ||
      registerMutation.isPending ||
      googleMutation.isPending,

    login: (payload: LoginPayload) => loginMutation.mutate(payload),
    register: (payload: RegisterPayload) => registerMutation.mutate(payload),
    googleSignIn: (code: string) => googleMutation.mutate(code),

    isLoggingIn: loginMutation.isPending,
    isRegistering: registerMutation.isPending,
    isGooglePending: googleMutation.isPending,
  }
}