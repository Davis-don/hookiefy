// src/features/homefeed/hooks/useFeed.ts

import { useQuery, useInfiniteQuery } from "@tanstack/react-query";

import { fetchFeed, type FeedQuery } from "../api/feed";

// Single-page query (kept for compatibility with other callers)
export function useFeed(query: FeedQuery = {}) {
  return useQuery({
    queryKey: ["homefeed", query],
    queryFn: () => fetchFeed(query),
    staleTime: 30 * 1000,
    retry: 1,
  });
}

// Infinite query — loads 10 at a time, exposes next-page controls
export function useFeedInfinite(query: FeedQuery = {}) {
  return useInfiniteQuery({
    queryKey: ["homefeed-infinite", query],

    queryFn: ({ pageParam = 1 }) =>
      fetchFeed({ ...query, page: pageParam, page_size: 10 }),

    getNextPageParam: (lastPage) => {
      const loaded = lastPage.page * lastPage.page_size;
      if (loaded < lastPage.count) {
        return lastPage.page + 1;
      }
      return undefined;
    },

    initialPageParam: 1,
    staleTime: 30 * 1000,
    retry: 1,
  });
}