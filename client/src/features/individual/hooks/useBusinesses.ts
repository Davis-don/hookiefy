// src/hooks/useBusinesses.ts

import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import {
  createBusiness,
  fetchBusinessUsage,
  fetchCategories,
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

// ════════════════════════════════════════════════════════
// MUTATION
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