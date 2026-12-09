import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import './join.css'

function Join() {
  const navigate = useNavigate()
  const [showPassword, setShowPassword] = useState(false)

  return (
    <div className="overall-join-page">
      {/* ================================
          HEADER — brand only
          ================================ */}
      <div className="header-join-container">
        <h1 onClick={() => navigate('/')}>Youpata</h1>
      </div>

      {/* ================================
          MAIN FORM AREA
          ================================ */}
      <div className="join-form-container">
        <div className="actual-form-container-join">
          <h2 className="join-heading">Join Youpata now — it&apos;s free!</h2>

          <div className="form_itself_join">
            {/* Email */}
            <div className="join-field">
              <label htmlFor="join-email">Email</label>
              <input
                id="join-email"
                type="email"
                placeholder="Email"
                autoComplete="email"
              />
            </div>

            {/* Password */}
            <div className="join-field">
              <label htmlFor="join-password">Password</label>
              <div className="join-password-wrap">
                <input
                  id="join-password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Password"
                  autoComplete="new-password"
                />
                <button
                  type="button"
                  className="join-show-toggle"
                  onClick={() => setShowPassword((s) => !s)}
                >
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>
            </div>

            {/* Remember me */}
            <label className="join-remember">
              <input type="checkbox" />
              <span>Remember me</span>
            </label>

            {/* Legal */}
            <p className="join-legal">
              By clicking Agree &amp; Join or Continue, you agree to Youpata&apos;s{' '}
              <a href="/terms">User Agreement</a>,{' '}
              <a href="/privacy">Privacy Policy</a>, and{' '}
              <a href="/cookies">Cookie Policy</a>.
            </p>

            {/* Agree & Join */}
            <button
              className="join-submit-btn"
              onClick={() => navigate('/signin')}
            >
              Agree &amp; Join
            </button>

            {/* Divider */}
            <div className="join-divider">
              <span>or</span>
            </div>

            {/* Already a member */}
            <p className="join-signin-line">
              Already on Youpata?{' '}
              <button
                type="button"
                className="join-signin-link"
                onClick={() => navigate('/signin')}
              >
                Sign in
              </button>
            </p>

            {/* Business page help */}
            <p className="join-business-line">
              Looking to create a page for a business?{' '}
              <a href="/help/business">Get help</a>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Join