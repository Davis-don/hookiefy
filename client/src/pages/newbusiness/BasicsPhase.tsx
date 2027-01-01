// src/pages/NewBusiness/BasicsPhase.tsx
import type { PhaseProps } from "../newbusiness/shared";
import type { BusinessType } from "../newbusiness/shared";
import './basicphase.css'

const BUSINESS_TYPES: { value: BusinessType; label: string; hint: string }[] = [
  { value: 'physical', label: 'Physical', hint: 'Customers visit a premises' },
  { value: 'online',   label: 'Online',   hint: 'Sells online only' },
  { value: 'hybrid',   label: 'Hybrid',   hint: 'Both in-person and online' },
]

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
          rows={4}
          placeholder="Describe what your business does, who it serves, and what makes it unique. For example: “Mama Ngina’s Kitchen serves fresh, home-cooked Kenyan meals made with locally sourced ingredients. We offer takeaway, delivery, and catering for events across Nairobi.”"
          disabled={disabled}
        />
        {fieldErrors.description && (
          <span className="nbiz-wizard-field-error">
            {fieldErrors.description}
          </span>
        )}
      </div>

      {/* ── Business type ─────────────────────────────── */}
      <div className="nbiz-wizard-field basics-phase__type">
        <label className="nbiz-wizard-label">
          Business type <span className="nbiz-wizard-req">*</span>
        </label>
        <ul className="basics-phase__type-options" role="radiogroup">
          {BUSINESS_TYPES.map((t) => {
            const selected = form.business_type === t.value
            return (
              <li key={t.value}>
                <button
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  className={`basics-phase__type-card${
                    selected ? ' is-selected' : ''
                  }`}
                  onClick={() => setField('business_type', t.value)}
                  disabled={disabled}
                >
                  <span className="basics-phase__type-label">{t.label}</span>
                  <span className="basics-phase__type-hint">{t.hint}</span>
                </button>
              </li>
            )
          })}
        </ul>
        {fieldErrors.business_type && (
          <span className="nbiz-wizard-field-error">
            {fieldErrors.business_type}
          </span>
        )}
      </div>
    </div>
  );
}