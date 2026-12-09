import { useNavigate } from 'react-router-dom'
import Reveal from '../components/reveal/Reveal'
import './cookies.css'

function Cookies() {
  const navigate = useNavigate()

  return (
    <div className="yp-cookies-page">
      {/* ================================
          HEADER — FIXED
          ================================ */}
      <div className="yp-cookies-header">
        <h1 onClick={() => navigate('/')}>Youpata</h1>
      </div>

      {/* ================================
          MAIN CONTENT
          ================================ */}
      <div className="yp-cookies-container">
        <Reveal minScale={0.85} triggerRange={65} smoothing={0.08}>
          <h1 className="yp-cookies-title">Cookie Policy</h1>
        </Reveal>

        <Reveal minScale={0.85} triggerRange={60} smoothing={0.08}>
          <p className="yp-cookies-effective">Effective on 3 June 2022</p>
        </Reveal>

        <Reveal minScale={0.85} triggerRange={55} smoothing={0.08}>
          <p className="yp-cookies-intro">
            At Youpata, we believe in being clear and open about how we collect
            and use data related to you. This Cookie Policy applies to any
            Youpata product or service that links to this policy or incorporates
            it by reference. We use cookies and similar technologies such as
            pixels, local storage and mobile ad IDs (collectively referred to in
            this policy as &quot;cookies&quot;) to collect and use data as part
            of our Services, as defined in our Privacy Policy
            (&quot;Services&quot;) and which includes our sites, communications,
            mobile applications and off-site Services, such as our ad services
            and the &quot;Apply with Youpata&quot; and &quot;Share with
            Youpata&quot; plugins or tags.
          </p>
          <p className="yp-cookies-intro">
            In the spirit of transparency, this policy provides detailed
            information about how and when we use these technologies. By
            continuing to visit or use our Services, you are agreeing to the use
            of cookies and similar technologies for the purposes described in
            this policy.
          </p>
        </Reveal>

        {/* ================================
            TABLE OF CONTENTS
            ================================ */}
        <Reveal minScale={0.9} triggerRange={50} smoothing={0.08}>
          <nav className="yp-cookies-toc">
            <h2 className="yp-cookies-toc-heading">Table of Contents</h2>
            <ol className="yp-cookies-toc-list">
              <li><a href="#technologies">What technologies are used?</a></li>
              <li><a href="#purposes">What are these technologies used for?</a></li>
              <li><a href="#third-parties">What third parties use these technologies?</a></li>
              <li><a href="#your-choices">Your Choices</a></li>
              <li><a href="#dnt">What is Do Not Track (DNT)?</a></li>
              <li><a href="#resources">Other helpful resources</a></li>
            </ol>
          </nav>
        </Reveal>

        {/* ================================
            1. TECHNOLOGIES
            ================================ */}
        <section id="technologies" className="yp-cookies-section">
          <Reveal minScale={0.85} triggerRange={60} smoothing={0.08}>
            <h2 className="yp-cookies-heading">1. What technologies are used?</h2>
          </Reveal>

          <Reveal minScale={0.9} triggerRange={55} smoothing={0.08}>
            <h3 className="yp-cookies-subheading">Cookies</h3>
            <p className="yp-cookies-text">
              A cookie is a small file placed onto your device that enables
              Youpata features and functionality. Any browser visiting our sites
              may receive cookies from us or cookies from third parties such as
              our customers, partners or service providers. We or third parties
              may also place cookies in your browser when you visit non-Youpata
              sites that display ads or that host our plugins or tags.
            </p>
            <p className="yp-cookies-text">
              We use two types of cookies: <strong>persistent cookies</strong>{' '}
              and <strong>session cookies</strong>. A persistent cookie lasts
              beyond the current session and is used for many purposes, such as
              recognizing you as an existing user, so it&apos;s easier to return
              to Youpata and interact with our Services without signing in
              again. Since a persistent cookie stays in your browser, it will be
              read by Youpata when you return to one of our sites or visit a
              third party site that uses our Services. Session cookies last only
              as long as the session (usually the current visit to a website or
              a browser session).
            </p>

            <h3 className="yp-cookies-subheading">Pixels</h3>
            <p className="yp-cookies-text">
              A pixel is a tiny image that may be embedded within web pages and
              emails, requiring a call (which provides device and visit
              information) to our servers in order for the pixel to be rendered
              in those web pages and emails. We use pixels to learn more about
              your interactions with email content or web content, such as
              whether you interacted with ads or posts. Pixels can also enable
              us and third parties to place cookies on your browser.
            </p>

            <h3 className="yp-cookies-subheading">Local storage</h3>
            <p className="yp-cookies-text">
              Local storage enables a website or application to store
              information locally on your device(s). Local storage may be used
              to improve the Youpata experience, for example, by enabling
              features, remembering your preferences and speeding up site
              functionality.
            </p>

            <h3 className="yp-cookies-subheading">Other similar technologies</h3>
            <p className="yp-cookies-text">
              We also use other tracking technologies, such as mobile advertising
              IDs and tags for similar purposes as described in this Cookie
              Policy. References to similar technologies in this policy includes
              pixels, local storage, and other tracking technologies.
            </p>
          </Reveal>
        </section>

        {/* ================================
            2. PURPOSES
            ================================ */}
        <section id="purposes" className="yp-cookies-section">
          <Reveal minScale={0.85} triggerRange={60} smoothing={0.08}>
            <h2 className="yp-cookies-heading">2. What are these technologies used for?</h2>
          </Reveal>

          <Reveal minScale={0.9} triggerRange={55} smoothing={0.08}>
            <p className="yp-cookies-text">
              Below we describe the purposes for which we use these
              technologies.
            </p>

            <h3 className="yp-cookies-subheading">Authentication</h3>
            <p className="yp-cookies-text">
              We use cookies and similar technologies to recognize you when you
              visit our Services. If you&apos;re signed into Youpata, these
              technologies help us show you the right information and personalize
              your experience in line with your settings. For example, cookies
              enable Youpata to identify you and verify your account.
            </p>

            <h3 className="yp-cookies-subheading">Security</h3>
            <p className="yp-cookies-text">
              We use cookies and similar technologies to make your interactions
              with our Services faster and more secure. For example, we use
              cookies to enable and support our security features, keep your
              account safe and to help us detect malicious activity and
              violations of our User Agreement.
            </p>

            <h3 className="yp-cookies-subheading">Preferences, features and services</h3>
            <p className="yp-cookies-text">
              We use cookies and similar technologies to enable the
              functionality of our Services, such as helping you to fill out
              forms on our Services more easily and providing you with features,
              insights and customized content in conjunction with our plugins. We
              also use these technologies to remember information about your
              browser and your preferences.
            </p>

            <h3 className="yp-cookies-subheading">Customized content</h3>
            <p className="yp-cookies-text">
              We use cookies and similar technologies to customize your
              experience on our Services. For example, we may use cookies to
              remember previous searches so that when you return to our
              services, we can offer additional information that relates to your
              previous search.
            </p>

            <h3 className="yp-cookies-subheading">Plugins on and off Youpata</h3>
            <p className="yp-cookies-text">
              We use cookies and similar technologies to enable Youpata plugins
              both on and off the Youpata sites. For example, our plugins,
              including the &quot;Apply with Youpata&quot; button or the
              &quot;Share&quot; button may be found on Youpata or third-party
              sites, such as the sites of our customers and partners. Our
              plugins use cookies and other technologies to provide analytics
              and recognize you on Youpata and third-party sites.
            </p>

            <h3 className="yp-cookies-subheading">Advertising</h3>
            <p className="yp-cookies-text">
              Cookies and similar technologies help us show relevant advertising
              to you more effectively, both on and off our Services and to
              measure the performance of such ads. We use these technologies to
              learn whether content has been shown to you or whether someone who
              was presented with an ad later came back and took an action (e.g.,
              downloaded a white paper or made a purchase) on another site.
            </p>

            <h3 className="yp-cookies-subheading">Analytics and research</h3>
            <p className="yp-cookies-text">
              Cookies and similar technologies help us learn more about how well
              our Services and plugins perform in different locations. We or our
              service providers use these technologies to understand, improve,
              and research products, features and services, including as you
              navigate through our sites or when you access Youpata from other
              sites, applications or devices.
            </p>
          </Reveal>
        </section>

        {/* ================================
            3. THIRD PARTIES
            ================================ */}
        <section id="third-parties" className="yp-cookies-section">
          <Reveal minScale={0.85} triggerRange={60} smoothing={0.08}>
            <h2 className="yp-cookies-heading">3. What third parties use these technologies in connection with our Services?</h2>
          </Reveal>

          <Reveal minScale={0.9} triggerRange={55} smoothing={0.08}>
            <p className="yp-cookies-text">
              Third parties such as our customers, partners and service
              providers may use cookies in connection with our Services.
            </p>
            <p className="yp-cookies-text">
              For example, third parties may use cookies in their Youpata pages,
              job posts and their advertisements on and off Youpata for their own
              marketing purposes. For an illustration, please visit Youpata&apos;s
              Help Center.
            </p>
            <p className="yp-cookies-text">
              Third parties may also use cookies in connection with our off-site
              Services, such as Youpata ad services. Third parties may use
              cookies to help us to provide our Services. We may also work with
              third parties for our own marketing purposes and to enable us to
              analyze and research our Services.
            </p>
          </Reveal>
        </section>

        {/* ================================
            4. YOUR CHOICES
            ================================ */}
        <section id="your-choices" className="yp-cookies-section">
          <Reveal minScale={0.85} triggerRange={60} smoothing={0.08}>
            <h2 className="yp-cookies-heading">4. Your Choices</h2>
          </Reveal>

          <Reveal minScale={0.9} triggerRange={55} smoothing={0.08}>
            <p className="yp-cookies-text">
              You have choices on how Youpata uses cookies and similar
              technologies. Please note that if you limit the ability of Youpata
              to set cookies and similar technologies, you may worsen your
              overall user experience, since it may no longer be personalized to
              you. It may also stop you from saving customized settings like
              login information.
            </p>

            <h3 className="yp-cookies-subheading">Opt out of targeted advertising</h3>
            <p className="yp-cookies-text">
              As described in Section 2.4 of the Privacy Policy, you have
              choices regarding the personalized ads you may see. Youpata
              Members can adjust their settings. Visitor controls can be found
              in your browser settings.
            </p>
            <p className="yp-cookies-text">
              Some mobile device operating systems such as Android provide the
              ability to control the use of mobile advertising IDs for ads
              personalization. You can learn how to use these controls by
              visiting the manufacturer&apos;s website. We do not use iOS mobile
              advertising IDs for targeted advertising.
            </p>

            <h3 className="yp-cookies-subheading">Browser Controls</h3>
            <p className="yp-cookies-text">
              Most browsers allow you to control cookies through their settings,
              which may be adapted to reflect your consent to the use of
              cookies. Further, most browsers also enable you to review and erase
              cookies, including Youpata cookies. To learn more about browser
              controls, please consult the documentation that your browser
              manufacturer provides.
            </p>
          </Reveal>
        </section>

        {/* ================================
            5. DO NOT TRACK
            ================================ */}
        <section id="dnt" className="yp-cookies-section">
          <Reveal minScale={0.85} triggerRange={60} smoothing={0.08}>
            <h2 className="yp-cookies-heading">5. What is Do Not Track (DNT)?</h2>
          </Reveal>

          <Reveal minScale={0.9} triggerRange={55} smoothing={0.08}>
            <p className="yp-cookies-text">
              DNT is a concept that has been promoted by regulatory agencies such
              as the U.S. Federal Trade Commission (FTC), for the Internet
              industry to develop and implement a mechanism for allowing
              Internet users to control the tracking of their online activities
              across websites by using browser settings. As such, Youpata does
              not generally respond to &quot;do not track&quot; signals.
            </p>
          </Reveal>
        </section>

        {/* ================================
            6. RESOURCES
            ================================ */}
        <section id="resources" className="yp-cookies-section">
          <Reveal minScale={0.85} triggerRange={60} smoothing={0.08}>
            <h2 className="yp-cookies-heading">6. Other helpful resources</h2>
          </Reveal>

          <Reveal minScale={0.9} triggerRange={55} smoothing={0.08}>
            <p className="yp-cookies-text">
              To learn more about advertisers&apos; use of cookies, please visit
              the following links:
            </p>
            <ul className="yp-cookies-list">
              <li>
                <a
                  href="https://www.iab.com"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Internet Advertising Bureau (US)
                </a>
              </li>
              <li>
                <a
                  href="https://www.edaa.eu"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  European Interactive Digital Advertising Alliance (EU)
                </a>
              </li>
              <li>
                <a
                  href="https://www.iabeurope.eu"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Internet Advertising Bureau (EU)
                </a>
              </li>
            </ul>
          </Reveal>
        </section>

        {/* ================================
            CONTACT
            ================================ */}
        <Reveal minScale={0.9} triggerRange={55} smoothing={0.08}>
          <h2 className="yp-cookies-heading">How to Contact Us</h2>
          <p className="yp-cookies-text">
            If you have questions about this Cookie Policy, please contact us
            at:
          </p>
          <p className="yp-cookies-contact">
            <strong>Email:</strong>{' '}
            <a href="mailto:privacy@youpata.com">privacy@youpata.com</a>
            <br />
            <strong>Phone:</strong> +254 758 420 860
            <br />
            <strong>Address:</strong> Nairobi, Kenya
          </p>
        </Reveal>

        {/* ================================
            FOOTNOTE
            ================================ */}
        <Reveal minScale={0.9} triggerRange={50} smoothing={0.08}>
          <p className="yp-cookies-footnote">
            By continuing to use Youpata, you acknowledge that you have read,
            understood, and agree to this Cookie Policy.
          </p>
        </Reveal>
      </div>
    </div>
  )
}

export default Cookies