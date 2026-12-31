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
  feed_prepared: boolean
}

export type AuthResponse = {
  message: string
  user: AuthUser
  tokens: { access: string; refresh: string }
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

export function getPostAuthPath(user?: AuthUser): string {
  if (!user) return '/account/individual'
  return getDashboardForRole(user.role)
}

function isPrivileged(user?: AuthUser): boolean {
  return user?.role === 'admin' || user?.role === 'superadmin'
}


// ============================================================
// FETCH HELPERS
// ============================================================

function extractError(data: unknown, fallback: string): string {
  if (typeof data !== 'object' || data === null) return fallback

  const obj = data as Record<string, unknown>

  if (typeof obj.message === 'string' && obj.message.trim()) {
    return obj.message
  }

  const parts: string[] = []

  for (const value of Object.values(obj)) {
    if (Array.isArray(value)) {
      for (const item of value) {
        if (typeof item === 'string' && item.trim()) parts.push(item)
      }
    } else if (typeof value === 'string' && value.trim()) {
      parts.push(value)
    }
  }

  return parts.length ? parts.join(' ') : fallback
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
  if (!payload.password || !payload.password2) {
    throw new Error('Password and confirmation are both required.')
  }

  const res = await fetch(`${API_BASE}/account/register/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      first_name: payload.first_name,
      last_name: payload.last_name,
      email: payload.email,
      password: payload.password,
      password2: payload.password2,
    }),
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

  const rawFrom = (location.state as { from?: string } | null)?.from
  const from =
    rawFrom && rawFrom.startsWith('/account/') ? rawFrom : undefined

  // ── Post-login: store tokens, prime cache, redirect ──────
  const onAuthSuccess = (data: AuthResponse) => {
    setTokens({
      access: data.tokens.access,
      refresh: data.tokens.refresh,
    })

    // Prime the current-user cache with the auth-response user
    // (includes role from UserProfile). ProtectedRoute reads this
    // immediately — no refetch race, no bounce to "/".
    queryClient.setQueryData(['current-user'], data.user)

    success(data.message || 'Login successful.')

    const destination = isPrivileged(data.user)
      ? getPostAuthPath(data.user)
      : from ?? getPostAuthPath(data.user)

    navigate(destination, { replace: true })
  }

  // ── Email login ──────────────────────────────────────────
  const loginMutation = useMutation({
    mutationFn: loginUser,
    onSuccess: onAuthSuccess,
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
    retry: false,
    onSuccess: onAuthSuccess,
    onError: (err: Error) => error(err.message),
  })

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