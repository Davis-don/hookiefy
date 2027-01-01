// src/features/business/pages/ListingNewNiche.tsx
import { useMemo, useState, type FormEvent } from "react";
import { toast } from "sonner";

import type { Business } from "../../individual/api/businesses"
import { useCategories } from "../../individual/hooks/useBusinesses"
import "./listingnewniche.css";

type Props = {
  business: Business;
  onNext: (category: string, subcategory: string) => void;
  onBack: () => void;
};

export default function ListingNewNiche({ business, onNext, onBack }: Props) {
  const { data: categories = [], isLoading, isError, refetch } = useCategories();

  const [subcategory, setSubcategory] = useState<string>("");
  const [error, setError] = useState<string | null>(null);

  // The listing's category is locked to the business's PRIMARY category.
  // If the business has multiple categories, we use the first one — the
  // backend’s ListingWriteSerializer validates “Listing category must match
  // a business category”, so the first is always a safe pick.
  const primaryCategoryId = business.categories?.[0]?.id ?? "";

  // Find the full category object so we can show its name + subcategories.
  const category = useMemo(
    () => categories.find((c) => c.id === primaryCategoryId),
    [categories, primaryCategoryId],
  );

  const subcategories = useMemo(
    () => (category?.subcategories ?? []).filter((s) => s.is_active),
    [category],
  );

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!subcategory) {
      setError("Please choose a subcategory.");
      toast.error("Please choose a subcategory.");
      return;
    }

    onNext(primaryCategoryId, subcategory);
  };

  // No category on the business — cannot proceed.
  if (!primaryCategoryId) {
    return (
      <div className="lnn">
        <div className="lnn__alert" role="alert">
          This business has no categories yet. Add at least one category to the
          business before creating listings.
        </div>
        <div className="lnn__actions">
          <button
            type="button"
            className="lnn__btn lnn__btn--ghost"
            onClick={onBack}
          >
            Back to details
          </button>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="lnn">
        <p className="lnn__status">Loading categories…</p>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="lnn">
        <div className="lnn__alert" role="alert">
          Could not load categories.{" "}
          <button
            type="button"
            className="lnn__link-btn"
            onClick={() => refetch()}
          >
            Retry
          </button>
        </div>
        <div className="lnn__actions">
          <button
            type="button"
            className="lnn__btn lnn__btn--ghost"
            onClick={onBack}
          >
            Back to details
          </button>
        </div>
      </div>
    );
  }

  if (!category) {
    return (
      <div className="lnn">
        <div className="lnn__alert" role="alert">
          This business’s category is not active. Please pick a different
          category for the business before adding listings.
        </div>
        <div className="lnn__actions">
          <button
            type="button"
            className="lnn__btn lnn__btn--ghost"
            onClick={onBack}
          >
            Back to details
          </button>
        </div>
      </div>
    );
  }

  return (
    <form className="lnn" onSubmit={handleSubmit} noValidate>
      <p className="lnn__intro">
        Your business is in <strong>{category.name}</strong>. Pick a
        subcategory for this listing.
      </p>

      {error && (
        <div className="lnn__alert" role="alert">
          {error}
        </div>
      )}

      <div className="lnn__field">
        <label className="lnn__label">
          Subcategory <span className="lnn__req">*</span>
        </label>

        {subcategories.length === 0 ? (
          <p className="lnn__empty">
            No subcategories exist for “{category.name}”. Ask an admin to
            add subcategories before creating a listing.
          </p>
        ) : (
          <ul
            className="lnn__chips"
            role="listbox"
            aria-label="Listing subcategory"
          >
            {subcategories.map((s) => {
              const isSelected = subcategory === s.id;
              return (
                <li key={s.id}>
                  <button
                    type="button"
                    className={`lnn__chip${isSelected ? " is-selected" : ""}`}
                    role="option"
                    aria-selected={isSelected}
                    onClick={() => setSubcategory(s.id)}
                  >
                    {s.name}
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <div className="lnn__actions">
        <button
          type="button"
          className="lnn__btn lnn__btn--ghost"
          onClick={onBack}
        >
          Back to details
        </button>
        <button
          type="submit"
          className="lnn__btn"
          disabled={!subcategory}
        >
          Continue to images
        </button>
      </div>
    </form>
  );
}