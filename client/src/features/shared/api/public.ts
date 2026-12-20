// src/features/public/api/public.ts

import { ApiError } from "../../individual/api/businesses";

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
  results: PublicListing[];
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
 * GET /listings/public/businesses/<business_id>/listings/
 * Returns all active public listings for one business.
 */
export async function fetchPublicBusinessListings(
  businessId: string,
): Promise<PublicListing[]> {
  const res = await fetch(
    `${API_BASE}/listings/public/businesses/${businessId}/listings/`,
    {
      method: "GET",
      headers: { Accept: "application/json" },
      cache: "no-store",
    },
  );
  const data = await handleJson<PublicListingListResponse>(res);
  return data.results ?? [];
}