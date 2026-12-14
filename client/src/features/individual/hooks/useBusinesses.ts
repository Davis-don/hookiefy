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
  updateBusiness,
  type Business,
  type CreateBusinessPayload,
  type CreateBusinessResponse,
  type UpdateBusinessPayload,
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

export function useUpdateBusiness() {
  const qc = useQueryClient();

  return useMutation<
    { message: string; business: Business },
    Error,
    { id: string; payload: UpdateBusinessPayload }
  >({
    mutationFn: ({ id, payload }) => updateBusiness(id, payload),
    onSuccess: (_data, vars) => {
      // Refresh the single business (used by the tab) + the lists
      qc.invalidateQueries({ queryKey: ["business", vars.id] });
      qc.invalidateQueries({ queryKey: ["my-businesses"] });
      qc.invalidateQueries({ queryKey: ["all-businesses"] });
    },
  });
}