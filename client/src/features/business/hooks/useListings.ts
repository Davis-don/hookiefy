// src/features/business/hooks/useListings.ts

import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import {
  createListing,
  deleteListing,
  deleteListingImage,
  fetchListing,
  fetchListingChoices,
  fetchListings,
  updateListing,
  uploadListingImages,
  type CreateListingPayload,
  type Listing,
  type UpdateListingPayload,
  type UploadImagesResponse,
} from "../api/listings";

export function useListings(businessId: string | undefined) {
  return useQuery({
    queryKey: ["listings", businessId],
    queryFn: () => fetchListings(businessId!),
    enabled: !!businessId,
    staleTime: 30 * 1000,
    retry: 1,
  });
}

export function useListing(listingId: string | undefined) {
  return useQuery({
    queryKey: ["listing", listingId],
    queryFn: () => fetchListing(listingId!),
    enabled: !!listingId,
    staleTime: 30 * 1000,
    retry: 1,
  });
}

/**
 * Fetches the model-defined listing type + status choices from
 * GET /listings/choices/. Cached for 30 min.
 */
export function useListingChoices() {
  return useQuery({
    queryKey: ["listing-choices"],
    queryFn: fetchListingChoices,
    staleTime: 30 * 60 * 1000,
    retry: 1,
  });
}

export function useCreateListing() {
  const qc = useQueryClient();

  return useMutation<
    Listing,
    Error,
    { businessId: string; payload: CreateListingPayload }
  >({
    mutationFn: ({ businessId, payload }) =>
      createListing(businessId, payload),
    onSuccess: (_listing, { businessId }) => {
      qc.invalidateQueries({ queryKey: ["listings", businessId] });
    },
  });
}

export function useUpdateListing() {
  const qc = useQueryClient();

  return useMutation<
    Listing,
    Error,
    { listingId: string; payload: UpdateListingPayload }
  >({
    mutationFn: ({ listingId, payload }) =>
      updateListing(listingId, payload),
    onSuccess: (listing) => {
      qc.invalidateQueries({ queryKey: ["listing", listing.id] });
      qc.invalidateQueries({ queryKey: ["listings"] });
    },
  });
}

export function useDeleteListing() {
  const qc = useQueryClient();

  return useMutation<void, Error, string>({
    mutationFn: deleteListing,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["listings"] });
    },
  });
}

export function useUploadListingImages() {
  const qc = useQueryClient();

  return useMutation<
    UploadImagesResponse,
    Error,
    { listingId: string; files: File[] }
  >({
    mutationFn: ({ listingId, files }) =>
      uploadListingImages(listingId, files),
    onSuccess: (_res, { listingId }) => {
      qc.invalidateQueries({ queryKey: ["listing", listingId] });
      qc.invalidateQueries({ queryKey: ["listings"] });
    },
  });
}

export function useDeleteListingImage() {
  const qc = useQueryClient();

  return useMutation<
    void,
    Error,
    { listingId: string; imageId: string }
  >({
    mutationFn: ({ listingId, imageId }) =>
      deleteListingImage(listingId, imageId),
    onSuccess: (_res, { listingId }) => {
      qc.invalidateQueries({ queryKey: ["listing", listingId] });
      qc.invalidateQueries({ queryKey: ["listings"] });
    },
  });
}