// src/features/business/pages/ListingAll.tsx
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useOutletContext } from "react-router-dom";
import {
  FiEdit2,
  FiTrash2,
  FiPlus,
  FiX,
  FiSave,
  FiChevronLeft,
  FiChevronRight,
} from "react-icons/fi";
import { toast } from "sonner";

import type { Business } from "../../individual/api/businesses";
import { ApiError } from "../../individual/api/businesses";
import {
  useDeleteListing,
  useDeleteListingImage,
  useListings,
  useUpdateListing,
  useUploadListingImages,
} from "../hooks/useListings";
import type {
  Listing,
  ListingPropertyInput,
  ListingStatus,
  ListingType,
} from "../api/listings";

import "./listingall.css";

type Ctx = { business: Business | undefined };

const LISTING_TYPES: ListingType[] = [
  "product", "service", "rental", "property", "job", "other",
];
const LISTING_STATUSES: ListingStatus[] = [
  "active", "draft", "paused", "sold", "archived",
];

type EditState = {
  title: string;
  description: string;
  listing_type: ListingType;
  price: string;
  currency: string;
  status: ListingStatus;
  properties: ListingPropertyInput[];
};

function toEditState(l: Listing): EditState {
  return {
    title: l.title,
    description: l.description ?? "",
    listing_type: l.listing_type,
    price: l.price ?? "",
    currency: l.currency,
    status: l.status,
    properties: l.properties.map((p) => ({
      name: p.name ?? "",
      value: p.value ?? "",
    })),
  };
}

// ── Skeleton card ────────────────────────────────────────
function SkeletonCard() {
  return (
    <li className="listingall__card listingall__card--skeleton" aria-hidden="true">
      <div className="listingall__media listingall__skeleton-media" />
      <div className="listingall__body">
        <div className="listingall__skeleton-line listingall__skeleton-line--title" />
        <div className="listingall__skeleton-line" />
        <div className="listingall__skeleton-line listingall__skeleton-line--short" />
        <div className="listingall__skeleton-actions">
          <div className="listingall__skeleton-btn" />
          <div className="listingall__skeleton-btn" />
        </div>
      </div>
    </li>
  );
}

