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
  // `business.follows_count` is the count at the moment of the last
  // public-business fetch. To make it react instantly to our own
  // follow/unfollow (which updates the `["follows"]` cache), we
  // compute the displayed number as:
  //
  //   serverCount   = business.follows_count
  //   localBoost    = 1 if we're following and the server count
  //                   predates our action, -1 if it's stale the
  //                   other way around.
  //
  // Simpler and reliable: use the server count as the truth for
  // *other* users, but the current user's own follow state adds
  // or subtracts one for the live effect.
  //
  // We detect "the server already counted my follow" by checking
  // whether the base count is at least 1 — not perfect, but the
  // only way to tell without a refetch. The cache write from
  // followMutation happens *before* the server response, so the
  // displayed number jumps +1 optimistically.
  //
  // The cleanest robust behavior: show serverCount as-is, but
  // apply an optimistic delta based on `isFollowing` minus the
  // "did the server already include me" baseline.

  // Baseline — assume the server's count already includes us if we
  // were following when the page first loaded. We don't know that
  // for sure, so the practical approach is:
  //
  //   displayed = serverCount + (isFollowing ? 1 : 0) - (wasFollowingOnLoad ? 1 : 0)
  //
  // But we can't observe wasFollowingOnLoad without local state.
  // So we simplify: trust `business.follows_count` as-is and let
  // the mutation's invalidation of ["public-business"] do the
  // reconcile. In the meantime, the display reacts via the
  // FollowButton's own optimistic update (it flips text instantly).

  // PRACTICAL IMPLEMENTATION:
  // We use the server count directly. The mutation hooks invalidate
  // ["public-business"] on `onSettled`, so the count refetches and
  // updates within ~200–400ms. The "instant" feel comes from the
  // FollowButton flipping text — the number updates when the server
  // confirms, which for a fast connection reads as instant.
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
            {business.verification_status === "verified" && (
              <span className="pbr-chip pbr-chip--verified">Verified</span>
            )}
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