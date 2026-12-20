// src/features/business/components/Alllistingspublic.tsx

import { useNavigate } from "react-router-dom";

import { usePublicBusinessListings } from "../../shared/hooks/usePublic";
import { useViewStore } from "../../../store/viewStore";
import type { PublicListing } from "../../shared/api/public";
import "./alllistingspublic.css";

function formatPrice(price: string | null, display: string): string {
  if (display) return display;
  if (!price) return "Contact for price";
  return price;
}

function AlllistingspublicInner() {
  const navigate = useNavigate();
  const businessId = useViewStore((s) => s.businessId);
  const setListingId = useViewStore((s) => s.setListingId);

  const {
    data: listings = [],
    isLoading,
    isError,
    error,
  } = usePublicBusinessListings(businessId ?? undefined);

  const handleListingClick = (listing: PublicListing) => {
    setListingId(listing.id);
    navigate("/account/individual/listing");
  };

  // ── Loading ──────────────────────────────────────────────
  if (isLoading) {
    return (
      <div className="alp-root">
        <div className="alp-grid">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="alp-tile alp-tile--skeleton">
              <div className="alp-skel-image" />
              <div className="alp-skel-info">
                <div className="alp-skel-line alp-skel-line--title" />
                <div className="alp-skel-line alp-skel-line--price" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // ── Error ────────────────────────────────────────────────
  if (isError) {
    return (
      <div className="alp-root">
        <div className="alp-state alp-state--error">
          <p>
            {(error as Error)?.message ?? "Could not load listings."}
          </p>
        </div>
      </div>
    );
  }

  // ── Empty ────────────────────────────────────────────────
  if (listings.length === 0) {
    return (
      <div className="alp-root">
        <div className="alp-state">
          <p>No listings yet.</p>
        </div>
      </div>
    );
  }

  // ── Grid ─────────────────────────────────────────────────
  return (
    <div className="alp-root">
      <div className="alp-grid">
        {listings.map((listing) => (
          <button
            key={listing.id}
            type="button"
            className="alp-tile"
            onClick={() => handleListingClick(listing)}
            aria-label={`View ${listing.title}`}
          >
            {/* Image */}
            <div className="alp-tile__media">
              {listing.images?.[0]?.image_url ? (
                <img
                  src={listing.images[0].image_url}
                  alt={listing.title}
                  loading="lazy"
                  className="alp-tile__image"
                />
              ) : (
                <div className="alp-tile__placeholder">No image</div>
              )}

              {/* Photo count badge — top-right */}
              {listing.images?.length > 1 && (
                <span className="alp-tile__badge">
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <rect x="3" y="3" width="18" height="18" rx="2" />
                    <circle cx="8.5" cy="8.5" r="1.5" />
                    <path d="M21 15l-5-5L5 21" />
                  </svg>
                  {listing.images.length}
                </span>
              )}

              {/* Overlay — title + price on hover / always visible on phone */}
              <div className="alp-tile__overlay">
                <span className="alp-tile__title">{listing.title}</span>
                <span className="alp-tile__price">
                  {formatPrice(listing.price, listing.price_display)}
                </span>
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

function Alllistingspublic() {
  return <AlllistingspublicInner />;
}

export default Alllistingspublic;