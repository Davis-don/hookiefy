// src/features/business/components/Connectionrequests.tsx
import { useState } from "react";
import { useOutletContext } from "react-router-dom";
import { toast } from "sonner";

import type { Business } from "../../individual/api/businesses";
import {
  usePendingConnections,
  useUpdateConnectionStatus,
  type PendingConnection,
  type SuggestionMatch,
} from "../hooks/useConnections";
import DiscoverBusinessModal from "./DiscoverBusinessModal";

import "./connectionrequests.css";

type Ctx = { business: Business | undefined };

/** Convert a PendingConnection into the SuggestionMatch shape
 *  so the shared DiscoverBusinessModal can render it. */
function pendingToSuggestion(conn: PendingConnection): SuggestionMatch {
  return {
    ...conn.requester,
    match_score: 0,
    match_reasons: [],
  };
}

export default function Connectionrequests() {
  const { business } = useOutletContext<Ctx>();

  const [actingId, setActingId] = useState<string | null>(null);
  const [removingId, setRemovingId] = useState<string | null>(null);
  const [hiddenIds, setHiddenIds] = useState<Set<string>>(new Set());
  const [modalBiz, setModalBiz] = useState<SuggestionMatch | null>(null);
  const [modalLoading, setModalLoading] = useState(false);

  const { data, isLoading, isError, error, refetch } = usePendingConnections(
    business?.id,
  );

  const updateMutation = useUpdateConnectionStatus();

  if (!business) return null;

  const openModal = (conn: PendingConnection) => {
    setModalBiz(pendingToSuggestion(conn));
    setModalLoading(true);
    window.setTimeout(() => setModalLoading(false), 600);
  };

  const closeModal = () => {
    setModalBiz(null);
    setModalLoading(false);
  };

  const handleAction = (
    conn: PendingConnection,
    status: "accepted" | "rejected" | "blocked",
  ) => {
    if (actingId || removingId) return;

    const requesterName = conn.requester.name || "This business";

    setActingId(conn.id);
    setRemovingId(conn.id);

    updateMutation.mutate(
      { connectionId: conn.id, status },
      {
        onSuccess: () => {
          const verb =
            status === "accepted"
              ? "Connection accepted."
              : status === "rejected"
                ? "Request rejected."
                : "Connection blocked.";
          toast.success(`${verb} (${requesterName})`);

          setHiddenIds((prev) => new Set(prev).add(conn.id));
          refetch();
        },
        onError: (err) => {
          const message =
            err instanceof Error
              ? err.message
              : "Could not update the connection.";
          toast.error(message);

          setHiddenIds((prev) => {
            const next = new Set(prev);
            next.delete(conn.id);
            return next;
          });
        },
        onSettled: () => {
          setActingId(null);
          window.setTimeout(() => setRemovingId(null), 250);
        },
      },
    );
  };

  const visibleResults =
    data?.results.filter((conn) => !hiddenIds.has(conn.id)) ?? [];

  return (
    <div className="connection-requests">
      {isLoading && (
        <ul
          className="connection-requests__list"
          aria-busy="true"
          aria-label="Loading connection requests"
        >
          {Array.from({ length: 4 }).map((_, i) => (
            <li
              key={i}
              className="connection-requests__card connection-requests__card--skeleton"
            >
              <div className="connection-requests__row">
                <div className="connection-requests__skeleton connection-requests__skeleton--avatar" />
                <div className="connection-requests__body">
                  <div className="connection-requests__skeleton connection-requests__skeleton--name" />
                  <div className="connection-requests__skeleton connection-requests__skeleton--handle" />
                </div>
                <div className="connection-requests__skeleton connection-requests__skeleton--actions" />
              </div>
            </li>
          ))}
        </ul>
      )}

      {isError && (
        <div className="connection-requests__state connection-requests__state--error">
          <p>
            Could not load connection requests
            {error instanceof Error ? `: ${error.message}` : "."}
          </p>

          <button
            type="button"
            className="connection-requests__retry"
            onClick={() => refetch()}
          >
            Retry
          </button>
        </div>
      )}

      {!isLoading && !isError && visibleResults.length === 0 && (
        <div className="connection-requests__state">
          No pending connection requests.
        </div>
      )}

      {!isLoading && !isError && visibleResults.length > 0 && (
        <ul className="connection-requests__list">
          {visibleResults.map((conn) => {
            const isActing = actingId === conn.id;
            const isRemoving = removingId === conn.id;

            const requester = conn.requester;

            const secondary =
              requester.description?.trim() ||
              requester.location?.trim() ||
              requester.category_name?.trim() ||
              "Wants to connect";

            return (
              <li
                key={conn.id}
                className={
                  "connection-requests__card" +
                  (isRemoving
                    ? " connection-requests__card--removing"
                    : "")
                }
              >
                <div
                  className="connection-requests__row"
                  onClick={() => openModal(conn)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      openModal(conn);
                    }
                  }}
                >
                  <div className="connection-requests__avatar">
                    {requester.logo_url ? (
                      <img src={requester.logo_url} alt="" />
                    ) : (
                      <span aria-hidden>
                        {(requester.name || "B").charAt(0).toUpperCase()}
                      </span>
                    )}
                  </div>

                  <div className="connection-requests__body">
                    <h3 className="connection-requests__name">
                      {requester.name || "Unknown business"}
                    </h3>

                    <p className="connection-requests__handle">
                      {secondary}
                    </p>
                  </div>

                  <div className="connection-requests__actions">
                    <button
                      type="button"
                      className="connection-requests__btn connection-requests__btn--accept"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleAction(conn, "accepted");
                      }}
                      disabled={isActing}
                    >
                      {isActing ? "…" : "Accept"}
                    </button>

                    <button
                      type="button"
                      className="connection-requests__btn connection-requests__btn--reject"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleAction(conn, "rejected");
                      }}
                      disabled={isActing}
                    >
                      {isActing ? "…" : "Reject"}
                    </button>
                  </div>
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