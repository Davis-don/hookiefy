// src/components/ProfileAvatar/ProfileAvatar.tsx
//
// Self-contained circular avatar.
// Fetches its own data:
//   - image URL from useCurrentProfile()
//   - initials fallback from useCurrentUser()
// Renders a <button> so callers control what happens on click.

import { useCurrentProfile } from '../../features/shared/hooks/useCurrentProfile'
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
// Helpers
// ════════════════════════════════════════════════════════

function initialsFrom(
  first?: string | null,
  last?: string | null,
  email?: string | null,
): string {
  const f = (first ?? '').trim()
  const l = (last ?? '').trim()
  if (f || l) {
    return ((f[0] ?? '') + (l[0] ?? '')).toUpperCase() || '?'
  }
  if (email) return email[0]?.toUpperCase() ?? '?'
  return '?'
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
  const { data: user } = useCurrentUser()
  const { data: profile } = useCurrentProfile()

  const initials = initialsFrom(
    user?.first_name,
    user?.last_name,
    user?.email,
  )

  const imageUrl = profile?.profile_image_url ?? null

  const styleVars = {
    '--pa-size': `${size}px`,
    '--pa-font': `${Math.round(size * 0.36)}px`,
  } as React.CSSProperties

  const inner = imageUrl ? (
    <img
      src={imageUrl}
      alt=""
      className="pa-img"
      onError={(e) => {
        ;(e.currentTarget as HTMLImageElement).style.display = 'none'
      }}
    />
  ) : (
    <span className="pa-initials">{initials}</span>
  )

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
        {inner}
      </button>
    )
  }

  return (
    <div className={baseClass} style={styleVars} aria-hidden="true">
      {inner}
    </div>
  )
}

export default ProfileAvatar