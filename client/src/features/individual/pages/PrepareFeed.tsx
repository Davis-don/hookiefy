// src/features/individual/pages/PrepareFeed.tsx
import './preparedfeed.css'
import Preparefeedheader from '../../../components/preparefeed/Preparefeedheader'
import Prefeedcategories from '../../../components/preparefeed/Prefeedcategories'

function PrepareFeed() {
  return (
    <section className="prepare-feed-page">
      <Preparefeedheader />
      <Prefeedcategories/>
    </section>
  )
}

export default PrepareFeed