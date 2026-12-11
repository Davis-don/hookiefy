// src/pages/Currentprofileimg.tsx
import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
} from 'react'

import { ApiError } from '../../api/currentProfile'
import {
  useCurrentProfile,
  useDeleteProfileImage,
  useUploadProfileImage,
} from '../../hooks/useCurrentProfile'
import './currentprofileimg.css'
import Spinner from '../../../../components/Spinner/Spinner'

// ════════════════════════════════════════════════════════
// Helpers
// ════════════════════════════════════════════════════════

const MAX_BYTES = 8 * 1024 * 1024
const ACCEPT = 'image/png,image/jpeg,image/webp'

function firstError(err: unknown): string {
  if (err instanceof ApiError) {
    const data = err.data as { detail?: string } | null | undefined
    if (data?.detail) return data.detail
    const fieldErrors = err.data as Record<string, unknown> | null | undefined
    if (fieldErrors) {
      for (const v of Object.values(fieldErrors)) {
        if (Array.isArray(v) && v.length) return String(v[0])
        if (typeof v === 'string') return v
      }
    }
    return `Request failed (${err.status}).`
  }
  if (err instanceof Error) return err.message
  return 'Something went wrong. Please try again.'
}

function initialsFrom(fullName?: string | null, email?: string | null): string {
  const name = (fullName || '').trim()
  if (name) {
    const parts = name.split(/\s+/)
    const first = parts[0]?.[0] ?? ''
    const last = parts.length > 1 ? parts[parts.length - 1][0] : ''
    return (first + last).toUpperCase() || '?'
  }
  if (email) return email[0]?.toUpperCase() ?? '?'
  return '?'
}

// ════════════════════════════════════════════════════════
// Component
// ════════════════════════════════════════════════════════

