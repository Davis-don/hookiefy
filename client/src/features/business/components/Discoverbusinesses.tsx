// src/features/business/components/Discoverbusinesses.tsx

import { useEffect, useRef, useState } from "react";
import { useOutletContext } from "react-router-dom";
import { toast } from "sonner";

import type { Business } from "../../individual/api/businesses";
import {
  useSuggestions,
  useCreateConnection,
  type SuggestionMatch,
} from "../hooks/useConnections";
import DiscoverBusinessModal from "./DiscoverBusinessModal";

import "./discoverbusinesses.css";

type Ctx = { business: Business | undefined };

const PAGE_SIZE = 20;

export default function Discoverbusinesses() {
  const { business } = useOutletContext<Ctx>();

  const [pendingId, setPendingId] = useState<string | null>(null);
  const [removingId, setRemovingId] = useState<string | null>(null);
  const [hiddenIds, setHiddenIds] = useState<Set<string>>(new Set());
  const [modalBiz, setModalBiz] = useState<SuggestionMatch | null>(null);
  const [modalLoading, setModalLoading] = useState(false);

  // ── Infinite scroll state ────────────────────────────────
  const [pages, setPages] = useState<SuggestionMatch[]>([]);
  const [nextPage, setNextPage] = useState<number>(1);
  const [hasMore, setHasMore] = useState(true);
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  const { data, isLoading, isError, error, refetch, isFetching } =
    useSuggestions(business?.id, nextPage, PAGE_SIZE);

  const createMutation = useCreateConnection(business?.id ?? "");

  // Merge the freshly fetched page into the accumulated list.
  // When nextPage === 1, replace (first load, refresh, or background
  // refetch) so new suggestions appear at the top.
  useEffect(() => {
    if (!data) return;

    setPages((prev) => {
      if (nextPage === 1) return data.results;

      const seen = new Set(prev.map((b) => b.id));
      const fresh = data.results.filter((b) => !seen.has(b.id));
      return [...prev, ...fresh];
    });

    setHasMore(Boolean(data.has_next));
  }, [data, nextPage]);

  // Intersection observer: load next page when the sentinel enters view.
  useEffect(() => {
    const el = sentinelRef.current;
    if (!el) return;
    if (!hasMore || isFetching) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry.isIntersecting && hasMore && !isFetching && data?.has_next) {
          setNextPage((p) => p + 1);
        }
      },
      { rootMargin: "200px 0px" },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [hasMore, isFetching, data?.has_next]);

  if (!business) return null;

  const openModal = (biz: SuggestionMatch) => {
    setModalBiz(biz);
    setModalLoading(true);
    window.setTimeout(() => setModalLoading(false), 600);
  };

  const closeModal = () => {
    setModalBiz(null);
    setModalLoading(false);
  };

  const handleConnect = (
    e: React.MouseEvent,
    receiverId: string,
    receiverName: string,
  ) => {
    e.stopPropagation();

    if (removingId) return; // one at a time

    setPendingId(receiverId);
    setRemovingId(receiverId);

    createMutation.mutate(
      { receiver: receiverId },
      {
        onSuccess: (response) => {
          const msg = response?.message ?? "";
          if (msg.toLowerCase().includes("already exists")) {
            toast.info(`You're already connected with ${receiverName}.`);
          } else {
            toast.success(`Connection request sent to ${receiverName}.`);
          }

          setHiddenIds((prev) => new Set(prev).add(receiverId));

          // Refresh from page 1 so the list stays fresh.
          refetch();
        },
        onError: (err) => {
          const message =
            err instanceof Error
              ? err.message
              : "Could not send the connection request.";
          toast.error(message);

          setHiddenIds((prev) => {
            const next = new Set(prev);
            next.delete(receiverId);
            return next;
          });
        },
        onSettled: () => {
          setPendingId(null);
          window.setTimeout(() => setRemovingId(null), 250);
        },
      },
    );
  };

  const visibleResults = pages.filter((biz) => !hiddenIds.has(biz.id));

  const showInitialSkeleton = isLoading && pages.length === 0;
  const showEmpty =
    !isLoading &&
    !isError &&
    data &&
    data.count === 0 &&
    visibleResults.length === 0;

  return (
    <div className="discover-businesses">
      {showInitialSkeleton && (
        <ul
          className="discover-businesses__list"
          aria-busy="true"
          aria-label="Loading suggestions"
        >
          {Array.from({ length: 6 }).map((_, i) => (
            <li
              key={i}
              className="discover-businesses__card discover-businesses__card--skeleton"
            >
              <div className="discover-businesses__row">
                <div className="discover-businesses__skeleton discover-businesses__skeleton--avatar" />
                <div className="discover-businesses__body">
                  <div className="discover-businesses__skeleton discover-businesses__skeleton--name" />
                  <div className="discover-businesses__skeleton discover-businesses__skeleton--handle" />
                </div>
                <div className="discover-businesses__skeleton discover-businesses__skeleton--button" />
              </div>
            </li>
          ))}
        </ul>
      )}

      {isError && pages.length === 0 && (
        <div className="discover-businesses__state discover-businesses__state--error">
          <p>
            Could not load suggestions
            {error instanceof Error ? `: ${error.message}` : "."}
          </p>

          <button
            type="button"
            className="discover-businesses__retry"
            onClick={() => refetch()}
          >
            Retry
          </button>
        </div>
      )}

      {showEmpty && (
        <div className="discover-businesses__state">
          No suggestions right now.
        </div>
      )}

      {visibleResults.length > 0 && (
        <>
          <ul className="discover-businesses__list">
            {visibleResults.map((biz) => {
              const isPending = pendingId === biz.id;
              const isRemoving = removingId === biz.id;

              const secondary =
                biz.description?.trim() ||
                biz.location?.trim() ||
                "Suggested business";

              return (
                <li
                  key={biz.id}
                  className={
                    "discover-businesses__card" +
                    (isRemoving
                      ? " discover-businesses__card--removing"
                      : "")
                  }
                >
                  <div
                    className="discover-businesses__row"
                    onClick={() => openModal(biz)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        openModal(biz);
                      }
                    }}
                  >
                    <div className="discover-businesses__avatar">
                      {biz.logo_url ? (
                        <img src={biz.logo_url} alt="" />
                      ) : (
                        <span aria-hidden>
                          {biz.name.charAt(0).toUpperCase()}
                        </span>
                      )}
                    </div>

                    <div className="discover-businesses__body">
                      <h3 className="discover-businesses__name">
                        {biz.name}
                      </h3>

                      <p className="discover-businesses__handle">
                        {secondary}
                      </p>
                    </div>

                    <button
                      type="button"
                      className="discover-businesses__connect"
                      onClick={(e) =>
                        handleConnect(e, biz.id, biz.name)
                      }
                      disabled={isPending || createMutation.isPending}
                    >
                      {isPending ? "Sending…" : "Connect"}
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>

          <div ref={sentinelRef} className="discover-businesses__sentinel" />

          {isFetching && pages.length > 0 && (
            <div className="discover-businesses__more-loader">
              <span className="discover-businesses__spinner" aria-hidden />
              Loading more…
            </div>
          )}

          {!hasMore && pages.length > 0 && (
            <div className="discover-businesses__end">
              You've seen all suggestions.
            </div>
          )}
        </>
      )}

      <DiscoverBusinessModal
        biz={modalBiz}
        loading={modalLoading}
        onClose={closeModal}
      />
    </div>
  );
}