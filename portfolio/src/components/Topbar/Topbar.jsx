import { nav, site } from '../../data/site.js'

export default function Topbar() {
  return (
    <header className="topbar">
      <div className="shell topbar-in">
        <button className="brand" id="brand" type="button">
          <span className="brand-icon" aria-hidden="true">
            <i className="brand-dot morph on"></i>
            <img src="Images/Navimages/exclamation.webp" alt="" width="34" height="34" fetchPriority="low" />
            <img src="Images/Navimages/pow.webp" alt="" width="34" height="34" fetchPriority="low" />
            <img src="Images/Navimages/smash.webp" alt="" width="34" height="34" fetchPriority="low" />
            <img src="Images/Navimages/super.webp" alt="" width="34" height="34" fetchPriority="low" />
            <img src="Images/Navimages/yeah.webp" alt="" width="34" height="34" fetchPriority="low" />
            <img src="bug.svg" alt="" width="34" height="34" fetchPriority="low" />
          </span>
          <span className="brand-text"><span className="hl hl-name">{site.name.toUpperCase()},</span> <span className="brand-is">IS <span className="brand-mask"><span id="brand-word">A Programmer</span></span></span></span>
        </button>
        <span className="spidey-bubble" id="spidey-bubble" role="status"></span>
        <nav className="nav-links" aria-label="Primary">
          {nav.map(({ route, label }) => (
            <a className="hl" key={route} href={`#${route}`} data-route={route}>{label}</a>
          ))}
        </nav>
        <button className="ghost burger" id="burger" type="button" aria-label="Open menu" aria-expanded="false" aria-controls="drawer">☰</button>
      </div>
    </header>
  )
}
