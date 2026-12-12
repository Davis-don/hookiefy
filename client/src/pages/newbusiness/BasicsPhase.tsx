// src/pages/NewBusiness/BasicsPhase.tsx
import { useCategories } from "../../features/individual/hooks/useBusinesses";
import type { PhaseProps } from "./shared";

export default function BasicsPhase({
  form,
  setField,
  fieldErrors,
  disabled,
}: PhaseProps) {
  const { data: categories = [], isLoading, isError, refetch } = useCategories();

  return (
    <>
      <div className="nbiz-wizard-field">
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

      <div className="nbiz-wizard-field nbiz-wizard-field--full">
        <label htmlFor="nb-description" className="nbiz-wizard-label">
          Description
        </label>
        <textarea
          id="nb-description"
          className="nbiz-wizard-input nbiz-wizard-textarea"
          value={form.description}
          onChange={(e) => setField("description", e.target.value)}
          rows={4}
          placeholder="What does this business do? (optional, but helps customers find you)"
          disabled={disabled}
        />
        {fieldErrors.description && (
          <span className="nbiz-wizard-field-error">
            {fieldErrors.description}
          </span>
        )}
      </div>

      <div className="nbiz-wizard-field nbiz-wizard-field--full">
        <label htmlFor="nb-category" className="nbiz-wizard-label">
          Category <span className="nbiz-wizard-req">*</span>
        </label>
        {isLoading ? (
          <select className="nbiz-wizard-input" disabled>
            <option>Loading categories…</option>
          </select>
        ) : isError ? (
          <div className="nbiz-wizard-inline-error">
            Could not load categories.{" "}
            <button
              type="button"
              className="nbiz-wizard-link-btn"
              onClick={() => refetch()}
            >
              Retry
            </button>
          </div>
        ) : categories.length === 0 ? (
          <div className="nbiz-wizard-inline-error">
            No categories available yet. Ask an admin to create one.
          </div>
        ) : (
          <select
            id="nb-category"
            className="nbiz-wizard-input"
            value={form.category}
            onChange={(e) => setField("category", e.target.value)}
            disabled={disabled}
          >
            <option value="">— Select a category —</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        )}
        {fieldErrors.category && (
          <span className="nbiz-wizard-field-error">
            {fieldErrors.category}
          </span>
        )}
      </div>
    </>
  );
}