// src/features/business/components/Publicbusinessreviews.tsx

import { useMemo } from "react";
import { useNavigate } from "react-router-dom";

import { usePublicBusiness } from "../../shared/hooks/usePublic";
import { useFollows } from "../../engagements/hooks/useFollows";
import { useViewStore } from "../../../store/viewStore";
import FollowButton from "../../homefeed/components/follow/FollowButton";
import "./publicbusinessreviews.css";

function initials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("");
}

function formatCount(n: number): string {
  if (n >= 1_000_000) {
    return `${(n / 1_000_000).toFixed(1).replace(/\.0$/, "")}M`;
  }
  if (n >= 1_000) {
    return `${(n / 1_000).toFixed(1).replace(/\.0$/, "")}K`;
  }
  return String(n);
}

/* ── Skeleton shown while the business is loading ────────── */
function ReviewsSkeleton() {
  return (
    <div className="overall-reviews-container" aria-hidden="true">
      <div className="pbr-header pbr-skeleton">
        <div className="pbr-skel-avatar" />
        <div className="pbr-identity">
          <div className="pbr-skel-line pbr-skel-line--name" />
          <div className="pbr-skel-line pbr-skel-line--chip" />
          <div className="pbr-skel-line pbr-skel-line--stat" />
        </div>
      </div>

      <div className="pbr-skel-line pbr-skel-line--bio" />
      <div className="pbr-skel-line pbr-skel-line--bio pbr-skel-line--short" />

      <div className="pbr-contact">
        <div className="pbr-skel-chip" />
        <div className="pbr-skel-chip" />
        <div className="pbr-skel-chip" />
      </div>
    </div>
  );
}

function Publicbusinessreviews() {
  const navigate = useNavigate();
  const businessId = useViewStore((s) => s.businessId);

  const {
    data: business,
    isLoading,
    isError,
    error,
  } = usePublicBusiness(businessId ?? undefined);

  // Shared follows cache — the same one the FollowButton mutates.
  const { data: follows = [] } = useFollows();
  const followedBusinessIds = useMemo(
    () => new Set(follows.map((f) => f.business)),
    [follows],
  );
  const isFollowing = businessId
    ? followedBusinessIds.has(businessId)
    : false;

  if (!businessId) {
    return (
      <div className="overall-reviews-container">
        <div className="pbr-state">
          <p>No business selected.</p>
          <button type="button" onClick={() => navigate(-1)}>
            Go back
          </button>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return <ReviewsSkeleton />;
  }

  if (isError || !business) {
    return (
      <div className="overall-reviews-container">
        <div className="pbr-state pbr-state--error">
          <p>{(error as Error)?.message ?? "Business not found."}</p>
          <button type="button" onClick={() => navigate(-1)}>
            Go back
          </button>
        </div>
      </div>
    );
  }

  // ── LIVE follower count ─────────────────────────────────
  // See the detailed notes in the original file — the practical
  // approach is to trust the server count and let the mutation's
  // invalidation of ["public-business"] reconcile the number.
  const displayCount = business.follows_count;

  return (
    <div className="overall-reviews-container">

      {/* ── TikTok-style profile header ──────────────────── */}
      <div className="pbr-header">

        {/* Avatar */}
        <div className="pbr-avatar">
          {business.logo_url ? (
            <img
              src={business.logo_url}
              alt={business.name}
              className="pbr-avatar-img"
            />
          ) : (
            <span className="pbr-avatar-initials">
              {initials(business.name)}
            </span>
          )}
        </div>

        {/* Identity + meta */}
        <div className="pbr-identity">

          <h1 className="pbr-name">{business.name}</h1>

          <div className="pbr-meta">
            {business.category?.name && (
              <span className="pbr-chip">{business.category.name}</span>
            )}
            {business.location && (
              <span className="pbr-chip">{business.location}</span>
            )}
            {/* Verified badge removed */}
          </div>

          {/* Followers count */}
          <div className="pbr-stats">
            <div className="pbr-stat">
              <span className="pbr-stat__count">
                {formatCount(displayCount)}
              </span>
              <span className="pbr-stat__label">
                {displayCount === 1 ? "Follower" : "Followers"}
              </span>
            </div>
          </div>
        </div>

        {/* Follow button — aligned right of the header */}
        <div className="pbr-header-action">
          <FollowButton
            receiverBusinessId={business.id}
            connected={isFollowing}
            className="pbr-follow-btn"
          />
        </div>
      </div>

      {/* ── Description (bio) ─────────────────────────────── */}
      {business.description && (
        <p className="pbr-description">{business.description}</p>
      )}

      {/* ── Contact strip ─────────────────────────────────── */}
      {(business.phone_number ||
        business.email ||
        business.website ||
        business.address) && (
        <div className="pbr-contact">
          {business.phone_number && (
            <span className="pbr-contact-item">
              📞 {business.phone_number}
            </span>
          )}
          {business.email && (
            <span className="pbr-contact-item">✉️ {business.email}</span>
          )}
          {business.website && (
            <span className="pbr-contact-item">🌐 {business.website}</span>
          )}
          {business.address && (
            <span className="pbr-contact-item">📍 {business.address}</span>
          )}
        </div>
      )}

    </div>
  );
}

export default Publicbusinessreviews;