// src/features/business/pages/ListingNewDetails.tsx
import { useState, type FormEvent } from "react";
import { FiPlus, FiX } from "react-icons/fi";
import { toast } from "sonner";

import type { Business } from "../../individual/api/businesses";
import { ApiError } from "../../individual/api/businesses";
import { useCreateListing } from "../hooks/useListings";
import type { Listing, ListingPropertyInput } from "../api/listings";

import "./listingnewdetails.css";

type Props = {
  business: Business;
  onCreated: (listing: Listing) => void;
};

const LISTING_TYPES = [
  { value: "product",  label: "Product" },
  { value: "service",  label: "Service" },
  { value: "rental",   label: "Rental" },
  { value: "property", label: "Property" },
  { value: "job",      label: "Job" },
  { value: "other",    label: "Other" },
] as const;

const CURRENCIES = ["KES", "USD", "EUR", "GBP", "UGX", "TZS"];

type ListingType = (typeof LISTING_TYPES)[number]["value"];

export default function ListingNewDetails({ business, onCreated }: Props) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [listingType, setListingType] = useState<ListingType>("product");
  const [price, setPrice] = useState("");
  const [currency, setCurrency] = useState("KES");

  // Unlimited dynamic properties
  const [properties, setProperties] = useState<ListingPropertyInput[]>([]);

  const [error, setError] = useState<string | null>(null);

  const createMutation = useCreateListing();
  const submitting = createMutation.isPending;

  // ── Property handlers ───────────────────────────────────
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

  const handleSubmit = async (e: FormEvent) => {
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

    // Drop completely empty rows; keep partially-filled ones.
    const cleanedProperties = properties
      .map((p) => ({
        name: (p.name ?? "").trim(),
        value: (p.value ?? "").trim(),
      }))
      .filter((p) => p.name || p.value);

    try {
      const created = await createMutation.mutateAsync({
        businessId: business.id,
        payload: {
          title: title.trim(),
          description: description.trim() || undefined,
          listing_type: listingType,
          price: price ? Number(price) : null,
          currency,
          properties: cleanedProperties,
        },
      });

      toast.success(`Listing "${created.title}" created.`, {
        description: "Now add some photos to make it stand out.",
      });

      onCreated(created);
    } catch (err) {
      let message = "Could not create the listing.";
      if (err instanceof ApiError) {
        const firstFieldError =
          Object.values(err.fieldErrors)[0]?.[0] ?? err.messages[0];
        message = firstFieldError ?? message;
      }
      setError(message);
      toast.error(message);
    }
  };

  return (
    <form className="lnd" onSubmit={handleSubmit} noValidate>
      {error && (
        <div className="lnd__alert" role="alert">
          {error}
        </div>
      )}

      <div className="lnd__field">
        <label htmlFor="lnd-title" className="lnd__label">
          Title <span className="lnd__req">*</span>
        </label>
        <input
          id="lnd-title"
          className="lnd__input"
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g. Handmade leather wallet"
          maxLength={200}
          disabled={submitting}
          autoFocus
        />
      </div>

      <div className="lnd__field">
        <label htmlFor="lnd-description" className="lnd__label">
          Description
        </label>
        <textarea
          id="lnd-description"
          className="lnd__input lnd__textarea"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={5}
          placeholder="What are you offering?"
          disabled={submitting}
        />
      </div>

      {/* ── Properties (dynamic, unlimited) ─────────────── */}
      <div className="lnd__field">
        <label className="lnd__label">
          Properties <span className="lnd__opt">(optional)</span>
        </label>

        {properties.length === 0 ? (
          <p className="lnd__prop-empty">
            Add any details like color, size, material, servings, etc.
          </p>
        ) : (
          <div className="lnd__props">
            {properties.map((prop, index) => (
              <div key={index} className="lnd__prop-row">
                <input
                  className="lnd__input lnd__prop-name"
                  type="text"
                  placeholder="Name (e.g. Color)"
                  value={prop.name ?? ""}
                  onChange={(e) =>
                    updateProperty(index, "name", e.target.value)
                  }
                  disabled={submitting}
                />
                <input
                  className="lnd__input lnd__prop-value"
                  type="text"
                  placeholder="Value (e.g. Red)"
                  value={prop.value ?? ""}
                  onChange={(e) =>
                    updateProperty(index, "value", e.target.value)
                  }
                  disabled={submitting}
                />
                <button
                  type="button"
                  className="lnd__prop-remove"
                  aria-label={`Remove property ${index + 1}`}
                  onClick={() => removeProperty(index)}
                  disabled={submitting}
                >
                  <FiX size={18} />
                </button>
              </div>
            ))}
          </div>
        )}

        <button
          type="button"
          className="lnd__prop-add"
          onClick={addProperty}
          disabled={submitting}
        >
          <FiPlus size={18} />
          <span>Add property</span>
        </button>
      </div>

      <div className="lnd__row">
        <div className="lnd__field">
          <label htmlFor="lnd-type" className="lnd__label">
            Type <span className="lnd__req">*</span>
          </label>
          <select
            id="lnd-type"
            className="lnd__input"
            value={listingType}
            onChange={(e) => setListingType(e.target.value as ListingType)}
            disabled={submitting}
          >
            {LISTING_TYPES.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </select>
        </div>

        <div className="lnd__field">
          <label htmlFor="lnd-currency" className="lnd__label">
            Currency
          </label>
          <select
            id="lnd-currency"
            className="lnd__input"
            value={currency}
            onChange={(e) => setCurrency(e.target.value)}
            disabled={submitting}
          >
            {CURRENCIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="lnd__field">
        <label htmlFor="lnd-price" className="lnd__label">
          Price
        </label>
        <input
          id="lnd-price"
          className="lnd__input"
          type="number"
          inputMode="decimal"
          step="0.01"
          min="0"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          placeholder="Leave blank for 'contact for price'"
          disabled={submitting}
        />
      </div>

      <div className="lnd__actions">
        <button
          type="submit"
          className="lnd__btn"
          disabled={submitting}
        >
          {submitting ? "Creating…" : "Continue to images"}
        </button>
      </div>
    </form>
  );
}