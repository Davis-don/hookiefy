// src/pages/NewBusiness/ContactPhase.tsx
import type { PhaseProps } from "./shared";
import "./ContactPhase.css";

export default function ContactPhase({
  form,
  setField,
  fieldErrors,
  disabled,
}: PhaseProps) {
  return (
    <div className="contact-phase">
      <div className="nbiz-wizard-field contact-phase__phone">
        <label htmlFor="nb-phone" className="nbiz-wizard-label">
          Phone number
        </label>
        <input
          id="nb-phone"
          className="nbiz-wizard-input"
          type="tel"
          value={form.phone_number}
          onChange={(e) => setField("phone_number", e.target.value)}
          placeholder="+254 700 000 000"
          autoComplete="tel"
          maxLength={20}
          disabled={disabled}
          autoFocus
        />
        <span className="nbiz-wizard-hint">
          Kenyan number. We'll normalise it to +254.
        </span>
        {fieldErrors.phone_number && (
          <span className="nbiz-wizard-field-error">
            {fieldErrors.phone_number}
          </span>
        )}
      </div>

      <div className="nbiz-wizard-field contact-phase__email">
        <label htmlFor="nb-email" className="nbiz-wizard-label">
          Email
        </label>
        <input
          id="nb-email"
          className="nbiz-wizard-input"
          type="email"
          value={form.email}
          onChange={(e) => setField("email", e.target.value)}
          placeholder="hello@business.com"
          autoComplete="email"
          maxLength={254}
          disabled={disabled}
        />
        {fieldErrors.email && (
          <span className="nbiz-wizard-field-error">
            {fieldErrors.email}
          </span>
        )}
      </div>
    </div>
  );
}