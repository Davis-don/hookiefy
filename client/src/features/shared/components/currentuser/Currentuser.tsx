// src/pages/Currentuser.tsx
import { useEffect, useMemo, useState, type FormEvent } from 'react'
import Spinner from '../../../../components/Spinner/Spinner'

import { ApiError } from '../../api/currentUser'
import { useCurrentUser, useUpdateUser } from '../../hooks/useCurrentUser'
import './currentuser.css'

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

// ════════════════════════════════════════════════════════
// Component
// ════════════════════════════════════════════════════════

function Currentuser() {
  const { data, isLoading, isError, error, refetch } = useCurrentUser()
  const updateUser = useUpdateUser()

  // ── Form state (first name + last name only) ──────────
  const [form, setForm] = useState({
    first_name: '',
    last_name: '',
  })

  useEffect(() => {
    if (!data) return
    setForm({
      first_name: data.first_name ?? '',
      last_name: data.last_name ?? '',
    })
  }, [data])

  const fieldErrors = useMemo(
    () => collectFieldErrors(updateUser.error),
    [updateUser.error],
  )

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    updateUser.mutate({
      first_name: form.first_name.trim(),
      last_name: form.last_name.trim(),
    })
  }

  // ── Loading shell ──────────────────────────────────────
  if (isLoading) {
    return (
      <div className="cu-page cu-page--center">
        <Spinner />
      </div>
    )
  }

  // ── Error shell ────────────────────────────────────────
  if (isError) {
    return (
      <div className="cu-page">
        <h2 className="cu-title">Couldn’t load your account</h2>
        <p className="cu-error">{firstError(error)}</p>
        <button type="button" className="cu-btn" onClick={() => refetch()}>
          Try again
        </button>
      </div>
    )
  }

  if (!data) {
    return (
      <div className="cu-page">
        <p className="cu-muted">No user data.</p>
      </div>
    )
  }

  // ── UI ─────────────────────────────────────────────────
  return (
    <div className="cu-page">
      <header className="cu-header">
        <h2 className="cu-title">Account details</h2>
        <p className="cu-muted">
          Signed in as <strong>{data.full_name || data.email}</strong>
        </p>
      </header>

      <form className="cu-form" onSubmit={onSubmit} noValidate>
        {updateUser.isError && (
          <div className="cu-alert cu-alert--error" role="alert">
            {firstError(updateUser.error)}
          </div>
        )}

        {updateUser.isSuccess && (
          <div className="cu-alert cu-alert--success" role="status">
            Account updated.
          </div>
        )}

        <div className="cu-field">
          <label htmlFor="cu-first-name" className="cu-label">
            First name
          </label>
          <input
            id="cu-first-name"
            className="cu-input"
            type="text"
            value={form.first_name}
            onChange={(e) =>
              setForm((s) => ({ ...s, first_name: e.target.value }))
            }
            autoComplete="given-name"
            required
          />
          {fieldErrors.first_name && (
            <span className="cu-field-error">{fieldErrors.first_name}</span>
          )}
        </div>

        <div className="cu-field">
          <label htmlFor="cu-last-name" className="cu-label">
            Last name
          </label>
          <input
            id="cu-last-name"
            className="cu-input"
            type="text"
            value={form.last_name}
            onChange={(e) =>
              setForm((s) => ({ ...s, last_name: e.target.value }))
            }
            autoComplete="family-name"
            required
          />
          {fieldErrors.last_name && (
            <span className="cu-field-error">{fieldErrors.last_name}</span>
          )}
        </div>

        {/* Email is read-only — shown for context, not editable here */}
        <div className="cu-field">
          <label htmlFor="cu-email" className="cu-label">
            Email
          </label>
          <input
            id="cu-email"
            className="cu-input"
            type="email"
            value={data.email}
            readOnly
            disabled
            autoComplete="email"
          />
          <span className="cu-hint">
            Email cannot be changed here.
          </span>
        </div>

        <div className="cu-actions">
          <button
            type="submit"
            className="cu-btn"
            disabled={updateUser.isPending}
          >
            {updateUser.isPending ? 'Saving…' : 'Save changes'}
          </button>
        </div>
      </form>
    </div>
  )
}

export default Currentuser