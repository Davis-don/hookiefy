// src/pages/NewBusiness/ContactPhase.tsx
import type { PhaseProps } from "./shared";
import "./ContactPhase.css";

const PHONE_MAX = 16;
const EMAIL_MAX = 254;

export default function ContactPhase({
  form,
  setField,
  fieldErrors,
  disabled,
}: PhaseProps) {
  const phoneLen = (form.phone_number ?? "").length;
  const emailLen = (form.email ?? "").length;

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
          maxLength={PHONE_MAX}
          disabled={disabled}
          autoFocus
        />
        <span className="nbiz-wizard-hint">
          Kenyan number — try 0712345678 or +254712345678.
        </span>
        <span className="nbiz-wizard-counter">
          {phoneLen}/{PHONE_MAX}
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
          maxLength={EMAIL_MAX}
          disabled={disabled}
        />
        <span className="nbiz-wizard-counter">
          {emailLen}/{EMAIL_MAX}
        </span>
        {fieldErrors.email && (
          <span className="nbiz-wizard-field-error">
            {fieldErrors.email}
          </span>
        )}
      </div>
    </div>
  );
}