export default function ListingAll() {
  const { business } = useOutletContext<Ctx>();
  const businessId = business?.id ?? "";

  const { data: listings = [], isLoading, isError, error } =
    useListings(businessId);

  const deleteMutation = useDeleteListing();
  const updateMutation = useUpdateListing();
  const uploadMutation = useUploadListingImages();
  const deleteImageMutation = useDeleteListingImage();

  // Delete modal
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [confirmTarget, setConfirmTarget] = useState<Listing | null>(null);

  // Full-screen edit
  const [editingListing, setEditingListing] = useState<Listing | null>(null);
  const [draft, setDraft] = useState<EditState | null>(null);
  const [newImages, setNewImages] = useState<File[]>([]);
  const [removedImageIds, setRemovedImageIds] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);

  // Per-card carousel
  const [carouselIndex, setCarouselIndex] = useState<Record<string, number>>({});
  // Per-card image loading (spinner while the next image loads)
  const [imageLoading, setImageLoading] = useState<Record<string, boolean>>({});
  // Cache of preloaded image URLs so sliding is instant after the first visit
  const preloadedRef = useRef<Set<string>>(new Set());

  const markLoading = (listingId: string, loading: boolean) => {
    setImageLoading((prev) => {
      if (!!prev[listingId] === loading) return prev;
      return { ...prev, [listingId]: loading };
    });
  };

  // Preload a single URL and only flip the spinner off when ready.
  const goToImage = (listing: Listing, nextIdx: number) => {
    const images = listing.images;
    if (images.length === 0) return;
    const clamped = ((nextIdx % images.length) + images.length) % images.length;
    const url = images[clamped]?.image_url;
    if (!url) return;

    setCarouselIndex((prev) => ({ ...prev, [listing.id]: clamped }));

    if (preloadedRef.current.has(url)) return; // instant swap

    markLoading(listing.id, true);
    const img = new Image();
    img.onload = () => {
      preloadedRef.current.add(url);
      markLoading(listing.id, false);
    };
    img.onerror = () => markLoading(listing.id, false);
    img.src = url;
  };

  // Keep editingListing in sync with fresh query data after save
  useEffect(() => {
    if (!editingListing) return;
    const fresh = listings.find((l) => l.id === editingListing.id);
    if (fresh) setEditingListing(fresh);
  }, [listings, editingListing]);

  // Body scroll lock while edit or delete overlay is open
  useEffect(() => {
    const isOpen = !!editingListing || !!confirmTarget;
    if (!isOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = prev; };
  }, [editingListing, confirmTarget]);

  // Escape closes whichever overlay is open
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (confirmTarget && !deletingId) setConfirmTarget(null);
      else if (editingListing && !saving) cancelEdit();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [confirmTarget, deletingId, editingListing, saving]);

  const startEdit = (listing: Listing) => {
    setEditingListing(listing);
    setDraft(toEditState(listing));
    setNewImages([]);
    setRemovedImageIds([]);
  };

  const cancelEdit = () => {
    setEditingListing(null);
    setDraft(null);
    setNewImages([]);
    setRemovedImageIds([]);
  };

  const updateDraft = <K extends keyof EditState>(
    field: K,
    value: EditState[K],
  ) => {
    setDraft((prev) => (prev ? { ...prev, [field]: value } : prev));
  };

  const addProperty = () => {
    setDraft((prev) =>
      prev
        ? { ...prev, properties: [...prev.properties, { name: "", value: "" }] }
        : prev,
    );
  };

  const removeProperty = (index: number) => {
    setDraft((prev) =>
      prev
        ? { ...prev, properties: prev.properties.filter((_, i) => i !== index) }
        : prev,
    );
  };

  const updateProperty = (
    index: number,
    field: "name" | "value",
    value: string,
  ) => {
    setDraft((prev) =>
      prev
        ? {
            ...prev,
            properties: prev.properties.map((p, i) =>
              i === index ? { ...p, [field]: value } : p,
            ),
          }
        : prev,
    );
  };

  const saveEdit = async () => {
    if (!editingListing || !draft || saving) return;
    if (!draft.title.trim()) {
      toast.error("Title is required.");
      return;
    }

    setSaving(true);
    try {
      for (const imageId of removedImageIds) {
        await deleteImageMutation.mutateAsync({
          listingId: editingListing.id,
          imageId,
        });
      }

      if (newImages.length > 0) {
        const result = await uploadMutation.mutateAsync({
          listingId: editingListing.id,
          files: newImages,
        });
        if (result.failed.length > 0) {
          toast.error(
            `${result.failed.length} image(s) failed to upload. Please retry.`,
          );
        }
      }

      const cleanedProperties = draft.properties
        .map((p) => ({
          name: (p.name ?? "").trim() || null,
          value: (p.value ?? "").trim() || null,
        }))
        .filter((p) => p.name || p.value);

      await updateMutation.mutateAsync({
        listingId: editingListing.id,
        payload: {
          title: draft.title.trim(),
          description: draft.description.trim() || undefined,
          listing_type: draft.listing_type,
          price: draft.price ? Number(draft.price) : null,
          currency: draft.currency,
          status: draft.status,
          properties: cleanedProperties,
        },
      });

      toast.success("Listing updated.");
      cancelEdit();
    } catch (err) {
      let message = "Could not save changes.";
      if (err instanceof ApiError) {
        message =
          Object.values(err.fieldErrors)[0]?.[0] ??
          err.messages[0] ??
          message;
      }
      toast.error(message);
    } finally {
      setSaving(false);
    }
  };

  const requestDelete = (listing: Listing) => setConfirmTarget(listing);

  const confirmDelete = async () => {
    if (!confirmTarget) return;
    const listing = confirmTarget;
    setDeletingId(listing.id);
    try {
      await deleteMutation.mutateAsync(listing.id);
      toast.success(`"${listing.title}" deleted.`);
      setConfirmTarget(null);
    } catch (err) {
      let message = "Could not delete the listing.";
      if (err instanceof ApiError) {
        message =
          Object.values(err.fieldErrors)[0]?.[0] ??
          err.messages[0] ??
          message;
      }
      toast.error(message);
    } finally {
      setDeletingId(null);
    }
  };

  // Guard AFTER all hooks
  if (!business) return null;

  // ── Loading (skeleton) ────────────────────────────────
  if (isLoading) {
    return (
      <ul className="listingall__grid" aria-busy="true">
        {Array.from({ length: 6 }).map((_, i) => (
          <SkeletonCard key={i} />
        ))}
      </ul>
    );
  }

  if (isError) {
    const message =
      error instanceof ApiError
        ? Object.values(error.fieldErrors)[0]?.[0] ?? error.messages[0]
        : "Could not load listings.";
    return (
      <div className="listingall__empty">
        <div className="listingall__empty-icon" aria-hidden="true">⚠️</div>
        <h2 className="listingall__empty-title">Something went wrong</h2>
        <p className="listingall__empty-msg">{message}</p>
      </div>
    );
  }

  if (listings.length === 0) {
    return (
      <div className="listingall__empty">
        <div className="listingall__empty-icon" aria-hidden="true">📋</div>
        <h2 className="listingall__empty-title">No listings yet</h2>
        <p className="listingall__empty-msg">
          {business.name} hasn’t added any listings. Switch to the{" "}
          <strong>New</strong> tab above to add your first one.
        </p>
      </div>
    );
  }

  // ── Grid ──────────────────────────────────────────────
  return (
    <>
      <ul className="listingall__grid">
        {listings.map((listing) => {
          const images = listing.images;
          const idx = Math.min(
            carouselIndex[listing.id] ?? 0,
            Math.max(0, images.length - 1),
          );
          const cover = images[idx];
          const isDeleting = deletingId === listing.id;
          const editDisabled = isDeleting || !!editingListing;
          const hasMultiple = images.length > 1;
          const isImageLoading = !!imageLoading[listing.id];

          return (
            <li key={listing.id} className="listingall__card">
              <div className="listingall__media">
                {cover ? (
                  <img
                    src={cover.image_url}
                    alt={`${listing.title} — image ${idx + 1}`}
                    className="listingall__img"
                    draggable={false}
                    onLoad={() => markLoading(listing.id, false)}
                    onError={() => markLoading(listing.id, false)}
                  />
                ) : (
                  <div
                    className="listingall__media-placeholder"
                    aria-hidden="true"
                  >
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
                      onClick={() => goToImage(listing, idx - 1)}
                    >
                      <FiChevronLeft />
                    </button>
                    <button
                      type="button"
                      className="listingall__carousel-btn listingall__carousel-btn--next"
                      aria-label="Next image"
                      onClick={() => goToImage(listing, idx + 1)}
                    >
                      <FiChevronRight />
                    </button>
                    <div className="listingall__carousel-dots">
                      {images.map((_, i) => (
                        <button
                          key={i}
                          type="button"
                          className={`listingall__carousel-dot${
                            i === idx ? " is-active" : ""
                          }`}
                          aria-label={`Go to image ${i + 1}`}
                          onClick={() => goToImage(listing, i)}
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
                  <span
                    className={`listingall__status listingall__status--${listing.status}`}
                  >
                    {listing.status}
                  </span>
                </div>

                {listing.description && (
                  <p className="listingall__desc">{listing.description}</p>
                )}

                <div className="listingall__meta">
                  <span className="listingall__price">
                    {listing.price_display}
                  </span>
                  <span className="listingall__type">
                    {listing.listing_type}
                  </span>
                </div>

                {listing.properties.length > 0 && (
                  <div className="listingall__specs">
                    <h4 className="listingall__specs-heading">
                      Specifications
                    </h4>
                    <dl className="listingall__props">
                      {listing.properties.map((p) => (
                        <div key={p.id} className="listingall__prop">
                          <dt className="listingall__prop-name">
                            {p.name ?? "—"}
                          </dt>
                          <dd className="listingall__prop-value">
                            {p.value ?? "—"}
                          </dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                )}

                <div className="listingall__actions">
                  <button
                    type="button"
                    className="listingall__action listingall__action--edit"
                    onClick={() => startEdit(listing)}
                    aria-label={`Edit ${listing.title}`}
                    disabled={editDisabled}
                  >
                    <FiEdit2 />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    className="listingall__action listingall__action--delete"
                    onClick={() => requestDelete(listing)}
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
        })}
      </ul>

      {/* ── Full-screen EDIT overlay (portal) ─────────────── */}
      {editingListing &&
        draft &&
        createPortal(
          <div
            className="listingall__editor-backdrop"
            role="dialog"
            aria-modal="true"
            aria-labelledby="listingall-editor-title"
          >
            <div className="listingall__editor">
              <header className="listingall__editor-head">
                <h2
                  id="listingall-editor-title"
                  className="listingall__editor-title"
                >
                  Edit listing
                </h2>
                <button
                  type="button"
                  className="listingall__editor-close"
                  onClick={cancelEdit}
                  disabled={saving}
                  aria-label="Cancel edit"
                >
                  <FiX />
                </button>
              </header>

              <div className="listingall__editor-body">
                <div className="listingall__edit-grid">
                  <label className="listingall__edit-field">
                    <span>Title</span>
                    <input
                      type="text"
                      value={draft.title}
                      onChange={(e) => updateDraft("title", e.target.value)}
                      disabled={saving}
                      maxLength={200}
                    />
                  </label>

                  <label className="listingall__edit-field">
                    <span>Status</span>
                    <select
                      value={draft.status}
                      onChange={(e) =>
                        updateDraft("status", e.target.value as ListingStatus)
                      }
                      disabled={saving}
                    >
                      {LISTING_STATUSES.map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </label>

                  <label className="listingall__edit-field listingall__edit-field--full">
                    <span>Description</span>
                    <textarea
                      rows={3}
                      value={draft.description}
                      onChange={(e) =>
                        updateDraft("description", e.target.value)
                      }
                      disabled={saving}
                    />
                  </label>

                  <label className="listingall__edit-field">
                    <span>Type</span>
                    <select
                      value={draft.listing_type}
                      onChange={(e) =>
                        updateDraft(
                          "listing_type",
                          e.target.value as ListingType,
                        )
                      }
                      disabled={saving}
                    >
                      {LISTING_TYPES.map((t) => (
                        <option key={t} value={t}>{t}</option>
                      ))}
                    </select>
                  </label>

                  <label className="listingall__edit-field">
                    <span>Currency</span>
                    <input
                      type="text"
                      value={draft.currency}
                      maxLength={3}
                      onChange={(e) =>
                        updateDraft("currency", e.target.value.toUpperCase())
                      }
                      disabled={saving}
                    />
                  </label>

                  <label className="listingall__edit-field listingall__edit-field--full">
                    <span>Price (leave blank for “contact for price”)</span>
                    <input
                      type="number"
                      inputMode="decimal"
                      step="0.01"
                      min="0"
                      value={draft.price}
                      onChange={(e) => updateDraft("price", e.target.value)}
                      disabled={saving}
                    />
                  </label>
                </div>

                <div className="listingall__edit-section">
                  <div className="listingall__edit-section-head">
                    <span>Specifications</span>
                    <button
                      type="button"
                      className="listingall__edit-add"
                      onClick={addProperty}
                      disabled={saving}
                    >
                      <FiPlus /> Add specification
                    </button>
                  </div>
                  {draft.properties.length === 0 ? (
                    <p className="listingall__edit-empty">
                      No specifications yet.
                    </p>
                  ) : (
                    <div className="listingall__edit-props">
                      {draft.properties.map((p, i) => (
                        <div key={i} className="listingall__edit-prop-row">
                          <input
                            type="text"
                            placeholder="Name"
                            value={p.name ?? ""}
                            onChange={(e) =>
                              updateProperty(i, "name", e.target.value)
                            }
                            disabled={saving}
                          />
                          <input
                            type="text"
                            placeholder="Value"
                            value={p.value ?? ""}
                            onChange={(e) =>
                              updateProperty(i, "value", e.target.value)
                            }
                            disabled={saving}
                          />
                          <button
                            type="button"
                            className="listingall__edit-remove"
                            onClick={() => removeProperty(i)}
                            disabled={saving}
                            aria-label="Remove specification"
                          >
                            <FiX />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="listingall__edit-section">
                  <div className="listingall__edit-section-head">
                    <span>Images</span>
                    <label className="listingall__edit-add">
                      <FiPlus /> Add image
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        multiple
                        hidden
                        disabled={saving}
                        onChange={(e) => {
                          const files = Array.from(e.target.files ?? []);
                          e.target.value = "";
                          if (files.length) {
                            setNewImages((prev) => [...prev, ...files]);
                          }
                        }}
                      />
                    </label>
                  </div>

                  <div className="listingall__edit-images">
                    {editingListing.images
                      .filter((img) => !removedImageIds.includes(img.id))
                      .map((img) => (
                        <div
                          key={img.id}
                          className="listingall__edit-image"
                        >
                          <img src={img.image_url} alt="" />
                          <button
                            type="button"
                            className="listingall__edit-image-remove"
                            aria-label="Remove image"
                            onClick={() =>
                              setRemovedImageIds((prev) => [...prev, img.id])
                            }
                            disabled={saving}
                          >
                            <FiX />
                          </button>
                        </div>
                      ))}

                    {newImages.map((file, i) => (
                      <div
                        key={`${file.name}-${file.size}-${i}`}
                        className="listingall__edit-image listingall__edit-image--new"
                      >
                        <img src={URL.createObjectURL(file)} alt="" />
                        <button
                          type="button"
                          className="listingall__edit-image-remove"
                          aria-label="Remove image"
                          onClick={() =>
                            setNewImages((prev) =>
                              prev.filter((_, j) => j !== i),
                            )
                          }
                          disabled={saving}
                        >
                          <FiX />
                        </button>
                      </div>
                    ))}

                    {editingListing.images.length ===
                      removedImageIds.length &&
                      newImages.length === 0 && (
                        <p className="listingall__edit-empty">No images.</p>
                      )}
                  </div>
                </div>
              </div>

              <footer className="listingall__editor-actions">
                <button
                  type="button"
                  className="listingall__modal-btn listingall__modal-btn--ghost"
                  onClick={cancelEdit}
                  disabled={saving}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="listingall__modal-btn listingall__modal-btn--primary"
                  onClick={saveEdit}
                  disabled={saving}
                >
                  <FiSave />
                  <span>{saving ? "Saving…" : "Save changes"}</span>
                </button>
              </footer>
            </div>
          </div>,
          document.body,
        )}

      {/* ── Delete confirmation modal (portal) ────────────── */}
      {confirmTarget &&
        createPortal(
          <div
            className="listingall__modal-backdrop"
            role="dialog"
            aria-modal="true"
            aria-labelledby="listingall-confirm-title"
            onClick={() => {
              if (deletingId) return;
              setConfirmTarget(null);
            }}
          >
            <div
              className="listingall__modal"
              onClick={(e) => e.stopPropagation()}
            >
              <h2
                id="listingall-confirm-title"
                className="listingall__modal-title"
              >
                Delete this listing?
              </h2>
              <p className="listingall__modal-msg">
                <strong>“{confirmTarget.title}”</strong> will be removed
                permanently. This can’t be undone.
              </p>
              <div className="listingall__modal-actions">
                <button
                  type="button"
                  className="listingall__modal-btn listingall__modal-btn--ghost"
                  onClick={() => setConfirmTarget(null)}
                  disabled={!!deletingId}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="listingall__modal-btn listingall__modal-btn--danger"
                  onClick={confirmDelete}
                  disabled={!!deletingId}
                  autoFocus
                >
                  {deletingId ? "Deleting…" : "Delete"}
                </button>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}