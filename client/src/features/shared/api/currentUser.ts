// src/api/currentUser.ts
//
// Handles ONLY the auth_user (Accounts) table.
// Token is read from the Zustand auth store (persisted
// under localStorage key "yp-auth").

import { useAuthStore } from '../../../store/authStore'

// ════════════════════════════════════════════════════════
// Types
// ════════════════════════════════════════════════════════

export type UserInfo = {
  id: string
  email: string
  first_name: string
  last_name: string
  full_name: string
  is_active: boolean
  date_joined: string
  last_login: string | null
}

export type UserResponse = {
  authenticated?: boolean
  user: UserInfo
}

export type UserUpdateResponse = {
  message: string
  user: UserInfo
}

export type UpdateUserPayload = {
  first_name?: string
  last_name?: string
  email?: string
}

// ════════════════════════════════════════════════════════
// Config
// ════════════════════════════════════════════════════════

const API_BASE = import.meta.env.VITE_API_URL

// ════════════════════════════════════════════════════════
// Helpers
// ════════════════════════════════════════════════════════

function getAccessToken(): string | null {
  // Zustand persist rehydrates localStorage on module load,
  // so this is always the current in-memory value.
  return useAuthStore.getState().access
}

function authHeaders(): HeadersInit {
  const token = getAccessToken()
  return {
    'Content-Type': 'application/json',
    Accept: 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  }
}

export class ApiError extends Error {
  status: number
  data: unknown

  constructor(status: number, data: unknown) {
    super('Request failed')
    this.status = status
    this.data = data
  }
}

async function handleJson<T>(res: Response): Promise<T> {
  if (res.status === 304) {
    throw new ApiError(304, {
      detail: 'Cached response — retry with a fresh request.',
    })
  }

  const text = await res.text()
  const contentType = res.headers.get('content-type') ?? ''

  let json: unknown = null
  if (text) {
    try {
      json = JSON.parse(text)
    } catch {
      console.error('[currentUser] Non-JSON response', {
        url: res.url,
        status: res.status,
        contentType,
        bodyStart: text.slice(0, 300),
      })
      throw new ApiError(res.status, {
        detail: contentType.includes('text/html')
          ? `Server returned HTML (${res.status}). Endpoint likely 404'd or hit the SPA fallback.`
          : `Server returned non-JSON response (${res.status}).`,
      })
    }
  }

  if (!res.ok) {
    throw new ApiError(res.status, json)
  }

  return json as T
}

// ════════════════════════════════════════════════════════
// Endpoints
// ════════════════════════════════════════════════════════

export async function fetchUser(): Promise<UserInfo> {
  const res = await fetch(`${API_BASE}/account/me/`, {
    method: 'GET',
    headers: authHeaders(),
    cache: 'no-store',
  })
  const data = await handleJson<UserResponse>(res)
  return data.user
}

export async function patchUser(
  payload: UpdateUserPayload,
): Promise<UserInfo> {
  const res = await fetch(`${API_BASE}/account/me/update/`, {
    method: 'PATCH',
    headers: authHeaders(),
    body: JSON.stringify(payload),
    cache: 'no-store',
  })
  const data = await handleJson<UserUpdateResponse>(res)
  return data.user
}