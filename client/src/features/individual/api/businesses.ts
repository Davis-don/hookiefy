// src/api/businesses.ts
//
// Typed wrappers for the businesses app endpoints.
// Token is read from the Zustand auth store.

import { useAuthStore } from "../../../store/authStore";

// ════════════════════════════════════════════════════════
// Types — mirror the Django serializers
// ════════════════════════════════════════════════════════

/** What `Business.category` carries (nested inside a business row). */
export type BusinessCategory = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  is_active: boolean;
};

/** What `/categories/all/` returns — the full tree node. */
export type CategoryFull = BusinessCategory & {
  subcategories: Subcategory[];
  subcategories_count: number;
};

export type Subcategory = {
  id: string;
  category: string;
  name: string;
  slug: string;
  description: string;
  is_active: boolean;
};

export type CategoryListResponse = {
  count: number;
  results: CategoryFull[];
};

export type SubcategoryListResponse = {
  count: number;
  category: { id: string; name: string; slug: string };
  results: Subcategory[];
};

/** A single follower row embedded in an enriched business response. */
export type BusinessFollower = {
  id: string;
  user_id: string;
  username: string;
  email: string;
  created_at: string;
};

export type Business = {
  id: string;
  owner: string;
  name: string;
  description: string;
  category: BusinessCategory;
  location: string | null;
  address: string | null;
  phone_number: string | null;
  email: string | null;
  website: string | null;
  logo_url: string | null;
  verification_status: "pending" | "verified" | "rejected";
  status: "active" | "paused" | "draft" | "closed" | "suspended";
  likes_count: number;
  follows_count: number;
  created_at: string;
  updated_at: string;

  // ── Enriched fields (present on /businesses/mine/, /businesses/all/,
  //    and /businesses/<id>/ — not on create/update responses) ──
  listings_count?: number;
  active_listings_count?: number;
  followers_count?: number;
  followers?: BusinessFollower[];
};

export type CreateBusinessResponse = {
  message: string;
  business: Business;
};

export type BusinessUsage = {
  plan: string | null;
  used: number;
  limit: number | null;
  remaining: number | null;
  is_unlimited: boolean;
  has_plan: boolean;
};

export type CreateBusinessPayload = {
  name: string;
  description?: string;
  category: string;              // category UUID
  location?: string;
  address?: string;
  phone_number?: string;
  email?: string;
  website?: string;
  logo?: File | null;
};

export type UpdateBusinessPayload = {
  name?: string;
  description?: string;
  category?: string;             // category UUID  (NOT category_id)
  location?: string;
  address?: string;
  phone_number?: string;
  email?: string;
  website?: string;
  logo?: File | null;
};

// ════════════════════════════════════════════════════════
// Config + helpers
// ════════════════════════════════════════════════════════

const API_BASE = import.meta.env.VITE_API_URL;

/** Max logo size accepted by the client (and the server). */
export const MAX_LOGO_BYTES = 8 * 1024 * 1024; // 8 MB
export const MAX_LOGO_LABEL = "8 MB";

const ALLOWED_LOGO_MIME = [
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
];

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

export class ApiError extends Error {
  status: number;
  data: unknown;
  /** Human-readable, already-flattened messages — safe to show in UI. */
  messages: string[];
  /** Field-specific errors, e.g. { logo: ["too big"], email: ["invalid"] }. */
  fieldErrors: Record<string, string[]>;

  constructor(status: number, data: unknown) {
    const { messages, fieldErrors } = extractErrorMessages(data);
    const primary =
      messages[0] ||
      (data as any)?.detail ||
      (data as any)?.message ||
      `Request failed (${status})`;

    super(primary);
    this.name = "ApiError";
    this.status = status;
    this.data = data;
    this.messages = messages.length ? messages : [primary];
    this.fieldErrors = fieldErrors;
  }
}

