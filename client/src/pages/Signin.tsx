// src/pages/Signin.tsx

import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useGoogleLogin } from '@react-oauth/google'

import Reveal from '../components/reveal/Reveal'
import Spinner from '../components/Spinner/Spinner'
import Appopennerspinner from '../components/appopener/Appopennerspinner'
import { useAuth } from '../hooks/useAuth'
import './signin.css'


// ============================================================
// GOOGLE "G" LOGO (inline SVG — no external image)
// ============================================================

function GoogleLogo() {
  return (
    <svg width="22" height="22" viewBox="0 0 48 48" aria-hidden="true">
      <path
        fill="#FFC107"
        d="M43.6 20.5H42V20H24v8h11.3c-1.6 4.6-5.9 8-11.3 8-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34.6 6.1 29.6 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.3-.4-3.5z"
      />
      <path
        fill="#FF3D00"
        d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34.6 6.1 29.6 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"
      />
      <path
        fill="#4CAF50"
        d="M24 44c5.5 0 10.5-2.1 14.2-5.5l-6.6-5.6C29.6 34.8 26.9 36 24 36c-5.4 0-9.9-3.4-11.5-8.1l-6.6 5.1C9.5 39.7 16.2 44 24 44z"
      />
      <path
        fill="#1976D2"
        d="M43.6 20.5H42V20H24v8h11.3c-.8 2.3-2.2 4.2-4.1 5.6l6.6 5.6c-.5.4 6.2-4.5 6.2-13.2 0-1.3-.1-2.3-.4-3.5z"
      />
    </svg>
  )
}


// ============================================================
// SUCCESS CHECK
// ============================================================

function SuccessCheck() {
  return (
    <svg className="google-success-check" viewBox="0 0 52 52" aria-hidden="true">
      <circle
        className="google-success-circle"
        cx="26"
        cy="26"
        r="24"
        fill="none"
      />
      <path
        className="google-success-mark"
        fill="none"
        d="M14 27l8 8 16-16"
      />
    </svg>
  )
}


// ============================================================
// COMPONENT
// ============================================================

function Signin() {
  const navigate = useNavigate()
  const {
    loginMutation,
    googleSignIn,
    isLoggingIn,
    isGooglePending,
    isSubmitting,
  } = useAuth()

  const [showPassword, setShowPassword] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  // ── Google success state ─────────────────────────────────
  const [googleSuccess, setGoogleSuccess] = useState(false)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    loginMutation.mutate({ email: email.trim(), password })
  }

  // Google sign-in — same auth-code flow as Join.
  const googleLogin = useGoogleLogin({
    flow: 'auth-code',
    scope: 'openid email profile',
    onSuccess: async ({ code }) => {
      try {
        await googleSignIn(code)
        setGoogleSuccess(true)
      } catch {
        // useAuth surfaces the error; nothing extra needed here
      }
    },
    onError: (err) => {
      console.error('[Google] Authentication failed', err.error)
    },
  })

  // Inline error from the last login attempt (not a toast).
  const inlineError = loginMutation.isError
    ? (loginMutation.error as Error).message
    : null

  return (
    <div className="overall-signin-page">
      {/* HEADER */}
      <div className="header-signin-container">
        <Reveal minScale={0.85} triggerRange={70} smoothing={0.08}>
          <h1 onClick={() => navigate('/')}>Youpata</h1>
        </Reveal>
      </div>

      {/* FORM AREA */}
      <div className="signin-form-container">
        <div className="actual-form-container-signin">
          <Reveal minScale={0.85} triggerRange={60} smoothing={0.08}>
            <h2 className="signin-heading">Sign in to Youpata</h2>
          </Reveal>

          <Reveal minScale={0.7} triggerRange={60} smoothing={0.08}>
            <form
              className="form_itself_signin"
              onSubmit={handleSubmit}
              noValidate
            >
              {inlineError && (
                <div className="signin-inline-error" role="alert">
                  {inlineError}
                </div>
              )}

              {/* Google sign-in — custom button, no iframe */}
              <button
                type="button"
                className="signin-google-btn"
                onClick={() => googleLogin()}
                disabled={isSubmitting || isGooglePending || googleSuccess}
              >
                <span className="signin-google-icon">
                  <GoogleLogo />
                </span>
                {isGooglePending
                  ? 'Signing you in…'
                  : 'Sign in with Google'}
              </button>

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
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  disabled={isSubmitting}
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
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    disabled={isSubmitting}
                  />
                  <button
                    type="button"
                    className="signin-show-toggle"
                    onClick={() => setShowPassword((s) => !s)}
                    disabled={isSubmitting}
                  >
                    {showPassword ? 'Hide' : 'Show'}
                  </button>
                </div>
              </div>

              <button
                type="button"
                className="signin-forgot-link"
                onClick={() => navigate('/forgot-password')}
                disabled={isSubmitting}
              >
                Forgot password?
              </button>

              <label className="signin-remember">
                <input type="checkbox" disabled={isSubmitting} />
                <span>Remember me</span>
              </label>

              <p className="signin-legal">
                By clicking Sign in or Continue, you agree to Youpata&apos;s{' '}
                <a href="/terms">User Agreement</a>,{' '}
                <a href="/privacy">Privacy Policy</a>, and{' '}
                <a href="/cookies">Cookie Policy</a>.
              </p>

              <button
                type="submit"
                className="signin-submit-btn"
                disabled={isSubmitting || googleSuccess}
              >
                {isLoggingIn ? (
                  <span className="signin-btn-loading">
                    <Spinner size="xs" variant="light" />
                    Signing in…
                  </span>
                ) : (
                  'Sign in'
                )}
              </button>

              <div className="signin-divider">
                <span>or</span>
              </div>

              <p className="signin-join-line">
                New to Youpata?{' '}
                <button
                  type="button"
                  className="signin-join-link"
                  onClick={() => navigate('/join')}
                  disabled={isSubmitting || googleSuccess}
                >
                  Join now
                </button>
              </p>
            </form>
          </Reveal>
        </div>
      </div>

      {/* Google loading — Appopennerspinner replaces the blue Spinner */}
      {isGooglePending && <Appopennerspinner />}

      {/* Google success overlay */}
      {googleSuccess && (
        <div className="google-success-overlay" role="status" aria-live="polite">
          <div className="google-success-card">
            <SuccessCheck />
            <p className="google-success-title">Google sign-in successful</p>
            <p className="google-success-subtitle">
              Taking you to your dashboard…
            </p>
          </div>
        </div>
      )}
    </div>
  )
}

export default Signin