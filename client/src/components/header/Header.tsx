import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import './header.css'
import 'bootstrap/dist/css/bootstrap.min.css'

function Header() {
  const navigate = useNavigate()
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <div
      className={`overall-header-container ${scrolled ? 'is-scrolled' : ''}`}
    >
      <div className="header-content">
        <div className="brand_name_header" onClick={() => navigate('/')}>
          <h1>Youpata</h1>
        </div>

        <div className="navigations_header_container">
          <div className="sectional_areas_navs">
            <ul>
              <li onClick={() => navigate('/services')}>Our Services</li>
              <li onClick={() => navigate('/contact')}>Contact us</li>
              <li onClick={() => navigate('/story')}>Our Story</li>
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