import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Reveal from '../components/reveal/Reveal'
import './signin.css'

function Signin() {
  const navigate = useNavigate()
  const [showPassword, setShowPassword] = useState(false)

  return (
    <div className="overall-signin-page">
      {/* ================================
          HEADER — brand only
          ================================ */}
      <div className="header-signin-container">
        <Reveal minScale={0.85} triggerRange={70} smoothing={0.08}>
          <h1 onClick={() => navigate('/')}>Youpata</h1>
        </Reveal>
      </div>

      {/* ================================
          MAIN FORM AREA
          ================================ */}
      <div className="signin-form-container">
        <div className="actual-form-container-signin">
          <Reveal minScale={0.85} triggerRange={60} smoothing={0.08}>
            <h2 className="signin-heading">Sign in to Youpata</h2>
          </Reveal>

          <Reveal minScale={0.7} triggerRange={60} smoothing={0.08}>
            <div className="form_itself_signin">
              {/* Google sign-in — top of the card */}
              <button
                type="button"
                className="signin-google-btn"
                onClick={() => navigate('/signin/google')}
              >
                <span className="signin-google-icon" aria-hidden="true">G</span>
                Sign in with Google
              </button>

              {/* Divider */}
              <div className="signin-divider">
                <span>or</span>
              </div>

              {/* Email */}
              <div className="signin-field">
                <label htmlFor="signin-email">Email</label>
                <input
                  id="signin-email"
                  type="email"
                  placeholder="Email"
                  autoComplete="email"
                />
              </div>

              {/* Password */}
              <div className="signin-field">
                <label htmlFor="signin-password">Password</label>
                <div className="signin-password-wrap">
                  <input
                    id="signin-password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Password"
                    autoComplete="current-password"
                  />
                  <button
                    type="button"
                    className="signin-show-toggle"
                    onClick={() => setShowPassword((s) => !s)}
                  >
                    {showPassword ? 'Hide' : 'Show'}
                  </button>
                </div>
              </div>

              {/* Forgot password */}
              <button
                type="button"
                className="signin-forgot-link"
                onClick={() => navigate('/forgot-password')}
              >
                Forgot password?
              </button>

              {/* Remember me */}
              <label className="signin-remember">
                <input type="checkbox" />
                <span>Remember me</span>
              </label>

              {/* Legal */}
              <p className="signin-legal">
                By clicking Sign in or Continue, you agree to Youpata&apos;s{' '}
                <a href="/terms">User Agreement</a>,{' '}
                <a href="/privacy">Privacy Policy</a>, and{' '}
                <a href="/cookies">Cookie Policy</a>.
              </p>

              {/* Sign in button */}
              <button
                className="signin-submit-btn"
                onClick={() => navigate('/')}
              >
                Sign in
              </button>

              {/* Divider */}
              <div className="signin-divider">
                <span>or</span>
              </div>

              {/* New to Youpata */}
              <p className="signin-join-line">
                New to Youpata?{' '}
                <button
                  type="button"
                  className="signin-join-link"
                  onClick={() => navigate('/join')}
                >
                  Join now
                </button>
              </p>

              {/* Business page help */}
              <p className="signin-business-line">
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

export default Signin