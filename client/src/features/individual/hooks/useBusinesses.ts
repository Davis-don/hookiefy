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

import { fetchMyBusinesses } from "../api/businesses";

export function useMyBusinesses() {
  return useQuery({
    queryKey: ["my-businesses"],
    queryFn: fetchMyBusinesses,
    staleTime: 30 * 1000,
    retry: 1,
  });
}
// src/hooks/useBusinesses.ts
import { deleteBusiness } from "../api/businesses";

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