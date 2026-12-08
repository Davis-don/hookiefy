import './footer.css'

function Footer() {
  const year = new Date().getFullYear()

  return (
    <div className="overall-footer-container">
      <p className="footer-text">
        <span>© {year} Youpata. All rights reserved.</span>
        <span className="footer-sep">•</span>
        <span>
          Developed by{' '}
          <a
            href="https://www.kibstryx.co.ke"
            target="_blank"
            rel="noopener noreferrer"
          >
            Kinstry Systems
          </a>
        </span>
      </p>
    </div>
  )
}

export default Footer