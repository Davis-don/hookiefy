// src/pages/NewBusiness/BasicsPhase.tsx
import type { PhaseProps } from "./shared";
import './basicphase.css'

export default function BasicsPhase({
  form,
  setField,
  fieldErrors,
  disabled,
}: PhaseProps) {
  return (
    <div className="basics-phase">
      <div className="nbiz-wizard-field basics-phase__name">
        <label htmlFor="nb-name" className="nbiz-wizard-label">
          Business name <span className="nbiz-wizard-req">*</span>
        </label>
        <input
          id="nb-name"
          className="nbiz-wizard-input"
          type="text"
          value={form.name}
          onChange={(e) => setField("name", e.target.value)}
          placeholder="e.g. Mama Ngina's Kitchen"
          maxLength={200}
          disabled={disabled}
          autoFocus
        />
        {fieldErrors.name && (
          <span className="nbiz-wizard-field-error">{fieldErrors.name}</span>
        )}
      </div>

      <div className="nbiz-wizard-field basics-phase__description">
        <label htmlFor="nb-description" className="nbiz-wizard-label">
          Description
        </label>
        <textarea
          id="nb-description"
          className="nbiz-wizard-input nbiz-wizard-textarea"
          value={form.description}
          onChange={(e) => setField("description", e.target.value)}
          rows={5}
          placeholder="What does this business do? (optional, but helps customers find you)"
          disabled={disabled}
        />
        {fieldErrors.description && (
          <span className="nbiz-wizard-field-error">
            {fieldErrors.description}
          </span>
        )}
      </div>
    </div>
  );
}