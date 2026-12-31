// src/features/notifications/api/notifications.ts

import { useAuthStore } from "../../../store/authStore";
import { ApiError } from "../../../features/individual/api/businesses";

// ════════════════════════════════════════════════════════
// TYPES
// ════════════════════════════════════════════════════════

export type NotificationVerb =
  | "connection_request"
  | "connection_accepted"
  | "connection_rejected"
  | "connection_ignored"
  | "connection_removed"
  | "message"
  | "system";

export type NotificationBusiness = {
  id: string;
  name: string;
  logo_url: string | null;
};

export type NotificationItem = {
  id: string;
  verb: NotificationVerb;
  message: string;
  is_read: boolean;
  read_at: string | null;
  created_at: string | null;

  /** The user's business that RECEIVED this notification. */
  receiving_business: NotificationBusiness | null;

  /** The business that SENT it (never the user's own). */
  actor_business: NotificationBusiness | null;

  /** Always "receiver" — this endpoint is receiver-only. */
  role: "receiver";
};

export type BusinessUnreadCount = {
  business_id: string;
  business_name: string;
  unread: number;
};

export type NotificationsResponse = {
  count: number;
  unread_count: number;
  page: number;
  page_size: number;
  has_next: boolean;
  has_previous: boolean;
  unread_by_business: BusinessUnreadCount[];
  results: NotificationItem[];
};

export type UnreadCountResponse = {
  unread_count: number;
  by_business: BusinessUnreadCount[];
};

export type ListNotificationsParams = {
  page?: number;
  pageSize?: number;
  unread?: boolean;
  verb?: NotificationVerb;
  businessId?: string;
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

/** GET /notifications/ */
export async function fetchNotifications(
  params: ListNotificationsParams = {},
): Promise<NotificationsResponse> {
  const { page = 1, pageSize = 20, unread, verb, businessId } = params;

  const search = new URLSearchParams({
    page: String(page),
    page_size: String(pageSize),
  });
  if (unread) search.set("unread", "true");
  if (verb) search.set("verb", verb);
  if (businessId) search.set("business_id", businessId);

  const res = await fetch(
    `${API_BASE}/notifications/?${search.toString()}`,
    { method: "GET", headers: authHeaders(), cache: "no-store" },
  );
  return handleJson<NotificationsResponse>(res);
}

/** GET /notifications/unread-count/ */
export async function fetchUnreadCount(): Promise<UnreadCountResponse> {
  const res = await fetch(
    `${API_BASE}/notifications/unread-count/`,
    { method: "GET", headers: authHeaders(), cache: "no-store" },
  );
  return handleJson<UnreadCountResponse>(res);
}

/** POST /notifications/<id>/read/ */
export async function markNotificationRead(id: string): Promise<NotificationItem> {
  const res = await fetch(
    `${API_BASE}/notifications/${id}/read/`,
    { method: "POST", headers: authHeaders() },
  );
  const data = await handleJson<{ notification: NotificationItem }>(res);
  return data.notification;
}

/** POST /notifications/<id>/unread/ */
export async function markNotificationUnread(id: string): Promise<NotificationItem> {
  const res = await fetch(
    `${API_BASE}/notifications/${id}/unread/`,
    { method: "POST", headers: authHeaders() },
  );
  const data = await handleJson<{ notification: NotificationItem }>(res);
  return data.notification;
}

/** POST /notifications/read-all/?business_id=<id> */
export async function markAllNotificationsRead(
  businessId?: string,
): Promise<number> {
  const search = new URLSearchParams();
  if (businessId) search.set("business_id", businessId);

  const res = await fetch(
    `${API_BASE}/notifications/read-all/?${search.toString()}`,
    { method: "POST", headers: authHeaders() },
  );
  const data = await handleJson<{ updated: number }>(res);
  return data.updated;
}

/** DELETE /notifications/<id>/ */
export async function deleteNotification(id: string): Promise<void> {
  const res = await fetch(
    `${API_BASE}/notifications/${id}/`,
    { method: "DELETE", headers: authHeaders() },
  );
  if (!res.ok) await handleJson(res);
}

/** DELETE /notifications/clear/?read_only=true&business_id=<id> */
export async function clearNotifications(
  options: { readOnly?: boolean; businessId?: string } = {},
): Promise<number> {
  const { readOnly = false, businessId } = options;

  const search = new URLSearchParams();
  if (readOnly) search.set("read_only", "true");
  if (businessId) search.set("business_id", businessId);

  const res = await fetch(
    `${API_BASE}/notifications/clear/?${search.toString()}`,
    { method: "DELETE", headers: authHeaders() },
  );
  const data = await handleJson<{ deleted: number }>(res);
  return data.deleted;
}