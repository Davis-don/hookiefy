// src/features/public/hooks/usePublic.ts

import { useQuery } from "@tanstack/react-query";

import {
  fetchPublicBusiness,
  fetchPublicBusinessListings,
  fetchPublicListing,
} from "../api/public";

// ════════════════════════════════════════════════════════
// BUSINESS
// ════════════════════════════════════════════════════════

export function usePublicBusiness(businessId: string | undefined) {
  return useQuery({
    queryKey: ["public-business", businessId],
    queryFn: () => fetchPublicBusiness(businessId!),
    enabled: !!businessId,
    staleTime: 60 * 1000,
    retry: 1,
  });
}

// ════════════════════════════════════════════════════════
// BUSINESS LISTINGS (list)
// ════════════════════════════════════════════════════════

export function usePublicBusinessListings(
  businessId: string | undefined,
) {
  return useQuery({
    queryKey: ["public-business-listings", businessId],
    queryFn: () => fetchPublicBusinessListings(businessId!),
    enabled: !!businessId,
    staleTime: 60 * 1000,
    retry: 1,
  });
}

// ════════════════════════════════════════════════════════
// LISTING (single)
// ════════════════════════════════════════════════════════

export function usePublicListing(listingId: string | undefined) {
  return useQuery({
    queryKey: ["public-listing", listingId],
    queryFn: () => fetchPublicListing(listingId!),
    enabled: !!listingId,
    staleTime: 60 * 1000,
    retry: 1,
  });
}