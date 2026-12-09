import { useEffect, useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import './header.css'
import 'bootstrap/dist/css/bootstrap.min.css'

function Header() {
  const navigate = useNavigate()
  const location = useLocation()
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  /** Scroll to a section on the homepage. If not on "/", go home first. */
  const scrollToSection = (sectionId: string) => {
    if (location.pathname !== '/') {
      // Navigate home, then scroll after render
      navigate('/')
      setTimeout(() => {
        document.getElementById(sectionId)?.scrollIntoView({
          behavior: 'smooth',
          block: 'start',
        })
      }, 100)
    } else {
      document.getElementById(sectionId)?.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      })
    }
  }

  return (
    <div
      className={`overall-header-container ${scrolled ? 'is-scrolled' : ''}`}
    >
      <div className="header-content">
        <div
          className="brand_name_header"
          onClick={() => scrollToSection('home')}
        >
          <h1>Youpata</h1>
        </div>

        <div className="navigations_header_container">
          <div className="sectional_areas_navs">
            <ul>
              <li onClick={() => scrollToSection('services')}>Our Services</li>
              <li onClick={() => scrollToSection('about')}>About Us</li>
              <li onClick={() => scrollToSection('discover')}>Explore</li>
            </ul>
          </div>

          <div className="call_to_action_header_btns">
            <ul>
              <li>
                <button
                  className="btn btn-outline-primary"
                  onClick={() => navigate('/signin')}
                >
                  Sign in
                </button>
              </li>
              <li>
                <button onClick={() => navigate('/join')}>Join Now</button>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Header