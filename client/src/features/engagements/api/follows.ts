// src/features/engagements/api/follows.ts

import { useAuthStore } from "../../../store/authStore";
import { ApiError } from "../../../features/individual/api/businesses";

// ════════════════════════════════════════════════════════
// TYPES
// ════════════════════════════════════════════════════════

export type UserFollow = {
  id: string;
  user: string;
  user_email: string;
  user_name: string;
  business: string;
  business_name: string;
  created_at: string;
};

export type FollowListResponse = {
  count: number;
  results: UserFollow[];
};

export type CreateFollowResponse = {
  message: string;
  follow: UserFollow;
};

export type DeleteFollowResponse = {
  message: string;
  deleted: boolean;
};

export type BusinessFollowCountResponse = {
  count: number;
};

// ════════════════════════════════════════════════════════
// CONFIG
// ════════════════════════════════════════════════════════

const API_BASE = import.meta.env.VITE_API_URL;

function authHeaders(extra: Record<string, string> = {}): HeadersInit {
  const token = useAuthStore.getState().access;
  return {
    Accept: "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...extra,
  };
}

async function handleJson<T>(res: Response): Promise<T> {
  const text = await res.text();
  let json: unknown = null;
  if (text) {
    try {
      json = JSON.parse(text);
    } catch {
      if (!res.ok) {
        throw new ApiError(res.status, {
          message: `Server returned non-JSON (${res.status}).`,
          raw: text.slice(0, 300),
        });
      }
    }
  }
  if (!res.ok) throw new ApiError(res.status, json);
  return json as T;
}

// ════════════════════════════════════════════════════════
// ENDPOINTS
// ════════════════════════════════════════════════════════

export async function fetchFollows(): Promise<UserFollow[]> {
  const res = await fetch(`${API_BASE}/engagements/follows/`, {
    method: "GET",
    headers: authHeaders(),
    cache: "no-store",
  });
  const data = await handleJson<FollowListResponse>(res);
  return data.results ?? [];
}

export async function createFollow(
  businessId: string,
): Promise<CreateFollowResponse> {
  const res = await fetch(`${API_BASE}/engagements/follows/create/`, {
    method: "POST",
    headers: authHeaders({ "Content-Type": "application/json" }),
    body: JSON.stringify({ business: businessId }),
    cache: "no-store",
  });
  return handleJson<CreateFollowResponse>(res);
}

export async function deleteFollow(
  businessId: string,
): Promise<DeleteFollowResponse> {
  const res = await fetch(
    `${API_BASE}/engagements/follows/${businessId}/`,
    {
      method: "DELETE",
      headers: authHeaders(),
      cache: "no-store",
    },
  );

  if (res.status === 404) {
    return { message: "Not following (no-op).", deleted: false };
  }

  return handleJson<DeleteFollowResponse>(res);
}

export async function fetchBusinessFollowsCount(
  businessId: string,
): Promise<number> {
  const res = await fetch(
    `${API_BASE}/engagements/businesses/${businessId}/followers/count/`,
    {
      method: "GET",
      headers: authHeaders(),
      cache: "no-store",
    },
  );
  const data = await handleJson<BusinessFollowCountResponse>(res);
  return data.count ?? 0;
}