// src/pages/newbusiness/BusinessProfile.tsx
import { useEffect, useMemo, useRef, useState } from "react";
import { useOutletContext } from "react-router-dom";
import type { Business } from "../../individual/api/businesses";
import {
  useUpdateBusiness,
  useCategories,
  useCountries,
  useAdministrativeAreas,
  useLocalities,
} from "../../individual/hooks/useBusinesses";
import "./businessprofile.css";

type Ctx = { business: Business | undefined };

type FormState = {
  name: string;
  description: string;
  category_ids: string[];
  business_type: "online" | "physical" | "hybrid";
  country: string;
  administrative_area: string;
  locality: string;
  physical_address: string;
  serves_nationwide: boolean;
  phone_number: string;
  email: string;
  website: string;
};

const emptyForm: FormState = {
  name: "",
  description: "",
  category_ids: [],
  business_type: "physical",
  country: "",
  administrative_area: "",
  locality: "",
  physical_address: "",
  serves_nationwide: false,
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

  // Location lookups — hydrated from current values
  const { data: countries = [] } = useCountries();
  const { data: areas = [] } = useAdministrativeAreas(form.country || undefined);
  const { data: localities = [] } = useLocalities(
    form.administrative_area || undefined,
  );

  // Hydrate form when business loads
  useEffect(() => {
    if (!business) return;
    setForm({
      name: business.name ?? "",
      description: business.description ?? "",
      category_ids: (business.categories ?? []).map((c) => c.id),
      business_type: business.business_type ?? "physical",
      country: business.country ?? "",
      administrative_area: business.administrative_area ?? "",
      locality: business.locality ?? "",
      physical_address: business.physical_address ?? "",
      serves_nationwide: !!business.serves_nationwide,
      phone_number: business.phone_number ?? "",
      email: business.email ?? "",
      website: business.website ?? "",
    });
    setLogoFile(null);
    setLogoPreview(business.logo_url || null);
    setDirty(false);
  }, [business]);

  // Current business display info for header
  const headerCategories = useMemo(
    () => (business?.categories ?? []).map((c) => c.name).join(", ") || "Uncategorised",
    [business],
  );
  const headerLocation = useMemo(() => {
    if (!business) return "";
    const parts = [
      business.locality_name,
      business.administrative_area_name,
      business.country_name,
    ].filter(Boolean);
    return parts.join(", ");
  }, [business]);

  if (!business) return null;

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >,
  ) => {
    const { name, value, type } = e.target;
    const isCheckbox =
      (e.target as HTMLInputElement).type === "checkbox";
    const nextValue = isCheckbox
      ? (e.target as HTMLInputElement).checked
      : value;

    setForm((prev) => ({ ...prev, [name]: nextValue }));
    setDirty(true);
    setSavedMsg(null);
    setErrorMsg(null);

    // Reset dependent location fields
    if (name === "country") {
      setForm((prev) => ({
        ...prev,
        country: value,
        administrative_area: "",
        locality: "",
      }));
    } else if (name === "administrative_area") {
      setForm((prev) => ({
        ...prev,
        administrative_area: value,
        locality: "",
      }));
    }
    // Silence unused `type` warning
    void type;
  };

  const toggleCategory = (id: string) => {
    setForm((prev) => ({
      ...prev,
      category_ids: prev.category_ids.includes(id)
        ? prev.category_ids.filter((x) => x !== id)
        : [...prev.category_ids, id],
    }));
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
    if (!business) return;
    setForm({
      name: business.name ?? "",
      description: business.description ?? "",
      category_ids: (business.categories ?? []).map((c) => c.id),
      business_type: business.business_type ?? "physical",
      country: business.country ?? "",
      administrative_area: business.administrative_area ?? "",
      locality: business.locality ?? "",
      physical_address: business.physical_address ?? "",
      serves_nationwide: !!business.serves_nationwide,
      phone_number: business.phone_number ?? "",
      email: business.email ?? "",
      website: business.website ?? "",
    });
    setLogoFile(null);
    setLogoPreview(business.logo_url || null);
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
    if (form.category_ids.length === 0) {
      setErrorMsg("Please select at least one category.");
      return;
    }
    if (!form.country.trim()) {
      setErrorMsg("Please select a country.");
      return;
    }
    const needsLocal =
      form.business_type === "physical" || form.business_type === "hybrid";
    if (needsLocal && !form.locality) {
      setErrorMsg("Please select a locality for physical or hybrid businesses.");
      return;
    }

    updateBusiness.mutate(
      {
        id: business.id,
        payload: {
          name: form.name.trim(),
          description: form.description.trim(),
          business_type: form.business_type,
          category_ids: form.category_ids,
          country: form.country,
          administrative_area: form.administrative_area || undefined,
          locality: form.locality || undefined,
          physical_address: form.physical_address.trim() || undefined,
          serves_nationwide: form.serves_nationwide,
          phone_number: form.phone_number.trim() || undefined,
          email: form.email.trim() || undefined,
          website: normalizeUrl(form.website) || undefined,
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
          Categories: {headerCategories} · Location:{" "}
          {headerLocation || "—"} · Status: {business.status} ·
          Verification: {business.verification_status}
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

        {/* ── Business type ── */}
        <div className="bp-field">
          <label className="bp-label" htmlFor="business_type">
            Business Type <span className="bp-required">*</span>
          </label>
          <select
            id="business_type"
            name="business_type"
            className="bp-input"
            value={form.business_type}
            onChange={handleChange}
          >
            <option value="physical">Physical</option>
            <option value="online">Online</option>
            <option value="hybrid">Hybrid</option>
          </select>
        </div>

        {/* ── Category chip grid ── */}
        <div className="bp-field">
          <label className="bp-label">
            Categories <span className="bp-required">*</span>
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
            <ul
              className="bp-chips"
              role="listbox"
              aria-label="Categories"
              aria-multiselectable="true"
            >
              {categories.map((c) => {
                const isSelected = form.category_ids.includes(c.id);
                return (
                  <li key={c.id}>
                    <button
                      type="button"
                      role="option"
                      aria-selected={isSelected}
                      className={`bp-chip${isSelected ? " is-selected" : ""}`}
                      onClick={() => toggleCategory(c.id)}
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

        {/* ── Location ── */}
        <div className="bp-row">
          <div className="bp-field">
            <label className="bp-label" htmlFor="country">
              Country <span className="bp-required">*</span>
            </label>
            <select
              id="country"
              name="country"
              className="bp-input"
              value={form.country}
              onChange={handleChange}
              disabled={saving}
            >
              <option value="">— Select a country —</option>
              {countries.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div className="bp-field">
            <label className="bp-label" htmlFor="administrative_area">
              County / State / Region
            </label>
            <select
              id="administrative_area"
              name="administrative_area"
              className="bp-input"
              value={form.administrative_area}
              onChange={handleChange}
              disabled={!form.country || saving}
            >
              <option value="">— Select an area —</option>
              {areas.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="bp-row">
          <div className="bp-field">
            <label className="bp-label" htmlFor="locality">
              Town / City
            </label>
            <select
              id="locality"
              name="locality"
              className="bp-input"
              value={form.locality}
              onChange={handleChange}
              disabled={!form.administrative_area || saving}
            >
              <option value="">— Select a locality —</option>
              {localities.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.name}
                </option>
              ))}
            </select>
          </div>

          <div className="bp-field">
            <label className="bp-label" htmlFor="physical_address">
              Physical Address
            </label>
            <input
              id="physical_address"
              name="physical_address"
              className="bp-input"
              value={form.physical_address}
              onChange={handleChange}
              maxLength={255}
            />
          </div>
        </div>

        <div className="bp-field">
          <label className="bp-checkbox">
            <input
              type="checkbox"
              name="serves_nationwide"
              checked={form.serves_nationwide}
              onChange={handleChange}
              disabled={saving}
            />
            <span>Serves customers nationwide</span>
          </label>
        </div>

        {/* ── Contact ── */}
        <div className="bp-row">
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
            maxLength={500}
            placeholder="example.com or https://example.com"
          />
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