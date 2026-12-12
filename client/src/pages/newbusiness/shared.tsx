// src/pages/NewBusiness/shared.tsx
import type { ChangeEvent, RefObject } from "react";

export type FieldErrors = Record<string, string>;

/** Phases of the create-business wizard. */
export type Phase = 1 | 2 | 3 | 4;

export type FormState = {
  name: string;
  description: string;
  category: string;

  location: string;
  address: string;
  phone_number: string;
  email: string;

  website: string;
};

export const EMPTY_FORM: FormState = {
  name: "",
  description: "",
  category: "",
  location: "",
  address: "",
  phone_number: "",
  email: "",
  website: "",
};

export type PhaseProps = {
  form: FormState;
  setField: <K extends keyof FormState>(key: K, value: FormState[K]) => void;
  fieldErrors: FieldErrors;
  disabled: boolean;
};

export type OnlinePhaseProps = PhaseProps & {
  fileInputRef: RefObject<HTMLInputElement | null>;
  logoFile: File | null;
  logoPreview: string | null;
  logoError: string | null;
  onLogoChange: (e: ChangeEvent<HTMLInputElement>) => void;
  onClearLogo: () => void;
};