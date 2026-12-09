import { useNavigate } from 'react-router-dom'
import Reveal from '../reveal/Reveal'
import './hero.css'
import heroVector from '../../assets/images/undraw_agentic-network_02v5.png'

function Hero() {
  const navigate = useNavigate()

  return (
    <section className="yp-hero-section">
      <div className="yp-hero-inner">
        {/* LEFT — copy */}
        <div className="yp-hero-copy">
          <Reveal minScale={0.85} triggerRange={65} smoothing={0.08}>
            <h1 className="yp-hero-heading">
              Welcome to your professional community
            </h1>
          </Reveal>

          <Reveal minScale={0.8} triggerRange={60} smoothing={0.08}>
            <div className="yp-hero-actions">
              <button
                className="yp-hero-btn yp-hero-btn-google"
                onClick={() => navigate('/signin')}
              >
                <span className="yp-google-icon" aria-hidden="true">G</span>
                Sign in with Google
              </button>

              <button
                className="yp-hero-btn yp-hero-btn-email"
                onClick={() => navigate('/signin')}
              >
                Sign in with email
              </button>
            </div>
          </Reveal>

          <Reveal minScale={0.9} triggerRange={55} smoothing={0.08}>
            <p className="yp-hero-legal">
              By clicking Continue to join or sign in, you agree to Youpata&apos;s{' '}
              <a href="/terms">User Agreement</a>,{' '}
              <a href="/privacy">Privacy Policy</a>, and{' '}
              <a href="/cookies">Cookie Policy</a>.
            </p>

            <p className="yp-hero-join">
              New to Youpata? <a href="/join">Join now</a>
            </p>
          </Reveal>
        </div>

        {/* RIGHT — vector */}
        <Reveal minScale={0.7} triggerRange={60} smoothing={0.08}>
          <div className="yp-hero-visual">
            <img
              src={heroVector}
              alt="Illustration of professionals connecting on Youpata"
              className="yp-hero-image"
            />
          </div>
        </Reveal>
      </div>
    </section>
  )
}

export default Hero