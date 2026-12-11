// src/pages/Currentprofiledata.tsx
import { useEffect, useMemo, useState, type FormEvent } from 'react'

import { ApiError } from '../../api/currentProfile'
import {
  useCurrentProfile,
  useUpdateProfile,
} from '../../hooks/useCurrentProfile'
import Spinner from '../../../../components/Spinner/Spinner'
import './currentprofiledata.css'

// ════════════════════════════════════════════════════════
// Helpers
// ════════════════════════════════════════════════════════

type FieldErrors = Record<string, string>

function collectFieldErrors(err: unknown): FieldErrors {
  const out: FieldErrors = {}
  if (err instanceof ApiError) {
    const data = err.data as
      | Record<string, string[] | string>
      | null
      | undefined
    if (data) {
      for (const [key, value] of Object.entries(data)) {
        if (Array.isArray(value) && value.length) out[key] = String(value[0])
        else if (typeof value === 'string') out[key] = value
      }
    }
  }
  return out
}

function firstError(err: unknown): string {
  const fieldErrors = collectFieldErrors(err)
  const first = Object.values(fieldErrors)[0]
  if (first) return first
  if (err instanceof ApiError) {
    const detail = (err.data as { detail?: string } | null)?.detail
    if (detail) return detail
    return `Request failed (${err.status}).`
  }
  if (err instanceof Error) return err.message
  return 'Something went wrong. Please try again.'
}

const BIO_MAX = 2000
const LOCATION_MAX = 255
const PHONE_PLACEHOLDER = '07XXXXXXXX or +2547XXXXXXXX'

// ════════════════════════════════════════════════════════
// Component
// ════════════════════════════════════════════════════════

function Currentprofiledata() {
  const { data, isLoading, isError, error, refetch } = useCurrentProfile()
  const updateProfile = useUpdateProfile()

  // ── Form state ────────────────────────────────────────
  const [form, setForm] = useState({
    phone_number: '',
    bio: '',
    location: '',
  })

  useEffect(() => {
    if (!data) return
    setForm({
      phone_number: data.phone_number ?? '',
      bio: data.bio ?? '',
      location: data.location ?? '',
    })
  }, [data])

  const fieldErrors = useMemo(
    () => collectFieldErrors(updateProfile.error),
    [updateProfile.error],
  )

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    updateProfile.mutate({
      phone_number: form.phone_number.trim() || null,
      bio: form.bio.trim() || null,
      location: form.location.trim() || null,
    })
  }

  // ── Loading shell ─────────────────────────────────────
  if (isLoading) {
    return (
      <div className="cpd-page cpd-page--center">
        <Spinner />
      </div>
    )
  }

  // ── Error shell ───────────────────────────────────────
  if (isError) {
    return (
      <div className="cpd-page">
        <h2 className="cpd-title">Couldn’t load your profile</h2>
        <p className="cpd-error">{firstError(error)}</p>
        <button type="button" className="cpd-btn" onClick={() => refetch()}>
          Try again
        </button>
      </div>
    )
  }

  if (!data) {
    return (
      <div className="cpd-page">
        <p className="cpd-muted">No profile data.</p>
      </div>
    )
  }

  // ── UI ────────────────────────────────────────────────
  return (
    <div className="cpd-page">
      <header className="cpd-header">
        <h2 className="cpd-title">Profile details</h2>
        <p className="cpd-muted">
          Update how others see you.
        </p>
      </header>

      <form className="cpd-form" onSubmit={onSubmit} noValidate>
        {updateProfile.isError && (
          <div className="cpd-alert cpd-alert--error" role="alert">
            {firstError(updateProfile.error)}
          </div>
        )}

        {updateProfile.isSuccess && (
          <div className="cpd-alert cpd-alert--success" role="status">
            Profile updated.
          </div>
        )}

        {/* ── Phone ──────────────────────────────────── */}
        <div className="cpd-field">
          <label htmlFor="cpd-phone" className="cpd-label">
            Phone number
          </label>
          <input
            id="cpd-phone"
            className="cpd-input"
            type="tel"
            value={form.phone_number}
            onChange={(e) =>
              setForm((s) => ({ ...s, phone_number: e.target.value }))
            }
            autoComplete="tel"
            placeholder={PHONE_PLACEHOLDER}
          />
          <span className="cpd-hint">
            Kenyan number. We'll normalise it to +254.
          </span>
          {fieldErrors.phone_number && (
            <span className="cpd-field-error">
              {fieldErrors.phone_number}
            </span>
          )}
        </div>

        {/* ── Location ───────────────────────────────── */}
        <div className="cpd-field">
          <label htmlFor="cpd-location" className="cpd-label">
            Location
          </label>
          <input
            id="cpd-location"
            className="cpd-input"
            type="text"
            value={form.location}
            onChange={(e) =>
              setForm((s) => ({ ...s, location: e.target.value }))
            }
            autoComplete="address-level2"
            maxLength={LOCATION_MAX}
            placeholder="Nairobi, Kenya"
          />
          <span className="cpd-hint">
            {form.location.length}/{LOCATION_MAX}
          </span>
          {fieldErrors.location && (
            <span className="cpd-field-error">{fieldErrors.location}</span>
          )}
        </div>

        {/* ── Bio ────────────────────────────────────── */}
        <div className="cpd-field">
          <label htmlFor="cpd-bio" className="cpd-label">
            Bio
          </label>
          <textarea
            id="cpd-bio"
            className="cpd-input cpd-textarea"
            value={form.bio}
            onChange={(e) =>
              setForm((s) => ({ ...s, bio: e.target.value }))
            }
            rows={5}
            maxLength={BIO_MAX}
            placeholder="Tell people a bit about yourself…"
          />
          <span className="cpd-hint">
            {form.bio.length}/{BIO_MAX}
          </span>
          {fieldErrors.bio && (
            <span className="cpd-field-error">{fieldErrors.bio}</span>
          )}
        </div>

        <div className="cpd-actions">
          <button
            type="submit"
            className="cpd-btn"
            disabled={updateProfile.isPending}
          >
            {updateProfile.isPending ? <Spinner /> : 'Save changes'}
          </button>
        </div>
      </form>
    </div>
  )
}

export default Currentprofiledata