// src/pages/NewBusiness/LocationPhase.tsx
import { useEffect, useRef, useState } from "react";
import type { PhaseProps } from "./shared";
import "./locationphase.css";

import {
  useCountries,
  useAdministrativeAreas,
  useLocalities,
  useLocalitiesByCountry,
} from "../../features/individual/hooks/useBusinesses";


export default function LocationPhase({
  form,
  setField,
  fieldErrors,
  disabled,
}: PhaseProps) {
  const { data: countries = [], isLoading: countriesLoading } = useCountries();

  const { data: areas = [], isLoading: areasLoading } =
    useAdministrativeAreas(form.country || undefined);

  const { data: localities = [], isLoading: localitiesLoading } =
    useLocalities(form.administrative_area || undefined);

  const onCountryChange = (countryId: string) => {
    setField("country", countryId);
    setField("administrative_area", "");
    setField("locality", "");
    setField("service_area_ids", []);
  };

  const onAreaChange = (areaId: string) => {
    setField("administrative_area", areaId);
    setField("locality", "");
  };

  const businessType = form.business_type;
  const needsLocality = businessType === "physical" || businessType === "hybrid";
  const canShowArea = !!form.country;
  const canShowLocality = !!form.administrative_area;
  const canShowAddress = !!form.locality && businessType !== "online";
  const canShowCoverage = !!form.country;

  return (
    <div className="location-phase">
      {/* ── Country ──────────────────────────────────── */}
      <div className="nbiz-wizard-field">
        <label htmlFor="nb-country" className="nbiz-wizard-label">
          Country <span className="nbiz-wizard-req">*</span>
        </label>
        <select
          id="nb-country"
          className="nbiz-wizard-input"
          value={form.country}
          onChange={(e) => onCountryChange(e.target.value)}
          disabled={disabled || countriesLoading}
        >
          <option value="">— Select a country —</option>
          {countries.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
        {fieldErrors.country && (
          <span className="nbiz-wizard-field-error">{fieldErrors.country}</span>
        )}
      </div>

      {/* ── Administrative area ──────────────────────── */}
      {canShowArea && (
        <div className="nbiz-wizard-field">
          <label htmlFor="nb-area" className="nbiz-wizard-label">
            County / State / Region{" "}
            {needsLocality && <span className="nbiz-wizard-req">*</span>}
          </label>
          <select
            id="nb-area"
            className="nbiz-wizard-input"
            value={form.administrative_area}
            onChange={(e) => onAreaChange(e.target.value)}
            disabled={disabled || areasLoading}
          >
            <option value="">— Select an area —</option>
            {areas.map((a) => (
              <option key={a.id} value={a.id}>{a.name}</option>
            ))}
          </select>
          {fieldErrors.administrative_area && (
            <span className="nbiz-wizard-field-error">
              {fieldErrors.administrative_area}
            </span>
          )}
        </div>
      )}

      {/* ── Locality ─────────────────────────────────── */}
      {canShowLocality && (
        <div className="nbiz-wizard-field">
          <label htmlFor="nb-locality" className="nbiz-wizard-label">
            Town / City{" "}
            {needsLocality && <span className="nbiz-wizard-req">*</span>}
          </label>
          <select
            id="nb-locality"
            className="nbiz-wizard-input"
            value={form.locality}
            onChange={(e) => setField("locality", e.target.value)}
            disabled={disabled || localitiesLoading}
          >
            <option value="">— Select a locality —</option>
            {localities.map((l) => (
              <option key={l.id} value={l.id}>{l.name}</option>
            ))}
          </select>
          {fieldErrors.locality && (
            <span className="nbiz-wizard-field-error">{fieldErrors.locality}</span>
          )}
        </div>
      )}

      {/* ── Physical address ─────────────────────────── */}
      {canShowAddress && (
        <div className="nbiz-wizard-field">
          <label htmlFor="nb-physical-address" className="nbiz-wizard-label">
            Physical address
          </label>
          <input
            id="nb-physical-address"
            className="nbiz-wizard-input"
            type="text"
            value={form.physical_address}
            onChange={(e) => setField("physical_address", e.target.value)}
            placeholder="Street, building, floor…"
            disabled={disabled}
          />
          {fieldErrors.physical_address && (
            <span className="nbiz-wizard-field-error">
              {fieldErrors.physical_address}
            </span>
          )}
        </div>
      )}

      {/* ── Service coverage ─────────────────────────── */}
      {canShowCoverage && (
        <div className="nbiz-wizard-field location-phase__coverage">
          <label className="nbiz-wizard-label">Service coverage</label>

          <label className="nbiz-wizard-checkbox">
            <input
              type="checkbox"
              checked={form.serves_nationwide}
              onChange={(e) =>
                setField("serves_nationwide", e.target.checked)
              }
              disabled={disabled}
            />
            <span>Serves customers nationwide</span>
          </label>

          {form.serves_nationwide ? (
            <p className="nbiz-wizard-hint">
              Your business will appear for customers across{" "}
              {countries.find((c) => c.id === form.country)?.name ?? "the country"}.
            </p>
          ) : (
            <>
              <p className="nbiz-wizard-hint">
                Pick specific towns/cities where you serve customers.
              </p>
              <ServiceAreaPicker
                countryId={form.country}
                value={form.service_area_ids ?? []}
                onChange={(ids) => setField("service_area_ids", ids)}
                disabled={disabled}
              />
            </>
          )}
        </div>
      )}
    </div>
  );
}


// ── Service areas picker — instant client-side filter + server search ──
function ServiceAreaPicker({
  countryId,
  value = [],
  onChange,
  disabled,
}: {
  countryId: string;
  value: string[];
  onChange: (ids: string[]) => void;
  disabled: boolean;
}) {
  const [query, setQuery] = useState("");
  const [debounced, setDebounced] = useState("");
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement | null>(null);

  // Debounce search input for the server request (250ms).
  useEffect(() => {
    const id = setTimeout(() => setDebounced(query.trim()), 250);
    return () => clearTimeout(id);
  }, [query]);

  // Fetch results — the server search fires on `debounced`,
  // but we also cache a large "browse" list so client-side
  // filtering can narrow it instantly while typing.
  const { data: results = [], isFetching } = useLocalitiesByCountry(
    countryId,
    { search: debounced, limit: debounced ? 50 : 20 },
  );

  // Persistent id → name cache so selected chips keep labels
  // even after the search term changes.
  const [nameCache, setNameCache] = useState<Record<string, string>>({});
  useEffect(() => {
    if (results.length === 0) return;
    setNameCache((prev) => {
      const next = { ...prev };
      let changed = false;
      for (const l of results) {
        if (next[l.id] !== l.name) {
          next[l.id] = l.name;
          changed = true;
        }
      }
      return changed ? next : prev;
    });
  }, [results]);

  // Close dropdown on outside click.
  useEffect(() => {
    if (!open) return;
    const onClick = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, [open]);

  const toggle = (id: string) => {
    if (value.includes(id)) onChange(value.filter((v) => v !== id));
    else onChange([...value, id]);
  };

  const pick = (id: string) => {
    if (!value.includes(id)) onChange([...value, id]);
    setQuery("");
    setDebounced("");
    setOpen(false);
  };

  const selectedChips = value.map((id) => ({
    id,
    name: nameCache[id] ?? "…",
  }));

  // ── Instant client-side filter ───────────────────────────
  // While the user types, narrow the currently-loaded results
  // in the browser — no waiting for the network.
  const q = query.trim().toLowerCase();
  const visible = q
    ? results.filter((l) => l.name.toLowerCase().includes(q))
    : results;

  const showDropdown = open && !disabled;

  return (
    <div className="location-phase__picker" ref={wrapRef}>
      <div className="lp-autocomplete">
        <input
          type="text"
          className="nbiz-wizard-input"
          placeholder="Search towns or cities…"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          disabled={disabled}
          aria-label="Search service areas"
          aria-expanded={showDropdown}
          aria-haspopup="listbox"
          autoComplete="off"
          spellCheck={false}
        />

        {showDropdown && (
          <div className="lp-autocomplete__menu" role="listbox">
            {isFetching && visible.length === 0 && (
              <div className="lp-autocomplete__empty">Searching…</div>
            )}

            {!isFetching && q.length > 0 && visible.length === 0 && (
              <div className="lp-autocomplete__empty">
                No matches for “{query}”.
              </div>
            )}

            {!isFetching && q.length === 0 && visible.length === 0 && (
              <div className="lp-autocomplete__empty">
                Type a town or city name to search.
              </div>
            )}

            {visible.map((l) => {
              const selected = value.includes(l.id);
              return (
                <button
                  key={l.id}
                  type="button"
                  role="option"
                  aria-selected={selected}
                  className={`lp-autocomplete__item${
                    selected ? " is-selected" : ""
                  }`}
                  onClick={() => pick(l.id)}
                  disabled={disabled}
                >
                  <span className="lp-autocomplete__item-name">
                    {l.name}
                  </span>
                  {l.administrative_area_name && (
                    <span className="lp-autocomplete__item-meta">
                      {l.administrative_area_name}
                    </span>
                  )}
                  {selected && (
                    <span className="lp-autocomplete__item-check">✓</span>
                  )}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {selectedChips.length > 0 && (
        <div className="location-phase__selected">
          <span className="location-phase__selected-label">
            Selected ({selectedChips.length}):
          </span>
          <ul className="location-phase__selected-chips">
            {selectedChips.map(({ id, name }) => (
              <li key={id}>
                <button
                  type="button"
                  className="category-select__chip is-selected"
                  onClick={() => toggle(id)}
                  disabled={disabled}
                  title="Remove"
                >
                  {name} ✕
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}