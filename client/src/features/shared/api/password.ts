// src/api/password.ts
//
// Change the authenticated user's password.

import { useAuthStore } from '../../../store/authStore'

// ════════════════════════════════════════════════════════
// Types
// ════════════════════════════════════════════════════════

export type UpdatePasswordPayload = {
  old_password: string
  new_password: string
  new_password2: string
}

export type UpdatePasswordResponse = {
  message: string
}

// ════════════════════════════════════════════════════════
// Config
// ════════════════════════════════════════════════════════

const API_BASE = import.meta.env.VITE_API_URL

// ════════════════════════════════════════════════════════
// Helpers
// ════════════════════════════════════════════════════════

function authHeaders(extra: Record<string, string> = {}): HeadersInit {
  const token = useAuthStore.getState().access
  return {
    Accept: 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...extra,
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
  const text = await res.text()
  const contentType = res.headers.get('content-type') ?? ''

  let json: unknown = null
  if (text) {
    try {
      json = JSON.parse(text)
    } catch {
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
// Endpoint
// ════════════════════════════════════════════════════════

export async function changePassword(
  payload: UpdatePasswordPayload,
): Promise<UpdatePasswordResponse> {
  const res = await fetch(`${API_BASE}/account/password/change/`, {
    method: 'POST',
    headers: authHeaders({ 'Content-Type': 'application/json' }),
    body: JSON.stringify(payload),
    cache: 'no-store',
  })
  return handleJson<UpdatePasswordResponse>(res)
}