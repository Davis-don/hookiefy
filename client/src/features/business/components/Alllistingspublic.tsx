// src/features/business/components/Alllistingspublic.tsx

import { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useInfiniteQuery } from "@tanstack/react-query";

import { fetchPublicBusinessListings } from "../../shared/api/public";
import { useViewStore } from "../../../store/viewStore";
import type { PublicListing } from "../../shared/api/public";
import "./alllistingspublic.css";
import Spinner from "../../../components/Spinner/Spinner";

const PAGE_SIZE = 6;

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
    data,
    isLoading,
    isError,
    error,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useInfiniteQuery({
    queryKey: ["public-business-listings", businessId],
    queryFn: ({ pageParam = 1 }) =>
      fetchPublicBusinessListings(businessId!, {
        page: pageParam,
        page_size: PAGE_SIZE,
      }),
    getNextPageParam: (lastPage) => {
      const loaded = lastPage.page * lastPage.page_size;
      if (loaded < lastPage.count) return lastPage.page + 1;
      return undefined;
    },
    initialPageParam: 1,
    enabled: !!businessId,
    staleTime: 60 * 1000,
    retry: 1,
  });

  const listings: PublicListing[] =
    data?.pages.flatMap((p) => p.results) ?? [];

  const handleListingClick = (listing: PublicListing) => {
    setListingId(listing.id);
    navigate("/account/individual/listing");
  };

  // ── Scroll-triggered next-page load ─────────────────────
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = sentinelRef.current;
    if (!el) return;

    const obs = new IntersectionObserver(
      (entries) => {
        if (
          entries[0].isIntersecting &&
          hasNextPage &&
          !isFetchingNextPage
        ) {
          fetchNextPage();
        }
      },
      { rootMargin: "400px" },
    );

    obs.observe(el);
    return () => obs.disconnect();
  }, [fetchNextPage, hasNextPage, isFetchingNextPage]);

  // ── Loading (initial) ────────────────────────────────────
  if (isLoading) {
    return (
      <div className="alp-root">
        <div className="alp-grid">
          {Array.from({ length: PAGE_SIZE }).map((_, i) => (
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

  // ── Grid + infinite scroll ───────────────────────────────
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

      {/* Infinite-scroll sentinel */}
      {hasNextPage && (
        <div ref={sentinelRef} className="alp-sentinel">
          {isFetchingNextPage && (
            <div className="alp-loader">
              {/* auto → follows dashboard light/dark theme */}
              <Spinner variant="auto" />
            </div>
          )}
        </div>
      )}

      {!hasNextPage && listings.length > 0 && (
        <div className="alp-end">You've reached the end.</div>
      )}
    </div>
  );
}

function Alllistingspublic() {
  return <AlllistingspublicInner />;
}

export default Alllistingspublic;