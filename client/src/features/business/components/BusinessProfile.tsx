import { useEffect, useRef, useState } from "react";
import { useOutletContext } from "react-router-dom";
import type { Business } from "../../individual/api/businesses";
import {
  useUpdateBusiness,
  useCategories,
} from "../../individual/hooks/useBusinesses";
import "./businessprofile.css";

type Ctx = { business: Business | undefined };

type FormState = {
  name: string;
  description: string;
  category_id: string;
  location: string;
  address: string;
  phone_number: string;
  email: string;
  website: string;
};

const emptyForm: FormState = {
  name: "",
  description: "",
  category_id: "",
  location: "",
  address: "",
  phone_number: "",
  email: "",
  website: "",
};

function normalizeUrl(v: string): string {
  const t = v.trim();
  if (!t) return "";
  return /^https?:\/\//i.test(t) ? t : `https://${t}`;
}

export default function BusinessProfile() {
  const { business } = useOutletContext<Ctx>();
  const updateBusiness = useUpdateBusiness();
  const {
    data: categories = [],
    isLoading: catLoading,
    isError: catError,
    refetch: refetchCats,
  } = useCategories();

  const [form, setForm] = useState<FormState>(emptyForm);
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [savedMsg, setSavedMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [dirty, setDirty] = useState(false);

  useEffect(() => {
    if (!business) return;
    setForm({
      name: business.name ?? "",
      description: (business as any).description ?? "",
      category_id:
        (business as any).category?.id ?? (business as any).category_id ?? "",
      location: business.location ?? "",
      address: (business as any).address ?? "",
      phone_number: (business as any).phone_number ?? "",
      email: business.email ?? "",
      website: (business as any).website ?? "",
    });
    setLogoFile(null);
    setLogoPreview((business as any).logo_url ?? null);
    setDirty(false);
  }, [business]);

  if (!business) return null;

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >,
  ) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setDirty(true);
    setSavedMsg(null);
    setErrorMsg(null);
  };

  const handleCategorySelect = (id: string) => {
    setForm((prev) => ({ ...prev, category_id: id }));
    setDirty(true);
    setSavedMsg(null);
    setErrorMsg(null);
  };

  const handleLogoPick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;
    setLogoFile(file);
    setDirty(true);
    setSavedMsg(null);
    setErrorMsg(null);
    if (file) setLogoPreview(URL.createObjectURL(file));
  };

  const handleReset = () => {
    setForm({
      name: business.name ?? "",
      description: (business as any).description ?? "",
      category_id:
        (business as any).category?.id ?? (business as any).category_id ?? "",
      location: business.location ?? "",
      address: (business as any).address ?? "",
      phone_number: (business as any).phone_number ?? "",
      email: business.email ?? "",
      website: (business as any).website ?? "",
    });
    setLogoFile(null);
    setLogoPreview((business as any).logo_url ?? null);
    setDirty(false);
    setSavedMsg(null);
    setErrorMsg(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSavedMsg(null);
    setErrorMsg(null);

    if (!form.name.trim()) {
      setErrorMsg("Business name is required.");
      return;
    }
    if (!form.category_id.trim()) {
      setErrorMsg("Please select a category.");
      return;
    }

    updateBusiness.mutate(
      {
        id: business.id,
        payload: {
          name: form.name.trim(),
          description: form.description.trim(),
          category: form.category_id.trim(),
          location: form.location.trim(),
          address: form.address.trim(),
          phone_number: form.phone_number.trim(),
          email: form.email.trim(),
          website: normalizeUrl(form.website),
          logo: logoFile ?? undefined,
        },
      },
      {
        onSuccess: () => {
          setSavedMsg("Business updated successfully.");
          setDirty(false);
          setLogoFile(null);
          if (fileInputRef.current) fileInputRef.current.value = "";
        },
        onError: (err: any) => {
          setErrorMsg(err?.message ?? "Failed to save changes.");
        },
      },
    );
  };

  const saving = updateBusiness.isPending;

  return (
    <div className="bp-container">
      <header className="bp-header">
        <h2 className="bp-title">{business.name}</h2>
        <p className="bp-meta">
          Category: {business.category?.name ?? "Uncategorised"} · Status:{" "}
          {(business as any).status ?? "—"} · Verification:{" "}
          {(business as any).verification_status ?? "—"}
        </p>
      </header>

      {savedMsg && (
        <div role="status" className="bp-toast bp-toast--success">
          {savedMsg}
        </div>
      )}
      {errorMsg && (
        <div role="alert" className="bp-toast bp-toast--error">
          {errorMsg}
        </div>
      )}

      <form className="bp-form" onSubmit={handleSubmit} noValidate>
        {/* ── Logo ── */}
        <div className="bp-field">
          <label className="bp-label">Logo</label>
          <div className="bp-logo-row">
            {logoPreview ? (
              <img
                src={logoPreview}
                alt="Business logo"
                className="bp-logo-preview"
              />
            ) : (
              <div className="bp-logo-placeholder">No logo</div>
            )}
            <div className="bp-logo-controls">
              <input
                ref={fileInputRef}
                id="logo"
                name="logo"
                type="file"
                accept="image/jpeg,image/jpg,image/png,image/webp"
                onChange={handleLogoPick}
                className="bp-file-input"
              />
              {logoFile && (
                <span className="bp-logo-filename">{logoFile.name}</span>
              )}
              <p className="bp-logo-hint">JPEG, PNG or WEBP · max 8 MB</p>
            </div>
          </div>
        </div>

        <div className="bp-field">
          <label className="bp-label" htmlFor="name">
            Business Name <span className="bp-required">*</span>
          </label>
          <input
            id="name"
            name="name"
            className="bp-input"
            value={form.name}
            onChange={handleChange}
            required
            maxLength={200}
          />
        </div>

        <div className="bp-field">
          <label className="bp-label" htmlFor="description">
            Description
          </label>
          <textarea
            id="description"
            name="description"
            className="bp-input bp-textarea"
            value={form.description}
            onChange={handleChange}
            rows={4}
          />
        </div>

        {/* ── Category chip grid ── */}
        <div className="bp-field">
          <label className="bp-label">
            Category <span className="bp-required">*</span>
          </label>

          {catLoading ? (
            <div className="bp-cat-status">Loading categories…</div>
          ) : catError ? (
            <div className="bp-cat-error">
              Could not load categories.{" "}
              <button
                type="button"
                className="bp-cat-link-btn"
                onClick={() => refetchCats()}
              >
                Retry
              </button>
            </div>
          ) : categories.length === 0 ? (
            <div className="bp-cat-error">
              No categories available yet. Ask an admin to create one.
            </div>
          ) : (
            <ul className="bp-chips" role="listbox" aria-label="Category">
              {categories.map((c) => {
                const isSelected = form.category_id === c.id;
                return (
                  <li key={c.id}>
                    <button
                      type="button"
                      role="option"
                      aria-selected={isSelected}
                      className={`bp-chip${isSelected ? " is-selected" : ""}`}
                      onClick={() => handleCategorySelect(c.id)}
                      disabled={saving}
                    >
                      {c.name}
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className="bp-row">
          <div className="bp-field">
            <label className="bp-label" htmlFor="location">
              Location
            </label>
            <input
              id="location"
              name="location"
              className="bp-input"
              value={form.location}
              onChange={handleChange}
              maxLength={255}
            />
          </div>

          <div className="bp-field">
            <label className="bp-label" htmlFor="phone_number">
              Phone Number
            </label>
            <input
              id="phone_number"
              name="phone_number"
              className="bp-input"
              type="tel"
              value={form.phone_number}
              onChange={handleChange}
              maxLength={20}
            />
          </div>
        </div>

        <div className="bp-field">
          <label className="bp-label" htmlFor="address">
            Address
          </label>
          <textarea
            id="address"
            name="address"
            className="bp-input bp-textarea"
            value={form.address}
            onChange={handleChange}
            rows={2}
          />
        </div>

        <div className="bp-row">
          <div className="bp-field">
            <label className="bp-label" htmlFor="email">
              Email
            </label>
            <input
              id="email"
              name="email"
              className="bp-input"
              type="email"
              value={form.email}
              onChange={handleChange}
              maxLength={254}
            />
          </div>

          <div className="bp-field">
            <label className="bp-label" htmlFor="website">
              Website
            </label>
            <input
              id="website"
              name="website"
              className="bp-input"
              type="text"
              value={form.website}
              onChange={handleChange}
              maxLength={255}
              placeholder="example.com or https://example.com"
            />
          </div>
        </div>

        <div className="bp-actions">
          <button
            type="button"
            className="bp-btn bp-btn--secondary"
            onClick={handleReset}
            disabled={!dirty || saving}
          >
            Reset
          </button>
          <button
            type="submit"
            className="bp-btn bp-btn--primary"
            disabled={!dirty || saving}
          >
            {saving ? "Saving…" : "Save Changes"}
          </button>
        </div>
      </form>
    </div>
  );
}