// src/features/business/pages/ListingNewImages.tsx
import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { FiPlus, FiX } from "react-icons/fi";
import { toast } from "sonner";

import type { Business } from "../../individual/api/businesses";
import { ApiError } from "../../individual/api/businesses";
import {
  useCreateListing,
  useUploadListingImages,
} from "../hooks/useListings";
import type { CreateListingPayload } from "../api/listings";

import "./listingnewimages.css";

type Props = {
  business: Business;
  draft: CreateListingPayload;
  category: string;
  subcategory: string;
  onCreated: () => void;
  onSkip: () => void;
};

type PendingFile = {
  id: string;
  file: File;
  previewUrl: string;
};

const MAX_IMAGES = 10;
const ALLOWED_MIME = ["image/jpeg", "image/jpg", "image/png", "image/webp"];

export default function ListingNewImages({
  business,
  draft,
  category,
  subcategory,
  onCreated,
  onSkip,
}: Props) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [pending, setPending] = useState<PendingFile[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  const createMutation = useCreateListing();
  const uploadMutation = useUploadListingImages();

  useEffect(() => {
    return () => {
      pending.forEach((p) => URL.revokeObjectURL(p.previewUrl));
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const openFilePicker = () => fileInputRef.current?.click();

  const onFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    setLocalError(null);
    const files = Array.from(e.target.files ?? []);
    if (fileInputRef.current) fileInputRef.current.value = "";
    if (files.length === 0) return;

    const remaining = MAX_IMAGES - pending.length;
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
    }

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

  const cleanupPreviews = () => {
    pending.forEach((p) => URL.revokeObjectURL(p.previewUrl));
    setPending([]);
  };

  const persistAll = async () => {
    if (isSubmitting) return;
    setLocalError(null);
    setIsSubmitting(true);

    try {
      // 1. Create the listing.
      const created = await createMutation.mutateAsync({
        businessId: business.id,
        payload: { ...draft, category, subcategory },
      });

      // 2. Upload images (if any).
      if (pending.length > 0) {
        const result = await uploadMutation.mutateAsync({
          listingId: created.id,
          files: pending.map((p) => p.file),
        });

        if (result.failed.length > 0) {
          // Listing WAS created — warn, but don't block the flow.
          toast.error(
            `${result.failed.length} image(s) failed to upload, but the listing was created.`,
          );
        } else {
          const uploadedCount = result.uploaded.length;
          if (uploadedCount > 0) {
            toast.success(
              uploadedCount === 1
                ? "Listing created with 1 image."
                : `Listing created with ${uploadedCount} images.`,
            );
          } else {
            toast.success(`Listing "${created.title}" created.`);
          }
        }
      } else {
        toast.success(`Listing "${created.title}" created.`);
      }

      // 3. Always finish: cleanup + notify parent (parent flips to "My listings").
      cleanupPreviews();
      onCreated();
    } catch (err) {
      const message =
        err instanceof ApiError
          ? Object.values(err.fieldErrors)[0]?.[0] ?? err.messages[0]
          : "Could not create the listing. Please try again.";
      toast.error(message);
      setLocalError(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const totalCount = pending.length;
  const canAddMore = totalCount < MAX_IMAGES;

  return (
    <div className="lni">
      <header className="lni__header">
        <h2 className="lni__title">Add images</h2>
        <p className="lni__subtitle">
          Add photos for your listing. You can add up to {MAX_IMAGES} images.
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
        PNG, JPEG, or WEBP · {totalCount} of {MAX_IMAGES} added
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
          onClick={persistAll}
          disabled={isSubmitting}
        >
          {isSubmitting ? "Creating…" : "Create listing"}
        </button>
      </div>
    </div>
  );
}