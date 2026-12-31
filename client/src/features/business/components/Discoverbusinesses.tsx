// src/features/business/components/Discoverbusinesses.tsx
import { useState } from "react";
import { useOutletContext } from "react-router-dom";
import { toast } from "sonner";

import type { Business } from "../../individual/api/businesses";
import {
  useSuggestions,
  useCreateConnection,
} from "../hooks/useConnections";

import "./discoverbusinesses.css";

type Ctx = { business: Business | undefined };

export default function Discoverbusinesses() {
  const { business } = useOutletContext<Ctx>();
  const [pendingId, setPendingId] = useState<string | null>(null);

  const { data, isLoading, isError, error, refetch } = useSuggestions(
    business?.id,
  );

  const createMutation = useCreateConnection(business?.id ?? "");

  if (!business) return null;

  const handleConnect = (receiverId: string, receiverName: string) => {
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

  return (
    <div className="discover-businesses">
      <header className="discover-businesses__header">
        <h2 className="discover-businesses__title">Discover Businesses</h2>
        <p className="discover-businesses__subtitle">
          Businesses in your category you might want to connect with.
        </p>
      </header>

      {isLoading && (
        <div className="discover-businesses__state">Loading suggestions…</div>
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

      {!isLoading && !isError && data && data.count === 0 && (
        <div className="discover-businesses__state">
          No suggestions right now.
        </div>
      )}

      {!isLoading && !isError && data && data.count > 0 && (
        <ul className="discover-businesses__list">
          {data.results.map((biz) => {
            const isPending = pendingId === biz.id;

            // Short description — fall back to the first match reason
            // if the business has no description set.
            const secondary =
              biz.description?.trim() ||
              biz.match_reasons[0] ||
              "Suggested business";

            return (
              <li key={biz.id} className="discover-businesses__card">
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
                  <h3 className="discover-businesses__name">{biz.name}</h3>
                  <p className="discover-businesses__handle">{secondary}</p>
                </div>

                <button
                  type="button"
                  className="discover-businesses__connect"
                  onClick={() => handleConnect(biz.id, biz.name)}
                  disabled={isPending || createMutation.isPending}
                >
                  {isPending ? "Sending…" : "Connect"}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}