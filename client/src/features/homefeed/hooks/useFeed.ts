// src/features/homefeed/hooks/useFeed.ts

import { useQuery } from "@tanstack/react-query";

import { fetchFeed, type FeedQuery } from "../api/feed";

export function useFeed(query: FeedQuery = {}) {
  return useQuery({
    queryKey: ["homefeed", query],
    queryFn: () => fetchFeed(query),
    staleTime: 30 * 1000,
    retry: 1,
  });
}