// src/pages/NewBusiness/OnlinePhase.tsx
import type { OnlinePhaseProps } from "./shared";
import './OnlinePhase.css'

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
}: OnlinePhaseProps) {
  return (
    <div className="online-phase">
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
          placeholder="https://example.com"
          disabled={disabled}
          autoFocus
        />
        {fieldErrors.website && (
          <span className="nbiz-wizard-field-error">
            {fieldErrors.website}
          </span>
        )}
      </div>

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
        <span className="nbiz-wizard-hint">PNG, JPEG, or WEBP · max 8 MB</span>
        {logoError && (
          <span className="nbiz-wizard-field-error">{logoError}</span>
        )}
        {fieldErrors.logo && (
          <span className="nbiz-wizard-field-error">{fieldErrors.logo}</span>
        )}
        {logoPreview && (
          <div className="nbiz-wizard-logo-preview">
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
    </div>
  );
}