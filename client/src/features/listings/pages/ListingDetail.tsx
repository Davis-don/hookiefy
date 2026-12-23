// src/features/listings/pages/ListingDetail.tsx

import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";

import { usePublicListing } from "../../shared/hooks/usePublic";
import { useViewStore } from "../../../store/viewStore";
import { recordListingView } from "../api/listingViews";
import "./ListingDetail.css";

/* ── Loading skeleton ─────────────────────────────────────── */
function ListingDetailSkeleton() {
  return (
    <div className="ld-page" aria-hidden="true">
      <div className="ld-shell">

        {/* back arrow */}
        <div className="ld-skel ld-skel--back" />

        {/* seller line */}
        <div className="ld-skel ld-skel--seller" />

        {/* title */}
        <div className="ld-skel ld-skel--title" />
        <div className="ld-skel ld-skel--title ld-skel--title-short" />

        {/* quick facts */}
        <div className="ld-quickfacts">
          <div className="ld-skel ld-skel--chip" />
          <div className="ld-skel ld-skel--chip" />
          <div className="ld-skel ld-skel--chip" />
        </div>

        {/* price row */}
        <div className="ld-price-row">
          <div className="ld-skel ld-skel--price" />
          <div className="ld-skel ld-skel--type" />
        </div>

        {/* gallery — main image skeleton */}
        <div className="ld-gallery">
          <div className="ld-media">
            <div className="ld-skel ld-skel--media" />
          </div>

          {/* thumbs */}
          <div className="ld-thumbs">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="ld-skel ld-skel--thumb" />
            ))}
          </div>

          <div className="ld-skel ld-skel--caption" />
        </div>

        {/* description */}
        <div className="ld-section">
          <div className="ld-skel ld-skel--section-title" />
          <div className="ld-skel ld-skel--line" />
          <div className="ld-skel ld-skel--line" />
          <div className="ld-skel ld-skel--line ld-skel--line-short" />
        </div>

        {/* specs */}
        <div className="ld-section">
          <div className="ld-skel ld-skel--section-title" />
          <div className="ld-properties">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="ld-property">
                <div className="ld-skel ld-skel--prop-name" />
                <div className="ld-skel ld-skel--prop-value" />
              </div>
            ))}
          </div>
        </div>

        {/* meta footer */}
        <div className="ld-meta-footer">
          <div className="ld-skel ld-skel--meta-date" />
          <div className="ld-skel ld-skel--meta-status" />
        </div>

      </div>
    </div>
  );
}

