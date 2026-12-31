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
  fetchPendingConnections,
  fetchSuggestions,
  updateConnectionStatus,
  type ConnectionStatus,
  type PendingConnectionsResponse,
  type SuggestionsResponse,
} from "../api/connections";

export type {
  BusinessSummary,
  ConnectionStatus,
  PendingConnection,
  PendingConnectionsResponse,
  SuggestionsResponse,
  SuggestionMatch,
} from "../api/connections";

export const connectionKeys = {
  all: ["business-connections"] as const,
  suggestions: (businessId: string, page: number) =>
    [...connectionKeys.all, "suggestions", businessId, page] as const,
  suggestionsAll: (businessId: string) =>
    [...connectionKeys.all, "suggestions", businessId] as const,
  pending: (businessId: string) =>
    [...connectionKeys.all, "pending", businessId] as const,
};

export function useSuggestions(
  businessId: string | undefined,
  page = 1,
  pageSize = 20,
) {
  return useQuery<SuggestionsResponse>({
    queryKey: connectionKeys.suggestions(businessId ?? "", page),
    queryFn: () => fetchSuggestions(businessId!, page, pageSize),
    enabled: !!businessId,
    staleTime: 10_000,          // considered fresh for 10s
    refetchInterval: 20_000,    // poll every 20s while mounted
    refetchOnWindowFocus: true, // refetch when the tab regains focus
    refetchOnReconnect: true,   // refetch when the network comes back
    placeholderData: (previous) => previous,
  });
}

export function usePendingConnections(businessId: string | undefined) {
  return useQuery<PendingConnectionsResponse>({
    queryKey: connectionKeys.pending(businessId ?? ""),
    queryFn: () => fetchPendingConnections(businessId!),
    enabled: !!businessId,
    staleTime: 10_000,
    refetchInterval: 20_000,
    refetchOnWindowFocus: true,
    refetchOnReconnect: true,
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

    ...options,

    onSuccess: (...args) => {
      qc.invalidateQueries({
        queryKey: connectionKeys.suggestionsAll(businessId),
      });
      qc.invalidateQueries({
        queryKey: connectionKeys.pending(businessId),
      });

      options?.onSuccess?.(...args);
    },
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
    ...options,
    onSuccess: (...args) => {
      qc.invalidateQueries({ queryKey: connectionKeys.all });
      options?.onSuccess?.(...args);
    },
  });
}

export function useDeleteConnection(
  options?: UseMutationOptions<void, unknown, string>,
) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (connectionId: string) => deleteConnection(connectionId),
    ...options,
    onSuccess: (...args) => {
      qc.invalidateQueries({ queryKey: connectionKeys.all });
      options?.onSuccess?.(...args);
    },
  });
}