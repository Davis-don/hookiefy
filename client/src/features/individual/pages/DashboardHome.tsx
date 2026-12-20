// src/pages/individual/DashboardHome.tsx

import { useEffect, useMemo, useRef } from "react";


import Homefeedcard from "../../homefeed/components/homefeed/Homefeedcard";
import Spinner from "../../../components/Spinner/Spinner";
import { useFeedInfinite } from "../../homefeed/hooks/useFeed";
import {
  useFollows,
  useBusinessFollowsCount,
} from "../../engagements/hooks/useFollows";
import type { FeedCard } from "../../homefeed/api/feed";
import "./DashboardHome.css";

const SKELETON_COUNT = 4;

function FeedCardSkeleton() {
  return (
    <article className="ig-card ig-skeleton" aria-hidden="true">
      <header className="ig-card__header">
        <div className="ig-card__identity">
          <div className="ig-skeleton__avatar" />
          <div className="ig-card__names">
            <div className="ig-skeleton__line ig-skeleton__line--title" />
            <div className="ig-skeleton__line ig-skeleton__line--sub" />
          </div>
        </div>
        <div className="ig-card__header-actions">
          <div className="ig-skeleton__button" />
          <div className="ig-skeleton__more" />
        </div>
      </header>

      <div className="ig-skeleton__media" />

      <div className="ig-card__stats">
        <div className="ig-skeleton__line ig-skeleton__line--stat" />
        <div className="ig-skeleton__line ig-skeleton__line--stat" />
      </div>

      <div className="ig-card__body">
        <div className="ig-skeleton__line ig-skeleton__line--heading" />
        <div className="ig-skeleton__line ig-skeleton__line--body" />
        <div className="ig-skeleton__line ig-skeleton__line--body" />
        <div className="ig-skeleton__line ig-skeleton__line--price" />
      </div>
    </article>
  );
}

function FeedCardWithFollowCount({
  item,
  connected,
}: {
  item: FeedCard;
  connected: boolean;
}) {
  const { data: followsCount = 0 } = useBusinessFollowsCount(
    item.business_id,
  );

  return (
    <Homefeedcard
      item={item}
      connected={connected}
      followsCount={followsCount}
    />
  );
}

function DashboardHome() {
  const {
    data,
    isLoading,
    isError,
    error,
    refetch,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useFeedInfinite({});

  const { data: follows = [] } = useFollows();

  const followedBusinessIds = useMemo(
    () => new Set(follows.map((f) => f.business)),
    [follows],
  );

  // ── Scroll-triggered batch loading ──────────────────────
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = sentinelRef.current;
    if (!el) return;

    const obs = new IntersectionObserver(
      (entries) => {
        if (
          entries[0].isIntersecting &&
          hasNextPage &&
          !isFetchingNextPage
        ) {
          fetchNextPage();
        }
      },
      { rootMargin: "400px" },
    );

    obs.observe(el);
    return () => obs.disconnect();
  }, [fetchNextPage, hasNextPage, isFetchingNextPage]);

  // Flatten all loaded pages into one list
  const allItems: FeedCard[] =
    data?.pages.flatMap((p) => p.results) ?? [];

  return (
    <div className="feed-viewport">
      <div className="feed-column">

        {isLoading && (
          <div className="feed-grid">
            {Array.from({ length: SKELETON_COUNT }).map((_, i) => (
              <FeedCardSkeleton key={i} />
            ))}
          </div>
        )}

        {isError && (
          <div className="feed-state feed-state--error">
            <p>
              Could not load feed:{" "}
              {(error as Error)?.message ?? "Unknown error"}
            </p>
            <button type="button" onClick={() => refetch()}>
              Retry
            </button>
          </div>
        )}

        {!isLoading && !isError && allItems.length === 0 && (
          <div className="feed-state feed-state--empty">
            No listings to show yet.
          </div>
        )}

        {!isLoading && !isError && allItems.length > 0 && (
          <>
            <div className="feed-grid">
              {allItems.map((item) => (
                <FeedCardWithFollowCount
                  key={item.id}
                  item={item}
                  connected={followedBusinessIds.has(item.business_id)}
                />
              ))}
            </div>

            {hasNextPage && (
              <div ref={sentinelRef} className="feed-sentinel">
                {isFetchingNextPage && (
                  <div className="feed-loader">
                    <Spinner />
                  </div>
                )}
              </div>
            )}

            {!hasNextPage && (
              <div className="feed-end">You've reached the end.</div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export default DashboardHome;