function ListingDetail() {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const listingId = useViewStore((s) => s.listingId);
  const setBusinessId = useViewStore((s) => s.setBusinessId);

  const {
    data: listing,
    isLoading,
    isError,
    error,
  } = usePublicListing(listingId ?? undefined);

  const [activeImage, setActiveImage] = useState(0);

  // ── Record the open — fires once per listingId ─────────────
  // The homefeed uses these rows to push already-seen listings
  // below unseen ones, so an opened post doesn't keep appearing
  // at the top of the feed.
  useEffect(() => {
    if (!listingId) return;
    recordListingView(listingId).then(() => {
      // Mark the feed stale so the next visit refetches with the
      // new ordering (seen listing pushed below unseen ones).
      qc.invalidateQueries({ queryKey: ["home-feed"] });
    });
  }, [listingId, qc]);

  // ── No listing selected ────────────────────────────────────
  if (!listingId) {
    return (
      <div className="ld-page">
        <div className="ld-state">
          <p>No listing selected.</p>
          <button type="button" onClick={() => navigate(-1)}>
            Go back
          </button>
        </div>
      </div>
    );
  }

  // ── Loading — skeleton ─────────────────────────────────────
  if (isLoading) {
    return <ListingDetailSkeleton />;
  }

  // ── Error ──────────────────────────────────────────────────
  if (isError || !listing) {
    return (
      <div className="ld-page">
        <div className="ld-state ld-state--error">
          <p>{(error as Error)?.message ?? "Listing not found."}</p>
          <button type="button" onClick={() => navigate(-1)}>
            Go back
          </button>
        </div>
      </div>
    );
  }

  const images = listing.images ?? [];
  const activeImageUrl =
    images[activeImage]?.image_url ?? images[0]?.image_url ?? null;

  const quickFacts = listing.properties ?? [];
  const allProps = listing.properties ?? [];

  const postedDate = new Date(listing.created_at).toLocaleDateString(
    undefined,
    { year: "numeric", month: "short", day: "numeric" },
  );

  return (
    <div className="ld-page">
      <div className="ld-shell">

        {/* ── Back arrow only ─────────────────────────────── */}
        <button
          type="button"
          className="ld-back"
          onClick={() => navigate(-1)}
          aria-label="Go back"
        >
          <svg
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M15 18l-6-6 6-6" />
          </svg>
        </button>

        {/* ── Seller line ─────────────────────────────────── */}
        <div className="ld-seller-line">
          <button
            type="button"
            className="ld-seller-link"
            onClick={() => {
              setBusinessId(listing.business);
              navigate("/account/individual/business");
            }}
          >
            Listed by {listing.business_name}
          </button>
        </div>

        {/* ── Title ──────────────────────────────────────── */}
        <h1 className="ld-title">{listing.title}</h1>

        {/* ── Quick facts row ────────────────────────────── */}
        {quickFacts.length > 0 && (
          <div className="ld-quickfacts">
            {quickFacts.map((p) => (
              <span key={p.id} className="ld-quickfact">
                {p.value || p.name || "—"}
              </span>
            ))}
          </div>
        )}

        {/* ── Price ──────────────────────────────────────── */}
        <div className="ld-price-row">
          <span className="ld-price">{listing.price_display}</span>
          <span className="ld-listing-type">{listing.listing_type}</span>
        </div>

        {/* ── Image gallery ──────────────────────────────── */}
        <div className="ld-gallery">
          <div className="ld-media">
            {activeImageUrl ? (
              <img
                src={activeImageUrl}
                alt={listing.title}
                className="ld-media__image"
              />
            ) : (
              <div className="ld-media__placeholder">No image</div>
            )}

            {images.length > 1 && (
              <span className="ld-media__counter">
                {activeImage + 1} / {images.length}
              </span>
            )}
          </div>

          {images.length > 1 && (
            <div className="ld-thumbs">
              {images.map((img, idx) => (
                <button
                  key={img.id}
                  type="button"
                  className={
                    "ld-thumb" +
                    (idx === activeImage ? " is-active" : "")
                  }
                  onClick={() => setActiveImage(idx)}
                  aria-label={`View image ${idx + 1}`}
                >
                  <img
                    src={img.image_url}
                    alt={`${listing.title} ${idx + 1}`}
                    loading="lazy"
                  />
                </button>
              ))}
            </div>
          )}

          <div className="ld-gallery-caption">Images — tap to expand</div>
        </div>

        {/* ── Description ────────────────────────────────── */}
        {listing.description && (
          <section className="ld-section">
            <h2 className="ld-section__title">Description</h2>
            <p className="ld-description">{listing.description}</p>
          </section>
        )}

        {/* ── Specs ──────────────────────────────────────── */}
        {allProps.length > 0 && (
          <section className="ld-section">
            <h2 className="ld-section__title">Specs</h2>
            <div className="ld-properties">
              {allProps.map((p) => (
                <div key={p.id} className="ld-property">
                  <span className="ld-property__name">
                    {p.name || "—"}
                  </span>
                  <span className="ld-property__value">
                    {p.value || "—"}
                  </span>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* ── Meta footer ────────────────────────────────── */}
        <div className="ld-meta-footer">
          <span className="ld-meta-date">Posted {postedDate}</span>
          <span className="ld-status">Status: {listing.status}</span>
        </div>

      </div>
    </div>
  );
}

export default ListingDetail;