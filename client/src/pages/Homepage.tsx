import './homepage.css'
import Hero from '../components/Homepagehero/Hero'
import Homediscover from '../components/homepagediscover/Homediscover'
function Homepage() {
  return (
    <div className="overall-homepage-container">
        <Hero/>
        <Homediscover/>
        </div>
  )
}

export default Homepage