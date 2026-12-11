// src/pages/individual/Profile.tsx
import Currentprofileimg from '../../shared/components/currentprofile/Currentprofileimg'
import Currentuser from '../../shared/components/currentuser/Currentuser'
import Currentprofiledata from '../../shared/components/currentprofile/Currentprofiledata'
import Passwordupdate from '../../shared/components/passwordupdate/Passwordupdate'
import './profile.css'

function Profile() {
  return (
    <section className="dash-page profile-page">
      {/* ── Avatar on top — unchanged ────────────────────── */}
      <div className="profile-avatar-block">
        <Currentprofileimg />
      </div>

      {/* ── Bottom grid — zigzag ──────────────────────────── */}
      <div className="bottom_container_profile">
        <div className="profile-card profile-card--a">
          <Currentuser />
        </div>

        <div className="profile-card profile-card--b">
          <Currentprofiledata />
        </div>

        <div className="profile-card profile-card--c">
          <Passwordupdate />
        </div>
      </div>
    </section>
  )
}

export default Profile