export function extractErrorMessages(data: unknown): {
  messages: string[];
  fieldErrors: Record<string, string[]>;
} {
  const messages: string[] = [];
  const fieldErrors: Record<string, string[]> = {};

  const push = (msg: string) => {
    const trimmed = msg.trim();
    if (trimmed && !messages.includes(trimmed)) messages.push(trimmed);
  };

  const readField = (key: string, value: unknown) => {
    if (value == null) return;

    if (Array.isArray(value)) {
      const list = value.map((v) => String(v)).filter(Boolean);
      if (list.length) {
        fieldErrors[key] = list;
        if (key !== "non_field_errors") {
          const label = key.replace(/_/g, " ");
          list.forEach((m) => push(`${label}: ${m}`));
        } else {
          list.forEach(push);
        }
      }
      return;
    }

    if (typeof value === "object") {
      for (const [childKey, childVal] of Object.entries(
        value as Record<string, unknown>,
      )) {
        readField(`${key}.${childKey}`, childVal);
      }
      return;
    }

    const str = String(value).trim();
    if (!str) return;
    fieldErrors[key] = [str];
    if (key === "detail" || key === "message") {
      push(str);
    } else {
      push(`${key.replace(/_/g, " ")}: ${str}`);
    }
  };

  if (typeof data === "string") {
    push(data);
    return { messages, fieldErrors };
  }

  if (Array.isArray(data)) {
    for (const item of data) readField("error", item);
    return { messages, fieldErrors };
  }

  if (data && typeof data === "object") {
    for (const [key, value] of Object.entries(
      data as Record<string, unknown>,
    )) {
      readField(key, value);
    }
  }

  return { messages, fieldErrors };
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
// Client-side pre-flight checks
// ════════════════════════════════════════════════════════

function preflightLogo(logo?: File | null) {
  if (!logo) return;

  if (logo.size > MAX_LOGO_BYTES) {
    const actualMB = (logo.size / 1024 / 1024).toFixed(2);
    throw new ApiError(413, {
      logo: [
        `Logo is too large (${actualMB} MB). Maximum allowed is ${MAX_LOGO_LABEL}.`,
      ],
    });
  }

  if (logo.size === 0) {
    throw new ApiError(400, { logo: ["Logo file is empty."] });
  }

  if (logo.type && !ALLOWED_LOGO_MIME.includes(logo.type.toLowerCase())) {
    throw new ApiError(415, {
      logo: [
        `Unsupported image type "${logo.type}". ` +
          `Allowed: JPEG, PNG, WEBP.`,
      ],
    });
  }
}

function preflightBusiness(payload: CreateBusinessPayload) {
  const fieldErrors: Record<string, string[]> = {};

  if (!payload.name?.trim()) {
    fieldErrors.name = ["Business name is required."];
  } else if (payload.name.trim().length < 2) {
    fieldErrors.name = ["Business name must be at least 2 characters."];
  }

  if (!payload.category?.trim()) {
    fieldErrors.category = ["Please select a category."];
  }

  if (payload.email?.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(payload.email.trim())) {
    fieldErrors.email = ["Enter a valid email address."];
  }

  if (Object.keys(fieldErrors).length > 0) {
    throw new ApiError(400, fieldErrors);
  }
}

// ════════════════════════════════════════════════════════
// Categories — public, from the `categories` app
// ════════════════════════════════════════════════════════

/**
 * GET /categories/all/
 * Public — no auth required.
 * Returns the full category tree (subcategories nested).
 */
export async function fetchCategories(): Promise<CategoryFull[]> {
  const res = await fetch(`${API_BASE}/categories/all/`, {
    method: "GET",
    headers: { Accept: "application/json" },
    cache: "no-store",
  });
  const data = await handleJson<CategoryListResponse>(res);
  return data.results ?? [];
}

/**
 * GET /categories/<category_id>/subcategories/
 * Public — no auth required.
 * Useful if you want to refresh one category's subcategories in isolation.
 */
export async function fetchSubcategories(
  categoryId: string,
): Promise<Subcategory[]> {
  const res = await fetch(
    `${API_BASE}/categories/${categoryId}/subcategories/`,
    {
      method: "GET",
      headers: { Accept: "application/json" },
      cache: "no-store",
    },
  );
  const data = await handleJson<SubcategoryListResponse>(res);
  return data.results ?? [];
}

// ════════════════════════════════════════════════════════
// Business usage
// ════════════════════════════════════════════════════════

export async function fetchBusinessUsage(): Promise<BusinessUsage> {
  const res = await fetch(`${API_BASE}/businesses/businesses/usage/`, {
    method: "GET",
    headers: authHeaders(),
    cache: "no-store",
  });
  return handleJson<BusinessUsage>(res);
}

// ════════════════════════════════════════════════════════
// Businesses — create / read / update / delete
// ════════════════════════════════════════════════════════

export async function createBusiness(
  payload: CreateBusinessPayload,
): Promise<CreateBusinessResponse> {
  preflightBusiness(payload);
  preflightLogo(payload.logo);

  const fd = new FormData();

  fd.append("name", payload.name.trim());
  fd.append("category", payload.category);

  if (payload.description?.trim())
    fd.append("description", payload.description.trim());
  if (payload.location?.trim())
    fd.append("location", payload.location.trim());
  if (payload.address?.trim())
    fd.append("address", payload.address.trim());
  if (payload.phone_number?.trim())
    fd.append("phone_number", payload.phone_number.trim());
  if (payload.email?.trim())
    fd.append("email", payload.email.trim());
  if (payload.website?.trim())
    fd.append("website", payload.website.trim());
  if (payload.logo) fd.append("logo", payload.logo);

  const res = await fetch(`${API_BASE}/businesses/create/`, {
    method: "POST",
    headers: authHeaders(), // NO Content-Type — browser sets multipart boundary
    body: fd,
    cache: "no-store",
  });

  return handleJson<CreateBusinessResponse>(res);
}

type MyBusinessesResponse =
  | { count: number; results: Business[] }
  | Business[];

/**
 * GET /businesses/businesses/mine/
 * Enriched response — each row includes:
 *   listings_count, active_listings_count, followers_count, followers[]
 */
export async function fetchMyBusinesses(): Promise<Business[]> {
  const res = await fetch(`${API_BASE}/businesses/businesses/mine/`, {
    method: "GET",
    headers: authHeaders(),
    cache: "no-store",
  });

  const data = await handleJson<MyBusinessesResponse>(res);
  if (Array.isArray(data)) return data;
  return data.results ?? [];
}

export async function deleteBusiness(id: string): Promise<void> {
  const res = await fetch(`${API_BASE}/businesses/businesses/${id}/delete/`, {
    method: "DELETE",
    headers: authHeaders(),
    cache: "no-store",
  });

  if (res.status === 204 || res.status === 200) return;

  let json: unknown = null;
  const text = await res.text();
  if (text) {
    try {
      json = JSON.parse(text);
    } catch {
      /* ignore */
    }
  }
  if (!res.ok) throw new ApiError(res.status, json);
}

/**
 * GET /businesses/businesses/<id>/
 * Enriched response — includes listings_count, active_listings_count,
 * followers_count, followers[].
 */
export async function fetchBusiness(id: string): Promise<Business> {
  const res = await fetch(`${API_BASE}/businesses/businesses/${id}/`, {
    method: "GET",
    headers: authHeaders(),
    cache: "no-store",
  });
  return handleJson<Business>(res);
}

export async function updateBusiness(
  id: string,
  payload: UpdateBusinessPayload,
): Promise<{ message: string; business: Business }> {
  const fd = new FormData();

  const push = (key: string, value: string | undefined) => {
    if (value !== undefined && value !== null) fd.append(key, value);
  };

  push("name", payload.name?.trim());
  push("description", payload.description?.trim());
  push("category", payload.category?.trim());
  push("location", payload.location?.trim());
  push("address", payload.address?.trim());
  push("phone_number", payload.phone_number?.trim());
  push("email", payload.email?.trim());
  push("website", payload.website?.trim());

  if (payload.logo) {
    if (payload.logo.size > MAX_LOGO_BYTES) {
      const mb = (payload.logo.size / 1024 / 1024).toFixed(2);
      throw new ApiError(413, {
        logo: [`Logo is too large (${mb} MB). Max ${MAX_LOGO_LABEL}.`],
      });
    }
    if (
      payload.logo.type &&
      !ALLOWED_LOGO_MIME.includes(payload.logo.type.toLowerCase())
    ) {
      throw new ApiError(415, {
        logo: [`Unsupported image type "${payload.logo.type}".`],
      });
    }
    fd.append("logo", payload.logo);
  }

  const res = await fetch(
    `${API_BASE}/businesses/businesses/${id}/update/`,
    {
      method: "PATCH",
      headers: authHeaders(), // NO Content-Type — let browser set multipart boundary
      body: fd,
      cache: "no-store",
    },
  );

  return handleJson<{ message: string; business: Business }>(res);
}