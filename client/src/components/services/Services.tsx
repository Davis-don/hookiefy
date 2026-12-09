import { useNavigate } from 'react-router-dom'
import './services.css'

function Services() {
  const navigate = useNavigate()

  return (
    <div className="yp-services-page">
      {/* ================================
          HERO
          ================================ */}
      <section className="yp-services-hero">
        <div className="yp-services-container">
          <p className="yp-services-eyebrow">Our Services</p>
          <h1 className="yp-services-title">
            Four capabilities. One connected ecosystem.
          </h1>
          <p className="yp-services-lead">
            Youpata brings together business visibility, B2B connections,
            employment, and AI insights — so SMEs no longer have to juggle
            separate tools to be found, connect, hire, and grow.
          </p>
        </div>
      </section>

      {/* ================================
          SERVICES — 4 features
          ================================ */}
      <section className="yp-services-section yp-services-bg-soft">
        <div className="yp-services-container">
          <div className="yp-services-grid">
            <div className="yp-service-card">
              <span className="yp-service-num">01</span>
              <h2 className="yp-service-title">Business visibility</h2>
              <p className="yp-service-text">
                Register your business, build a digital profile, and become
                discoverable to customers searching for exactly what you offer.
              </p>
              <ul className="yp-service-list">
                <li>Free business profile in minutes</li>
                <li>Show up in category and location searches</li>
                <li>Verified profiles that build customer trust</li>
              </ul>
            </div>

            <div className="yp-service-card">
              <span className="yp-service-num">02</span>
              <h2 className="yp-service-title">Business-to-business connections</h2>
              <p className="yp-service-text">
                Find suppliers, distributors, and partners across industries —
                from a car dealer meeting mechanics, to a caterer meeting event
                planners.
              </p>
              <ul className="yp-service-list">
                <li>Discover complementary businesses</li>
                <li>Build B2B partnerships that open new markets</li>
                <li>Get matched with businesses that need what you offer</li>
              </ul>
            </div>

            <div className="yp-service-card">
              <span className="yp-service-num">03</span>
              <h2 className="yp-service-title">Employment & recruitment</h2>
              <p className="yp-service-text">
                Publish job opportunities, receive applications, and connect
                with skilled talent — while job seekers discover roles from
                SMEs that traditional job boards miss.
              </p>
              <ul className="yp-service-list">
                <li>Post vacancies and receive applications</li>
                <li>Browse skilled talent across Kenya and beyond</li>
                <li>Simple recruitment tools built for SMEs</li>
              </ul>
            </div>

            <div className="yp-service-card">
              <span className="yp-service-num">04</span>
              <h2 className="yp-service-title">AI-powered insights</h2>
              <p className="yp-service-text">
                Turn business information into intelligence — smart matches,
                industry trends, and recommendations that help SMEs make better
                decisions.
              </p>
              <ul className="yp-service-list">
                <li>Smart matches to the right customers and partners</li>
                <li>Industry trends tailored to your sector</li>
                <li>Recommendations that help you grow faster</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* ================================
          HOW IT WORKS
          ================================ */}
      <section className="yp-services-section yp-services-bg-white">
        <div className="yp-services-container">
          <h2 className="yp-services-heading">How it works</h2>
          <p className="yp-services-text yp-services-text-wide">
            Getting started on Youpata takes minutes. Here's how SMEs, customers,
            and job seekers all find value from day one.
          </p>

          <div className="yp-services-steps">
            <div className="yp-services-step">
              <span className="yp-step-num">1</span>
              <h3 className="yp-step-title">Create your account</h3>
              <p className="yp-step-text">
                Sign up with your email or Google in under a minute.
              </p>
            </div>
            <div className="yp-services-step">
              <span className="yp-step-num">2</span>
              <h3 className="yp-step-title">Build your profile</h3>
              <p className="yp-step-text">
                Add your business details, products, services, and location.
              </p>
            </div>
            <div className="yp-services-step">
              <span className="yp-step-num">3</span>
              <h3 className="yp-step-title">Get discovered</h3>
              <p className="yp-step-text">
                Show up in searches and start connecting with customers and
                partners.
              </p>
            </div>
            <div className="yp-services-step">
              <span className="yp-step-num">4</span>
              <h3 className="yp-step-title">Grow with insights</h3>
              <p className="yp-step-text">
                Use AI-powered recommendations to find new opportunities.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ================================
          CTA
          ================================ */}
      <section className="yp-services-cta-section">
        <div className="yp-services-container yp-services-cta-inner">
          <h2 className="yp-services-cta-heading">
            Ready to grow your business?
          </h2>
          <p className="yp-services-cta-text">
            Join thousands of SMEs building connections, hiring talent, and
            growing with Youpata.
          </p>
          <button
            className="yp-services-cta-btn"
            onClick={() => navigate('/join')}
          >
            Get started
          </button>
        </div>
      </section>
    </div>
  )
}

export default Services