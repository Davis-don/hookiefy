// src/features/business/pages/ListingNewImages.tsx
import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { FiPlus, FiX } from "react-icons/fi";
import { toast } from "sonner";

import { ApiError } from "../../individual/api/businesses";
import { useUploadListingImages } from "../hooks/useListings";
import type { Listing, ListingImage } from "../api/listings";

import "./listingnewimages.css";

type Props = {
  listing: Listing;
  onDone: () => void;
  onSkip: () => void;
};

type PendingFile = {
  id: string;
  file: File;
  previewUrl: string;
};

const MAX_BYTES = 8 * 1024 * 1024;
const MAX_IMAGES = 10;
const ALLOWED_MIME = ["image/jpeg", "image/jpg", "image/png", "image/webp"];

export default function ListingNewImages({ listing, onDone, onSkip }: Props) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Images already saved (uploaded + persisted) on the server
  const [images, setImages] = useState<ListingImage[]>(listing.images ?? []);

  // Files chosen by the user that have NOT been uploaded yet
  const [pending, setPending] = useState<PendingFile[]>([]);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  const uploadMutation = useUploadListingImages();

  // Revoke object URLs on unmount to avoid memory leaks
  useEffect(() => {
    return () => {
      pending.forEach((p) => URL.revokeObjectURL(p.previewUrl));
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const openFilePicker = () => {
    fileInputRef.current?.click();
  };

  const onFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    setLocalError(null);
    const files = Array.from(e.target.files ?? []);
    if (fileInputRef.current) fileInputRef.current.value = "";
    if (files.length === 0) return;

    const remaining = MAX_IMAGES - images.length - pending.length;
    if (remaining <= 0) {
      setLocalError(`You've reached the limit of ${MAX_IMAGES} images.`);
      return;
    }

    const batch = files.slice(0, remaining);

    for (const f of batch) {
      if (!ALLOWED_MIME.includes(f.type.toLowerCase())) {
        setLocalError(`"${f.name}" must be PNG, JPEG, or WEBP.`);
        return;
      }
      if (f.size > MAX_BYTES) {
        setLocalError(`"${f.name}" is too large. Max 8 MB.`);
        return;
      }
    }

    // Just add to local pending state — NO upload yet.
    const next: PendingFile[] = batch.map((file) => ({
      id: `${file.name}-${file.size}-${Date.now()}-${Math.random()}`,
      file,
      previewUrl: URL.createObjectURL(file),
    }));
    setPending((prev) => [...prev, ...next]);
  };

  const removePending = (id: string) => {
    setPending((prev) => {
      const target = prev.find((p) => p.id === id);
      if (target) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((p) => p.id !== id);
    });
  };

  const handleDone = async () => {
    if (isSubmitting) return;
    setLocalError(null);

    // Nothing new to upload → just finish
    if (pending.length === 0) {
      onDone();
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await uploadMutation.mutateAsync({
        listingId: listing.id,
        files: pending.map((p) => p.file),
      });

      if (result.uploaded.length > 0) {
        setImages((prev) => [...prev, ...result.uploaded]);
      }

      if (result.failed.length > 0) {
        // Keep failed files around so the user can retry
        const failedNames = new Set(result.failed.map((f) => f.name));
        setPending((prev) => prev.filter((p) => failedNames.has(p.file.name)));

        const msg = `${result.failed.length} image(s) failed to upload.`;
        toast.error(msg);
        setLocalError(msg);
        return; // stay on the page so they can retry
      }

      // ✅ Success toast (this was missing before)
      const uploadedCount = result.uploaded.length;
      if (uploadedCount > 0) {
        toast.success(
          uploadedCount === 1
            ? "Image uploaded."
            : `${uploadedCount} images uploaded.`,
        );
      }

      // All good — clear pending and finish
      pending.forEach((p) => URL.revokeObjectURL(p.previewUrl));
      setPending([]);
      onDone();
    } catch (err) {
      const message =
        err instanceof ApiError
          ? Object.values(err.fieldErrors)[0]?.[0] ?? err.messages[0]
          : "Could not upload images. Please try again.";
      toast.error(message);
      setLocalError(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const totalCount = images.length + pending.length;
  const canAddMore = totalCount < MAX_IMAGES;

  return (
    <div className="lni">
      <header className="lni__header">
        <h2 className="lni__title">Add images</h2>
        <p className="lni__subtitle">
          Add photos for <strong>{listing.title}</strong>. You can add up to{" "}
          {MAX_IMAGES} images.
        </p>
      </header>

      {localError && (
        <div className="lni__alert" role="alert">
          {localError}
        </div>
      )}

      <input
        ref={fileInputRef}
        className="lni__hidden-input"
        type="file"
        accept="image/png,image/jpeg,image/webp"
        multiple
        onChange={onFileChange}
      />

      <div className="lni__grid">
        {/* Already-saved images (from server) */}
        {images.map((img) => (
          <div key={img.id} className="lni__tile lni__tile--done">
            <img src={img.image_url} alt="" />
            <span className="lni__tile-badge" aria-hidden="true">✓</span>
          </div>
        ))}

        {/* Newly-picked files — shown from local preview, NOT uploaded yet */}
        {pending.map((p) => (
          <div key={p.id} className="lni__tile lni__tile--pending">
            <img src={p.previewUrl} alt="" />
            <button
              type="button"
              className="lni__tile-remove"
              aria-label="Remove image"
              onClick={() => removePending(p.id)}
              disabled={isSubmitting}
            >
              <FiX size={16} />
            </button>
          </div>
        ))}

        {/* + tile — visible until limit reached */}
        {canAddMore && (
          <button
            type="button"
            className="lni__tile lni__tile--add"
            onClick={openFilePicker}
            aria-label="Add another image"
            disabled={isSubmitting}
          >
            <FiPlus size={32} />
            <span className="lni__tile-add-label">
              {totalCount === 0 ? "Add image" : "Add another"}
            </span>
          </button>
        )}
      </div>

      <p className="lni__hint">
        PNG, JPEG, or WEBP · max 8 MB per image · {totalCount} of {MAX_IMAGES} added
      </p>

      <div className="lni__actions">
        <button
          type="button"
          className="lni__btn lni__btn--ghost"
          onClick={onSkip}
          disabled={isSubmitting}
        >
          Skip for now
        </button>
        <button
          type="button"
          className="lni__btn lni__btn--primary"
          onClick={handleDone}
          disabled={isSubmitting}
        >
          {isSubmitting ? "Saving…" : "Done"}
        </button>
      </div>
    </div>
  );
}
