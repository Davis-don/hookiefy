// src/features/engagements/hooks/useFollows.ts

import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import {
  createFollow,
  deleteFollow,
  fetchBusinessFollowsCount,
  fetchFollows,
  type CreateFollowResponse,
  type DeleteFollowResponse,
  type UserFollow,
} from "../api/follows";

// ════════════════════════════════════════════════════════
// QUERIES
// ════════════════════════════════════════════════════════

export function useFollows() {
  return useQuery({
    queryKey: ["follows"],
    queryFn: fetchFollows,
    staleTime: 30 * 1000,
    retry: 1,
  });
}

export function useBusinessFollowsCount(businessId: string | undefined) {
  return useQuery({
    queryKey: ["follows-count", businessId],
    queryFn: () => fetchBusinessFollowsCount(businessId!),
    enabled: !!businessId,
    staleTime: 30 * 1000,
    retry: 1,
  });
}

// ════════════════════════════════════════════════════════
// MUTATION — follow (optimistic: follows list + count)
// ════════════════════════════════════════════════════════

type FollowCtx = {
  prevFollows: UserFollow[] | undefined;
  prevCount: number | undefined;
};

export function useFollowBusiness() {
  const qc = useQueryClient();

  return useMutation<CreateFollowResponse, Error, string, FollowCtx>({
    mutationFn: (businessId) => createFollow(businessId),

    onMutate: async (businessId) => {
      // Cancel any in-flight refetches so they don't clobber
      // our optimistic writes
      await qc.cancelQueries({ queryKey: ["follows"] });
      await qc.cancelQueries({ queryKey: ["follows-count", businessId] });

      const prevFollows = qc.getQueryData<UserFollow[]>(["follows"]);
      const prevCount = qc.getQueryData<number>([
        "follows-count",
        businessId,
      ]);

      // 1. Optimistically add to follows list
      qc.setQueryData<UserFollow[]>(["follows"], (old = []) => {
        if (old.some((f) => f.business === businessId)) return old;
        return [
          {
            id: `optimistic-${businessId}`,
            user: "",
            user_email: "",
            user_name: "",
            business: businessId,
            business_name: "",
            created_at: new Date().toISOString(),
          },
          ...old,
        ];
      });

      // 2. Optimistically increment the count
      qc.setQueryData<number>(
        ["follows-count", businessId],
        (old = 0) => (old ?? 0) + 1,
      );

      return { prevFollows, prevCount };
    },

    onError: (_err, businessId, ctx) => {
      // Roll back both caches
      if (ctx?.prevFollows !== undefined) {
        qc.setQueryData(["follows"], ctx.prevFollows);
      }
      if (ctx?.prevCount !== undefined) {
        qc.setQueryData(["follows-count", businessId], ctx.prevCount);
      }
    },

    onSettled: (_data, _err, businessId) => {
      qc.invalidateQueries({ queryKey: ["follows"] });
      qc.invalidateQueries({ queryKey: ["homefeed"] });
      qc.invalidateQueries({ queryKey: ["follows-count", businessId] });
    },
  });
}

// ════════════════════════════════════════════════════════
// MUTATION — unfollow (optimistic: follows list + count)
// ════════════════════════════════════════════════════════

export function useUnfollowBusiness() {
  const qc = useQueryClient();

  return useMutation<DeleteFollowResponse, Error, string, FollowCtx>({
    mutationFn: (businessId) => deleteFollow(businessId),

    onMutate: async (businessId) => {
      await qc.cancelQueries({ queryKey: ["follows"] });
      await qc.cancelQueries({ queryKey: ["follows-count", businessId] });

      const prevFollows = qc.getQueryData<UserFollow[]>(["follows"]);
      const prevCount = qc.getQueryData<number>([
        "follows-count",
        businessId,
      ]);

      // 1. Optimistically remove from follows list
      qc.setQueryData<UserFollow[]>(["follows"], (old = []) =>
        old.filter((f) => f.business !== businessId),
      );

      // 2. Optimistically decrement the count (floor at 0)
      qc.setQueryData<number>(
        ["follows-count", businessId],
        (old = 0) => Math.max(0, (old ?? 0) - 1),
      );

      return { prevFollows, prevCount };
    },

    onError: (_err, businessId, ctx) => {
      if (ctx?.prevFollows !== undefined) {
        qc.setQueryData(["follows"], ctx.prevFollows);
      }
      if (ctx?.prevCount !== undefined) {
        qc.setQueryData(["follows-count", businessId], ctx.prevCount);
      }
    },

    onSettled: (_data, _err, businessId) => {
      qc.invalidateQueries({ queryKey: ["follows"] });
      qc.invalidateQueries({ queryKey: ["homefeed"] });
      qc.invalidateQueries({ queryKey: ["follows-count", businessId] });
    },
  });
}

// ════════════════════════════════════════════════════════
// HELPER — is a business followed?
// ════════════════════════════════════════════════════════

export function useIsFollowing(businessId: string | undefined) {
  const { data: follows = [], ...rest } = useFollows();

  return {
    ...rest,
    isFollowing: businessId
      ? follows.some((f) => f.business === businessId)
      : false,
  };
}