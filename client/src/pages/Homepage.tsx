import './homepage.css'
import Hero from '../components/Homepagehero/Hero'
import Homediscover from '../components/homepagediscover/Homediscover'
import About from '../components/about/About'
import Services from '../components/services/Services'

function Homepage() {
  return (
    <div className="overall-homepage-container">
      <section id="home">
        <Hero />
      </section>

      <section id="discover">
        <Homediscover />
      </section>

      <section id="about">
        <About />
      </section>

      <section id="services">
        <Services />
      </section>
    </div>
  )
}

export default Homepage