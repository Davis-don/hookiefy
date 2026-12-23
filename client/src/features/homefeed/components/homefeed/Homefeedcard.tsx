// src/features/components/newbusiness/homefeed/Homefeedcard.tsx

import { memo, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

import type { FeedCard } from "../../../../features/homefeed/api/feed";
import FollowButton from "../follow/FollowButton";
import FollowCount from "../follow/Followcount";
import { useViewStore } from "../../../../store/viewStore";
import { queueImpression } from "../../../../features/listings/api/listingImpressions";
import "./homefeedcard.css";

type Props = {
  item: FeedCard;
  connected?: boolean;
  followsCount?: number;
};

function initials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("");
}

function timeAgo(iso: string): string {
  const then = new Date(iso).getTime();
  if (Number.isNaN(then)) return "";

  const diffSec = Math.max(0, Math.floor((Date.now() - then) / 1000));

  const units: Array<[number, string]> = [
    [60, "second"],
    [60, "minute"],
    [24, "hour"],
    [7, "day"],
    [4.345, "week"],
    [12, "month"],
    [Number.POSITIVE_INFINITY, "year"],
  ];

  let value = diffSec;
  let unit = "second";

  for (const [limit, name] of units) {
    if (value < limit) {
      unit = name;
      break;
    }
    value = value / limit;
  }

  const rounded = Math.max(1, Math.floor(value));
  const suffix = rounded === 1 ? "" : "s";
  return `${rounded} ${unit}${suffix} ago`;
}

