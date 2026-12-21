// src/features/search/hooks/useSearch.ts

import { useEffect, useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";

import {
  searchApi,
  type SearchResponse,
} from "../api/search";

// ════════════════════════════════════════════════════════
// DEBOUNCE HELPER
// ════════════════════════════════════════════════════════

function useDebounced<T>(value: T, delay = 300): T {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const id = window.setTimeout(() => setDebounced(value), delay);
    return () => window.clearTimeout(id);
  }, [value, delay]);

  return debounced;
}

// ════════════════════════════════════════════════════════
// QUERY — auto-search as the user types (debounced)
//
// Caches each debounced query under ["search", q].
// Fire-and-forget: no manual call, just pass the live input value.
// ════════════════════════════════════════════════════════

export function useSearch(rawQuery: string, delay = 300) {
  const q = rawQuery.trim();
  const debouncedQ = useDebounced(q, delay);

  return useQuery<SearchResponse>({
    queryKey: ["search", debouncedQ],
    queryFn: () => searchApi(debouncedQ),
    enabled: debouncedQ.length > 0,
    staleTime: 30 * 1000,
    retry: 1,
  });
}

// ════════════════════════════════════════════════════════
// MUTATION — manual search (Enter key / button click)
//
// Call `mutate(q)` whenever the user submits. Results are on
// `mutation.data`, in-flight state on `mutation.isPending`.
// No cache — every submit fires a fresh request.
// ════════════════════════════════════════════════════════

export type SearchMutationVars = {
  q: string;
  limit?: number;
};

export function useSearchMutation() {
  return useMutation<SearchResponse, Error, SearchMutationVars>({
    mutationFn: ({ q, limit }) => searchApi(q.trim(), limit),
  });
}