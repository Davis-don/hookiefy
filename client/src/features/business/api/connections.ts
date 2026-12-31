// src/features/business/api/connections.ts

import { useAuthStore } from "../../../store/authStore";
import { ApiError } from "../../../features/individual/api/businesses";

// ════════════════════════════════════════════════════════
// TYPES
// ════════════════════════════════════════════════════════

export type BusinessSummary = {
  id: string;
  name: string;
  description: string;
  logo_url: string | null;

  category_id: string | null;
  category_name: string | null;

  location: string | null;
  address: string | null;
  phone_number: string | null;
  email: string | null;
  website: string | null;

  verification_status: "pending" | "verified" | "rejected";
  status: "active" | "paused" | "draft" | "closed" | "suspended";
  status_display: string;
  verification_status_display: string;

  likes_count: number;
  follows_count: number;

  created_at: string | null;
};

export type SuggestionMatch = BusinessSummary & {
  match_score: number;
  match_reasons: string[];
};

export type SuggestionsResponse = {
  count: number;
  page: number;
  page_size: number;
  has_next: boolean;
  has_previous: boolean;
  next_page: number | null;
  previous_page: number | null;
  results: SuggestionMatch[];
};

export type ConnectionStatus = "pending" | "accepted" | "rejected" | "blocked";

export type BusinessConnection = {
  id: string;
  requester: string;
  requester_name: string;
  receiver: string;
  receiver_name: string;
  status: ConnectionStatus;
  created_at: string;
  updated_at: string;
};

export type ConnectionMessage = {
  id: string;
  connection: string;
  sender: string;
  sender_name: string;
  message: string;
  created_at: string;
};

export type PendingConnection = {
  id: string;
  status: ConnectionStatus;
  created_at: string;
  updated_at: string;
  requester: BusinessSummary;
  receiver: {
    id: string;
    name: string;
  };
};

export type PendingConnectionsResponse = {
  count: number;
  results: PendingConnection[];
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

// ════════════════════════════════════════════════════════
// ENDPOINTS
// ════════════════════════════════════════════════════════

/** GET /businessConnections/businesses/<businessId>/connections/suggestions/ */
export async function fetchSuggestions(
  businessId: string,
  page = 1,
  pageSize = 10,
): Promise<SuggestionsResponse> {
  const params = new URLSearchParams({
    page: String(page),
    page_size: String(pageSize),
  });

  const res = await fetch(
    `${API_BASE}/businessConnections/businesses/${businessId}/connections/suggestions/?${params.toString()}`,
    { method: "GET", headers: authHeaders(), cache: "no-store" },
  );
  return handleJson<SuggestionsResponse>(res);
}

/** GET /businessConnections/businesses/<businessId>/connections/pending/ */
export async function fetchPendingConnections(
  businessId: string,
): Promise<PendingConnectionsResponse> {
  const res = await fetch(
    `${API_BASE}/businessConnections/businesses/${businessId}/connections/pending/`,
    { method: "GET", headers: authHeaders(), cache: "no-store" },
  );
  return handleJson<PendingConnectionsResponse>(res);
}

/** POST /businessConnections/businesses/<businessId>/connections/create/ */
export async function createConnection(
  businessId: string,
  payload: { receiver: string; message?: string },
): Promise<{
  message: string;
  connection: BusinessConnection;
  initial_message: ConnectionMessage | null;
}> {
  const res = await fetch(
    `${API_BASE}/businessConnections/businesses/${businessId}/connections/create/`,
    {
      method: "POST",
      headers: authHeaders({ "Content-Type": "application/json" }),
      body: JSON.stringify(payload),
    },
  );
  return handleJson(res);
}

/** PATCH /businessConnections/connections/<connectionId>/status/ */
export async function updateConnectionStatus(
  connectionId: string,
  payload: { status: ConnectionStatus; message?: string },
): Promise<{
  message: string;
  connection: BusinessConnection;
  status_message: ConnectionMessage | null;
}> {
  const res = await fetch(
    `${API_BASE}/businessConnections/connections/${connectionId}/status/`,
    {
      method: "PATCH",
      headers: authHeaders({ "Content-Type": "application/json" }),
      body: JSON.stringify(payload),
    },
  );
  return handleJson(res);
}

/** DELETE /businessConnections/connections/<connectionId>/delete/ */
export async function deleteConnection(connectionId: string): Promise<void> {
  const res = await fetch(
    `${API_BASE}/businessConnections/connections/${connectionId}/delete/`,
    { method: "DELETE", headers: authHeaders() },
  );
  if (!res.ok) {
    await handleJson(res); // throws with server message
  }
}