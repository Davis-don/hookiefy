// src/pages/NewBusiness.tsx
import { useMemo, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";

import { ApiError } from "../../api/businesses";
import { useCreateBusiness } from "../../hooks/useBusinesses";
import BusinessStarter from "../../../../pages/newbusiness/BusinessStarter";
import BasicsPhase from "../../../../pages/newbusiness/BasicsPhase";
import ContactPhase from "../../../../pages/newbusiness/ContactPhase";
import OnlinePhase from "../../../../pages/newbusiness/OnlinePhase";
import {
  EMPTY_FORM,
  type FieldErrors,
  type FormState,
  type Phase,
} from "../../../../pages/newbusiness/shared";

import "./newbusiness.css";

// ── Constants ──────────────────────────────────────────────
const MAX_LOGO_BYTES = 8 * 1024 * 1024;
const ALLOWED_LOGO_TYPES = ["image/png", "image/jpeg", "image/webp"];

const PHASES: { key: Phase; label: string; required: boolean }[] = [
  { key: 1, label: "Basics",        required: true  },
  { key: 2, label: "Contact",       required: false },
  { key: 3, label: "Online & logo", required: false },
];

// ── Helpers ────────────────────────────────────────────────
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

// ── Page ───────────────────────────────────────────────────
export default function NewBusiness() {
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [screen, setScreen] = useState<"intro" | "wizard">("intro");
  const [phase, setPhase] = useState<Phase>(1);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const [logoError, setLogoError] = useState<string | null>(null);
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

  // ── Intro → wizard ────────────────────────────────────
  const handleStart = () => {
    setScreen("wizard");
  };

  // ── Logo handling ──────────────────────────────────────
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

  // ── Validation ─────────────────────────────────────────
  const validateBasics = (): boolean => {
    const errs: FieldErrors = {};
    if (!form.name.trim()) errs.name = "Business name is required.";
    if (form.name.trim().length > 0 && form.name.trim().length < 2) {
      errs.name = "Business name must be at least 2 characters.";
    }
    if (!form.category) errs.category = "Please choose a category.";
    if (Object.keys(errs).length) {
      setLocalErrors(errs);
      return false;
    }
    setLocalErrors({});
    return true;
  };

  // ── Navigation ─────────────────────────────────────────
  const goNext = () => {
    if (phase === 1 && !validateBasics()) return;
    if (phase < 3) setPhase((p) => (p + 1) as Phase);
  };

  const goBack = () => {
    if (phase > 1) {
      setPhase((p) => (p - 1) as Phase);
      return;
    }
    setScreen("intro");
    setPhase(1);
    setLocalErrors({});
    setForm(EMPTY_FORM);
    clearLogo();
  };

  const skipPhase = () => {
    if (phase === 1) return;
    if (phase < 3) setPhase((p) => (p + 1) as Phase);
  };

  // ── Final submit ───────────────────────────────────────
  const onFinalSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!validateBasics()) {
      setPhase(1);
      return;
    }

    createMutation.mutate(
      {
        name: form.name,
        description: form.description || undefined,
        category: form.category,
        location: form.location || undefined,
        address: form.address || undefined,
        phone_number: form.phone_number || undefined,
        email: form.email || undefined,
        website: form.website || undefined,
        logo: logoFile,
      },
      {
        onSuccess: (data) => {
          navigate(`/businesses/${data.business.id}`, {
            state: { justCreated: true },
          });
        },
        onError: (err) => {
          const serverErrs = collectFieldErrors(err);
          if (serverErrs.name || serverErrs.category || serverErrs.description) {
            setPhase(1);
          } else if (
            serverErrs.location ||
            serverErrs.address ||
            serverErrs.phone_number ||
            serverErrs.email
          ) {
            setPhase(2);
          } else if (serverErrs.website || serverErrs.logo) {
            setPhase(3);
          }
        },
      },
    );
  };

  // ── Render: intro ──────────────────────────────────────
  if (screen === "intro") {
    return (
      <div
        onClick={handleStart}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            handleStart();
          }
        }}
        role="button"
        tabIndex={0}
        style={{ cursor: "pointer", outline: "none" }}
        aria-label="Get started creating a business"
      >
        <BusinessStarter />
      </div>
    );
  }

  // ── Render: wizard ─────────────────────────────────────
  const phaseMeta = PHASES.find((p) => p.key === phase)!;
  const isLastPhase = phase === 3;
  const isFirstPhase = phase === 1;

  return (
    <div className="nbiz-wizard-page">
      <div className="nbiz-wizard-header">
        <h1 className="nbiz-wizard-title">Create a new business</h1>
        <p className="nbiz-wizard-subtitle">
          Fill in the basics — you can add contact details and online links as
          you go, or skip them for now.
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
        <div
          className="nbiz-wizard-alert nbiz-wizard-alert--error"
          role="alert"
        >
          {firstError(createMutation.error)}
        </div>
      )}

      <form className="nbiz-wizard-form" onSubmit={onFinalSubmit} noValidate>
        <div className="nbiz-wizard-grid">
          {phase === 1 && (
            <BasicsPhase
              form={form}
              setField={setField}
              fieldErrors={fieldErrors}
              disabled={createMutation.isPending}
            />
          )}
          {phase === 2 && (
            <ContactPhase
              form={form}
              setField={setField}
              fieldErrors={fieldErrors}
              disabled={createMutation.isPending}
            />
          )}
          {phase === 3 && (
            <OnlinePhase
              form={form}
              setField={setField}
              fieldErrors={fieldErrors}
              disabled={createMutation.isPending}
              fileInputRef={fileInputRef}
              logoFile={logoFile}
              logoPreview={logoPreview}
              logoError={logoError}
              onLogoChange={onLogoChange}
              onClearLogo={clearLogo}
            />
          )}
        </div>

        <div className="nbiz-wizard-actions">
          <button
            type="button"
            className="nbiz-wizard-btn nbiz-wizard-btn--ghost"
            onClick={goBack}
            disabled={createMutation.isPending}
          >
            {isFirstPhase ? "Cancel" : "Back"}
          </button>

          <div className="nbiz-wizard-actions__right">
            {!isFirstPhase && !isLastPhase && (
              <button
                type="button"
                className="nbiz-wizard-btn nbiz-wizard-btn--ghost"
                onClick={skipPhase}
                disabled={createMutation.isPending}
              >
                Skip
              </button>
            )}

            {!isLastPhase ? (
              <button
                type="button"
                className="nbiz-wizard-btn nbiz-wizard-btn--primary"
                onClick={goNext}
                disabled={createMutation.isPending}
              >
                Next
              </button>
            ) : (
              <button
                type="submit"
                className="nbiz-wizard-btn nbiz-wizard-btn--primary"
                disabled={createMutation.isPending}
              >
                {createMutation.isPending ? "Creating…" : "Create business"}
              </button>
            )}
          </div>
        </div>

        <p className="nbiz-wizard-phase-hint">
          Step {phase} of {PHASES.length}
          {!phaseMeta.required && " · optional, you can skip this step"}
        </p>
      </form>
    </div>
  );
}