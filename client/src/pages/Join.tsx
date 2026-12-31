// src/pages/Join.tsx

import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useGoogleLogin } from '@react-oauth/google'

import Reveal from '../components/reveal/Reveal'
import Spinner from '../components/Spinner/Spinner'
import Appopennerspinner from '../components/appopener/Appopennerspinner'
import { useAuth } from '../hooks/useAuth'
import './join.css'


// ============================================================
// GOOGLE ICON
// ============================================================

function GoogleIcon() {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true">
      <path fill="#FFC107" d="M43.611 20.083H42V20H24v8h11.303c-1.649 4.657-6.08 8-11.303 8-6.627 0-12-5.373-12-12s5.373-12 12-12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4 12.955 4 4 12.955 4 24s8.955 20 20 20 20-8.955 20-20c0-1.341-.138-2.65-.389-3.917z" />
      <path fill="#FF3D00" d="M6.306 14.691l6.571 4.819C14.655 15.108 18.961 12 24 12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4 16.318 4 9.656 8.337 6.306 14.691z" />
      <path fill="#4CAF50" d="M24 44c5.166 0 9.86-1.977 13.409-5.192l-6.19-5.238C29.211 35.091 26.715 36 24 36c-5.202 0-9.619-3.317-11.283-7.946l-6.522 5.025C9.505 39.556 16.227 44 24 44z" />
      <path fill="#1976D2" d="M43.611 20.083H42V20H24v8h11.303c-1.649 4.657-6.08 8-11.303 8-6.627 0-12-5.373-12-12s5.373-12 12-12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4 12.955 4 4 12.955 4 24s8.955 20 20 20 20-8.955 20-20c0-1.341-.138-2.65-.389-3.917z" />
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
// PASSWORD RULES
// ============================================================

type PasswordRule = {
  id: string
  label: string
  test: (value: string) => boolean
}

const PASSWORD_RULES: PasswordRule[] = [
  {
    id: 'length',
    label: 'At least 8 characters',
    test: (v) => v.length >= 8,
  },
  {
    id: 'uppercase',
    label: 'One uppercase letter (A-Z)',
    test: (v) => /[A-Z]/.test(v),
  },
  {
    id: 'lowercase',
    label: 'One lowercase letter (a-z)',
    test: (v) => /[a-z]/.test(v),
  },
  {
    id: 'digit',
    label: 'One number (0-9)',
    test: (v) => /\d/.test(v),
  },
  {
    id: 'special',
    label: 'One special character (! @ # $ % ^ & *)',
    test: (v) => /[^A-Za-z0-9]/.test(v),
  },
]


// ============================================================
// COMPONENT
// ============================================================

function Join() {
  const navigate = useNavigate()
  const {
    register,
    googleSignIn,
    isRegistering,
    isGooglePending,
    isSubmitting,
  } = useAuth()

  const [showPassword, setShowPassword] = useState(false)
  const [showPassword2, setShowPassword2] = useState(false)

  const [first_name, setFirstName] = useState('')
  const [last_name, setLastName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [password2, setPassword2] = useState('')

  // ── Google success state ─────────────────────────────────
  const [googleSuccess, setGoogleSuccess] = useState(false)

  // ── Live rule checks ─────────────────────────────────────
  const ruleResults = useMemo(
    () =>
      PASSWORD_RULES.map((rule) => ({
        ...rule,
        passed: rule.test(password),
      })),
    [password]
  )

  const allRulesPassed = ruleResults.every((r) => r.passed)
  const passwordsMatch = password.length > 0 && password === password2

  // ── Google: custom button, auth-code flow ────────────────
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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    register({
      first_name: first_name.trim(),
      last_name: last_name.trim(),
      email: email.trim(),
      password,
      password2,
    })
  }

  return (
    <div className="overall-join-page">
      {/* HEADER */}
      <div className="header-join-container">
        <Reveal minScale={0.85} triggerRange={70} smoothing={0.08}>
          <h1 onClick={() => navigate('/')}>Youpata</h1>
        </Reveal>
      </div>

      {/* FORM AREA */}
      <div className="join-form-container">
        <div className="actual-form-container-join">
          <Reveal minScale={0.85} triggerRange={60} smoothing={0.08}>
            <h2 className="join-heading">Join Youpata now — it&apos;s free!</h2>
          </Reveal>

          <Reveal minScale={0.7} triggerRange={60} smoothing={0.08}>
            <form
              className="form_itself_join"
              onSubmit={handleSubmit}
              noValidate
            >
              {/* Google Sign Up — custom button */}
              <button
                type="button"
                className="join-google-btn"
                onClick={() => googleLogin()}
                disabled={isSubmitting || isGooglePending || googleSuccess}
              >
                <span className="join-google-icon">
                  <GoogleIcon />
                </span>
                <span>Sign up with Google</span>
              </button>

              <div className="join-divider">
                <span>or</span>
              </div>

              {/* Names */}
              <div className="join-name-row">
                <div className="join-field join-field-half">
                  <label htmlFor="join-first-name">First Name</label>
                  <input
                    id="join-first-name"
                    type="text"
                    placeholder="First Name"
                    autoComplete="given-name"
                    value={first_name}
                    onChange={(e) => setFirstName(e.target.value)}
                    required
                    disabled={isSubmitting}
                  />
                </div>
                <div className="join-field join-field-half">
                  <label htmlFor="join-last-name">Last Name</label>
                  <input
                    id="join-last-name"
                    type="text"
                    placeholder="Last Name"
                    autoComplete="family-name"
                    value={last_name}
                    onChange={(e) => setLastName(e.target.value)}
                    required
                    disabled={isSubmitting}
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
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  disabled={isSubmitting}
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
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    disabled={isSubmitting}
                    aria-describedby="join-password-rules"
                  />
                  <button
                    type="button"
                    className="join-show-toggle"
                    onClick={() => setShowPassword((s) => !s)}
                    disabled={isSubmitting}
                  >
                    {showPassword ? 'Hide' : 'Show'}
                  </button>
                </div>

                {/* Live password rules — 2-column grid */}
                <ul
                  id="join-password-rules"
                  className="join-password-rules"
                  aria-live="polite"
                >
                  {ruleResults.map((rule) => (
                    <li
                      key={rule.id}
                      className={
                        rule.passed
                          ? 'join-password-rule join-password-rule--passed'
                          : 'join-password-rule'
                      }
                    >
                      <span className="join-password-rule-icon" aria-hidden="true">
                        {rule.passed ? '✓' : '✕'}
                      </span>
                      <span className="join-password-rule-label">
                        {rule.label}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Confirm Password */}
              <div className="join-field">
                <label htmlFor="join-password2">Confirm Password</label>
                <div className="join-password-wrap">
                  <input
                    id="join-password2"
                    type={showPassword2 ? 'text' : 'password'}
                    placeholder="Confirm Password"
                    autoComplete="new-password"
                    value={password2}
                    onChange={(e) => setPassword2(e.target.value)}
                    required
                    disabled={isSubmitting}
                    aria-describedby="join-password2-match"
                  />
                  <button
                    type="button"
                    className="join-show-toggle"
                    onClick={() => setShowPassword2((s) => !s)}
                    disabled={isSubmitting}
                  >
                    {showPassword2 ? 'Hide' : 'Show'}
                  </button>
                </div>

                {/* Live match indicator */}
                {password2.length > 0 && (
                  <p
                    id="join-password2-match"
                    className={
                      passwordsMatch
                        ? 'join-password-match join-password-match--passed'
                        : 'join-password-match'
                    }
                    aria-live="polite"
                  >
                    <span className="join-password-rule-icon" aria-hidden="true">
                      {passwordsMatch ? '✓' : '✕'}
                    </span>
                    <span>
                      {passwordsMatch
                        ? 'Passwords match'
                        : 'Passwords do not match'}
                    </span>
                  </p>
                )}
              </div>

              {/* Legal */}
              <p className="join-legal">
                By clicking Agree &amp; Join or Continue, you agree to Youpata&apos;s{' '}
                <a href="/terms">User Agreement</a>,{' '}
                <a href="/privacy">Privacy Policy</a>, and{' '}
                <a href="/cookies">Cookie Policy</a>.
              </p>

              {/* Submit */}
              <button
                type="submit"
                className="join-submit-btn"
                disabled={
                  isSubmitting ||
                  !allRulesPassed ||
                  !passwordsMatch ||
                  googleSuccess
                }
              >
                {isRegistering ? (
                  <span className="join-btn-loading">
                    <Spinner size="xs" variant="light" />
                    Creating your account…
                  </span>
                ) : (
                  'Agree & Join'
                )}
              </button>

              <div className="join-divider">
                <span>or</span>
              </div>

              <p className="join-signin-line">
                Already on Youpata?{' '}
                <button
                  type="button"
                  className="join-signin-link"
                  onClick={() => navigate('/signin')}
                  disabled={isSubmitting || googleSuccess}
                >
                  Sign in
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

export default Join