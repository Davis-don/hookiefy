// src/components/ProfileAvatar/ProfileAvatar.tsx
//
// Self-contained circular avatar.
// Renders a user icon — profile image fetching has been removed
// because the profile-image feature no longer exists.
// Renders a <button> so callers control what happens on click.

import { useCurrentUser } from '../../hooks/useCurrentUser'
import './ProfileAvatar.css'

// ════════════════════════════════════════════════════════
// Types
// ════════════════════════════════════════════════════════

type ProfileAvatarProps = {
  /** Pixel size. Default 44. */
  size?: number
  /** Optional click handler. If omitted, renders as a <div>. */
  onClick?: () => void
  /** aria-label for the button variant. */
  ariaLabel?: string
  /** Optional title tooltip. */
  title?: string
  /** Extra class for caller-specific tweaks. */
  className?: string
}

// ════════════════════════════════════════════════════════
// User icon
// ════════════════════════════════════════════════════════

function UserIcon() {
  return (
    <svg
      className="pa-icon"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="8" r="4" />
      <path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" />
    </svg>
  )
}

// ════════════════════════════════════════════════════════
// Component
// ════════════════════════════════════════════════════════

function ProfileAvatar({
  size = 44,
  onClick,
  ariaLabel = 'Account',
  title,
  className,
}: ProfileAvatarProps) {
  // Keeps the hook mounted so callers that rely on the
  // user query cache still trigger a fetch if not already fetched.
  useCurrentUser()

  const styleVars = {
    '--pa-size': `${size}px`,
    '--pa-font': `${Math.round(size * 0.36)}px`,
  } as React.CSSProperties

  const baseClass = `pa-root${className ? ` ${className}` : ''}`

  if (onClick) {
    return (
      <button
        type="button"
        className={baseClass}
        style={styleVars}
        onClick={onClick}
        aria-label={ariaLabel}
        title={title ?? ariaLabel}
      >
        <UserIcon />
      </button>
    )
  }

  return (
    <div className={baseClass} style={styleVars} aria-hidden="true">
      <UserIcon />
    </div>
  )
}

export default ProfileAvatar