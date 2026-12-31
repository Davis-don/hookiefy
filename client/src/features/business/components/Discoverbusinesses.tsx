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
import Spinner from "../../../components/Spinner/Spinner";

type Ctx = { business: Business | undefined };

const PAGE_SIZE = 10;

export default function Discoverbusinesses() {
  const { business } = useOutletContext<Ctx>();

  const [pendingId, setPendingId] = useState<string | null>(null);
  const [modalBiz, setModalBiz] = useState<SuggestionMatch | null>(null);
  const [modalLoading, setModalLoading] = useState(false);

  const [page, setPage] = useState(1);

  // Accumulated items across pages
  const [items, setItems] = useState<SuggestionMatch[]>([]);
  const [hasNext, setHasNext] = useState(true);

  const sentinelRef = useRef<HTMLDivElement | null>(null);

  const { data, isLoading, isError, error, refetch, isFetching } =
    useSuggestions(business?.id, page, PAGE_SIZE);

  const createMutation = useCreateConnection(business?.id ?? "");

  // Append each page's results as they arrive
  useEffect(() => {
    if (!data) return;

    setItems((prev) => {
      // On page 1 (fresh load / refetch) replace; otherwise append
      if (page === 1) return data.results;

      const existingIds = new Set(prev.map((b) => b.id));
      const fresh = data.results.filter((b) => !existingIds.has(b.id));
      return [...prev, ...fresh];
    });

    setHasNext(data.has_next);
  }, [data, page]);

  // Infinite scroll observer — fires when the sentinel is visible
  useEffect(() => {
    const node = sentinelRef.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (
          entry.isIntersecting &&
          hasNext &&
          !isFetching &&
          !isLoading
        ) {
          setPage((p) => p + 1);
        }
      },
      { rootMargin: "200px" },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [hasNext, isFetching, isLoading]);

  if (!business) return null;

  const openModal = (biz: SuggestionMatch) => {
    setModalBiz(biz);
    setModalLoading(true);

    window.setTimeout(() => {
      setModalLoading(false);
    }, 600);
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

    setPendingId(receiverId);

    createMutation.mutate(
      { receiver: receiverId },
      {
        onSuccess: () => {
          toast.success(`Connection request sent to ${receiverName}.`);
        },
        onError: () => {
          toast.error("Could not send the connection request.");
        },
        onSettled: () => {
          setPendingId(null);
        },
      },
    );
  };

  const showInitialSkeleton = isLoading && page === 1;

  return (
    <div className="discover-businesses">
      {/* Initial loading skeleton — first page only */}
      {showInitialSkeleton && (
        <ul
          className="discover-businesses__list"
          aria-busy="true"
          aria-label="Loading suggestions"
        >
          {Array.from({ length: 5 }).map((_, i) => (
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

      {isError && page === 1 && (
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

      {!isLoading && !isError && data && data.count === 0 && (
        <div className="discover-businesses__state">
          No suggestions right now.
        </div>
      )}

      {items.length > 0 && (
        <ul className="discover-businesses__list">
          {items.map((biz) => {
            const isPending = pendingId === biz.id;

            const secondary =
              biz.description?.trim() ||
              biz.location?.trim() ||
              "Suggested business";

            return (
              <li key={biz.id} className="discover-businesses__card">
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
                    onClick={(e) => handleConnect(e, biz.id, biz.name)}
                    disabled={isPending || createMutation.isPending}
                  >
                    {isPending ? "Sending…" : "Connect"}
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {/* Sentinel + spinner for infinite scroll */}
      {hasNext && (
        <div
          ref={sentinelRef}
          className="discover-businesses__sentinel"
          aria-hidden
        />
      )}

      {isFetching && page > 1 && (
        <div className="discover-businesses__loading-more">
          <Spinner />
        </div>
      )}

      {!hasNext && items.length > 0 && (
        <div className="discover-businesses__end">
          You&apos;ve reached the end.
        </div>
      )}

      <DiscoverBusinessModal
        biz={modalBiz}
        loading={modalLoading}
        onClose={closeModal}
      />
    </div>
  );
}