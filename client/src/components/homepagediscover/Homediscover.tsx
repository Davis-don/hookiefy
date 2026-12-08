import './homediscover.css'

function Homediscover() {
  return (
    <div className="yp-discover-page">
      {/* INTRO */}
      <section className="yp-discover-hero">
        <div className="yp-discover-container">
          <h1 className="yp-discover-title">Explore top Youpata content</h1>
          <p className="yp-discover-subtitle">
            Discover relevant businesses, expert insights, and opportunities —
            curated by topic and in one place.
          </p>
        </div>
      </section>

      {/* TOPICS */}
      <section className="yp-discover-section yp-bg-soft">
        <div className="yp-discover-container">
          <h2 className="yp-section-heading">Browse by topic</h2>
          <p className="yp-section-desc">
            Explore the industries, skills, and conversations shaping SMEs today.
          </p>

          <ul className="yp-chip-grid">
            <li>Business Registration</li>
            <li>Retail & E-commerce</li>
            <li>Finance & Funding</li>
            <li>Marketing</li>
            <li>Customer Service</li>
            <li>Operations</li>
            <li>Technology</li>
            <li>Leadership</li>
            <li>Employment & Hiring</li>
            <li>Supply Chain</li>
          </ul>
        </div>
      </section>

      {/* REGISTER BUSINESS */}
      <section className="yp-discover-section yp-bg-white">
        <div className="yp-discover-container">
          <h2 className="yp-section-heading">Register your business on Youpata</h2>
          <p className="yp-section-desc">
            Create a free profile for your SME in minutes. Showcase what you
            do, where you operate, and the products or services you offer —
            then let customers and partners find you.
          </p>
        </div>
      </section>

      {/* CONNECT WITH CUSTOMERS */}
      <section className="yp-discover-section yp-bg-soft">
        <div className="yp-discover-container">
          <h2 className="yp-section-heading">Connect with customers near you</h2>
          <p className="yp-section-desc">
            Reach buyers actively searching for what you offer. Publish your
            catalogue, respond to enquiries, and build trust with reviews
            from real customers.
          </p>
        </div>
      </section>

      {/* B2B */}
      <section className="yp-discover-section yp-bg-white">
        <div className="yp-discover-container">
          <h2 className="yp-section-heading">Link your business to other businesses</h2>
          <p className="yp-section-desc">
            Find suppliers, distributors, and partners you can rely on.
            Youpata helps SMEs build the B2B relationships that unlock
            growth, better pricing, and new markets.
          </p>
        </div>
      </section>

      {/* EMPLOYMENT */}
      <section className="yp-discover-section yp-bg-soft">
        <div className="yp-discover-container">
          <h2 className="yp-section-heading">Find the right people for your business</h2>
          <p className="yp-section-desc">
            Whether you're hiring or looking for work, Youpata connects SMEs
            with skilled talent across Kenya and beyond.
          </p>

          <ul className="yp-chip-grid">
            <li>Engineering</li>
            <li>Business Development</li>
            <li>Finance</li>
            <li>Administrative</li>
            <li>Retail Associate</li>
            <li>Customer Service</li>
            <li>Operations</li>
            <li>Information Technology</li>
            <li>Marketing</li>
            <li>Human Resources</li>
          </ul>
        </div>
      </section>

      {/* SOFTWARE & TOOLS */}
      <section className="yp-discover-section yp-bg-white">
        <div className="yp-discover-container">
          <h2 className="yp-section-heading">Discover tools that grow your business</h2>
          <p className="yp-section-desc">
            Connect with vendors and buyers with first-hand experience — find
            the software that fits your SME.
          </p>

          <ul className="yp-chip-grid">
            <li>E-Commerce Platforms</li>
            <li>CRM Software</li>
            <li>HR Management</li>
            <li>Recruiting Software</li>
            <li>Sales Intelligence</li>
            <li>Project Management</li>
            <li>Help Desk Software</li>
            <li>Accounting</li>
            <li>Marketing Automation</li>
          </ul>
        </div>
      </section>
    </div>
  )
}

export default Homediscover