import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Reveal from '../components/reveal/Reveal'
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
        <Reveal minScale={0.85} triggerRange={70} smoothing={0.08}>
          <h1 onClick={() => navigate('/')}>Youpata</h1>
        </Reveal>
      </div>

      {/* ================================
          MAIN FORM AREA
          ================================ */}
      <div className="join-form-container">
        <div className="actual-form-container-join">
          <Reveal minScale={0.85} triggerRange={60} smoothing={0.08}>
            <h2 className="join-heading">Join Youpata now — it&apos;s free!</h2>
          </Reveal>

          <Reveal minScale={0.7} triggerRange={60} smoothing={0.08}>
            <div className="form_itself_join">
              {/* Google sign-up — top of the card */}
              <button
                type="button"
                className="join-google-btn"
                onClick={() => navigate('/signin/google')}
              >
                <span className="join-google-icon" aria-hidden="true">G</span>
                Sign up with Google
              </button>

              {/* Divider */}
              <div className="join-divider">
                <span>or</span>
              </div>

              {/* First Name + Last Name — side by side */}
              <div className="join-name-row">
                <div className="join-field join-field-half">
                  <label htmlFor="join-first-name">First Name</label>
                  <input
                    id="join-first-name"
                    type="text"
                    placeholder="First Name"
                    autoComplete="given-name"
                  />
                </div>

                <div className="join-field join-field-half">
                  <label htmlFor="join-last-name">Last Name</label>
                  <input
                    id="join-last-name"
                    type="text"
                    placeholder="Last Name"
                    autoComplete="family-name"
                  />
                </div>
              </div>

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

              {/* Agree & Join button */}
              <button
                className="join-submit-btn"
                onClick={() => navigate('/')}
              >
                Agree &amp; Join
              </button>

              {/* Divider */}
              <div className="join-divider">
                <span>or</span>
              </div>

              {/* Already on Youpata */}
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
          </Reveal>
        </div>
      </div>
    </div>
  )
}

export default Join