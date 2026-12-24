export default function Award() {
  return (
    <div className="aw">
      <button className="aw-btn" type="button" aria-expanded="false" aria-controls="aw-panel">
        <span className="sr-only aw-lbl">Show the GSAP Showcase award</span>
        <svg className="aw-rim" viewBox="0 0 140 140" aria-hidden="true">
          <path id="aw-rim-path" d="M13,70 A57,57 0 1,1 127,70 A57,57 0 1,1 13,70" fill="none" />
          <text><textPath className="aw-rim-text" href="#aw-rim-path" textLength="358" lengthAdjust="spacing">GSAP Showcase ✦ Winner ✦ GSAP Showcase ✦ Winner ✦ </textPath></text>
        </svg>
        <svg className="aw-ico aw-ico--award" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M8 4h8v5a4 4 0 0 1-8 0V4zM8 6H5.5a2.5 2.5 0 0 0 2.6 4M16 6h2.5a2.5 2.5 0 0 1-2.6 4M12 13v4M8.5 20h7M9.5 17h5v3h-5z" />
        </svg>
        <svg className="aw-ico aw-ico--close" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M6 6l12 12M18 6L6 18" />
        </svg>
      </button>
      <div className="aw-fx" aria-hidden="true"></div>
      <div className="aw-panel" id="aw-panel" role="region" aria-label="GSAP Showcase award" inert>
        <div className="aw-trail" aria-hidden="true"></div>
        <div className="aw-in">
          <p className="aw-kick"><i className="morph" aria-hidden="true"></i>GSAP Showcase · 2026</p>
          <h3 className="aw-title"><span className="aw-t hop">GSAP Showcase</span><br /><em className="aw-t hop">Winner.</em></h3>
          <a className="aw-cta" href="https://gsap.com/showcase/" target="_blank" rel="noopener">See it on the GSAP showcase <span className="aw-arrow" aria-hidden="true"><span>↗</span></span></a>
        </div>
      </div>
    </div>
  )
}
