// src/components/preparefeed/Preparefeedheader.tsx

import './preparefeedheader.css'


function Preparefeedheader() {
  return (
    <header className="pf-header">
      {/* Rounded "Y" logo — no wordmark */}
      <div className="pf-brand" aria-label="Youpata">
        <span className="pf-brand-mark" aria-hidden="true">Y</span>
      </div>

      <h1 className="pf-title">Customize your feed</h1>

      <p className="pf-statement">
        Every selection you make improves your feed.
      </p>
    </header>
  )
}

export default Preparefeedheader