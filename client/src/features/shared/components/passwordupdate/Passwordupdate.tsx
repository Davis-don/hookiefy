// src/pages/Passwordupdate.tsx
import { useMemo, useState, type FormEvent } from 'react'

import { ApiError } from '../../api/password'
import { useUpdatePassword } from '../../hooks/useUpdatePassword'
import Spinner from '../../../../components/Spinner/Spinner'
import './passwordupdate.css'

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

const EMPTY_FORM = {
  old_password: '',
  new_password: '',
  new_password2: '',
}

// ════════════════════════════════════════════════════════
// Component
// ════════════════════════════════════════════════════════

function Passwordupdate() {
  const updatePassword = useUpdatePassword()

  const [form, setForm] = useState({ ...EMPTY_FORM })
  const [showPasswords, setShowPasswords] = useState(false)

  const fieldErrors = useMemo(
    () => collectFieldErrors(updatePassword.error),
    [updatePassword.error],
  )

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    updatePassword.mutate(
      {
        old_password: form.old_password,
        new_password: form.new_password,
        new_password2: form.new_password2,
      },
      {
        onSuccess: () => {
          setForm({ ...EMPTY_FORM })
        },
      },
    )
  }

  // Client-side hints — do NOT block submission; the server is the source of truth.
  const mismatch =
    form.new_password.length > 0 &&
    form.new_password2.length > 0 &&
    form.new_password !== form.new_password2

  const sameAsOld =
    form.old_password.length > 0 &&
    form.new_password.length > 0 &&
    form.old_password === form.new_password

  const busy = updatePassword.isPending

  return (
    <div className="cpu-page">
      <header className="cpu-header">
        <h2 className="cpu-title">Change password</h2>
        <p className="cpu-muted">
          Use at least 8 characters with uppercase, lowercase, a number,
          and a special character.
        </p>
      </header>

      <form className="cpu-form" onSubmit={onSubmit} noValidate>
        {updatePassword.isError && (
          <div className="cpu-alert cpu-alert--error" role="alert">
            {firstError(updatePassword.error)}
          </div>
        )}

        {updatePassword.isSuccess && (
          <div className="cpu-alert cpu-alert--success" role="status">
            Password updated successfully.
          </div>
        )}

        {/* ── Current password ───────────────────────── */}
        <div className="cpu-field">
          <label htmlFor="cpu-old" className="cpu-label">
            Current password
          </label>
          <input
            id="cpu-old"
            className="cpu-input"
            type={showPasswords ? 'text' : 'password'}
            value={form.old_password}
            onChange={(e) =>
              setForm((s) => ({ ...s, old_password: e.target.value }))
            }
            autoComplete="current-password"
            required
          />
          {fieldErrors.old_password && (
            <span className="cpu-field-error">
              {fieldErrors.old_password}
            </span>
          )}
        </div>

        {/* ── New password ───────────────────────────── */}
        <div className="cpu-field">
          <label htmlFor="cpu-new" className="cpu-label">
            New password
          </label>
          <input
            id="cpu-new"
            className="cpu-input"
            type={showPasswords ? 'text' : 'password'}
            value={form.new_password}
            onChange={(e) =>
              setForm((s) => ({ ...s, new_password: e.target.value }))
            }
            autoComplete="new-password"
            required
          />
          {sameAsOld && (
            <span className="cpu-hint cpu-hint--warn">
              New password must be different from the current one.
            </span>
          )}
          {fieldErrors.new_password && (
            <span className="cpu-field-error">
              {fieldErrors.new_password}
            </span>
          )}
        </div>

        {/* ── Confirm new password ───────────────────── */}
        <div className="cpu-field">
          <label htmlFor="cpu-new2" className="cpu-label">
            Confirm new password
          </label>
          <input
            id="cpu-new2"
            className="cpu-input"
            type={showPasswords ? 'text' : 'password'}
            value={form.new_password2}
            onChange={(e) =>
              setForm((s) => ({ ...s, new_password2: e.target.value }))
            }
            autoComplete="new-password"
            required
          />
          {mismatch && (
            <span className="cpu-hint cpu-hint--warn">
              Passwords do not match.
            </span>
          )}
          {fieldErrors.new_password2 && (
            <span className="cpu-field-error">
              {fieldErrors.new_password2}
            </span>
          )}
        </div>

        {/* ── Show passwords toggle ──────────────────── */}
        <label className="cpu-toggle">
          <input
            type="checkbox"
            checked={showPasswords}
            onChange={(e) => setShowPasswords(e.target.checked)}
          />
          Show passwords
        </label>

        <div className="cpu-actions">
          <button
            type="submit"
            className="cpu-btn"
            disabled={busy}
          >
            {busy ? <Spinner /> : 'Update password'}
          </button>
        </div>
      </form>
    </div>
  )
}

export default Passwordupdate