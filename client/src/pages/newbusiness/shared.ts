// src/pages/newbusiness/shared.ts

// ── Phase identifier ─────────────────────────────────────
export type Phase = 1 | 2 | 3 | 4 | 5

// ── Business type ────────────────────────────────────────
export type BusinessType = 'physical' | 'online' | 'hybrid'

// ── Full wizard form state ───────────────────────────────
export type FormState = {
  // Basics
  name: string
  description: string
  business_type: BusinessType | ''

  // Categories (M2M)
  category_ids: string[]

  // Location
  country: string
  administrative_area: string
  locality: string
  physical_address: string
  serves_nationwide: boolean
  service_area_ids: string[]

  // Contact
  phone_number: string
  email: string
  website: string
}

// ── Field-level error map ────────────────────────────────
export type FieldErrors = Record<string, string>

// ── Empty initial form ───────────────────────────────────
export const EMPTY_FORM: FormState = {
  name: '',
  description: '',
  business_type: '',

  category_ids: [],

  country: '',
  administrative_area: '',
  locality: '',
  physical_address: '',
  serves_nationwide: false,
  service_area_ids: [],

  phone_number: '',
  email: '',
  website: '',
}

// ── Props shared by every phase component ────────────────
export type PhaseProps = {
  form: FormState
  setField: <K extends keyof FormState>(key: K, value: FormState[K]) => void
  fieldErrors: FieldErrors
  disabled: boolean
}

// ── Props for the Online & logo phase ────────────────────
export type OnlinePhaseProps = PhaseProps & {
  // Logo
  fileInputRef: React.RefObject<HTMLInputElement | null>
  logoFile: File | null
  logoPreview: string | null
  logoError: string | null
  onLogoChange: (e: React.ChangeEvent<HTMLInputElement>) => void
  onClearLogo: () => void

  // Cover image
  coverInputRef: React.RefObject<HTMLInputElement | null>
  coverFile: File | null
  coverPreview: string | null
  coverError: string | null
  onCoverChange: (e: React.ChangeEvent<HTMLInputElement>) => void
  onClearCover: () => void
}