// src/hooks/useCurrentUser.ts

import { useQuery } from '@tanstack/react-query'
import { useAuthStore } from '../store/authStore'

export type AuthUser = {
  id: string
  email: string
  first_name: string
  last_name: string
  full_name: string
  role: string
  phone_number: string | null
  bio: string | null
  location: string | null
  profile_image_url: string | null
  profile_image_public_id: string | null
  auth_provider: string
  is_google_user: boolean
  is_active: boolean
  date_joined: string
  last_login: string | null
}

const API_BASE = import.meta.env.VITE_API_URL

async function fetchCurrentUser(access: string): Promise<AuthUser> {
  const res = await fetch(`${API_BASE}/account/auth-check/`, {
    headers: { Authorization: `Bearer ${access}` },
  })
  if (!res.ok) throw new Error('Not authenticated')
  const data = await res.json()
  return data.user as AuthUser
}

export function useCurrentUser() {
  const access = useAuthStore((s) => s.access)

  return useQuery({
    queryKey: ['currentUser', access],
    queryFn: () => fetchCurrentUser(access as string),
    enabled: !!access,
    staleTime: 5 * 60 * 1000,
    retry: false,
  })
}