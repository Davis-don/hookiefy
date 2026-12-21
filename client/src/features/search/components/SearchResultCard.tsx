// src/features/search/components/SearchResultCard.tsx

import { useNavigate } from "react-router-dom";

import { useViewStore } from "../../../store/viewStore";
import type { SearchResult } from "../api/search";
import "./searchresultcard.css";

type Props = {
  item: SearchResult;
};

function initials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("");
}

function SearchResultCard({ item }: Props) {
  const navigate = useNavigate();
  const setListingId = useViewStore((s) => s.setListingId);
  const setBusinessId = useViewStore((s) => s.setBusinessId);

  // Optional — if the backend ever sends `image_url`, it shows here.
  const imageUrl = (item as unknown as { image_url?: string | null }).image_url;

  const handleClick = () => {
    // ── Listings ───────────────────────────────────────────
    if (item.type === "listing") {
      // item.id is "listing-<uuid>"
      const uuid = item.id.replace(/^listing-/, "");
      setListingId(uuid);
      navigate("/account/individual/listing");
      return;
    }

    // ── Businesses ────────────────────────────────────────
    if (item.type === "business") {
      // item.id is "business-<uuid>"
      const uuid = item.id.replace(/^business-/, "");
      setBusinessId(uuid);
      navigate("/account/individual/business");
      return;
    }

    // ── Categories — navigate to search-with-category ─────
    // item.id is "category-<uuid>"
    const categoryUuid = item.id.replace(/^category-/, "");
    const slugFromSubtitle = item.url?.split("category_slug=")[1];
    if (slugFromSubtitle) {
      navigate(`/account/individual/search?category_slug=${slugFromSubtitle}`);
    } else {
      navigate(`/account/individual/search?category_id=${categoryUuid}`);
    }
  };

  return (
    <button
      type="button"
      className={`sr-card sr-card--${item.type}`}
      onClick={handleClick}
      aria-label={`Open ${item.title}`}
    >
      {/* Avatar / logo */}
      <div className="sr-card__avatar" aria-hidden="true">
        {imageUrl ? (
          <img
            src={imageUrl}
            alt={item.title}
            className="sr-card__avatar-img"
            loading="lazy"
          />
        ) : (
          initials(item.title)
        )}
      </div>

      {/* Title + description */}
      <div className="sr-card__body">
        <span className="sr-card__title">{item.title}</span>
        {item.subtitle && (
          <p className="sr-card__subtitle">{item.subtitle}</p>
        )}
      </div>
    </button>
  );
}

export default SearchResultCard;