// src/pages/individual/Profile.tsx

import Currentuser from '../../shared/components/currentuser/Currentuser'
import Passwordupdate from '../../shared/components/passwordupdate/Passwordupdate'
import { useCurrentUser } from '../../shared/hooks/useCurrentUser'
import './profile.css'

function CardSkeleton({
  fieldCount = 3,
  hasReadonly = false,
}: {
  fieldCount?: number
  hasReadonly?: boolean
}) {
  return (
    <div className="profile-skeleton-card" aria-hidden="true">
      <div className="profile-skeleton-header">
        <div className="profile-skeleton-line profile-skeleton-line--title" />
        <div className="profile-skeleton-line profile-skeleton-line--subtitle" />
      </div>

      <div className="profile-skeleton-fields">
        {Array.from({ length: fieldCount }).map((_, i) => (
          <div key={i} className="profile-skeleton-field">
            <div className="profile-skeleton-line profile-skeleton-line--label" />
            <div className="profile-skeleton-line profile-skeleton-line--input" />
          </div>
        ))}

        {hasReadonly && (
          <div className="profile-skeleton-field">
            <div className="profile-skeleton-line profile-skeleton-line--label" />
            <div className="profile-skeleton-line profile-skeleton-line--input" />
          </div>
        )}
      </div>

      <div className="profile-skeleton-actions">
        <div className="profile-skeleton-line profile-skeleton-line--button" />
      </div>
    </div>
  )
}

function Profile() {
  // Same query Currentuser uses — one source of truth for
  // "is the data ready?". No context, no toggling.
  const { data, isLoading } = useCurrentUser()

  const ready = !isLoading && !!data

  return (
    <section className="dash-page profile-page">
      <div className="bottom_container_profile">
        <div className="profile-card profile-card--a">
          {ready ? (
            <Currentuser />
          ) : (
            <CardSkeleton fieldCount={2} hasReadonly />
          )}
        </div>

        <div className="profile-card profile-card--c">
          {ready ? (
            <Passwordupdate />
          ) : (
            <CardSkeleton fieldCount={3} />
          )}
        </div>
      </div>
    </section>
  )
}

export default Profile