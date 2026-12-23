// src/features/individual/api/userInterests.ts

import { useAuthStore } from '../../../store/authStore'

const API_BASE = import.meta.env.VITE_API_URL
const ENDPOINT = `${API_BASE}/userinterests/create/`


export type UserInterest = {
  id: string
  category: string
  category_name: string
  category_slug: string
  weight: number
  created_at: string
}

export type AddInterestsPayload = {
  categories: string[]
}

export type AddInterestsResponse = {
  added: number
  already_existing: string[]
  message: string
  interests: UserInterest[]
}


function authHeader(): HeadersInit {
  const access = useAuthStore.getState().access
  if (!access) throw new Error('Not authenticated')
  return {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${access}`,
  }
}


/** Pull a human-readable error out of a DRF error response. */
async function extractError(res: Response): Promise<string> {
  try {
    const body = await res.json()
    // DRF field errors: { categories: ["..."] } or { detail: "..." }
    if (typeof body?.detail === 'string') return body.detail
    if (body && typeof body === 'object') {
      const first = Object.values(body).flat?.()[0]
      if (typeof first === 'string') return first
    }
    return `Request failed (${res.status})`
  } catch {
    const text = await res.text().catch(() => '')
    return text || `Request failed (${res.status})`
  }
}


/** GET — list the user's current interests. */
export async function fetchUserInterests(): Promise<UserInterest[]> {
  const res = await fetch(ENDPOINT, {
    method: 'GET',
    headers: authHeader(),
  })
  if (!res.ok) {
    throw new Error(await extractError(res))
  }
  return res.json()
}


/** POST — add one or more categories (add-only, idempotent). */
export async function addUserInterests(
  payload: AddInterestsPayload,
): Promise<AddInterestsResponse> {
  const res = await fetch(ENDPOINT, {
    method: 'POST',
    headers: authHeader(),
    body: JSON.stringify(payload),
  })
  if (!res.ok) {
    throw new Error(await extractError(res))
  }
  return res.json()
}