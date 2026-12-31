// src/features/business/pages/ListingNewDetails.tsx
import { useState, type FormEvent } from "react";
import { FiPlus, FiX } from "react-icons/fi";
import { toast } from "sonner";

import type { Business } from "../../individual/api/businesses";
import { useListingChoices } from "../hooks/useListings";
import type {
  CreateListingPayload,
  ListingPropertyInput,
  ListingType,
} from "../api/listings";

import "./listingnewdetails.css";

type Props = {
  business: Business;
  /** When coming back from the niche step, details are pre-filled. */
  initial?: CreateListingPayload;
  onNext: (payload: CreateListingPayload) => void;
};

const CURRENCIES = ["KES", "USD", "EUR", "GBP", "UGX", "TZS"];

export default function ListingNewDetails({ business, initial, onNext }: Props) {
  const { data: choices } = useListingChoices();

  const listingTypes = (choices?.listing_types ?? []).map(
    (c) => ({ value: c.value, label: c.label }),
  );

  const [title, setTitle] = useState(initial?.title ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [listingType, setListingType] = useState<ListingType>(
    initial?.listing_type ?? "product",
  );
  const [price, setPrice] = useState(
    initial?.price != null ? String(initial.price) : "",
  );
  const [currency, setCurrency] = useState(initial?.currency ?? "KES");
  const [properties, setProperties] = useState<ListingPropertyInput[]>(
    initial?.properties ?? [],
  );
  const [error, setError] = useState<string | null>(null);

  // Kept for future use; POST happens in the niche step.
  void business;

  const addProperty = () => {
    setProperties((prev) => [...prev, { name: "", value: "" }]);
  };

  const removeProperty = (index: number) => {
    setProperties((prev) => prev.filter((_, i) => i !== index));
  };

  const updateProperty = (
    index: number,
    field: "name" | "value",
    value: string,
  ) => {
    setProperties((prev) =>
      prev.map((p, i) => (i === index ? { ...p, [field]: value } : p)),
    );
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!title.trim()) {
      setError("Title is required.");
      toast.error("Title is required.");
      return;
    }
    if (title.trim().length < 2) {
      setError("Title must be at least 2 characters.");
      toast.error("Title must be at least 2 characters.");
      return;
    }

    const cleanedProperties = properties
      .map((p) => ({
        name: (p.name ?? "").trim(),
        value: (p.value ?? "").trim(),
      }))
      .filter((p) => p.name || p.value);

    onNext({
      title: title.trim(),
      description: description.trim() || undefined,
      listing_type: listingType,
      price: price ? Number(price) : null,
      currency,
      properties: cleanedProperties,
    });
  };

  // ...rest of the JSX unchanged from your previous version...
  return (
    <form className="lndf" onSubmit={handleSubmit} noValidate>
      {error && (
        <div className="lndf__alert" role="alert">
          {error}
        </div>
      )}

      <div className="lndf__field">
        <label htmlFor="lndf-title" className="lndf__label">
          Title <span className="lndf__req">*</span>
        </label>
        <input
          id="lndf-title"
          className="lndf__input"
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g. Handmade leather wallet"
          maxLength={200}
          autoFocus
        />
      </div>

      <div className="lndf__field">
        <label htmlFor="lndf-description" className="lndf__label">
          Description
        </label>
        <textarea
          id="lndf-description"
          className="lndf__input lndf__textarea"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={5}
          placeholder="What are you offering?"
        />
      </div>

      <div className="lndf__field">
        <label className="lndf__label">
          Properties <span className="lndf__opt">(optional)</span>
        </label>

        {properties.length === 0 ? (
          <p className="lndf__prop-empty">
            Add any details like color, size, material, servings, etc.
          </p>
        ) : (
          <div className="lndf__props">
            {properties.map((prop, index) => (
              <div key={index} className="lndf__prop-row">
                <input
                  className="lndf__input lndf__prop-name"
                  type="text"
                  placeholder="Name (e.g. Color)"
                  value={prop.name ?? ""}
                  onChange={(e) =>
                    updateProperty(index, "name", e.target.value)
                  }
                />
                <input
                  className="lndf__input lndf__prop-value"
                  type="text"
                  placeholder="Value (e.g. Red)"
                  value={prop.value ?? ""}
                  onChange={(e) =>
                    updateProperty(index, "value", e.target.value)
                  }
                />
                <button
                  type="button"
                  className="lndf__prop-remove"
                  aria-label={`Remove property ${index + 1}`}
                  onClick={() => removeProperty(index)}
                >
                  <FiX size={18} />
                </button>
              </div>
            ))}
          </div>
        )}

        <button
          type="button"
          className="lndf__prop-add"
          onClick={addProperty}
        >
          <FiPlus size={18} />
          <span>Add property</span>
        </button>
      </div>

      <div className="lndf__row">
        <div className="lndf__field">
          <label htmlFor="lndf-type" className="lndf__label">
            Type <span className="lndf__req">*</span>
          </label>
          <select
            id="lndf-type"
            className="lndf__input"
            value={listingType}
            onChange={(e) => setListingType(e.target.value as ListingType)}
          >
            {listingTypes.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </select>
        </div>

        <div className="lndf__field">
          <label htmlFor="lndf-currency" className="lndf__label">
            Currency
          </label>
          <select
            id="lndf-currency"
            className="lndf__input"
            value={currency}
            onChange={(e) => setCurrency(e.target.value)}
          >
            {CURRENCIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="lndf__field">
        <label htmlFor="lndf-price" className="lndf__label">
          Price
        </label>
        <input
          id="lndf-price"
          className="lndf__input"
          type="number"
          inputMode="decimal"
          step="0.01"
          min="0"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          placeholder="Leave blank for 'contact for price'"
        />
      </div>

      <div className="lndf__actions">
        <button type="submit" className="lndf__btn">
          Continue to niche
        </button>
      </div>
    </form>
  );
}