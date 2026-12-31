// src/features/business/components/Discoverbusinesses.tsx
import { useState } from "react";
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

export default function Discoverbusinesses() {
  const { business } = useOutletContext<Ctx>();

  const [pendingId, setPendingId] = useState<string | null>(null);
  const [removingId, setRemovingId] = useState<string | null>(null);
  const [hiddenIds, setHiddenIds] = useState<Set<string>>(new Set());
  const [modalBiz, setModalBiz] = useState<SuggestionMatch | null>(null);
  const [modalLoading, setModalLoading] = useState(false);

  const { data, isLoading, isError, error, refetch } = useSuggestions(
    business?.id,
  );

  const createMutation = useCreateConnection(business?.id ?? "");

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

    // Immediately start the removal animation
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

          // Keep hidden permanently until refetch arrives
          setHiddenIds((prev) => new Set(prev).add(receiverId));

          // Refresh suggestions only now (after success)
          refetch();
        },
        onError: (err) => {
          const message =
            err instanceof Error
              ? err.message
              : "Could not send the connection request.";
          toast.error(message);

          // Bring the card back (undo optimistic removal)
          setHiddenIds((prev) => {
            const next = new Set(prev);
            next.delete(receiverId);
            return next;
          });
        },
        onSettled: () => {
          setPendingId(null);

          // After the animation duration, clear removingId so the row unmounts
          window.setTimeout(() => setRemovingId(null), 250);
        },
      },
    );
  };

  const visibleResults =
    data?.results.filter((biz) => !hiddenIds.has(biz.id)) ?? [];

  return (
    <div className="discover-businesses">
      {isLoading && (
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

      {isError && (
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

      {!isLoading &&
        !isError &&
        data &&
        data.count === 0 &&
        visibleResults.length === 0 && (
          <div className="discover-businesses__state">
            No suggestions right now.
          </div>
        )}

      {!isLoading && !isError && visibleResults.length > 0 && (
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
      )}

      <DiscoverBusinessModal
        biz={modalBiz}
        loading={modalLoading}
        onClose={closeModal}
      />
    </div>
  );
}