function HomefeedcardInner({
  item,
  connected = false,
  followsCount = 0,
}: Props) {
  const navigate = useNavigate();
  const setListingId = useViewStore((s) => s.setListingId);
  const setBusinessId = useViewStore((s) => s.setBusinessId);

  const [expanded, setExpanded] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  // ── Image load state ─────────────────────────────────
  const [imageState, setImageState] = useState<
    "loading" | "loaded" | "error"
  >(item.thumbnail ? "loading" : "error");

  const menuRef = useRef<HTMLDivElement | null>(null);
  const cardRef = useRef<HTMLElement | null>(null);

  // ── Impression tracking ───────────────────────────────
  // A card counts as "seen" when it has been ≥50% visible in the
  // viewport for ≥500ms. queueImpression buffers multiple IDs and
  // flushes them in one POST every ~2s — see listingImpressions.ts.
  // The homefeed uses impression_count to decay rank, so cards the
  // user keeps scrolling past gradually sink below fresh ones,
  // even if they never open them.
  useEffect(() => {
    const el = cardRef.current;
    if (!el) return;

    let seenTimer: number | null = null;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting && entry.intersectionRatio >= 0.5) {
            if (seenTimer === null) {
              seenTimer = window.setTimeout(() => {
                queueImpression(item.id);
                seenTimer = null;
              }, 500);
            }
          } else if (seenTimer !== null) {
            window.clearTimeout(seenTimer);
            seenTimer = null;
          }
        }
      },
      { threshold: [0, 0.5, 1] },
    );

    observer.observe(el);

    return () => {
      observer.disconnect();
      if (seenTimer !== null) window.clearTimeout(seenTimer);
    };
  }, [item.id]);

  useEffect(() => {
    if (!menuOpen) return;

    const onClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, [menuOpen]);

  useEffect(() => {
    if (!menuOpen) return;

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };

    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  /** Store the listing id (clears businessId), then go to the fixed listing route. */
  const goToListing = () => {
    setListingId(item.id);
    navigate("/account/individual/listing");
  };

  /** Store the business id (clears listingId), then go to the fixed business route. */
  const goToBusiness = () => {
    setBusinessId(item.business_id);
    navigate("/account/individual/business");
  };

  const handleListingClick = () => {
    goToListing();
  };

  const handleBusinessClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    goToBusiness();
  };

  const handleMore = (e: React.MouseEvent) => {
    e.stopPropagation();
    setMenuOpen((v) => !v);
  };

  const handleViewBusiness = (e: React.MouseEvent) => {
    e.stopPropagation();
    setMenuOpen(false);
    goToBusiness();
  };

  const handleViewListing = (e: React.MouseEvent) => {
    e.stopPropagation();
    setMenuOpen(false);
    goToListing();
  };

  const handleShowLess = (e: React.MouseEvent) => {
    e.stopPropagation();
    setExpanded((v) => !v);
  };

  const description = item.description ?? "";
  const postedLabel = timeAgo(item.created_at);

  return (
    <article className="ig-card" ref={cardRef}>

      {/* ── Header ──────────────────────────────────────── */}
      <header className="ig-card__header">
        <div className="ig-card__identity">
          <button
            type="button"
            className="ig-card__avatar-btn"
            onClick={handleBusinessClick}
            aria-label={`View ${item.business_name}`}
          >
            <div className="ig-card__avatar" aria-hidden="true">
              {item.business_logo_url ? (
                <img
                  src={item.business_logo_url}
                  alt={item.business_name}
                  className="ig-card__avatar-img"
                  loading="lazy"
                />
              ) : (
                initials(item.business_name)
              )}
            </div>
          </button>

          <div className="ig-card__names">
            <button
              type="button"
              className="ig-card__business ig-card__business-btn"
              onClick={handleBusinessClick}
            >
              {item.business_name}
            </button>
            {postedLabel && (
              <span className="ig-card__sub">{postedLabel}</span>
            )}
          </div>
        </div>

        <div className="ig-card__header-actions">
          <FollowButton
            receiverBusinessId={item.business_id}
            connected={connected}
          />

          <div className="ig-card__menu" ref={menuRef}>
            <button
              type="button"
              className="ig-card__more"
              aria-label="More options"
              aria-haspopup="menu"
              aria-expanded={menuOpen}
              onClick={handleMore}
            >
              ⋯
            </button>

            {menuOpen && (
              <div className="ig-card__menu-popover" role="menu">
                <button
                  type="button"
                  className="ig-card__menu-item"
                  role="menuitem"
                  onClick={handleViewBusiness}
                >
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                    <polyline points="9 22 9 12 15 12 15 22" />
                  </svg>
                  View business
                </button>

                <button
                  type="button"
                  className="ig-card__menu-item"
                  role="menuitem"
                  onClick={handleViewListing}
                >
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <rect x="3" y="4" width="18" height="16" rx="2" />
                    <line x1="3" y1="10" x2="21" y2="10" />
                    <line x1="9" y1="10" x2="9" y2="20" />
                  </svg>
                  View listing
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* ── Media — with skeleton while loading ─────────── */}
      <div
        className="ig-card__media"
        onClick={handleListingClick}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") handleListingClick();
        }}
      >
        {imageState === "loading" && (
          <div className="ig-card__image-skeleton" aria-hidden="true" />
        )}

        {item.thumbnail && imageState !== "error" && (
          <img
            src={item.thumbnail}
            alt={item.title}
            loading="lazy"
            className={
              "ig-card__image" +
              (imageState === "loaded" ? " is-loaded" : "")
            }
            onLoad={() => setImageState("loaded")}
            onError={() => setImageState("error")}
          />
        )}

        {imageState === "error" && (
          <div className="ig-card__placeholder">
            {item.thumbnail ? "Image failed to load" : "No image"}
          </div>
        )}

        {item.image_count > 1 && (
          <span className="ig-card__badge">
            {item.image_count} photos
          </span>
        )}
      </div>

      {/* ── Stats row ───────────────────────────────────── */}
      <div className="ig-card__stats">
        <FollowCount count={followsCount} />

        <span className="ig-card__stat">
          <svg
            width="28"
            height="28"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
          </svg>
          {item.image_count} image{item.image_count === 1 ? "" : "s"}
        </span>
      </div>

      {/* ── Body ────────────────────────────────────────── */}
      <div className="ig-card__body" onClick={handleListingClick}>
        <h3 className="ig-card__title">{item.title}</h3>

        {description && (
          <div className="ig-card__description-wrap">
            <p
              className={
                "ig-card__description" +
                (expanded ? " is-expanded" : "")
              }
            >
              {description}
            </p>
            {description.length > 120 && (
              <button
                type="button"
                className="ig-card__more-link"
                onClick={handleShowLess}
              >
                {expanded ? "Show less" : "More"}
              </button>
            )}
          </div>
        )}

        <div className="ig-card__price-row">
          <span className="ig-card__price">{item.price_display}</span>
        </div>
      </div>
    </article>
  );
}

const Homefeedcard = memo(HomefeedcardInner);

export default Homefeedcard;