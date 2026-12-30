// src/pages/newbusiness/Allbusinesses.tsx
import { useNavigate } from "react-router-dom";
import { FiBriefcase } from "react-icons/fi";

import { ApiError } from "../../features/individual/api/businesses";
import { useMyBusinesses } from "../../features/individual/hooks/useBusinesses";

import "./allbusinesses.css";

function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
  return (parts[0].charAt(0) + parts[1].charAt(0)).toUpperCase();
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
      {/* ── Header ─────────────────────────────────────── */}
      <div className="allbiz-header">
        <div>
          <h2 className="allbiz-title">Businesses</h2>
          <p className="allbiz-subtitle">
            Manage the businesses registered under your account.
          </p>
        </div>

        <button
          type="button"
          className="allbiz-add-btn"
          onClick={() => navigate("/account/business/new")}
        >
          <span aria-hidden="true">+</span> Add business
        </button>
      </div>

      {/* ── Loading skeleton ─────────────────────────── */}
      {isLoading && (
        <div className="allbiz-grid" aria-busy="true">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="allbiz-card allbiz-card--skeleton">
              <div className="allbiz-skel-row">
                <div className="allbiz-skel allbiz-skel--chip" />
                <div className="allbiz-skel-col">
                  <div className="allbiz-skel allbiz-skel--title" />
                  <div className="allbiz-skel allbiz-skel--slug" />
                </div>
              </div>
              <div className="allbiz-skel allbiz-skel--desc" />
              <div className="allbiz-skel-stats">
                <div className="allbiz-skel allbiz-skel--stat" />
                <div className="allbiz-skel allbiz-skel--stat" />
              </div>
              <div className="allbiz-skel allbiz-skel--foot" />
            </div>
          ))}
        </div>
      )}

      {/* ── Error ────────────────────────────────────── */}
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

      {/* ── Empty ────────────────────────────────────── */}
      {!isLoading && !isError && businesses.length === 0 && (
        <div className="allbiz-empty">
          <div className="allbiz-empty__icon" aria-hidden="true">
            <FiBriefcase size={28} />
          </div>
          <h3 className="allbiz-empty__title">No businesses yet</h3>
          <p className="allbiz-empty__msg">
            Use the <strong>+ Add business</strong> button above to create
            your first business.
          </p>
        </div>
      )}

      {/* ── Grid ─────────────────────────────────────── */}
      {!isLoading && !isError && businesses.length > 0 && (
        <ul className="allbiz-grid">
          {businesses.map((b) => {
            const followersCount = b.followers_count ?? b.follows_count ?? 0;
            const listingsCount = b.listings_count ?? 0;
            const activeListings = b.active_listings_count ?? 0;
            const isActive = b.status === "active";
            const slug = b.category?.slug ?? "uncategorised";

            return (
              <li key={b.id}>
                <button
                  type="button"
                  className="allbiz-card"
                  onClick={() => navigate(`/account/business/${b.id}`)}
                  aria-label={`Open ${b.name}`}
                >
                  {/* ── Head ── */}
                  <div className="allbiz-card__head">
                    <span className="allbiz-chip">
                      {b.logo_url ? (
                        <img src={b.logo_url} alt="" />
                      ) : (
                        <span aria-hidden="true">{initials(b.name)}</span>
                      )}
                    </span>

                    <span className="allbiz-card__ident">
                      <span className="allbiz-card__name">{b.name}</span>
                      <span className="allbiz-card__slug">/{slug}</span>
                    </span>
                  </div>

                  {/* ── Description ── */}
                  <p className="allbiz-card__desc">
                    {b.description || "No description provided."}
                  </p>

                  {/* ── Big stats ── */}
                  <div className="allbiz-stats">
                    <div className="allbiz-stat">
                      <span className="allbiz-stat__value">
                        {listingsCount.toLocaleString()}
                      </span>
                      <span className="allbiz-stat__label">Listings</span>
                    </div>

                    <div className="allbiz-stat">
                      <span className="allbiz-stat__value">
                        {followersCount.toLocaleString()}
                      </span>
                      <span className="allbiz-stat__label">Followers</span>
                    </div>
                  </div>

                  {/* ── Footer ── */}
                  <div className="allbiz-card__foot">
                    <span
                      className={`allbiz-pill ${
                        isActive ? "is-active" : "is-off"
                      }`}
                    >
                      <span className="allbiz-pill__dot" aria-hidden="true" />
                      {b.status}
                    </span>

                    <span className="allbiz-card__foot-meta">
                      {activeListings} active{" "}
                      {activeListings === 1 ? "listing" : "listings"}
                    </span>
                  </div>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}