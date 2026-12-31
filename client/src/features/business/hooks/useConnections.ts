// src/features/business/hooks/useConnections.ts
import {
  useMutation,
  useQuery,
  useQueryClient,
  type UseMutationOptions,
} from "@tanstack/react-query";

import {
  createConnection,
  deleteConnection,
  fetchSuggestions,
  updateConnectionStatus,
  type ConnectionStatus,
  type SuggestionsResponse,
  type SuggestionMatch,
} from "../api/connections";

export type { ConnectionStatus, SuggestionsResponse, SuggestionMatch };

export const connectionKeys = {
  all: ["business-connections"] as const,
  suggestions: (businessId: string) =>
    [...connectionKeys.all, "suggestions", businessId] as const,
};

export function useSuggestions(businessId: string | undefined, limit = 20) {
  return useQuery<SuggestionsResponse>({
    queryKey: connectionKeys.suggestions(businessId ?? ""),
    queryFn: () => fetchSuggestions(businessId!, limit),
    enabled: !!businessId,
    staleTime: 30_000,
  });
}

export function useCreateConnection(
  businessId: string,
  options?: UseMutationOptions<
    Awaited<ReturnType<typeof createConnection>>,
    unknown,
    { receiver: string; message?: string }
  >,
) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: { receiver: string; message?: string }) =>
      createConnection(businessId, payload),
    onSuccess: (...args) => {
      qc.invalidateQueries({
        queryKey: connectionKeys.suggestions(businessId),
      });
      options?.onSuccess?.(...args);
    },
    ...options,
  });
}

export function useUpdateConnectionStatus(
  options?: UseMutationOptions<
    Awaited<ReturnType<typeof updateConnectionStatus>>,
    unknown,
    { connectionId: string; status: ConnectionStatus; message?: string }
  >,
) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ connectionId, status, message }) =>
      updateConnectionStatus(connectionId, { status, message }),
    onSuccess: (...args) => {
      qc.invalidateQueries({ queryKey: connectionKeys.all });
      options?.onSuccess?.(...args);
    },
    ...options,
  });
}

export function useDeleteConnection(
  options?: UseMutationOptions<void, unknown, string>,
) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (connectionId: string) => deleteConnection(connectionId),
    onSuccess: (...args) => {
      qc.invalidateQueries({ queryKey: connectionKeys.all });
      options?.onSuccess?.(...args);
    },
    ...options,
  });
}