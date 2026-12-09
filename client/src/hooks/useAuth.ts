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
  role: 'individual' | 'business' | 'admin' | 'superadmin' | string
  auth_provider: string
  phone_number: string | null
  profile_image_url: string | null
  is_google_user: boolean
  is_active: boolean
}

export type AuthResponse = {
  message: string
  user: AuthUser
  tokens: { access: string; refresh: string }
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
  business: '/account/business',
  admin: '/account/admin',
  superadmin: '/account/superadmin',
}

export function getDashboardForRole(role?: string): string {
  if (!role) return '/'
  return ROLE_DASHBOARDS[role] ?? '/'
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

// ── Google: client only ever sends the short-lived `code` ──
// The backend exchanges it for an ID token using its secret,
// verifies it, then returns our own JWT pair.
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

  const from = (location.state as { from?: string })?.from

  // ── Post-login: store tokens, refetch user, redirect ─────
  const onAuthSuccess = (data: AuthResponse) => {
    setTokens({
      access: data.tokens.access,
      refresh: data.tokens.refresh,
    })
    queryClient.invalidateQueries({ queryKey: ['currentUser'] })
    success(data.message || 'Login successful.')
    const destination = from ?? getDashboardForRole(data.user?.role)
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
    // Mutations — inspect `.isPending`, `.error`, `.mutate()` from the component
    loginMutation,
    registerMutation,
    googleMutation,

    // Convenience
    isSubmitting:
      loginMutation.isPending ||
      registerMutation.isPending ||
      googleMutation.isPending,

    // Action wrappers — call these from your forms
    login: (payload: LoginPayload) => loginMutation.mutate(payload),
    register: (payload: RegisterPayload) => registerMutation.mutate(payload),
    // The argument is the Google auth `code` from useGoogleLogin({ flow: 'auth-code' })
    googleSignIn: (code: string) => googleMutation.mutate(code),

    // Per-action loading flags
    isLoggingIn: loginMutation.isPending,
    isRegistering: registerMutation.isPending,
    isGooglePending: googleMutation.isPending,
  }
}