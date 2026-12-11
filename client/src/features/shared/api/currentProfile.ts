// src/api/currentProfile.ts
//
// Handles ONLY the UserProfile model + profile image.
// Requires the token from the Zustand auth store.

import { useAuthStore } from '../../../store/authStore'

// ════════════════════════════════════════════════════════
// Types
// ════════════════════════════════════════════════════════

export type ProfileInfo = {
  id: string
  user_id: string
  role: string
  phone_number: string | null
  bio: string | null
  location: string | null
  profile_image_url: string | null
  profile_image_public_id: string | null
  auth_provider: string
  is_google_user: boolean
  has_profile_image: boolean
  created_at: string
  updated_at: string
}

export type ProfileUpdateResponse = {
  message: string
  profile: ProfileInfo
}

export type ProfileImageUploadResponse = {
  message: string
  profile: ProfileInfo
  image: {
    url: string
    public_id: string
  }
}

export type ProfileImageDeleteResponse = {
  message: string
  profile: ProfileInfo
}

export type UpdateProfilePayload = {
  phone_number?: string | null
  bio?: string | null
  location?: string | null
  profile_image_url?: string | null
  profile_image_public_id?: string | null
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
// Endpoints — PROFILE
// ════════════════════════════════════════════════════════

export async function fetchProfile(): Promise<ProfileInfo> {
  const res = await fetch(`${API_BASE}/account/profile/`, {
    method: 'GET',
    headers: authHeaders(),
    cache: 'no-store',
  })
  return handleJson<ProfileInfo>(res)
}

export async function patchProfile(
  payload: UpdateProfilePayload,
): Promise<ProfileInfo> {
  const res = await fetch(`${API_BASE}/account/profile/update/`, {
    method: 'PATCH',
    headers: authHeaders({ 'Content-Type': 'application/json' }),
    body: JSON.stringify(payload),
    cache: 'no-store',
  })
  const data = await handleJson<ProfileUpdateResponse>(res)
  return data.profile
}

// ════════════════════════════════════════════════════════
// Endpoints — PROFILE IMAGE
// ════════════════════════════════════════════════════════

export async function uploadProfileImage(
  file: File,
): Promise<ProfileImageUploadResponse> {
  const form = new FormData()
  form.append('image', file)

  const res = await fetch(`${API_BASE}/account/profile/image/upload/`, {
    method: 'POST',
    // Note: do NOT set Content-Type — the browser sets multipart boundary.
    headers: authHeaders(),
    body: form,
    cache: 'no-store',
  })
  return handleJson<ProfileImageUploadResponse>(res)
}

export async function deleteProfileImage(): Promise<ProfileImageDeleteResponse> {
  const res = await fetch(`${API_BASE}/account/profile/image/`, {
    method: 'DELETE',
    headers: authHeaders(),
    cache: 'no-store',
  })
  return handleJson<ProfileImageDeleteResponse>(res)
}