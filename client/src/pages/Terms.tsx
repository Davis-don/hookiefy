import { useNavigate } from 'react-router-dom'
import Reveal from '../components/reveal/Reveal'
import './terms.css'

function Terms() {
  const navigate = useNavigate()

  return (
    <div className="yp-terms-page">
      {/* ================================
          HEADER — brand
          ================================ */}
      <div className="yp-terms-header">
        <Reveal minScale={0.85} triggerRange={70} smoothing={0.08}>
          <h1 onClick={() => navigate('/')}>Youpata</h1>
        </Reveal>
      </div>

      {/* ================================
          MAIN CONTENT
          ================================ */}
      <div className="yp-terms-container">
        <Reveal minScale={0.85} triggerRange={65} smoothing={0.08}>
          <h1 className="yp-terms-title">User Agreement</h1>
        </Reveal>

        <Reveal minScale={0.85} triggerRange={60} smoothing={0.08}>
          <p className="yp-terms-effective">Effective on 3 December 2025</p>
        </Reveal>

        <Reveal minScale={0.85} triggerRange={55} smoothing={0.08}>
          <p className="yp-terms-mission">
            Our mission is to connect the world&apos;s professionals to allow
            them to be more productive and successful. Our services are designed
            to promote economic opportunity for our members by enabling you and
            millions of other professionals to meet, exchange ideas, learn, and
            find opportunities or employees, work, and make decisions in a
            network of trusted relationships.
          </p>
        </Reveal>

        {/* ================================
            TABLE OF CONTENTS
            ================================ */}
        <Reveal minScale={0.9} triggerRange={50} smoothing={0.08}>
          <nav className="yp-terms-toc">
            <h2 className="yp-terms-toc-heading">Table of Contents</h2>
            <ol className="yp-terms-toc-list">
              <li><a href="#introduction">Introduction</a></li>
              <li><a href="#obligations">Obligations</a></li>
              <li><a href="#rights">Rights and Limits</a></li>
              <li><a href="#disclaimer">Disclaimer and Limit of Liability</a></li>
              <li><a href="#termination">Termination</a></li>
              <li><a href="#governing-law">Governing Law and Dispute Resolution</a></li>
              <li><a href="#general">General Terms</a></li>
              <li><a href="#dos-donts">Youpata &quot;Dos and Don&apos;ts&quot;</a></li>
              <li><a href="#complaints">Complaints Regarding Content</a></li>
              <li><a href="#contact">How To Contact Us</a></li>
            </ol>
          </nav>
        </Reveal>

        {/* ================================
            1. INTRODUCTION
            ================================ */}
        <section id="introduction" className="yp-terms-section">
          <Reveal minScale={0.85} triggerRange={60} smoothing={0.08}>
            <h2 className="yp-terms-heading">1. Introduction</h2>
          </Reveal>

          <Reveal minScale={0.9} triggerRange={55} smoothing={0.08}>
            <h3 className="yp-terms-subheading">1.1 Contract</h3>
            <p className="yp-terms-text">
              When you use our Services you agree to all of these terms. Your use
              of our Services is also subject to our Cookie Policy and our
              Privacy Policy, which covers how we collect, use, share, and store
              your personal information.
            </p>
            <p className="yp-terms-text">
              By creating a Youpata account or accessing or using our Services
              (described below), you are agreeing to enter into a legally
              binding contract with Youpata (even if you are using third party
              credentials or using our Services on behalf of a company). If you
              do not agree to this contract (&quot;Contract&quot; or &quot;User
              Agreement&quot;), do not create an account or access or otherwise
              use any of our Services. If you wish to terminate this Contract
              at any time, you can do so by closing your account and no longer
              accessing or using our Services.
            </p>
            <p className="yp-terms-text">
              As a Visitor or Member of our Services, the collection, use, and
              sharing of your personal data is subject to our Privacy Policy,
              our Cookie Policy and other documents referenced in our Privacy
              Policy, and updates. You acknowledge and have read our Privacy
              Policy.
            </p>

            <h3 className="yp-terms-subheading">Services</h3>
            <p className="yp-terms-text">
              This Contract applies to youpata.com, Youpata-branded apps, and
              other Youpata-related sites, apps, communications, and other
              services that state that they are offered under this Contract
              (&quot;Services&quot;), including the offsite collection of data
              for those Services, such as via our ads and the &quot;Apply with
              Youpata&quot; and &quot;Share with Youpata&quot; plugins.
            </p>

            <h3 className="yp-terms-subheading">Youpata and other Key Terms</h3>
            <p className="yp-terms-text">
              You are entering into this Contract with Youpata (also referred
              to as &quot;we&quot; and &quot;us&quot;).
            </p>
            <p className="yp-terms-text">
              <strong>Designated Countries.</strong> We use the term
              &quot;Designated Countries&quot; to refer to countries in the
              European Union (EU), European Economic Area (EEA), and
              Switzerland.
            </p>
            <p className="yp-terms-text">
              If you reside in the &quot;Designated Countries&quot;, you are
              entering into this Contract with Youpata Ireland Unlimited
              Company (&quot;Youpata Ireland&quot;) and Youpata Ireland will be
              the controller of your personal data provided to, or collected
              by or for, or processed in connection with our Services.
            </p>
            <p className="yp-terms-text">
              If you reside outside of the &quot;Designated Countries&quot;,
              you are entering into this Contract with Youpata Corporation
              (&quot;Youpata Corp.&quot;) and Youpata Corp. will be the
              controller of (or business responsible for) your personal data
              provided to, or collected by or for, or processed in connection
              with our Services.
            </p>
            <p className="yp-terms-text">
              <strong>Affiliates.</strong> Affiliates are companies
              controlling, controlled by or under common control with us,
              including, for example, Youpata Ireland, Youpata Corporation,
              Youpata Singapore and Microsoft Corporation or any of its
              subsidiaries (e.g., Github, Inc.).
            </p>
            <p className="yp-terms-text">
              <strong>Social Action.</strong> Actions that members take on our
              services such as likes, comments, follows, sharing content.
            </p>
            <p className="yp-terms-text">
              <strong>Content.</strong> Content includes, for example, feed
              posts, feedback, comments, profiles, articles (and
              contributions), group posts, job postings, messages (including
              InMails), videos, photos, audio, and/or PDFs.
            </p>

            <h3 className="yp-terms-subheading">1.2 Members and Visitors</h3>
            <p className="yp-terms-text">
              This Contract applies to Members and Visitors.
            </p>
            <p className="yp-terms-text">
              When you register and join the Youpata Services, you become a
              &quot;Member&quot;. If you have chosen not to register for our
              Services, you may access certain features as a
              &quot;Visitor.&quot;
            </p>

            <h3 className="yp-terms-subheading">1.3 Changes</h3>
            <p className="yp-terms-text">
              We may make changes to this Contract.
            </p>
            <p className="yp-terms-text">
              We may modify this Contract, our Privacy Policy and our Cookie
              Policy from time to time. If we materially change these terms or
              if we are legally required to provide notice, we will provide you
              notice through our Services, or by other means, to provide you
              the opportunity to review the changes before they become
              effective. However, we may not always provide prior notice of
              changes to these terms (1) when those changes are legally
              required to be implemented with immediate effect, or (2) when
              those changes relate to a newly launched service or feature. We
              agree that changes cannot be retroactive. If you object to any of
              these changes, you may close your account. Your continued use of
              our Services after we publish or send a notice about our changes
              to these terms means that you are consenting to the updated terms
              as of their effective date.
            </p>
          </Reveal>
        </section>

        {/* ================================
            2. OBLIGATIONS
            ================================ */}
        <section id="obligations" className="yp-terms-section">
          <Reveal minScale={0.85} triggerRange={60} smoothing={0.08}>
            <h2 className="yp-terms-heading">2. Obligations</h2>
          </Reveal>

          <Reveal minScale={0.9} triggerRange={55} smoothing={0.08}>
            <h3 className="yp-terms-subheading">2.1 Service Eligibility</h3>
            <p className="yp-terms-text">
              Here are some promises that you make to us in this Contract:
              You&apos;re eligible to enter into this Contract and you are at
              least our &quot;Minimum Age.&quot;
            </p>
            <p className="yp-terms-text">
              The Services are not for use by anyone under the age of 16.
            </p>
            <p className="yp-terms-text">
              To use the Services, you agree that: (1) you must be the
              &quot;Minimum Age&quot; (described below) or older; (2) you will
              only have one Youpata account, which must be in your real name;
              and (3) you are not already restricted by Youpata from using the
              Services. Creating an account with false information is a
              violation of our terms, including accounts registered on behalf
              of others or persons under the age of 16.
            </p>
            <p className="yp-terms-text">
              &quot;Minimum Age&quot; means 16 years old. However, if law
              requires that you must be older in order for Youpata to lawfully
              provide the Services to you without parental consent (including
              using your personal data) then the Minimum Age is such older age.
            </p>

            <h3 className="yp-terms-subheading">2.2 Your Account</h3>
            <p className="yp-terms-text">
              You will keep your password a secret. You will not share your
              account with anyone else and will follow our policies and the
              law.
            </p>
            <p className="yp-terms-text">
              Members are account holders. You agree to: (1) protect against
              wrongful access to your account (e.g., use a strong password and
              keep it confidential); (2) not share or transfer your account or
              any part of it (e.g., sell or transfer the personal data of
              others by transferring your connections); and (3) follow the law,
              our list of Dos and Don&apos;ts (below), and our Professional
              Community Policies. You are responsible for anything that happens
              through your account unless you close it or report misuse.
            </p>
            <p className="yp-terms-text">
              As between you and others (including your employer), your account
              belongs to you. However, if the Services were purchased by another
              party for you to use in connection with your work for them (e.g.,
              a Recruiter seat or Youpata Learning subscription bought by your
              employer), the party paying for such Service has the right to
              control access to and get reports on your use of such paid
              Service; however, they do not have rights to your personal
              account.
            </p>

            <h3 className="yp-terms-subheading">2.3 Payment</h3>
            <p className="yp-terms-text">
              You&apos;ll honor your payment obligations and you are okay with
              us storing your payment information. You understand that there
              may be fees and taxes that are added to our prices.
            </p>
            <p className="yp-terms-text">
              If you buy any of our paid Services, you agree to pay us the
              applicable fees and taxes and you agree to the additional terms
              specific to the paid Services. Failure to pay these fees will
              result in the termination of your paid Services.
            </p>

            <h3 className="yp-terms-subheading">2.4 Notices and Messages</h3>
            <p className="yp-terms-text">
              You&apos;re okay with us providing notices and messages to you
              through our websites, apps, and contact information. If your
              contact information is out of date, you may miss out on important
              notices.
            </p>
            <p className="yp-terms-text">
              You agree that we will provide notices and messages to you in the
              following ways: (1) within the Services or (2) sent to the
              contact information you provided us (e.g., email, mobile number,
              physical address). You agree to keep your contact information up
              to date.
            </p>

            <h3 className="yp-terms-subheading">2.5 Sharing</h3>
            <p className="yp-terms-text">
              When you share information on our Services, others can see, copy
              and use that information.
            </p>
            <p className="yp-terms-text">
              Our Services allow sharing of information (including content) in
              many ways, such as through your profile, posts, articles, group
              posts, links to news articles, job postings, messages, and
              InMails. Depending on the feature and choices you make,
              information that you share may be seen by other Members, Visitors,
              or others (on or off of the Services).
            </p>
          </Reveal>
        </section>

        {/* ================================
            3. RIGHTS AND LIMITS
            ================================ */}
        <section id="rights" className="yp-terms-section">
          <Reveal minScale={0.85} triggerRange={60} smoothing={0.08}>
            <h2 className="yp-terms-heading">3. Rights and Limits</h2>
          </Reveal>

          <Reveal minScale={0.9} triggerRange={55} smoothing={0.08}>
            <h3 className="yp-terms-subheading">3.1 Your License to Youpata</h3>
            <p className="yp-terms-text">
              You own all of your original content that you provide to us, but
              you also grant us a non-exclusive license to it.
            </p>
            <p className="yp-terms-text">
              You grant Youpata and our Affiliates a worldwide, transferable
              and sublicensable right to use, copy, modify, distribute, publicly
              perform and display, host, and process your content and other
              information without any further consent, notice and/or
              compensation to you or others. These rights are limited in the
              following ways:
            </p>
            <ul className="yp-terms-list">
              <li>
                You can end this license for specific content by deleting such
                content from the Services, or generally by closing your
                account.
              </li>
              <li>
                We will not include your content in advertisements for the
                products and services of third parties to others without your
                separate consent.
              </li>
              <li>
                We will honor the audience choices for shared content (e.g.,
                &quot;Connections only&quot;).
              </li>
              <li>
                While we may edit and make format changes to your content, we
                will take steps to avoid materially modifying the meaning of
                your expression.
              </li>
            </ul>

            <h3 className="yp-terms-subheading">3.2 Service Availability</h3>
            <p className="yp-terms-text">
              We may change, suspend or discontinue any of our Services. We may
              also limit the availability of features, content and other
              information so that they are not available to all Visitors or
              Members.
            </p>

            <h3 className="yp-terms-subheading">3.3 Other Content, Sites and Apps</h3>
            <p className="yp-terms-text">
              Your use of others&apos; content and information posted on our
              Services, is at your own risk. Others may offer their own
              products and services through our Services, and we aren&apos;t
              responsible for those third-party activities.
            </p>

            <h3 className="yp-terms-subheading">3.4 Limits</h3>
            <p className="yp-terms-text">
              Youpata reserves the right to limit your use of the Services,
              including the number of your connections and your ability to
              contact other Members. Youpata reserves the right to restrict,
              suspend, or terminate your account if you breach this Contract or
              the law or are misusing the Services.
            </p>

            <h3 className="yp-terms-subheading">3.5 Intellectual Property Rights</h3>
            <p className="yp-terms-text">
              Youpata reserves all of its intellectual property rights in the
              Services. Trademarks and logos used in connection with the
              Services are the trademarks of their respective owners.
            </p>

            <h3 className="yp-terms-subheading">3.6 Recommendations and Automated Processing</h3>
            <p className="yp-terms-text">
              We use the data and other information that you provide and that
              we have about Members and content on the Services to make
              recommendations for connections, content, ads, and features that
              may be useful to you. Content generated by AI features might be
              inaccurate, incomplete, or misleading. Please review and edit such
              content before sharing with others.
            </p>
          </Reveal>
        </section>

        {/* ================================
            4. DISCLAIMER
            ================================ */}
        <section id="disclaimer" className="yp-terms-section">
          <Reveal minScale={0.85} triggerRange={60} smoothing={0.08}>
            <h2 className="yp-terms-heading">4. Disclaimer and Limit of Liability</h2>
          </Reveal>

          <Reveal minScale={0.9} triggerRange={55} smoothing={0.08}>
            <h3 className="yp-terms-subheading">4.1 No Warranty</h3>
            <p className="yp-terms-text">
              YOUPATA AND ITS AFFILIATES MAKE NO REPRESENTATION OR WARRANTY
              ABOUT THE SERVICES, INCLUDING ANY REPRESENTATION THAT THE SERVICES
              WILL BE UNINTERRUPTED OR ERROR-FREE, AND PROVIDE THE SERVICES
              (INCLUDING CONTENT, OUTPUT AND INFORMATION) ON AN &quot;AS
              IS&quot; AND &quot;AS AVAILABLE&quot; BASIS. TO THE FULLEST EXTENT
              PERMITTED UNDER APPLICABLE LAW, YOUPATA AND ITS AFFILIATES
              DISCLAIM ANY IMPLIED OR STATUTORY WARRANTY, INCLUDING ANY IMPLIED
              WARRANTY OF TITLE, ACCURACY, NON-INFRINGEMENT, MERCHANTABILITY OR
              FITNESS FOR A PARTICULAR PURPOSE.
            </p>

            <h3 className="yp-terms-subheading">4.2 Exclusion of Liability</h3>
            <p className="yp-terms-text">
              TO THE FULLEST EXTENT PERMITTED BY LAW, YOUPATA AND ITS
              AFFILIATES WILL NOT BE LIABLE IN CONNECTION WITH THIS CONTRACT FOR
              LOST PROFITS OR LOST BUSINESS OPPORTUNITIES, REPUTATION, LOSS OF
              DATA OR ANY INDIRECT, INCIDENTAL, CONSEQUENTIAL, SPECIAL OR
              PUNITIVE DAMAGES.
            </p>
            <p className="yp-terms-text">
              YOUPATA AND ITS AFFILIATES WILL NOT BE LIABLE TO YOU IN CONNECTION
              WITH THIS CONTRACT FOR ANY AMOUNT THAT EXCEEDS (A) THE TOTAL FEES
              PAID OR PAYABLE BY YOU TO YOUPATA FOR THE SERVICES DURING THE TERM
              OF THIS CONTRACT, IF ANY, OR (B) US $1000.
            </p>
          </Reveal>
        </section>

        {/* ================================
            5. TERMINATION
            ================================ */}
        <section id="termination" className="yp-terms-section">
          <Reveal minScale={0.85} triggerRange={60} smoothing={0.08}>
            <h2 className="yp-terms-heading">5. Termination</h2>
          </Reveal>

          <Reveal minScale={0.9} triggerRange={55} smoothing={0.08}>
            <p className="yp-terms-text">
              Both you and Youpata may terminate this Contract at any time with
              notice to the other. On termination, you lose the right to access
              or use the Services.
            </p>
            <p className="yp-terms-text">
              The following shall survive termination: our rights to use and
              disclose your feedback; Section 3 (subject to 3.1.1); Sections 4,
              6, 7, and 8.2 of this Contract; and any amounts owed by either
              party prior to termination remain owed after termination.
            </p>
          </Reveal>
        </section>

        {/* ================================
            6. GOVERNING LAW
            ================================ */}
        <section id="governing-law" className="yp-terms-section">
          <Reveal minScale={0.85} triggerRange={60} smoothing={0.08}>
            <h2 className="yp-terms-heading">6. Governing Law and Dispute Resolution</h2>
          </Reveal>

          <Reveal minScale={0.9} triggerRange={55} smoothing={0.08}>
            <p className="yp-terms-text">
              If you live in the Designated Countries, the laws of Ireland
              govern all claims related to Youpata&apos;s provision of the
              Services, but this shall not deprive you of the mandatory
              consumer protections under the law of the country to which we
              direct your Services where you have habitual residence.
            </p>
            <p className="yp-terms-text">
              For others outside of Designated Countries, including those who
              live outside of the United States: You and Youpata agree that the
              laws of the State of California, U.S.A., excluding its conflict
              of laws rules, shall exclusively govern any dispute relating to
              this Contract and/or the Services.
            </p>
          </Reveal>
        </section>

        {/* ================================
            7. GENERAL TERMS
            ================================ */}
        <section id="general" className="yp-terms-section">
          <Reveal minScale={0.85} triggerRange={60} smoothing={0.08}>
            <h2 className="yp-terms-heading">7. General Terms</h2>
          </Reveal>

          <Reveal minScale={0.9} triggerRange={55} smoothing={0.08}>
            <p className="yp-terms-text">
              If a court with authority over this Contract finds any part of it
              unenforceable, you and we agree that the court should modify the
              terms to make that part enforceable while still achieving its
              intent.
            </p>
            <p className="yp-terms-text">
              This Contract is the only agreement between us regarding the
              Services and supersedes all prior agreements for the Services. If
              we don&apos;t act to enforce a breach of this Contract, that does
              not mean that Youpata has waived its right to enforce this
              Contract.
            </p>
          </Reveal>
        </section>

        {/* ================================
            8. DOS AND DON'TS
            ================================ */}
        <section id="dos-donts" className="yp-terms-section">
          <Reveal minScale={0.85} triggerRange={60} smoothing={0.08}>
            <h2 className="yp-terms-heading">8. Youpata &quot;Dos and Don&apos;ts&quot;</h2>
          </Reveal>

          <Reveal minScale={0.9} triggerRange={55} smoothing={0.08}>
            <p className="yp-terms-text">
              Youpata is a community of professionals. This list of &quot;Dos
              and Don&apos;ts&quot; along with our Professional Community
              Policies limits what you can and cannot do on our Services.
            </p>

            <h3 className="yp-terms-subheading">8.1 Dos</h3>
            <p className="yp-terms-text">You agree that you will:</p>
            <ul className="yp-terms-list">
              <li>
                Comply with all applicable laws, including privacy laws,
                intellectual property laws, anti-spam laws, export control laws,
                and other applicable laws and regulatory requirements.
              </li>
              <li>
                Provide accurate contact and identity information to us and keep
                it updated.
              </li>
              <li>Use your real name on your profile.</li>
              <li>Use the Services in a professional manner.</li>
            </ul>

            <h3 className="yp-terms-subheading">8.2 Don&apos;ts</h3>
            <p className="yp-terms-text">You agree that you will not:</p>
            <ul className="yp-terms-list">
              <li>
                Create a false identity on Youpata, misrepresent your identity,
                create a Member profile for anyone other than yourself, or use
                or attempt to use another&apos;s account.
              </li>
              <li>
                Develop, support or use software, devices, scripts, robots or
                any other means to scrape or copy the Services.
              </li>
              <li>
                Override any security feature or bypass or circumvent any access
                controls or use limits of the Services.
              </li>
              <li>
                Copy, use, display or distribute any information obtained from
                the Services without the consent of the content owner.
              </li>
              <li>
                Disclose information that you do not have the consent to
                disclose (such as confidential information of others, including
                your employer).
              </li>
              <li>
                Violate the intellectual property rights of others, including
                copyrights, patents, trademarks, trade secrets or other
                proprietary rights.
              </li>
              <li>
                Post anything that contains software viruses, worms, or any
                other harmful code.
              </li>
              <li>
                Reverse engineer, decompile, disassemble, decipher or otherwise
                attempt to derive the source code for the Services.
              </li>
              <li>
                Imply or state that you are affiliated with or endorsed by
                Youpata without our express consent.
              </li>
              <li>
                Rent, lease, loan, trade, sell/re-sell or otherwise monetize the
                Services or related data without Youpata&apos;s consent.
              </li>
              <li>
                Use bots or other unauthorized automated methods to access the
                Services or drive inauthentic engagement.
              </li>
              <li>
                Engage in &quot;framing,&quot; &quot;mirroring,&quot; or
                otherwise simulating the appearance or function of the
                Services.
              </li>
              <li>
                Interfere with the operation of, or place an unreasonable load
                on, the Services.
              </li>
              <li>
                Use our Services to do anything that is unlawful, misleading,
                discriminatory, fraudulent or deceitful.
              </li>
              <li>
                Misuse our reporting or appeals process.
              </li>
            </ul>
          </Reveal>
        </section>

        {/* ================================
            9. COMPLAINTS
            ================================ */}
        <section id="complaints" className="yp-terms-section">
          <Reveal minScale={0.85} triggerRange={60} smoothing={0.08}>
            <h2 className="yp-terms-heading">9. Complaints Regarding Content</h2>
          </Reveal>

          <Reveal minScale={0.9} triggerRange={55} smoothing={0.08}>
            <p className="yp-terms-text">
              We ask that you report content and other information that you
              believe violates your rights (including intellectual property
              rights), our Professional Community Policies or otherwise
              violates this Contract or the law.
            </p>
            <p className="yp-terms-text">
              We respect the intellectual property rights of others. We require
              that information shared by Members be accurate and not in
              violation of the intellectual property rights or other rights of
              third parties.
            </p>
          </Reveal>
        </section>

        {/* ================================
            10. CONTACT
            ================================ */}
        <section id="contact" className="yp-terms-section">
          <Reveal minScale={0.85} triggerRange={60} smoothing={0.08}>
            <h2 className="yp-terms-heading">10. How To Contact Us</h2>
          </Reveal>

          <Reveal minScale={0.9} triggerRange={55} smoothing={0.08}>
            <p className="yp-terms-text">
              For general inquiries, you may contact us online. For legal
              notices or service of process, you may write us at:
            </p>
            <p className="yp-terms-contact">
              <strong>Email:</strong>{' '}
              <a href="mailto:legal@youpata.com">legal@youpata.com</a>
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
          <p className="yp-terms-footnote">
            By continuing to use Youpata, you acknowledge that you have read,
            understood, and agree to this User Agreement.
          </p>
        </Reveal>
      </div>
    </div>
  )
}

export default Terms