// src/pages/newbusiness/CategorySelect.tsx
import { useCategories } from "../../features/individual/hooks/useBusinesses";
import './categoryselect.css'

type Props = {
  value: string[]
  onChange: (value: string[]) => void
  error?: string
  disabled: boolean
}

export default function CategorySelect({
  value = [],
  onChange,
  error,
  disabled,
}: Props) {
  const { data: categories = [], isLoading, isError, refetch } = useCategories();

  const toggle = (id: string) => {
    if (value.includes(id)) {
      onChange(value.filter((v) => v !== id))
    } else {
      onChange([...value, id])
    }
  }

  return (
    <div className="category-select">
      <p className="category-select__intro">
        Pick one or more categories that describe your business. This
        helps customers find you in search and browse.
      </p>

      <div className="nbiz-wizard-field">
        <label className="nbiz-wizard-label">
          Categories <span className="nbiz-wizard-req">*</span>
        </label>

        {isLoading ? (
          <div className="category-select__status">Loading categories…</div>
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
          <ul
            className="category-select__chips"
            role="listbox"
            aria-label="Business categories"
            aria-multiselectable="true"
          >
            {categories.map((c) => {
              const isSelected = value.includes(c.id)
              return (
                <li key={c.id}>
                  <button
                    type="button"
                    className={`category-select__chip${
                      isSelected ? " is-selected" : ""
                    }`}
                    role="option"
                    aria-selected={isSelected}
                    onClick={() => toggle(c.id)}
                    disabled={disabled}
                  >
                    {c.name}
                  </button>
                </li>
              )
            })}
          </ul>
        )}

        {error && (
          <span className="nbiz-wizard-field-error">{error}</span>
        )}
      </div>
    </div>
  );
}