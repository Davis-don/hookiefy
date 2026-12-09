import { useNavigate } from 'react-router-dom'
import Reveal from '../components/reveal/Reveal'
import './privacy.css'

function Privacy() {
  const navigate = useNavigate()

  return (
    <div className="yp-privacy-page">
      {/* ================================
          HEADER — FIXED
          ================================ */}
      <div className="yp-privacy-header">
        <h1 onClick={() => navigate('/')}>Youpata</h1>
      </div>

      {/* ================================
          MAIN CONTENT
          ================================ */}
      <div className="yp-privacy-container">
        <Reveal minScale={0.85} triggerRange={65} smoothing={0.08}>
          <h1 className="yp-privacy-title">Privacy Policy</h1>
        </Reveal>

        <Reveal minScale={0.85} triggerRange={60} smoothing={0.08}>
          <p className="yp-privacy-effective">Effective 3 December 2025</p>
        </Reveal>

        <Reveal minScale={0.85} triggerRange={55} smoothing={0.08}>
          <p className="yp-privacy-mission">
            <strong>Your Privacy Matters.</strong> Youpata&apos;s mission is to
            connect professionals and small businesses to allow them to be more
            productive and successful. Central to this mission is our commitment
            to be transparent about the data we collect about you, how it is
            used and with whom it is shared.
          </p>
          <p className="yp-privacy-mission">
            This Privacy Policy applies when you use our Services (described
            below). We offer our users choices about the data we collect, use
            and share as described in this Privacy Policy, Cookie Policy,
            Settings and our Help Center.
          </p>
        </Reveal>

        {/* ================================
            TABLE OF CONTENTS
            ================================ */}
        <Reveal minScale={0.9} triggerRange={50} smoothing={0.08}>
          <nav className="yp-privacy-toc">
            <h2 className="yp-privacy-toc-heading">Table of Contents</h2>
            <ol className="yp-privacy-toc-list">
              <li><a href="#data-we-collect">Data We Collect</a></li>
              <li><a href="#how-we-use">How We Use Your Data</a></li>
              <li><a href="#how-we-share">How We Share Information</a></li>
              <li><a href="#your-choices">Your Choices and Obligations</a></li>
              <li><a href="#other-info">Other Important Information</a></li>
            </ol>
          </nav>
        </Reveal>

        {/* ================================
            INTRODUCTION
            ================================ */}
        <section className="yp-privacy-section">
          <Reveal minScale={0.85} triggerRange={60} smoothing={0.08}>
            <h2 className="yp-privacy-heading">Introduction</h2>
          </Reveal>

          <Reveal minScale={0.9} triggerRange={55} smoothing={0.08}>
            <p className="yp-privacy-text">
              We are a social network and online platform for professionals.
              People use our Services to find and be found for business
              opportunities, to connect with others and find information. Our
              Privacy Policy applies to any Member or Visitor to our Services.
            </p>
            <p className="yp-privacy-text">
              Our registered users (&quot;Members&quot;) share their
              professional identities, engage with their network, exchange
              knowledge and professional insights, post and view relevant
              content, learn and develop skills, and find business and career
              opportunities. Content and data on some of our Services is
              viewable to non-Members (&quot;Visitors&quot;).
            </p>
            <p className="yp-privacy-text">
              We use the term &quot;Designated Countries&quot; to refer to
              countries in the European Union (EU), European Economic Area
              (EEA), and Switzerland. Members and Visitors located in the
              Designated Countries or the UK can review additional information
              in our European Regional Privacy Notice.
            </p>

            <h3 className="yp-privacy-subheading">Services</h3>
            <p className="yp-privacy-text">
              This Privacy Policy, including our Cookie Policy, applies to your
              use of our Services. This Privacy Policy applies to youpata.com,
              Youpata-branded apps, and other Youpata-branded sites, apps,
              communications and services offered by Youpata
              (&quot;Services&quot;), including off-site Services, such as our
              ad services and the &quot;Apply with Youpata&quot; and
              &quot;Share with Youpata&quot; plugins, but excluding services
              that state that they are offered under a different privacy
              policy.
            </p>

            <h3 className="yp-privacy-subheading">Data Controllers and Contracting Parties</h3>
            <p className="yp-privacy-text">
              If you are in the &quot;Designated Countries&quot;, Youpata
              Ireland Unlimited Company (&quot;Youpata Ireland&quot;) will be
              the controller of your personal data provided to, or collected by
              or for, or processed in connection with our Services.
            </p>
            <p className="yp-privacy-text">
              If you are outside of the Designated Countries, Youpata
              Corporation will be the controller of (or business responsible
              for) your personal data provided to, or collected by or for, or
              processed in connection with our Services.
            </p>
            <p className="yp-privacy-text">
              As a Visitor or Member of our Services, the collection, use and
              sharing of your personal data is subject to this Privacy Policy
              and other documents referenced in this Privacy Policy, as well as
              updates.
            </p>

            <h3 className="yp-privacy-subheading">Change</h3>
            <p className="yp-privacy-text">
              Changes to the Privacy Policy apply to your use of our Services
              after the &quot;effective date.&quot; Youpata (&quot;we&quot; or
              &quot;us&quot;) can modify this Privacy Policy, and if we make
              material changes to it, we will provide notice through our
              Services, or by other means, to provide you the opportunity to
              review the changes before they become effective. If you object to
              any changes, you may close your account.
            </p>
            <p className="yp-privacy-text">
              You acknowledge that your continued use of our Services after we
              publish or send a notice about our changes to this Privacy Policy
              means that the collection, use and sharing of your personal data
              is subject to the updated Privacy Policy, as of its effective
              date.
            </p>
          </Reveal>
        </section>

        {/* ================================
            1. DATA WE COLLECT
            ================================ */}
        <section id="data-we-collect" className="yp-privacy-section">
          <Reveal minScale={0.85} triggerRange={60} smoothing={0.08}>
            <h2 className="yp-privacy-heading">1. Data We Collect</h2>
          </Reveal>

          <Reveal minScale={0.9} triggerRange={55} smoothing={0.08}>
            <h3 className="yp-privacy-subheading">1.1 Data You Provide To Us</h3>
            <p className="yp-privacy-text">
              <strong>Registration.</strong> To create an account you need to
              provide data including your name, email address and/or mobile
              number, general location (e.g., city), and a password. If you
              register for a premium Service, you will need to provide payment
              (e.g., credit card) and billing information.
            </p>
            <p className="yp-privacy-text">
              <strong>Profile.</strong> You have choices about the information
              on your profile, such as your education, work experience, skills,
              photo, city or area, endorsements, and optional verifications of
              information on your profile. You don&apos;t have to provide
              additional information on your profile; however, profile
              information helps you to get more from our Services, including
              helping recruiters and business opportunities find you. It&apos;s
              your choice whether to include sensitive information on your
              profile and to make that sensitive information public. Please do
              not post or add personal data to your profile that you would not
              want to be publicly available.
            </p>
            <p className="yp-privacy-text">
              <strong>Posting and Uploading.</strong> We collect personal data
              from you when you provide, post or upload it to our Services, such
              as when you fill out a form (e.g., with demographic data or
              salary), respond to a survey, or submit a resume or fill out a job
              application on our Services.
            </p>

            <h3 className="yp-privacy-subheading">1.2 Data From Others</h3>
            <p className="yp-privacy-text">
              <strong>Content and News.</strong> You and others may post content
              that includes information about you (as part of articles, posts,
              comments, videos) on our Services. We also may collect public
              information about you, such as professional-related news and
              accomplishments, and make it available as part of our Services.
            </p>
            <p className="yp-privacy-text">
              <strong>Contact and Calendar Information.</strong> We receive
              personal data (including contact information) about you when
              others import or sync their calendar with our Services, associate
              their contacts with Member profiles, scan and upload business
              cards, or send messages using our Services.
            </p>
            <p className="yp-privacy-text">
              <strong>Partners.</strong> We receive personal data (e.g., your
              job title and work email address) about you when you use the
              services of our customers and partners, such as employers or
              prospective employers and applicant tracking systems providing us
              job application data.
            </p>

            <h3 className="yp-privacy-subheading">1.3 Service Use</h3>
            <p className="yp-privacy-text">
              We log usage data when you visit or otherwise use our Services,
              including our sites, app and platform technology, such as when you
              view or click on content or ads, perform a search, install or
              update one of our mobile apps, share articles or apply for jobs.
              We use log-ins, cookies, device information and internet protocol
              (&quot;IP&quot;) addresses to identify you and log your use.
            </p>

            <h3 className="yp-privacy-subheading">1.4 Cookies and Similar Technologies</h3>
            <p className="yp-privacy-text">
              As further described in our Cookie Policy, we use cookies and
              similar technologies (e.g., pixels and ad tags) to collect data
              (e.g., device IDs) to recognize you and your device(s) on, off and
              across different services and devices where you have engaged with
              our Services.
            </p>

            <h3 className="yp-privacy-subheading">1.5 Your Device and Location</h3>
            <p className="yp-privacy-text">
              When you visit or leave our Services (including some plugins and
              our cookies or similar technology on the sites of others), we
              receive the URL of both the site you came from and the one you go
              to and the time of your visit. We also get information about your
              network and device.
            </p>

            <h3 className="yp-privacy-subheading">1.6 Communications</h3>
            <p className="yp-privacy-text">
              We collect information about you when you communicate with others
              through our Services (e.g., when you send, receive, or engage with
              messages, events, or connection requests). This may include
              information that indicates who you are communicating with and
              when.
            </p>

            <h3 className="yp-privacy-subheading">1.7 Workplace and School Provided Information</h3>
            <p className="yp-privacy-text">
              Others buying our Services for your use, such as your employer or
              your school, provide us with personal data about you and your
              eligibility to use the Services that they purchase for use by
              their workers, students or alumni.
            </p>

            <h3 className="yp-privacy-subheading">1.8 Sites and Services of Others</h3>
            <p className="yp-privacy-text">
              We receive information about your visits and interaction with
              services provided by others when you log-in with Youpata or visit
              others&apos; services that include some of our plugins or our ads,
              cookies or similar technologies.
            </p>

            <h3 className="yp-privacy-subheading">1.9 Other</h3>
            <p className="yp-privacy-text">
              Our Services are dynamic, and we often introduce new features,
              which may require the collection of new information. If we collect
              materially different personal data or materially change how we
              collect, use or share your data, we will notify you and may also
              modify this Privacy Policy.
            </p>
          </Reveal>
        </section>

        {/* ================================
            2. HOW WE USE YOUR DATA
            ================================ */}
        <section id="how-we-use" className="yp-privacy-section">
          <Reveal minScale={0.85} triggerRange={60} smoothing={0.08}>
            <h2 className="yp-privacy-heading">2. How We Use Your Data</h2>
          </Reveal>

          <Reveal minScale={0.9} triggerRange={55} smoothing={0.08}>
            <p className="yp-privacy-text">
              We use your data to provide, support, personalize and develop our
              Services. How we use your personal data will depend on which
              Services you use, how you use those Services and the choices you
              make in your settings.
            </p>

            <h3 className="yp-privacy-subheading">2.1 Services</h3>
            <p className="yp-privacy-text">
              <strong>Stay Connected.</strong> Our Services allow you to stay in
              touch and up to date with colleagues, partners, clients, and other
              professional contacts. We use data about you to help others find
              your profile, suggest connections for you and others and enable
              you to invite others to become a Member and connect with you.
            </p>
            <p className="yp-privacy-text">
              <strong>Stay Informed.</strong> Our Services allow you to stay
              informed about news, events and ideas regarding professional
              topics you care about. We use the data we have about you to
              personalize our Services for you, such as by recommending or
              ranking relevant content and conversations.
            </p>
            <p className="yp-privacy-text">
              <strong>Career.</strong> Our Services allow you to explore
              careers, evaluate educational opportunities, and seek out, and be
              found for, career opportunities. Your profile can be found by
              those looking to hire.
            </p>
            <p className="yp-privacy-text">
              <strong>Productivity.</strong> Our Services allow you to
              collaborate with colleagues, search for potential clients,
              customers, partners and others to do business with.
            </p>

            <h3 className="yp-privacy-subheading">2.2 Premium Services</h3>
            <p className="yp-privacy-text">
              We sell premium Services that provide our customers and
              subscribers with customized-search functionality and tools as part
              of our talent, marketing and sales solutions. Customers can export
              limited information from your profile, such as name, headline,
              current company, current title, and general location.
            </p>

            <h3 className="yp-privacy-subheading">2.3 Communications</h3>
            <p className="yp-privacy-text">
              We will contact you through email, mobile phone, notices posted on
              our websites or apps, messages to your Youpata inbox, and other
              ways through our Services. You may change your communication
              preferences at any time. Please be aware that you cannot opt out
              of receiving service messages from us, including security and
              legal notices.
            </p>

            <h3 className="yp-privacy-subheading">2.4 Advertising</h3>
            <p className="yp-privacy-text">
              We target (and measure the performance of) ads to Members,
              Visitors and others both on and off our Services directly or
              through a variety of partners, using data collected by advertising
              technologies, Member-provided information, data from your use of
              our Services, information from advertising partners, and
              information inferred from the above.
            </p>

            <h3 className="yp-privacy-subheading">2.5 Marketing</h3>
            <p className="yp-privacy-text">
              In addition to advertising our Services, we use Members&apos; data
              and content for invitations and communications promoting
              membership and network growth, engagement and our Services.
            </p>

            <h3 className="yp-privacy-subheading">2.6 Developing Services and Research</h3>
            <p className="yp-privacy-text">
              We use data, including public feedback, to conduct research and
              development for our Services in order to provide you and others
              with a better, more intuitive and personalized experience. We may
              also make public data available to researchers to enable
              assessment of the safety and legal compliance of our Services.
            </p>

            <h3 className="yp-privacy-subheading">2.7 Customer Support</h3>
            <p className="yp-privacy-text">
              We use data (which can include your communications) to
              investigate, respond to and resolve complaints and for Service
              issues.
            </p>

            <h3 className="yp-privacy-subheading">2.8 Insights That Do Not Identify You</h3>
            <p className="yp-privacy-text">
              We use your data to perform analytics to produce and share
              insights that do not identify you. For example, we may use your
              data to generate statistics about our Members, their profession or
              industry, to calculate ad impressions served or clicked on.
            </p>

            <h3 className="yp-privacy-subheading">2.9 Security and Investigations</h3>
            <p className="yp-privacy-text">
              We may use your data (including your communications) for security
              purposes or to prevent or investigate possible fraud or other
              violations of the law, our User Agreement and/or attempts to harm
              our Members, Visitors, company, Affiliates, or others.
            </p>
          </Reveal>
        </section>

        {/* ================================
            3. HOW WE SHARE INFORMATION
            ================================ */}
        <section id="how-we-share" className="yp-privacy-section">
          <Reveal minScale={0.85} triggerRange={60} smoothing={0.08}>
            <h2 className="yp-privacy-heading">3. How We Share Information</h2>
          </Reveal>

          <Reveal minScale={0.9} triggerRange={55} smoothing={0.08}>
            <h3 className="yp-privacy-subheading">3.1 Our Services</h3>
            <p className="yp-privacy-text">
              <strong>Profile.</strong> Your profile is fully visible to all
              Members and customers of our Services. Subject to your settings,
              it can also be visible to others on or off of our Services.
            </p>
            <p className="yp-privacy-text">
              <strong>Posts, Likes, Follows, Comments, Messages.</strong> Our
              Services allow viewing and sharing information including through
              posts, likes, follows and comments. When you share an article or a
              post publicly it can be viewed by everyone and re-shared anywhere.
            </p>
            <p className="yp-privacy-text">
              <strong>Enterprise Accounts.</strong> Your employer may offer you
              access to our enterprise Services such as Recruiter, Sales
              Navigator, Youpata Learning or our advertising Campaign Manager.
              Your employer can review and manage your use of such enterprise
              Services.
            </p>

            <h3 className="yp-privacy-subheading">3.2 Communication Archival</h3>
            <p className="yp-privacy-text">
              Some Members (or their employers) need, for legal or professional
              compliance, to archive their communications and social media
              activity. We enable archiving of messages by and to those Members
              outside of our Services.
            </p>

            <h3 className="yp-privacy-subheading">3.3 Others&apos; Services</h3>
            <p className="yp-privacy-text">
              You may link your account with others&apos; services so that they
              can look up your contacts&apos; profiles, post your shares on such
              platforms, or enable you to start conversations with your
              connections on such platforms.
            </p>

            <h3 className="yp-privacy-subheading">3.4 Related Services</h3>
            <p className="yp-privacy-text">
              We will share your personal data with our Affiliates to provide
              and develop our Services. Where allowed, we may combine
              information internally across the different Services covered by
              this Privacy Policy.
            </p>

            <h3 className="yp-privacy-subheading">3.5 Service Providers</h3>
            <p className="yp-privacy-text">
              We use others to help us provide our Services (e.g., maintenance,
              analysis, audit, payments, fraud detection, customer support,
              marketing and development). They will have access to your
              information as reasonably necessary to perform these tasks on our
              behalf and are obligated not to disclose or use it for other
              purposes.
            </p>

            <h3 className="yp-privacy-subheading">3.6 Legal Disclosures</h3>
            <p className="yp-privacy-text">
              It is possible that we will need to disclose information about you
              when required by law, subpoena, or other legal process or if we
              have a good faith belief that disclosure is reasonably necessary
              to investigate, prevent or take action regarding suspected or
              actual illegal activities.
            </p>

            <h3 className="yp-privacy-subheading">3.7 Change in Control or Sale</h3>
            <p className="yp-privacy-text">
              We can also share your personal data as part of a sale, merger or
              change in control, or in preparation for any of these events. Any
              other entity which buys us or part of our business will have the
              right to continue to use your data, but only in the manner set out
              in this Privacy Policy unless you agree otherwise.
            </p>
          </Reveal>
        </section>

        {/* ================================
            4. YOUR CHOICES & OBLIGATIONS
            ================================ */}
        <section id="your-choices" className="yp-privacy-section">
          <Reveal minScale={0.85} triggerRange={60} smoothing={0.08}>
            <h2 className="yp-privacy-heading">4. Your Choices &amp; Obligations</h2>
          </Reveal>

          <Reveal minScale={0.9} triggerRange={55} smoothing={0.08}>
            <h3 className="yp-privacy-subheading">4.1 Data Retention</h3>
            <p className="yp-privacy-text">
              We generally retain your personal data as long as you keep your
              account open or as needed to provide you Services. This includes
              data you or others provided to us and data generated or inferred
              from your use of our Services.
            </p>

            <h3 className="yp-privacy-subheading">4.2 Rights to Access and Control Your Personal Data</h3>
            <p className="yp-privacy-text">
              We provide many choices about the collection, use and sharing of
              your data, from deleting or correcting data you include in your
              profile and controlling the visibility of your posts to
              advertising opt-outs and communication controls.
            </p>
            <ul className="yp-privacy-list">
              <li>
                <strong>Delete Data:</strong> You can ask us to erase or delete
                all or some of your personal data.
              </li>
              <li>
                <strong>Change or Correct Data:</strong> You can edit some of
                your personal data through your account.
              </li>
              <li>
                <strong>Object to, or Limit or Restrict, Use of Data:</strong>{' '}
                You can ask us to stop using all or some of your personal data.
              </li>
              <li>
                <strong>Right to Access and/or Take Your Data:</strong> You can
                ask us for a copy of your personal data.
              </li>
            </ul>

            <h3 className="yp-privacy-subheading">4.3 Account Closure</h3>
            <p className="yp-privacy-text">
              If you choose to close your Youpata account, your personal data
              will generally stop being visible to others on our Services within
              24 hours. We generally delete closed account information within 30
              days of account closure, except as noted below.
            </p>
          </Reveal>
        </section>

        {/* ================================
            5. OTHER IMPORTANT INFORMATION
            ================================ */}
        <section id="other-info" className="yp-privacy-section">
          <Reveal minScale={0.85} triggerRange={60} smoothing={0.08}>
            <h2 className="yp-privacy-heading">5. Other Important Information</h2>
          </Reveal>

          <Reveal minScale={0.9} triggerRange={55} smoothing={0.08}>
            <h3 className="yp-privacy-subheading">5.1 Security</h3>
            <p className="yp-privacy-text">
              We implement security safeguards designed to protect your data,
              such as HTTPS. We regularly monitor our systems for possible
              vulnerabilities and attacks. However, we cannot warrant the
              security of any information that you send us.
            </p>

            <h3 className="yp-privacy-subheading">5.2 Cross-Border Data Transfers</h3>
            <p className="yp-privacy-text">
              We process data both inside and outside of the United States and
              rely on legally-provided mechanisms to lawfully transfer data
              across borders. Countries where we process data may have laws
              which are different from, and potentially not as protective as,
              the laws of your own country.
            </p>

            <h3 className="yp-privacy-subheading">5.3 Lawful Bases for Processing</h3>
            <p className="yp-privacy-text">
              We will only collect and process personal data about you where we
              have lawful bases. Lawful bases include consent, contract and
              &quot;legitimate interests.&quot; Where we rely on your consent to
              process personal data, you have the right to withdraw or decline
              your consent at any time.
            </p>

            <h3 className="yp-privacy-subheading">5.4 Direct Marketing and Do Not Track Signals</h3>
            <p className="yp-privacy-text">
              We currently do not share personal data with third parties for
              their direct marketing purposes without your permission.
            </p>

            <h3 className="yp-privacy-subheading">5.5 Contact Information</h3>
            <p className="yp-privacy-text">
              If you have questions or complaints regarding this Policy, please
              first contact Youpata online. You can also reach us by physical
              mail. If contacting us does not resolve your complaint, you have
              more options.
            </p>
            <p className="yp-privacy-contact">
              <strong>Email:</strong>{' '}
              <a href="mailto:privacy@youpata.com">privacy@youpata.com</a>
              <br />
              <strong>Phone:</strong> +254 758 420 860
              <br />
              <strong>Address:</strong> Nairobi, Kenya
            </p>
          </Reveal>
        </section>

        {/* ================================
            FOOTNOTE
            ================================ */}
        <Reveal minScale={0.9} triggerRange={50} smoothing={0.08}>
          <p className="yp-privacy-footnote">
            By continuing to use Youpata, you acknowledge that you have read,
            understood, and agree to this Privacy Policy.
          </p>
        </Reveal>
      </div>
    </div>
  )
}

export default Privacy