// src/pages/NewBusiness.tsx
import {
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
import { useNavigate } from "react-router-dom";

import { ApiError } from "../../api/businesses";
import { useCreateBusiness } from "../../hooks/useBusinesses";
import BasicsPhase from "../../../../pages/newbusiness/BasicsPhase";
import CategorySelect from "../../../../pages/newbusiness/CategorySelect";
import LocationPhase from "../../../../pages/newbusiness/LocationPhase";
import ContactPhase from "../../../../pages/newbusiness/ContactPhase";
import OnlinePhase from "../../../../pages/newbusiness/OnlinePhase";
import {
  EMPTY_FORM,
  type FieldErrors,
  type FormState,
  type Phase,
} from "../../../../pages/newbusiness/shared";
import {
  normalizeKenyanPhone,
  isValidEmail,
} from "../../../../pages/newbusiness/validators";

import "./newbusiness.css";

const MAX_LOGO_BYTES = 8 * 1024 * 1024;
const ALLOWED_LOGO_TYPES = ["image/png", "image/jpeg", "image/webp"];

const PHASES: { key: Phase; label: string; required: boolean }[] = [
  { key: 1, label: "Basics",         required: true  },
  { key: 2, label: "Categories",     required: true  },
  { key: 3, label: "Location",       required: true  },
  { key: 4, label: "Contact",        required: false },
  { key: 5, label: "Online & images", required: false },
];

const LAST_PHASE: Phase = 5;

function collectFieldErrors(err: unknown): FieldErrors {
  const out: FieldErrors = {};
  if (err instanceof ApiError) {
    const data = err.data as Record<string, string[] | string> | null | undefined;
    if (data) {
      for (const [key, value] of Object.entries(data)) {
        if (Array.isArray(value) && value.length) out[key] = String(value[0]);
        else if (typeof value === "string") out[key] = value;
      }
    }
  }
  return out;
}

function firstError(err: unknown): string {
  const fieldErrors = collectFieldErrors(err);
  const first = Object.values(fieldErrors)[0];
  if (first) return first;
  if (err instanceof ApiError) {
    const d = err.data as { detail?: string; message?: string } | null;
    if (d?.message) return d.message;
    if (d?.detail) return d.detail;
    return `Request failed (${err.status}).`;
  }
  if (err instanceof Error) return err.message;
  return "Something went wrong. Please try again.";
}

export default function NewBusiness() {
  const navigate = useNavigate();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const coverInputRef = useRef<HTMLInputElement>(null);
  const formRef = useRef<HTMLFormElement>(null);

  const [phase, setPhase] = useState<Phase>(1);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);

  // Logo state
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const [logoError, setLogoError] = useState<string | null>(null);

  // Cover image state
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [coverPreview, setCoverPreview] = useState<string | null>(null);
  const [coverError, setCoverError] = useState<string | null>(null);

  const [localErrors, setLocalErrors] = useState<FieldErrors>({});

  const createMutation = useCreateBusiness();

  const serverErrors = useMemo(
    () => collectFieldErrors(createMutation.error),
    [createMutation.error],
  );
  const fieldErrors: FieldErrors = { ...localErrors, ...serverErrors };

  const setField = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (localErrors[key as string]) {
      setLocalErrors((prev) => {
        const copy = { ...prev };
        delete copy[key as string];
        return copy;
      });
    }
  };

  // ── Logo handlers ─────────────────────────────────────────
  const onLogoChange = (e: ChangeEvent<HTMLInputElement>) => {
    setLogoError(null);
    const file = e.target.files?.[0] ?? null;

    if (!file) {
      setLogoFile(null);
      setLogoPreview(null);
      return;
    }
    if (!ALLOWED_LOGO_TYPES.includes(file.type)) {
      setLogoError("Logo must be PNG, JPEG, or WEBP.");
      setLogoFile(null);
      setLogoPreview(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }
    if (file.size > MAX_LOGO_BYTES) {
      setLogoError("Logo is too large. Maximum 8 MB.");
      setLogoFile(null);
      setLogoPreview(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }
    setLogoFile(file);
    setLogoPreview(URL.createObjectURL(file));
  };

  const clearLogo = () => {
    setLogoFile(null);
    if (logoPreview) URL.revokeObjectURL(logoPreview);
    setLogoPreview(null);
    setLogoError(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  // ── Cover handlers ────────────────────────────────────────
  const onCoverChange = (e: ChangeEvent<HTMLInputElement>) => {
    setCoverError(null);
    const file = e.target.files?.[0] ?? null;

    if (!file) {
      setCoverFile(null);
      setCoverPreview(null);
      return;
    }
    if (!ALLOWED_LOGO_TYPES.includes(file.type)) {
      setCoverError("Cover must be PNG, JPEG, or WEBP.");
      setCoverFile(null);
      setCoverPreview(null);
      if (coverInputRef.current) coverInputRef.current.value = "";
      return;
    }
    if (file.size > MAX_LOGO_BYTES) {
      setCoverError("Cover is too large. Maximum 8 MB.");
      setCoverFile(null);
      setCoverPreview(null);
      if (coverInputRef.current) coverInputRef.current.value = "";
      return;
    }
    setCoverFile(file);
    setCoverPreview(URL.createObjectURL(file));
  };

  const clearCover = () => {
    setCoverFile(null);
    if (coverPreview) URL.revokeObjectURL(coverPreview);
    setCoverPreview(null);
    setCoverError(null);
    if (coverInputRef.current) coverInputRef.current.value = "";
  };

  // ── Phase validators ──────────────────────────────────────
  const validateBasics = (): boolean => {
    const errs: FieldErrors = {};
    const name = (form.name ?? "").trim();
    const description = (form.description ?? "").trim();

    if (!name) errs.name = "Business name is required.";
    if (name.length > 0 && name.length < 2) {
      errs.name = "Business name must be at least 2 characters.";
    }
    if (!description) errs.description = "Description is required.";
    if (!form.business_type) errs.business_type = "Business type is required.";

    if (Object.keys(errs).length) {
      setLocalErrors(errs);
      return false;
    }
    setLocalErrors({});
    return true;
  };

  const validateCategories = (): boolean => {
    const errs: FieldErrors = {};
    if (!Array.isArray(form.category_ids) || form.category_ids.length === 0) {
      errs.category_ids = "Select at least one category.";
    }
    if (Object.keys(errs).length) {
      setLocalErrors(errs);
      return false;
    }
    setLocalErrors({});
    return true;
  };

  const validateLocation = (): boolean => {
    const errs: FieldErrors = {};
    if (!form.country) errs.country = "Select a country.";

    const needsLocal =
      form.business_type === "physical" || form.business_type === "hybrid";
    if (needsLocal && !form.administrative_area) {
      errs.administrative_area = "Select an administrative area.";
    }
    if (needsLocal && !form.locality) {
      errs.locality = "Select a locality.";
    }

    const address = (form.physical_address ?? "").trim();
    if (form.business_type === "online" && address) {
      errs.physical_address =
        "Online businesses should not have a physical address.";
    }

    if (Object.keys(errs).length) {
      setLocalErrors(errs);
      return false;
    }
    setLocalErrors({});
    return true;
  };

  const validateContact = (): boolean => {
    const errs: FieldErrors = {};

    const rawPhone = (form.phone_number ?? "").trim();
    if (rawPhone && normalizeKenyanPhone(rawPhone) === null) {
      errs.phone_number =
        "That doesn't look like a Kenyan number — try " +
        "0712345678 or +254712345678.";
    }

    const rawEmail = (form.email ?? "").trim();
    if (rawEmail && !isValidEmail(rawEmail)) {
      errs.email =
        "That email doesn't look right — try something like hello@yourbusiness.com.";
    }

    if (Object.keys(errs).length) {
      setLocalErrors(errs);
      return false;
    }
    setLocalErrors({});
    return true;
  };

  const validateCurrentPhase = (): boolean => {
    if (phase === 1) return validateBasics();
    if (phase === 2) return validateCategories();
    if (phase === 3) return validateLocation();
    if (phase === 4) return validateContact();
    return true;
  };

  const goNext = () => {
    if (createMutation.isPending) return;
    if (!validateCurrentPhase()) return;
    if (phase < LAST_PHASE) setPhase((p) => (p + 1) as Phase);
  };

  const goBack = () => {
    if (createMutation.isPending) return;
    if (phase > 1) {
      setPhase((p) => (p - 1) as Phase);
      return;
    }
    navigate(-1);
  };

  const skipPhase = () => {
    if (createMutation.isPending) return;
    if (phase === 1 || phase === 2 || phase === 3) return;
    if (phase < LAST_PHASE) setPhase((p) => (p + 1) as Phase);
  };

  // ── Final create ──────────────────────────────────────────
  const handleCreate = () => {
    if (createMutation.isPending) return;
    if (phase !== LAST_PHASE) return;

    if (!validateBasics()) { setPhase(1); return; }
    if (!validateCategories()) { setPhase(2); return; }
    if (!validateLocation()) { setPhase(3); return; }
    if (!validateContact()) { setPhase(4); return; }

    const rawPhone = (form.phone_number ?? "").trim();
    const normalisedPhone = rawPhone ? normalizeKenyanPhone(rawPhone) : "";

    createMutation.mutate(
      {
        name: (form.name ?? "").trim(),
        description: (form.description ?? "").trim() || undefined,
        business_type: (form.business_type || "physical") as
          | "online"
          | "physical"
          | "hybrid",
        category_ids: form.category_ids ?? [],
        country: form.country ?? "",
        administrative_area: form.administrative_area || undefined,
        locality: form.locality || undefined,
        physical_address: (form.physical_address ?? "").trim() || undefined,
        serves_nationwide: !!form.serves_nationwide,
        service_areas: form.service_area_ids ?? [],
        phone_number: normalisedPhone || undefined,
        email: (form.email ?? "").trim() || undefined,
        website: (form.website ?? "").trim() || undefined,
        logo: logoFile,
        cover_image: coverFile,
      },
      {
        onSuccess: () => {
          window.location.href = "/account/individual/businesses";
        },
        onError: (err) => {
          const sErrs = collectFieldErrors(err);
          if (sErrs.name || sErrs.description || sErrs.business_type) {
            setPhase(1);
          } else if (sErrs.category_ids) {
            setPhase(2);
          } else if (
            sErrs.country ||
            sErrs.administrative_area ||
            sErrs.locality ||
            sErrs.physical_address
          ) {
            setPhase(3);
          } else if (
            sErrs.phone_number ||
            sErrs.email ||
            sErrs.website
          ) {
            setPhase(4);
          } else if (sErrs.logo || sErrs.cover_image) {
            setPhase(5);
          }
        },
      },
    );
  };

  const onSubmitGuard = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const phaseMeta = PHASES.find((p) => p.key === phase)!;
  const isLastPhase = phase === LAST_PHASE;
  const isFirstPhase = phase === 1;
  const isPending = createMutation.isPending;

  return (
    <div className="nbiz-wizard-page">
      <div className="nbiz-wizard-header">
        <h1 className="nbiz-wizard-title">Create a new business</h1>
        <p className="nbiz-wizard-subtitle">
          One step at a time — tap Next to move forward.
        </p>
      </div>

      <ol className="nbiz-wizard-progress" aria-label="Progress">
        {PHASES.map((p) => {
          const state =
            p.key === phase ? "active" : p.key < phase ? "done" : "upcoming";
          return (
            <li
              key={p.key}
              className={`nbiz-wizard-progress__step nbiz-wizard-progress__step--${state}`}
            >
              <span className="nbiz-wizard-progress__dot">{p.key}</span>
              <span className="nbiz-wizard-progress__label">{p.label}</span>
            </li>
          );
        })}
      </ol>

      {createMutation.isError && (
        <div className="nbiz-wizard-alert nbiz-wizard-alert--error" role="alert">
          {firstError(createMutation.error)}
        </div>
      )}

      <form
        ref={formRef}
        className="nbiz-wizard-form"
        onSubmit={onSubmitGuard}
        noValidate
      >
        <div className="nbiz-wizard-phase-area">
          <div key={phase} className="nbiz-wizard-phase">
            {phase === 1 && (
              <BasicsPhase
                form={form}
                setField={setField}
                fieldErrors={fieldErrors}
                disabled={isPending}
              />
            )}
            {phase === 2 && (
              <CategorySelect
                value={form.category_ids ?? []}
                onChange={(v) => setField("category_ids", v)}
                error={fieldErrors.category_ids}
                disabled={isPending}
              />
            )}
            {phase === 3 && (
              <LocationPhase
                form={form}
                setField={setField}
                fieldErrors={fieldErrors}
                disabled={isPending}
              />
            )}
            {phase === 4 && (
              <ContactPhase
                form={form}
                setField={setField}
                fieldErrors={fieldErrors}
                disabled={isPending}
              />
            )}
            {phase === 5 && (
              <OnlinePhase
                form={form}
                setField={setField}
                fieldErrors={fieldErrors}
                disabled={isPending}
                fileInputRef={fileInputRef}
                logoFile={logoFile}
                logoPreview={logoPreview}
                logoError={logoError}
                onLogoChange={onLogoChange}
                onClearLogo={clearLogo}
                coverInputRef={coverInputRef}
                coverFile={coverFile}
                coverPreview={coverPreview}
                coverError={coverError}
                onCoverChange={onCoverChange}
                onClearCover={clearCover}
              />
            )}
          </div>
        </div>
      </form>

      <div className="nbiz-wizard-actions">
        <button
          type="button"
          className="nbiz-wizard-btn nbiz-wizard-btn--ghost"
          onClick={goBack}
          disabled={isPending}
        >
          {isFirstPhase ? "Cancel" : "Back"}
        </button>

        <div className="nbiz-wizard-actions__right">
          {!isFirstPhase && !isLastPhase && phase !== 2 && phase !== 3 && (
            <button
              type="button"
              className="nbiz-wizard-btn nbiz-wizard-btn--ghost"
              onClick={skipPhase}
              disabled={isPending}
            >
              Skip
            </button>
          )}

          {!isLastPhase ? (
            <button
              type="button"
              className="nbiz-wizard-btn nbiz-wizard-btn--primary"
              onClick={goNext}
              disabled={isPending}
            >
              Next
            </button>
          ) : (
            <button
              type="button"
              className="nbiz-wizard-btn nbiz-wizard-btn--primary"
              onClick={handleCreate}
              disabled={isPending}
            >
              {isPending ? "Creating…" : "Create business"}
            </button>
          )}
        </div>
      </div>

      <p className="nbiz-wizard-phase-hint">
        Step {phase} of {PHASES.length}
        {!phaseMeta.required && " · optional, you can skip this step"}
      </p>
    </div>
  );
}