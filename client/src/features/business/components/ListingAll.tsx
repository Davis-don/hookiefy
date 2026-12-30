// src/features/business/pages/ListingAll.tsx
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useOutletContext } from "react-router-dom";
import { FiPlus, FiX, FiSave } from "react-icons/fi";
import { toast } from "sonner";

import Businesslistingcard from "./Businesslistingcard";

import type { Business } from "../../individual/api/businesses";
import { ApiError } from "../../individual/api/businesses";
import {
  useDeleteListing,
  useDeleteListingImage,
  useListingChoices,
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

function SkeletonCard() {
  return (
    <li className="listingall__card listingall__card--skeleton" aria-hidden="true">
      <div className="listingall__skeleton-media" />
      <div className="listingall__skeleton-body">
        <div className="listingall__skeleton-line listingall__skeleton-line--title" />
        <div className="listingall__skeleton-line" />
        <div className="listingall__skeleton-line listingall__skeleton-line--short" />
      </div>
    </li>
  );
}

export default function ListingAll() {
  const { business } = useOutletContext<Ctx>();
  const businessId = business?.id ?? "";

  const { data: listings = [], isLoading, isError, error } =
    useListings(businessId);

  const { data: choices } = useListingChoices();
  const listingTypes =
    (choices?.listing_types ?? []).map((c) => c.value) as ListingType[];
  const listingStatuses =
    (choices?.statuses ?? []).map((c) => c.value) as ListingStatus[];

  const deleteMutation = useDeleteListing();
  const updateMutation = useUpdateListing();
  const uploadMutation = useUploadListingImages();
  const deleteImageMutation = useDeleteListingImage();

  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [confirmTarget, setConfirmTarget] = useState<Listing | null>(null);

  const [editingListing, setEditingListing] = useState<Listing | null>(null);
  const [draft, setDraft] = useState<EditState | null>(null);
  const [newImages, setNewImages] = useState<File[]>([]);
  const [removedImageIds, setRemovedImageIds] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);

  const [carouselIndex, setCarouselIndex] = useState<Record<string, number>>({});
  const [imageLoading, setImageLoading] = useState<Record<string, boolean>>({});
  const preloadedRef = useRef<Set<string>>(new Set());

  const markLoading = (id: string, loading: boolean) => {
    setImageLoading((prev) => {
      if (!!prev[id] === loading) return prev;
      return { ...prev, [id]: loading };
    });
  };

  const goToImage = (listing: Listing, nextIdx: number) => {
    const images = listing.images;
    if (images.length === 0) return;
    const clamped = ((nextIdx % images.length) + images.length) % images.length;
    const url = images[clamped]?.image_url;
    if (!url) return;

    setCarouselIndex((prev) => ({ ...prev, [listing.id]: clamped }));
    if (preloadedRef.current.has(url)) return;

    markLoading(listing.id, true);
    const img = new Image();
    img.onload = () => {
      preloadedRef.current.add(url);
      markLoading(listing.id, false);
    };
    img.onerror = () => markLoading(listing.id, false);
    img.src = url;
  };

  useEffect(() => {
    if (!editingListing) return;
    const fresh = listings.find((l) => l.id === editingListing.id);
    if (fresh) setEditingListing(fresh);
  }, [listings, editingListing]);

  useEffect(() => {
    const isOpen = !!editingListing || !!confirmTarget;
    if (!isOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = prev; };
  }, [editingListing, confirmTarget]);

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

  const updateDraft = <K extends keyof EditState>(field: K, value: EditState[K]) => {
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
          toast.error(`${result.failed.length} image(s) failed to upload. Please retry.`);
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
        message = Object.values(err.fieldErrors)[0]?.[0] ?? err.messages[0] ?? message;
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
        message = Object.values(err.fieldErrors)[0]?.[0] ?? err.messages[0] ?? message;
      }
      toast.error(message);
    } finally {
      setDeletingId(null);
    }
  };

  if (!business) return null;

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

  return (
    <>
      <ul className="listingall__grid">
        {listings.map((listing) => {
          const images = listing.images;
          const idx = Math.min(
            carouselIndex[listing.id] ?? 0,
            Math.max(0, images.length - 1),
          );
          const isDeleting = deletingId === listing.id;
          const editDisabled = isDeleting || !!editingListing;

          return (
            <Businesslistingcard
              key={listing.id}
              listing={listing}
              imageIndex={idx}
              isImageLoading={!!imageLoading[listing.id]}
              isDeleting={isDeleting}
              editDisabled={editDisabled}
              onPrevImage={() => goToImage(listing, idx - 1)}
              onNextImage={() => goToImage(listing, idx + 1)}
              onGoToImage={(i) => goToImage(listing, i)}
              onImageLoad={() => markLoading(listing.id, false)}
              onImageError={() => markLoading(listing.id, false)}
              onEdit={() => startEdit(listing)}
              onDelete={() => requestDelete(listing)}
            />
          );
        })}
      </ul>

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
                <h2 id="listingall-editor-title" className="listingall__editor-title">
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
                      onChange={(e) => updateDraft("status", e.target.value as ListingStatus)}
                      disabled={saving}
                    >
                      {listingStatuses.map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </label>
                  <label className="listingall__edit-field listingall__edit-field--full">
                    <span>Description</span>
                    <textarea
                      rows={3}
                      value={draft.description}
                      onChange={(e) => updateDraft("description", e.target.value)}
                      disabled={saving}
                    />
                  </label>
                  <label className="listingall__edit-field">
                    <span>Type</span>
                    <select
                      value={draft.listing_type}
                      onChange={(e) => updateDraft("listing_type", e.target.value as ListingType)}
                      disabled={saving}
                    >
                      {listingTypes.map((t) => (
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
                      onChange={(e) => updateDraft("currency", e.target.value.toUpperCase())}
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
                    <p className="listingall__edit-empty">No specifications yet.</p>
                  ) : (
                    <div className="listingall__edit-props">
                      {draft.properties.map((p, i) => (
                        <div key={i} className="listingall__edit-prop-row">
                          <input
                            type="text"
                            placeholder="Name"
                            value={p.name ?? ""}
                            onChange={(e) => updateProperty(i, "name", e.target.value)}
                            disabled={saving}
                          />
                          <input
                            type="text"
                            placeholder="Value"
                            value={p.value ?? ""}
                            onChange={(e) => updateProperty(i, "value", e.target.value)}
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
                        <div key={img.id} className="listingall__edit-image">
                          <img src={img.image_url} alt="" />
                          <button
                            type="button"
                            className="listingall__edit-image-remove"
                            aria-label="Remove image"
                            onClick={() => setRemovedImageIds((prev) => [...prev, img.id])}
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
                          onClick={() => setNewImages((prev) => prev.filter((_, j) => j !== i))}
                          disabled={saving}
                        >
                          <FiX />
                        </button>
                      </div>
                    ))}

                    {editingListing.images.length === removedImageIds.length &&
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
            <div className="listingall__modal" onClick={(e) => e.stopPropagation()}>
              <h2 id="listingall-confirm-title" className="listingall__modal-title">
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