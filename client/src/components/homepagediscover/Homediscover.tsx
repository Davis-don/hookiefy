import { useNavigate } from 'react-router-dom'
import './homediscover.css'

function Homediscover() {
  const navigate = useNavigate()

  return (
    <div className="yp-discover-page">
      {/* ================================
          INTRO
          ================================ */}
      <section className="yp-discover-hero">
        <div className="yp-discover-container">
          <h1 className="yp-discover-title">Explore top Youpata content</h1>
          <p className="yp-discover-subtitle">
            The platform where SMEs get discovered, connect with each other,
            hire talent, and grow with AI-powered insights.
          </p>
        </div>
      </section>

      {/* ================================
          TOPICS — title left, chips right
          ================================ */}
      <section className="yp-discover-section yp-bg-soft">
        <div className="yp-discover-container yp-split-row">
          <div className="yp-split-col-left">
            <h2 className="yp-section-heading">Browse by topic</h2>
            <p className="yp-section-desc">
              Explore the industries, skills, and conversations shaping SMEs today.
            </p>
            <button
              className="yp-show-all"
              onClick={() => navigate('/services')}
            >
              Show all
            </button>
          </div>

          <div className="yp-split-col-right">
            <ul className="yp-chip-grid">
              <li onClick={() => navigate('/services')}>Business Registration</li>
              <li onClick={() => navigate('/services')}>Retail & E-commerce</li>
              <li onClick={() => navigate('/services')}>Finance & Funding</li>
              <li onClick={() => navigate('/services')}>Marketing</li>
              <li onClick={() => navigate('/services')}>Customer Service</li>
              <li onClick={() => navigate('/services')}>Operations</li>
              <li onClick={() => navigate('/services')}>Technology</li>
              <li onClick={() => navigate('/services')}>Leadership</li>
              <li onClick={() => navigate('/services')}>Employment & Hiring</li>
              <li onClick={() => navigate('/services')}>Supply Chain</li>
            </ul>
          </div>
        </div>
      </section>

      {/* ================================
          VISIBILITY
          ================================ */}
      <section className="yp-discover-section yp-bg-white">
        <div className="yp-discover-container">
          <h2 className="yp-section-heading">Get your business seen by the right people</h2>
          <p className="yp-section-desc">
            List your business on Youpata and let customers, partners, and
            suppliers find you — matched by need, location, and what you offer.
          </p>

          <ul className="yp-signal-list">
            <li>Show up when buyers search your category</li>
            <li>Reach people looking for exactly what you do</li>
            <li>Build trust with a complete, verified profile</li>
          </ul>
        </div>
      </section>

      {/* ================================
          B2B CONNECTIONS
          ================================ */}
      <section className="yp-discover-section yp-bg-soft">
        <div className="yp-discover-container">
          <h2 className="yp-section-heading">Connect your business to other businesses</h2>
          <p className="yp-section-desc">
            Youpata links SMEs that need each other — a car seller to
            mechanics, a caterer to event planners, a supplier to retailers.
          </p>

          <ul className="yp-signal-list">
            <li>Find suppliers and distributors you can trust</li>
            <li>Build partnerships that open new markets</li>
            <li>Get matched with businesses that need what you offer</li>
          </ul>
        </div>
      </section>

      {/* ================================
          EMPLOYMENT — title left, chips right
          ================================ */}
      <section className="yp-discover-section yp-bg-white">
        <div className="yp-discover-container yp-split-row">
          <div className="yp-split-col-left">
            <h2 className="yp-section-heading">List opportunities and find the right people</h2>
            <p className="yp-section-desc">
              Whether you're hiring or looking for work, Youpata connects SMEs
              with skilled talent across Kenya and beyond.
            </p>
            <button
              className="yp-show-all"
              onClick={() => navigate('/services')}
            >
              Show more
            </button>
          </div>

          <div className="yp-split-col-right">
            <ul className="yp-chip-grid">
              <li onClick={() => navigate('/services')}>Engineering</li>
              <li onClick={() => navigate('/services')}>Business Development</li>
              <li onClick={() => navigate('/services')}>Finance</li>
              <li onClick={() => navigate('/services')}>Administrative</li>
              <li onClick={() => navigate('/services')}>Retail Associate</li>
              <li onClick={() => navigate('/services')}>Customer Service</li>
              <li onClick={() => navigate('/services')}>Operations</li>
              <li onClick={() => navigate('/services')}>Information Technology</li>
              <li onClick={() => navigate('/services')}>Marketing</li>
              <li onClick={() => navigate('/services')}>Human Resources</li>
            </ul>
          </div>
        </div>
      </section>

      {/* ================================
          AI INSIGHTS
          ================================ */}
      <section className="yp-discover-section yp-bg-soft">
        <div className="yp-discover-container">
          <h2 className="yp-section-heading">AI insights that help your business perform</h2>
          <p className="yp-section-desc">
            Youpata uses AI to surface the opportunities, trends, and
            connections that matter most to your business.
          </p>

          <ul className="yp-signal-list">
            <li>Smart matches to the right customers and partners</li>
            <li>Trends and insights tailored to your industry</li>
            <li>Recommendations that help you grow faster</li>
          </ul>
        </div>
      </section>

      {/* ================================
          SOFTWARE & TOOLS — title left, chips right
          ================================ */}
      <section className="yp-discover-section yp-bg-white">
        <div className="yp-discover-container yp-split-row">
          <div className="yp-split-col-left">
            <h2 className="yp-section-heading">Discover the best software tools</h2>
            <p className="yp-section-desc">
              Connect with buyers who have first-hand experience to find the
              best products for your business.
            </p>
            <button
              className="yp-show-all"
              onClick={() => navigate('/services')}
            >
              Show all
            </button>
          </div>

          <div className="yp-split-col-right">
            <ul className="yp-chip-grid">
              <li onClick={() => navigate('/services')}>E-Commerce Platforms</li>
              <li onClick={() => navigate('/services')}>CRM Software</li>
              <li onClick={() => navigate('/services')}>Human Resources Management Systems</li>
              <li onClick={() => navigate('/services')}>Recruiting Software</li>
              <li onClick={() => navigate('/services')}>Sales Intelligence Software</li>
              <li onClick={() => navigate('/services')}>Project Management Software</li>
              <li onClick={() => navigate('/services')}>Help Desk Software</li>
              <li onClick={() => navigate('/services')}>Social Networking Software</li>
              <li onClick={() => navigate('/services')}>Desktop Publishing Software</li>
            </ul>
          </div>
        </div>
      </section>
    </div>
  )
}

export default Homediscover