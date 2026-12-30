// src/features/business/pages/Businesslistingcard.tsx
import {
  FiEdit2,
  FiTrash2,
  FiChevronLeft,
  FiChevronRight,
} from "react-icons/fi";

import type { Listing } from "../api/listings";

import './businesslistingcard.css'

type Props = {
  listing: Listing;
  imageIndex: number;
  isImageLoading: boolean;
  isDeleting: boolean;
  editDisabled: boolean;
  onPrevImage: () => void;
  onNextImage: () => void;
  onGoToImage: (i: number) => void;
  onImageLoad: () => void;
  onImageError: () => void;
  onEdit: () => void;
  onDelete: () => void;
};

export default function Businesslistingcard({
  listing,
  imageIndex,
  isImageLoading,
  isDeleting,
  editDisabled,
  onPrevImage,
  onNextImage,
  onGoToImage,
  onImageLoad,
  onImageError,
  onEdit,
  onDelete,
}: Props) {
  const images = listing.images;
  const idx = Math.min(imageIndex, Math.max(0, images.length - 1));
  const cover = images[idx];
  const hasMultiple = images.length > 1;

  return (
    <li className="listingall__card">
      <div className="listingall__media">
        {cover ? (
          <img
            src={cover.image_url}
            alt={`${listing.title} — image ${idx + 1}`}
            className="listingall__img"
            draggable={false}
            onLoad={onImageLoad}
            onError={onImageError}
          />
        ) : (
          <div className="listingall__media-placeholder" aria-hidden="true">
            {listing.listing_type.charAt(0).toUpperCase()}
          </div>
        )}

        {isImageLoading && cover && (
          <div className="listingall__img-spinner" aria-hidden="true">
            <span className="listingall__img-spinner-ring" />
          </div>
        )}

        {hasMultiple && (
          <>
            <button
              type="button"
              className="listingall__carousel-btn listingall__carousel-btn--prev"
              aria-label="Previous image"
              onClick={onPrevImage}
            >
              <FiChevronLeft />
            </button>
            <button
              type="button"
              className="listingall__carousel-btn listingall__carousel-btn--next"
              aria-label="Next image"
              onClick={onNextImage}
            >
              <FiChevronRight />
            </button>

            <div className="listingall__carousel-dots">
              {images.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  className={`listingall__carousel-dot${i === idx ? " is-active" : ""}`}
                  aria-label={`Go to image ${i + 1}`}
                  onClick={() => onGoToImage(i)}
                />
              ))}
            </div>

            <span className="listingall__carousel-count">
              {idx + 1} / {images.length}
            </span>
          </>
        )}
      </div>

      <div className="listingall__body">
        <div className="listingall__row">
          <h3 className="listingall__title">{listing.title}</h3>
          <span className={`listingall__status listingall__status--${listing.status}`}>
            {listing.status}
          </span>
        </div>

        {listing.description && (
          <p className="listingall__desc">{listing.description}</p>
        )}

        <div className="listingall__meta">
          <span className="listingall__price">{listing.price_display}</span>
          <span className="listingall__type">{listing.listing_type}</span>
        </div>

        {listing.properties.length > 0 && (
          <div className="listingall__specs">
            <h4 className="listingall__specs-heading">Specifications</h4>
            <dl className="listingall__props">
              {listing.properties.map((p) => (
                <div key={p.id} className="listingall__prop">
                  <dt className="listingall__prop-name">{p.name ?? "—"}</dt>
                  <dd className="listingall__prop-value">{p.value ?? "—"}</dd>
                </div>
              ))}
            </dl>
          </div>
        )}

        <div className="listingall__actions">
          <button
            type="button"
            className="listingall__action listingall__action--edit"
            onClick={onEdit}
            aria-label={`Edit ${listing.title}`}
            disabled={editDisabled}
          >
            <FiEdit2 />
            <span>Edit</span>
          </button>
          <button
            type="button"
            className="listingall__action listingall__action--delete"
            onClick={onDelete}
            aria-label={`Delete ${listing.title}`}
            disabled={editDisabled}
          >
            <FiTrash2 />
            <span>{isDeleting ? "Deleting…" : "Delete"}</span>
          </button>
        </div>
      </div>
    </li>
  );
}