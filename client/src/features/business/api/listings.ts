// src/features/business/api/listings.ts

import { useAuthStore } from "../../../store/authStore";
import { ApiError } from "../../../features/individual/api/businesses";

// ════════════════════════════════════════════════════════
// TYPES
// ════════════════════════════════════════════════════════

export type ListingType =
  | "product" | "service" | "rental" | "property" | "job" | "other";

export type ListingStatus =
  | "active" | "draft" | "paused" | "sold" | "archived";

// ── Model-defined choice lists (fetched from backend) ────
export type Choice = {
  value: string;
  label: string;
};

export type ListingChoices = {
  listing_types: Choice[];
  statuses: Choice[];
};

export type ListingImage = {
  id: string;
  image_url: string;
  public_id: string;
  created_at: string;
};

export type ListingProperty = {
  id: string;
  name: string | null;
  value: string | null;
  position: number;
};

export type Listing = {
  id: string;
  business: string;
  business_name: string;
  title: string;
  description: string | null;
  listing_type: ListingType;
  price: string | null;
  price_display: string;
  currency: string;
  status: ListingStatus;
  images: ListingImage[];
  properties: ListingProperty[];

  // ── Niche ──
  category: string | null;       // category UUID
  subcategory: string | null;    // subcategory UUID

  created_at: string;
  updated_at: string;
};

export type ListingListResponse = {
  count: number;
  results: Listing[];
};

export type ListingPropertyInput = {
  name?: string | null;
  value?: string | null;
};

export type CreateListingPayload = {
  title: string;
  description?: string;
  listing_type: ListingType;
  price?: number | null;
  currency?: string;
  status?: ListingStatus;
  properties?: ListingPropertyInput[];

  // ── Niche ──
  category?: string;
  subcategory?: string | null;
};

export type UpdateListingPayload = Partial<CreateListingPayload>;

export type UploadImagesResponse = {
  message: string;
  uploaded: ListingImage[];
  failed: Array<{ name: string; error: string }>;
};

// ════════════════════════════════════════════════════════
// CONFIG
// ════════════════════════════════════════════════════════

const API_BASE = import.meta.env.VITE_API_URL;
const UPLOAD_FIELD_NAME = "images";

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

export async function fetchListings(businessId: string): Promise<Listing[]> {
  const res = await fetch(
    `${API_BASE}/listings/businesses/${businessId}/listings/`,
    { method: "GET", headers: authHeaders(), cache: "no-store" },
  );
  const data = await handleJson<ListingListResponse>(res);
  return data.results ?? [];
}

export async function createListing(
  businessId: string,
  payload: CreateListingPayload,
): Promise<Listing> {
  const res = await fetch(
    `${API_BASE}/listings/businesses/${businessId}/listings/`,
    {
      method: "POST",
      headers: authHeaders({ "Content-Type": "application/json" }),
      body: JSON.stringify(payload),
      cache: "no-store",
    },
  );
  const data = await handleJson<{ message: string; listing: Listing }>(res);
  return data.listing;
}

export async function fetchListing(listingId: string): Promise<Listing> {
  const res = await fetch(`${API_BASE}/listings/${listingId}/`, {
    method: "GET", headers: authHeaders(), cache: "no-store",
  });
  const data = await handleJson<{ listing: Listing }>(res);
  return data.listing;
}

export async function updateListing(
  listingId: string,
  payload: UpdateListingPayload,
): Promise<Listing> {
  const res = await fetch(`${API_BASE}/listings/${listingId}/`, {
    method: "PATCH",
    headers: authHeaders({ "Content-Type": "application/json" }),
    body: JSON.stringify(payload),
    cache: "no-store",
  });
  const data = await handleJson<{ message: string; listing: Listing }>(res);
  return data.listing;
}

export async function deleteListing(listingId: string): Promise<void> {
  const res = await fetch(`${API_BASE}/listings/${listingId}/`, {
    method: "DELETE", headers: authHeaders(), cache: "no-store",
  });
  if (!res.ok) {
    const text = await res.text();
    let json: unknown = null;
    if (text) {
      try {
        json = JSON.parse(text);
      } catch {
        /* ignore */
      }
    }
    throw new ApiError(res.status, json);
  }
}

// ── Upload one or many images in a single request ────────

export async function uploadListingImages(
  listingId: string,
  files: File[],
): Promise<UploadImagesResponse> {
  if (files.length === 0) {
    throw new ApiError(400, { images: ["No files provided."] });
  }

  const fd = new FormData();
  files.forEach((f) => fd.append(UPLOAD_FIELD_NAME, f));

  const res = await fetch(
    `${API_BASE}/listings/${listingId}/images/`,
    {
      method: "POST",
      headers: authHeaders(),
      body: fd,
      cache: "no-store",
    },
  );

  return handleJson<UploadImagesResponse>(res);
}

// ── Delete a single image ────────────────────────────────

export async function deleteListingImage(
  listingId: string,
  imageId: string,
): Promise<void> {
  const res = await fetch(
    `${API_BASE}/listings/${listingId}/images/${imageId}/`,
    { method: "DELETE", headers: authHeaders(), cache: "no-store" },
  );
  if (!res.ok) {
    const text = await res.text();
    let json: unknown = null;
    if (text) {
      try {
        json = JSON.parse(text);
      } catch {
        /* ignore */
      }
    }
    throw new ApiError(res.status, json);
  }
}

// ── Model-defined choice lists (public — no auth) ────────

export async function fetchListingChoices(): Promise<ListingChoices> {
  const res = await fetch(`${API_BASE}/listings/choices/`, {
    method: "GET",
    headers: { Accept: "application/json" },
    cache: "no-store",
  });
  return handleJson<ListingChoices>(res);
}