function Currentprofileimg() {
  const { data, isLoading, isError, error, refetch } = useCurrentProfile()

  const uploadMut = useUploadProfileImage()
  const deleteMut = useDeleteProfileImage()

  const inputRef = useRef<HTMLInputElement | null>(null)

  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [clientError, setClientError] = useState<string | null>(null)
  const [overlayOpen, setOverlayOpen] = useState(false)
  const [confirmRemove, setConfirmRemove] = useState(false)

  // Clean up preview object URLs.
  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl)
    }
  }, [previewUrl])

  // Close overlay when clicking anywhere else.
  useEffect(() => {
    if (!overlayOpen) return
    const onDown = (e: MouseEvent) => {
      const target = e.target as HTMLElement
      if (!target.closest('.cpi-avatar-interactive')) {
        setOverlayOpen(false)
      }
    }
    document.addEventListener('mousedown', onDown)
    return () => document.removeEventListener('mousedown', onDown)
  }, [overlayOpen])

  const openPicker = () => {
    setClientError(null)
    setOverlayOpen(false)
    inputRef.current?.click()
  }

  const onChange = (e: ChangeEvent<HTMLInputElement>) => {
    setClientError(null)
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return

    if (file.size > MAX_BYTES) {
      setClientError('Image is too large. Maximum size is 8 MB.')
      return
    }
    const allowed = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp']
    if (!allowed.includes(file.type)) {
      setClientError('Please choose a PNG, JPEG or WEBP image.')
      return
    }

    if (previewUrl) URL.revokeObjectURL(previewUrl)
    setPreviewUrl(URL.createObjectURL(file))

    uploadMut.mutate(file, {
      onSettled: () => {
        if (previewUrl) URL.revokeObjectURL(previewUrl)
        setPreviewUrl(null)
      },
    })
  }

  const askRemove = () => {
    setOverlayOpen(false)
    setConfirmRemove(true)
  }

  const doRemove = () => {
    setClientError(null)
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl)
      setPreviewUrl(null)
    }
    setConfirmRemove(false)
    deleteMut.mutate()
  }

  // ── Loading shell ──────────────────────────────────────
  if (isLoading) {
    return (
      <div className="cpi-page cpi-page--center">
        <Spinner />
      </div>
    )
  }

  // ── Error shell ────────────────────────────────────────
  if (isError) {
    return (
      <div className="cpi-page">
        <h2 className="cpi-title">Couldn’t load your profile</h2>
        <p className="cpi-error">{firstError(error)}</p>
        <button type="button" className="cpi-btn" onClick={() => refetch()}>
          Try again
        </button>
      </div>
    )
  }

  if (!data) {
    return (
      <div className="cpi-page">
        <p className="cpi-muted">No profile data.</p>
      </div>
    )
  }

  const displayUrl = previewUrl || data.profile_image_url
  const initials = initialsFrom(null, null)
  const hasImage = Boolean(displayUrl)

  const busy = uploadMut.isPending || deleteMut.isPending

  const mutationError = uploadMut.error ?? deleteMut.error
  const errorText: string | null =
    clientError ?? (mutationError ? firstError(mutationError) : null)
  const successText: string | null =
    !busy && (uploadMut.isSuccess || deleteMut.isSuccess)
      ? uploadMut.isSuccess
        ? 'Profile picture updated.'
        : 'Profile picture removed.'
      : null

  return (
    <div className="cpi-page">
      <h2 className="cpi-title">Profile picture</h2>
      <p className="cpi-muted">
        Square images work best. PNG, JPEG or WEBP. Max 8 MB.
      </p>

      <div className="cpi-avatar-wrap">
        <div className="cpi-avatar-interactive">
          <button
            type="button"
            className={`cpi-avatar${overlayOpen ? ' is-open' : ''}`}
            onClick={() => !busy && setOverlayOpen((v) => !v)}
            disabled={busy}
            aria-label={hasImage ? 'Change or remove picture' : 'Add picture'}
            aria-haspopup="menu"
            aria-expanded={overlayOpen}
          >
            {displayUrl ? (
              <img
                src={displayUrl}
                alt="Profile"
                className="cpi-avatar-img"
                onError={(e) => {
                  ;(e.currentTarget as HTMLImageElement).style.display = 'none'
                }}
              />
            ) : (
              <span className="cpi-avatar-initials">{initials}</span>
            )}

            {busy && (
              <span className="cpi-avatar-overlay">
                <Spinner />
              </span>
            )}

            {/* Hover hint on desktop when idle + has image */}
            {!busy && hasImage && !overlayOpen && (
              <span className="cpi-avatar-hover-hint">Tap to change</span>
            )}

            {/* Menu */}
            {overlayOpen && !busy && (
              <span
                className="cpi-avatar-menu"
                role="menu"
                onClick={(e) => e.stopPropagation()}
              >
                <span
                  className="cpi-avatar-menu-item"
                  role="menuitem"
                  onClick={openPicker}
                >
                  Change picture
                </span>
                {hasImage && (
                  <span
                    className="cpi-avatar-menu-item cpi-avatar-menu-item--danger"
                    role="menuitem"
                    onClick={askRemove}
                  >
                    Remove picture
                  </span>
                )}
              </span>
            )}
          </button>

          {/* + badge — only when there is no image and no menu open */}
          {!hasImage && !busy && !overlayOpen && (
            <span className="cpi-avatar-plus" aria-hidden="true">
              +
            </span>
          )}
        </div>

        <input
          ref={inputRef}
          type="file"
          accept={ACCEPT}
          onChange={onChange}
          className="cpi-file-input"
          aria-hidden="true"
          tabIndex={-1}
        />
      </div>

      {/* ── Feedback ──────────────────────────────────── */}
      {errorText && (
        <div className="cpi-alert cpi-alert--error" role="alert">
          {errorText}
        </div>
      )}

      {successText && (
        <div className="cpi-alert cpi-alert--success" role="status">
          {successText}
        </div>
      )}

      {/* ── Confirm remove modal ──────────────────────── */}
      {confirmRemove && (
        <div
          className="cpi-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="cpi-modal-title"
          onClick={() => setConfirmRemove(false)}
        >
          <div
            className="cpi-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 id="cpi-modal-title" className="cpi-modal-title">
              Remove profile picture?
            </h3>
            <p className="cpi-modal-text">
              This will remove your current picture. You can always upload
              a new one.
            </p>
            <div className="cpi-modal-actions">
              <button
                type="button"
                className="cpi-btn cpi-btn--ghost"
                onClick={() => setConfirmRemove(false)}
                disabled={busy}
              >
                Cancel
              </button>
              <button
                type="button"
                className="cpi-btn cpi-btn--danger-solid"
                onClick={doRemove}
                disabled={busy}
              >
                Remove
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Currentprofileimg