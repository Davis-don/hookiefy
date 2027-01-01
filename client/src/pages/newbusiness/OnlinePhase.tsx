// src/pages/NewBusiness/OnlinePhase.tsx
import type { OnlinePhaseProps } from "./shared";
import "./OnlinePhase.css";

const WEBSITE_MAX = 500;

export default function OnlinePhase({
  form,
  setField,
  fieldErrors,
  disabled,
  fileInputRef,
  logoFile,
  logoPreview,
  logoError,
  onLogoChange,
  onClearLogo,
  coverInputRef,
  coverFile,
  coverPreview,
  coverError,
  onCoverChange,
  onClearCover,
}: OnlinePhaseProps) {
  const websiteLen = (form.website ?? "").length;

  return (
    <div className="online-phase">
      {/* ── Website ──────────────────────────────────── */}
      <div className="nbiz-wizard-field online-phase__website">
        <label htmlFor="nb-website" className="nbiz-wizard-label">
          Website
        </label>
        <input
          id="nb-website"
          className="nbiz-wizard-input"
          type="url"
          value={form.website}
          onChange={(e) => setField("website", e.target.value)}
          placeholder="example.com or https://example.com"
          maxLength={WEBSITE_MAX}
          disabled={disabled}
          autoFocus
        />
        <span className="nbiz-wizard-hint">
          You can type example.com or https://example.com — we'll normalise it.
        </span>
        <span className="nbiz-wizard-counter">
          {websiteLen}/{WEBSITE_MAX}
        </span>
        {fieldErrors.website && (
          <span className="nbiz-wizard-field-error">
            {fieldErrors.website}
          </span>
        )}
      </div>

      {/* ── Logo ─────────────────────────────────────── */}
      <div className="nbiz-wizard-field nbiz-wizard-field--full online-phase__logo">
        <label htmlFor="nb-logo" className="nbiz-wizard-label">
          Business logo
        </label>
        <input
          id="nb-logo"
          ref={fileInputRef}
          className="nbiz-wizard-file"
          type="file"
          accept="image/png,image/jpeg,image/webp"
          onChange={onLogoChange}
          disabled={disabled}
        />
        <span className="nbiz-wizard-hint">
          Small square icon (PNG, JPEG, or WEBP · max 8 MB)
        </span>
        {logoError && (
          <span className="nbiz-wizard-field-error">{logoError}</span>
        )}
        {fieldErrors.logo && (
          <span className="nbiz-wizard-field-error">{fieldErrors.logo}</span>
        )}
        {logoPreview && (
          <div className="nbiz-wizard-logo-preview nbiz-wizard-logo-preview--square">
            <img
              src={logoPreview}
              alt="Logo preview"
              className="nbiz-wizard-logo-preview__img"
            />
            <button
              type="button"
              className="nbiz-wizard-btn nbiz-wizard-btn--ghost"
              onClick={onClearLogo}
              disabled={disabled}
            >
              Remove
            </button>
          </div>
        )}
        {logoFile && !logoPreview && (
          <span className="nbiz-wizard-hint">{logoFile.name}</span>
        )}
      </div>

      {/* ── Cover image ──────────────────────────────── */}
      <div className="nbiz-wizard-field nbiz-wizard-field--full online-phase__cover">
        <label htmlFor="nb-cover" className="nbiz-wizard-label">
          Cover image
        </label>
        <input
          id="nb-cover"
          ref={coverInputRef}
          className="nbiz-wizard-file"
          type="file"
          accept="image/png,image/jpeg,image/webp"
          onChange={onCoverChange}
          disabled={disabled}
        />
        <span className="nbiz-wizard-hint">
          Wide banner (PNG, JPEG, or WEBP · max 8 MB)
        </span>
        {coverError && (
          <span className="nbiz-wizard-field-error">{coverError}</span>
        )}
        {fieldErrors.cover_image && (
          <span className="nbiz-wizard-field-error">
            {fieldErrors.cover_image}
          </span>
        )}
        {coverPreview && (
          <div className="nbiz-wizard-logo-preview nbiz-wizard-logo-preview--wide">
            <img
              src={coverPreview}
              alt="Cover preview"
              className="nbiz-wizard-logo-preview__img"
            />
            <button
              type="button"
              className="nbiz-wizard-btn nbiz-wizard-btn--ghost"
              onClick={onClearCover}
              disabled={disabled}
            >
              Remove
            </button>
          </div>
        )}
        {coverFile && !coverPreview && (
          <span className="nbiz-wizard-hint">{coverFile.name}</span>
        )}
      </div>
    </div>
  );
}