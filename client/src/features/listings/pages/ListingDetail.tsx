// src/features/listings/pages/ListingDetail.tsx

import { useNavigate } from "react-router-dom";

import Spinner from "../../../components/Spinner/Spinner";
import { usePublicListing } from "../../shared/hooks/usePublic";
import { useViewStore } from "../../../store/viewStore";


function ListingDetail() {
  const navigate = useNavigate();
  const listingId = useViewStore((s) => s.listingId);
  const setBusinessId = useViewStore((s) => s.setBusinessId);

  const {
    data: listing,
    isLoading,
    isError,
    error,
  } = usePublicListing(listingId ?? undefined);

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

  if (isLoading) {
    return (
      <div className="ld-page">
        <div className="ld-state">
          <Spinner />
        </div>
      </div>
    );
  }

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

  return (
    <div className="ld-page">
      <div className="ld-shell">

        <button
          type="button"
          className="ld-back"
          onClick={() => navigate(-1)}
          aria-label="Go back"
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M19 12H5" />
            <path d="M12 19l-7-7 7-7" />
          </svg>
          <span>Back</span>
        </button>

        <div className="ld-media">
          {listing.images?.[0]?.image_url ? (
            <img
              src={listing.images[0].image_url}
              alt={listing.title}
              className="ld-media__image"
            />
          ) : (
            <div className="ld-media__placeholder">No image</div>
          )}
        </div>

        <div className="ld-header">
          <button
            type="button"
            className="ld-business-link"
            onClick={() => {
              // setBusinessId clears listingId automatically
              setBusinessId(listing.business);
              navigate("/account/individual/business");
            }}
          >
            {listing.business_name}
          </button>
        </div>

        <h1 className="ld-title">{listing.title}</h1>
        <div className="ld-price">{listing.price_display}</div>

        {listing.description && (
          <p className="ld-description">{listing.description}</p>
        )}

        {listing.properties?.length > 0 && (
          <ul className="ld-properties">
            {listing.properties.map((p) => (
              <li key={p.id}>
                <strong>{p.name}:</strong> {p.value}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

export default ListingDetail;