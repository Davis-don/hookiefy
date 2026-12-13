// src/hooks/useBusinesses.ts

import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import {
  createBusiness,
  deleteBusiness,
  fetchBusiness,
  fetchBusinessUsage,
  fetchCategories,
  fetchMyBusinesses,
  type CreateBusinessPayload,
  type CreateBusinessResponse,
} from "../api/businesses";

// ════════════════════════════════════════════════════════
// QUERIES
// ════════════════════════════════════════════════════════

export function useCategories() {
  return useQuery({
    queryKey: ["business-categories"],
    queryFn: fetchCategories,
    staleTime: 10 * 60 * 1000,
    retry: 1,
  });
}

export function useBusinessUsage() {
  return useQuery({
    queryKey: ["business-usage"],
    queryFn: fetchBusinessUsage,
    staleTime: 60 * 1000,
    retry: false,
  });
}

export function useMyBusinesses() {
  return useQuery({
    queryKey: ["my-businesses"],
    queryFn: fetchMyBusinesses,
    staleTime: 30 * 1000,
    retry: 1,
  });
}

/**
 * Single business — used by BusinessLayout + every tab inside the
 * business dashboard. Reads `GET /businesses/businesses/:id/`.
 * Disabled until an id is available, so it's safe to call unconditionally.
 */
export function useBusiness(id: string | undefined) {
  return useQuery({
    queryKey: ["business", id],
    queryFn: () => fetchBusiness(id!),
    enabled: !!id,
    staleTime: 30 * 1000,
    retry: 1,
  });
}

// ════════════════════════════════════════════════════════
// MUTATIONS
// ════════════════════════════════════════════════════════

export function useCreateBusiness() {
  const qc = useQueryClient();

  return useMutation<CreateBusinessResponse, Error, CreateBusinessPayload>({
    mutationFn: createBusiness,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["business-usage"] });
      qc.invalidateQueries({ queryKey: ["my-businesses"] });
      qc.invalidateQueries({ queryKey: ["all-businesses"] });
    },
  });
}

export function useDeleteBusiness() {
  const qc = useQueryClient();

  return useMutation<void, Error, string>({
    mutationFn: deleteBusiness,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["my-businesses"] });
      qc.invalidateQueries({ queryKey: ["business-usage"] });
    },
  });
}