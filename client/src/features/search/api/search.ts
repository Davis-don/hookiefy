// src/features/search/api/search.ts

import { useAuthStore } from "../../../store/authStore";
import { ApiError } from "../../individual/api/businesses";

// ════════════════════════════════════════════════════════
// TYPES
// ════════════════════════════════════════════════════════

export type SearchResultType = "listing" | "business" | "category";

export type SearchResult = {
  id: string;
  type: SearchResultType;
  title: string;
  subtitle: string;
  url: string;
  /** Optional — backend may add later, card will use as avatar when present. */
  image_url?: string | null;
};

export type SearchResponse = {
  query: string;
  count: number;
  results: SearchResult[];
};

// ════════════════════════════════════════════════════════
// CONFIG
// ════════════════════════════════════════════════════════

const API_BASE = import.meta.env.VITE_API_URL;

function authHeaders(): HeadersInit {
  const token = useAuthStore.getState().access;
  const headers: HeadersInit = { Accept: "application/json" };
  if (token) headers["Authorization"] = `Bearer ${token}`;
  return headers;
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
// ENDPOINT (available if you later switch to a hook)
// ════════════════════════════════════════════════════════

export async function searchApi(q: string, limit?: number): Promise<SearchResponse> {
  const params = new URLSearchParams();
  params.append("q", q);
  if (limit !== undefined) params.append("limit", String(limit));

  const res = await fetch(`${API_BASE}/search/?${params.toString()}`, {
    method: "GET",
    headers: authHeaders(),
    cache: "no-store",
  });
  return handleJson<SearchResponse>(res);
}