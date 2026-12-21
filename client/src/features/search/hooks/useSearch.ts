// src/features/search/hooks/useSearch.ts

import { useEffect, useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";

import { searchApi, type SearchResponse } from "../api/search";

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
// MUTATION — manual search (Enter key / submit button)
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