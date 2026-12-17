// src/features/components/newbusiness/homefeed/Homefeedcard.tsx

import { useState } from "react";
import type { FeedCard } from "../../../../features/homefeed/api/feed";
import "./homefeedcard.css";

type Props = {
  item: FeedCard;
  onClick?: (item: FeedCard) => void;
  connectionsCount?: number;      // optional — wire later
  onConnect?: (item: FeedCard) => void;
};

function initials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("");
}

function Homefeedcard({
  item,
  onClick,
  connectionsCount = 0,
  onConnect,
}: Props) {
  const [expanded, setExpanded] = useState(false);

  const handleCardClick = () => onClick?.(item);

  const handleConnect = (e: React.MouseEvent) => {
    e.stopPropagation();
    onConnect?.(item);
  };

  const handleMore = (e: React.MouseEvent) => {
    e.stopPropagation();
    setExpanded((v) => !v);
  };

  const description = item.description ?? "";

  return (
    <article className="ig-card">

      {/* ── Header ──────────────────────────────────────── */}
      <header className="ig-card__header">
        <div className="ig-card__identity">
          <div className="ig-card__avatar" aria-hidden="true">
            {initials(item.business_name)}
          </div>
          <div className="ig-card__names">
            <span className="ig-card__business">{item.business_name}</span>
            <span className="ig-card__sub">
              {item.listing_type} ·{" "}
              {new Date(item.created_at).toLocaleDateString()}
            </span>
          </div>
        </div>

        <div className="ig-card__header-actions">
          <button
            type="button"
            className="ig-card__connect"
            onClick={handleConnect}
            aria-label="Connect with this business"
          >
            Connect
          </button>

          <button
            type="button"
            className="ig-card__more"
            aria-label="More options"
            onClick={(e) => e.stopPropagation()}
          >
            ⋯
          </button>
        </div>
      </header>

      {/* ── Media ───────────────────────────────────────── */}
      <div
        className="ig-card__media"
        onClick={handleCardClick}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") handleCardClick();
        }}
      >
        {item.thumbnail ? (
          <img
            src={item.thumbnail}
            alt={item.title}
            loading="lazy"
            className="ig-card__image"
          />
        ) : (
          <div className="ig-card__placeholder">No image</div>
        )}

        {item.image_count > 1 && (
          <span className="ig-card__badge">
            {item.image_count} photos
          </span>
        )}
      </div>

      {/* ── Stats row ───────────────────────────────────── */}
      <div className="ig-card__stats">
        <span className="ig-card__stat">
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
            <circle cx="9" cy="7" r="4" />
            <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
            <path d="M16 3.13a4 4 0 0 1 0 7.75" />
          </svg>
          {connectionsCount} connection{connectionsCount === 1 ? "" : "s"}
        </span>

        <span className="ig-card__stat">
          <svg
            width="20"
            height="20"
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
      <div className="ig-card__body" onClick={handleCardClick}>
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
                onClick={handleMore}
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

export default Homefeedcard;