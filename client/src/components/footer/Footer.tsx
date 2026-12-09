import { useNavigate } from 'react-router-dom'
import './footer.css'

function Footer() {
  const navigate = useNavigate()
  const year = new Date().getFullYear()

  return (
    <footer className="overall-footer-container">
      {/* ================================
          LINKS ROW
          ================================ */}
      <nav className="footer-links">
        <ul>
          <li onClick={() => navigate('/terms')}>Terms</li>
          <li onClick={() => navigate('/privacy')}>Privacy</li>
          <li onClick={() => navigate('/cookies')}>Cookies</li>
        </ul>
      </nav>

      {/* ================================
          COPYRIGHT ROW
          ================================ */}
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
    </footer>
  )
}

export default Footer