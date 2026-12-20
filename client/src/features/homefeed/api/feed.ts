// src/features/homefeed/api/feed.ts

import { useAuthStore } from "../../../store/authStore";
import { ApiError } from "../../../features/individual/api/businesses";

// ════════════════════════════════════════════════════════
// TYPES
// ════════════════════════════════════════════════════════

export type FeedListingType =
  | "product" | "service" | "rental" | "property" | "job" | "other";

export type FeedCard = {
  id: string;
  title: string;
  description: string | null;
  listing_type: FeedListingType;
  price: string | null;
  currency: string;
  price_display: string;
  status: string;
  thumbnail: string | null;
  image_count: number;
  business_id: string;
  business_name: string;
  business_logo_url: string | null;    // ← added
  created_at: string;
};

export type FeedResponse = {
  count: number;
  page: number;
  page_size: number;
  strategy: string;
  results: FeedCard[];
};

export type FeedQuery = {
  page?: number;
  page_size?: number;
  listing_type?: FeedListingType;
  status?: string;
  business_id?: string;
  search?: string;
  strategy?: "rule" | "ai";
};

// ════════════════════════════════════════════════════════
// CONFIG
// ════════════════════════════════════════════════════════

const API_BASE = import.meta.env.VITE_API_URL;

function getAccessToken(): string | null {
  return useAuthStore.getState().access;
}

function authHeaders(extra: Record<string, string> = {}): HeadersInit {
  const token = getAccessToken();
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

function buildQueryString(query: FeedQuery): string {
  const params = new URLSearchParams();
  Object.entries(query).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      params.append(key, String(value));
    }
  });
  const qs = params.toString();
  return qs ? `?${qs}` : "";
}

// ════════════════════════════════════════════════════════
// ENDPOINTS
// ════════════════════════════════════════════════════════

export async function fetchFeed(query: FeedQuery = {}): Promise<FeedResponse> {
  const res = await fetch(
    `${API_BASE}/homefeed/mine/${buildQueryString(query)}`,
    { method: "GET", headers: authHeaders(), cache: "no-store" },
  );
  return handleJson<FeedResponse>(res);
}

// ── Placeholders for later (not wired yet) ───────────────
// When you add interactions (like, save, report, etc.) they go
// here and get their own hooks below. For now, only fetch exists.