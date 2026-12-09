import { useNavigate } from 'react-router-dom'
import Reveal from '../reveal/Reveal'
import './about.css'

function About() {
  const navigate = useNavigate()

  return (
    <div className="yp-about-page">
      {/* ================================
          HERO
          ================================ */}
      <section className="yp-about-hero">
        <div className="yp-about-container">
          <Reveal minScale={0.85} triggerRange={65} smoothing={0.08}>
            <p className="yp-about-eyebrow">About Youpata</p>
          </Reveal>

          <Reveal minScale={0.85} triggerRange={65} smoothing={0.08}>
            <h1 className="yp-about-title">
              A digital ecosystem built for SMEs
            </h1>
          </Reveal>

          <Reveal minScale={0.85} triggerRange={60} smoothing={0.08}>
            <p className="yp-about-lead">
              Youpata is a technology-driven platform designed to help small and
              medium-sized enterprises become visible, connected, and ready to
              grow — all in one place.
            </p>
          </Reveal>
        </div>
      </section>

      {/* ================================
          WHY YOUPATA EXISTS
          ================================ */}
      <section className="yp-about-section yp-about-bg-soft">
        <div className="yp-about-container yp-about-split">
          <Reveal minScale={0.85} triggerRange={60} smoothing={0.08}>
            <div className="yp-about-split-left">
              <h2 className="yp-about-heading">Why Youpata exists</h2>
              <p className="yp-about-text">
                Small and medium-sized enterprises power economies — creating
                jobs, driving innovation, and delivering goods and services that
                communities depend on. Yet many SMEs still struggle to reach
                customers, find the right partners, hire talent, and access the
                insights they need to grow.
              </p>
              <p className="yp-about-text">
                Youpata was conceived to close that gap: an integrated digital
                environment where businesses, customers, service providers, and
                job seekers can discover each other and build meaningful
                relationships.
              </p>
            </div>
          </Reveal>

          <div className="yp-about-split-right">
            <Reveal minScale={0.7} triggerRange={60} smoothing={0.08}>
              <div className="yp-about-stat-card">
                <span className="yp-about-stat-number">1</span>
                <span className="yp-about-stat-label">
                  Platform connecting businesses, customers, and talent
                </span>
              </div>
            </Reveal>

            <Reveal minScale={0.7} triggerRange={55} smoothing={0.08}>
              <div className="yp-about-stat-card">
                <span className="yp-about-stat-number">4</span>
                <span className="yp-about-stat-label">
                  Core capabilities: visibility, B2B, jobs, and AI insights
                </span>
              </div>
            </Reveal>

            <Reveal minScale={0.7} triggerRange={50} smoothing={0.08}>
              <div className="yp-about-stat-card">
                <span className="yp-about-stat-number">∞</span>
                <span className="yp-about-stat-label">
                  Opportunities for SMEs to grow through connections
                </span>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ================================
          WHO IT SERVES
          ================================ */}
      <section className="yp-about-section yp-about-bg-white">
        <div className="yp-about-container">
          <Reveal minScale={0.85} triggerRange={60} smoothing={0.08}>
            <h2 className="yp-about-heading">Who Youpata serves</h2>
          </Reveal>

          <Reveal minScale={0.85} triggerRange={55} smoothing={0.08}>
            <p className="yp-about-text yp-about-text-wide">
              Youpata is built for the entire SME ecosystem — not just one side
              of it. Every participant gains value from being part of a
              connected business community.
            </p>
          </Reveal>

          <div className="yp-about-audiences">
            <Reveal minScale={0.7} triggerRange={60} smoothing={0.08}>
              <div className="yp-about-audience">
                <h4>Business owners & SMEs</h4>
                <p>Gain visibility, reach customers, and grow your network.</p>
              </div>
            </Reveal>

            <Reveal minScale={0.7} triggerRange={55} smoothing={0.08}>
              <div className="yp-about-audience">
                <h4>Customers</h4>
                <p>Discover businesses, products, and services that meet your needs.</p>
              </div>
            </Reveal>

            <Reveal minScale={0.7} triggerRange={50} smoothing={0.08}>
              <div className="yp-about-audience">
                <h4>Suppliers & service providers</h4>
                <p>Connect with businesses that need what you offer.</p>
              </div>
            </Reveal>

            <Reveal minScale={0.7} triggerRange={45} smoothing={0.08}>
              <div className="yp-about-audience">
                <h4>Job seekers</h4>
                <p>Find opportunities from SMEs and apply directly.</p>
              </div>
            </Reveal>

            <Reveal minScale={0.7} triggerRange={40} smoothing={0.08}>
              <div className="yp-about-audience">
                <h4>Employers & recruiters</h4>
                <p>Publish vacancies and find the right talent.</p>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ================================
          VISION
          ================================ */}
      <section className="yp-about-section yp-about-bg-soft">
        <div className="yp-about-container yp-about-vision">
          <Reveal minScale={0.85} triggerRange={60} smoothing={0.08}>
            <h2 className="yp-about-heading">Our vision</h2>
          </Reveal>

          <Reveal minScale={0.8} triggerRange={55} smoothing={0.08}>
            <p className="yp-about-vision-quote">
              "To become a leading digital ecosystem that empowers small and
              medium-sized businesses through technology — connecting
              businesses, customers, service providers, and job seekers while
              creating opportunities for sustainable growth."
            </p>
          </Reveal>

          <Reveal minScale={0.85} triggerRange={50} smoothing={0.08}>
            <p className="yp-about-vision-author">— The Youpata Team</p>
          </Reveal>
        </div>
      </section>

      {/* ================================
          CTA
          ================================ */}
      <section className="yp-about-cta-section">
        <div className="yp-about-container yp-about-cta-inner">
          <Reveal minScale={0.85} triggerRange={60} smoothing={0.08}>
            <h2 className="yp-about-cta-heading">
              Be part of the connected SME ecosystem
            </h2>
          </Reveal>

          <Reveal minScale={0.85} triggerRange={55} smoothing={0.08}>
            <p className="yp-about-cta-text">
              Whether you're building a business, looking for one, hiring, or
              searching for work — Youpata is where it all connects.
            </p>
          </Reveal>

          <Reveal minScale={0.75} triggerRange={50} smoothing={0.08}>
            <button
              className="yp-about-cta-btn"
              onClick={() => navigate('/join')}
            >
              Join Youpata
            </button>
          </Reveal>
        </div>
      </section>
    </div>
  )
}

export default About