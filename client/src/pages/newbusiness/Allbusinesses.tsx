// src/pages/newbusiness/Allbusinesses.tsx
import { useNavigate } from "react-router-dom";

import { ApiError } from "../../features/individual/api/businesses";
import { useMyBusinesses } from "../../features/individual/hooks/useBusinesses";

import './allbisinesses.css'

function formatDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString(undefined, {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  } catch {
    return "";
  }
}

export default function Allbusinesses() {
  const navigate = useNavigate();
  const {
    data: businesses = [],
    isLoading,
    isError,
    error,
    refetch,
  } = useMyBusinesses();

  return (
    <div className="allbiz">
      {/* ── Header row ────────────────────────────────── */}
      <div className="allbiz-header">
        <div>
          <h2 className="allbiz-title">All businesses</h2>
          <p className="allbiz-subtitle">
            {isLoading
              ? "Loading your businesses…"
              : businesses.length === 0
                ? "You haven’t created a business yet."
                : `${businesses.length} ${
                    businesses.length === 1 ? "business" : "businesses"
                  } in your account.`}
          </p>
        </div>
      </div>

      {/* ── Loading skeleton ─────────────────────────── */}
      {isLoading && (
        <div className="allbiz-grid" aria-busy="true">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="allbiz-card allbiz-card--skeleton">
              <div className="allbiz-skel allbiz-skel--logo" />
              <div className="allbiz-skel allbiz-skel--title" />
              <div className="allbiz-skel allbiz-skel--line" />
              <div className="allbiz-skel allbiz-skel--line" />
            </div>
          ))}
        </div>
      )}

      {/* ── Error state ──────────────────────────────── */}
      {isError && !isLoading && (
        <div className="allbiz-error" role="alert">
          <p className="allbiz-error__title">Couldn’t load your businesses</p>
          <p className="allbiz-error__msg">
            {error instanceof ApiError
              ? error.message
              : "Something went wrong. Please try again."}
          </p>
          <button
            type="button"
            className="allbiz-error__retry"
            onClick={() => refetch()}
          >
            Retry
          </button>
        </div>
      )}

      {/* ── Empty state ──────────────────────────────── */}
      {!isLoading && !isError && businesses.length === 0 && (
        <div className="allbiz-empty">
          <div className="allbiz-empty__icon" aria-hidden="true">🏢</div>
          <h3 className="allbiz-empty__title">No businesses yet</h3>
          <p className="allbiz-empty__msg">
            Use the <strong>+ Add business</strong> tab above to create your
            first business.
          </p>
        </div>
      )}

      {/* ── Business grid — clickable cards ──────────── */}
      {!isLoading && !isError && businesses.length > 0 && (
        <ul className="allbiz-grid">
          {businesses.map((b) => (
            <li key={b.id}>
              <button
                type="button"
                className="allbiz-card"
                onClick={() => navigate(`/account/business/${b.id}`)}
                aria-label={`Open ${b.name}`}
              >
                <div className="allbiz-card__header">
                  <div className="allbiz-card__logo">
                    {b.logo_url ? (
                      <img src={b.logo_url} alt="" />
                    ) : (
                      <span aria-hidden="true">
                        {b.name.charAt(0).toUpperCase()}
                      </span>
                    )}
                  </div>

                  <div className="allbiz-card__ident">
                    <h3 className="allbiz-card__title">{b.name}</h3>
                    <p className="allbiz-card__cat">
                      {b.category?.name ?? "Uncategorised"}
                    </p>
                  </div>
                </div>

                {b.description && (
                  <p className="allbiz-card__desc">{b.description}</p>
                )}

                <div className="allbiz-card__meta">
                  <span className="allbiz-card__date">
                    {formatDate(b.created_at)}
                  </span>
                </div>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}