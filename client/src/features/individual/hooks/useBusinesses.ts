// src/hooks/useBusinesses.ts

import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import { toast } from "sonner";

import {
  createBusiness,
  deleteBusiness,
  fetchAdministrativeAreas,
  fetchBusiness,
  fetchBusinessUsage,
  fetchCategories,
  fetchCountries,
  fetchLocalitiesByArea,
  fetchLocalitiesByCountry,
  fetchMyBusinesses,
  updateBusiness,
  type AdministrativeArea,
  type Business,
  type BusinessFollower,
  type Country,
  type CreateBusinessPayload,
  type CreateBusinessResponse,
  type Locality,
  type UpdateBusinessPayload,
} from "../api/businesses";

export type {
  AdministrativeArea,
  BusinessFollower,
  Country,
  Locality,
};

// ════════════════════════════════════════════════════════
// LOCATION QUERIES
// ════════════════════════════════════════════════════════

export function useCountries() {
  return useQuery({
    queryKey: ["countries"],
    queryFn: fetchCountries,
    staleTime: 60 * 60 * 1000,
    retry: 1,
  });
}

export function useAdministrativeAreas(countryId?: string) {
  return useQuery({
    queryKey: ["administrative-areas", countryId],
    queryFn: () => fetchAdministrativeAreas(countryId!),
    enabled: !!countryId,
    staleTime: 60 * 60 * 1000,
    retry: 1,
  });
}

export function useLocalities(areaId?: string) {
  return useQuery({
    queryKey: ["localities", areaId],
    queryFn: () => fetchLocalitiesByArea(areaId!),
    enabled: !!areaId,
    staleTime: 60 * 60 * 1000,
    retry: 1,
  });
}

export function useLocalitiesByCountry(
  countryId?: string,
  opts?: { search?: string; limit?: number },
) {
  return useQuery({
    queryKey: [
      "localities-by-country",
      countryId,
      opts?.search ?? "",
      opts?.limit ?? 0,
    ],
    queryFn: () => fetchLocalitiesByCountry(countryId!, opts),
    enabled: !!countryId,
    staleTime: 60 * 60 * 1000,
    retry: 1,
  });
}

// ════════════════════════════════════════════════════════
// QUERIES (business + categories)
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
    onSuccess: (data) => {
      qc.invalidateQueries({ queryKey: ["business-usage"] });
      qc.invalidateQueries({ queryKey: ["my-businesses"] });
      qc.invalidateQueries({ queryKey: ["all-businesses"] });

      // Success toast — shown before the redirect
      toast.success(
        data?.message || "Business created successfully.",
      );
    },
    onError: (err: Error) => {
      toast.error(err.message || "Couldn't create the business. Please try again.");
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
      toast.success("Business deleted.");
    },
    onError: (err: Error) => {
      toast.error(err.message || "Couldn't delete the business.");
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
      qc.invalidateQueries({ queryKey: ["business", vars.id] });
      qc.invalidateQueries({ queryKey: ["my-businesses"] });
      qc.invalidateQueries({ queryKey: ["all-businesses"] });
      toast.success("Business updated successfully.");
    },
    onError: (err: Error) => {
      toast.error(err.message || "Couldn't update the business.");
    },
  });
}