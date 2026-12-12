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
      <div className="nbiz-wizard-field contact-phase__location">
        <label htmlFor="nb-location" className="nbiz-wizard-label">
          Location
        </label>
        <input
          id="nb-location"
          className="nbiz-wizard-input"
          type="text"
          value={form.location}
          onChange={(e) => setField("location", e.target.value)}
          placeholder="Nairobi, Kenya"
          disabled={disabled}
          autoFocus
        />
        {fieldErrors.location && (
          <span className="nbiz-wizard-field-error">
            {fieldErrors.location}
          </span>
        )}
      </div>

      <div className="nbiz-wizard-field contact-phase__address">
        <label htmlFor="nb-address" className="nbiz-wizard-label">
          Address
        </label>
        <input
          id="nb-address"
          className="nbiz-wizard-input"
          type="text"
          value={form.address}
          onChange={(e) => setField("address", e.target.value)}
          placeholder="Street, building, etc."
          disabled={disabled}
        />
        {fieldErrors.address && (
          <span className="nbiz-wizard-field-error">
            {fieldErrors.address}
          </span>
        )}
      </div>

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
          disabled={disabled}
        />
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