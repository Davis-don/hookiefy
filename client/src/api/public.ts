// src/features/public/api/public.ts

import { ApiError } from "../features/individual/api/businesses";

// ════════════════════════════════════════════════════════
// TYPES
// ════════════════════════════════════════════════════════

export type PublicBusiness = {
  id: string;
  name: string;
  description: string;
  category: { id: string; name: string; slug: string } | null;
  location: string | null;
  address: string | null;
  phone_number: string | null;
  email: string | null;
  website: string | null;
  logo_url: string | null;
  status: string;
  verification_status: string;
  follows_count: number;
  created_at: string;
};

export type PublicListingImage = {
  id: string;
  image_url: string;
  public_id: string;
  created_at: string;
};

export type PublicListingProperty = {
  id: string;
  name: string | null;
  value: string | null;
  position: number;
};

export type PublicListing = {
  id: string;
  business: string;
  business_name: string;
  title: string;
  description: string | null;
  listing_type: string;
  price: string | null;
  price_display: string;
  currency: string;
  status: string;
  images: PublicListingImage[];
  properties: PublicListingProperty[];
  created_at: string;
  updated_at: string;
};

export type PublicListingListResponse = {
  count: number;
  page: number;
  page_size: number;
  results: PublicListing[];
};

export type PublicBusinessListingsParams = {
  page?: number;
  page_size?: number;
};

// ════════════════════════════════════════════════════════
// CONFIG
// ════════════════════════════════════════════════════════

const API_BASE = import.meta.env.VITE_API_URL;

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

export async function fetchPublicBusiness(
  businessId: string,
): Promise<PublicBusiness> {
  const res = await fetch(
    `${API_BASE}/businesses/public/businesses/${businessId}/`,
    {
      method: "GET",
      headers: { Accept: "application/json" },
      cache: "no-store",
    },
  );
  const data = await handleJson<{ business: PublicBusiness }>(res);
  return data.business;
}

export async function fetchPublicListing(
  listingId: string,
): Promise<PublicListing> {
  const res = await fetch(
    `${API_BASE}/listings/public/listings/${listingId}/`,
    {
      method: "GET",
      headers: { Accept: "application/json" },
      cache: "no-store",
    },
  );
  const data = await handleJson<{ listing: PublicListing }>(res);
  return data.listing;
}

/**
 * GET /listings/public/businesses/<business_id>/listings/?page=&page_size=
 *
 * Paginated public listings for one business.
 * Defaults (server-side): page=1, page_size=6 (max 50).
 *
 * Returns the full paginated envelope:
 *   { count, page, page_size, results }
 */
export async function fetchPublicBusinessListings(
  businessId: string,
  params: PublicBusinessListingsParams = {},
): Promise<PublicListingListResponse> {
  const qs = new URLSearchParams();
  if (params.page !== undefined) qs.append("page", String(params.page));
  if (params.page_size !== undefined)
    qs.append("page_size", String(params.page_size));
  const query = qs.toString();

  const res = await fetch(
    `${API_BASE}/listings/public/businesses/${businessId}/listings/${
      query ? `?${query}` : ""
    }`,
    {
      method: "GET",
      headers: { Accept: "application/json" },
      cache: "no-store",
    },
  );
  return handleJson<PublicListingListResponse>(res);
}