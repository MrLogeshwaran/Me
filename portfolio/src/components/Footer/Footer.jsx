import { nav, site } from '../../data/site.js'

export default function Footer() {
  return (
    <footer className="site-foot">
      <svg className="foot-wave" id="foot-wave" viewBox="0 0 1200 100" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path d="M-2 44Q300 30 600 44T1202 44V102H-2Z" /></svg>
      <div className="shell">
        <div className="foot-top">
          <div className="foot-id">
            <p className="foot-mark"><i className="morph" aria-hidden="true"></i><span className="hl hl-name">{site.name.toUpperCase()}</span></p>
            <p className="foot-tag">Senior Web Developer</p>
            <a className="hl foot-mail" href={`mailto:${site.email}`}>{site.email}</a>
          </div>
          <nav className="foot-links" aria-label="Footer">
            {nav.map(({ route, label }) => (
              <a className="hl" key={route} href={`#${route}`} data-route={route}>{label}</a>
            ))}
          </nav>
        </div>
        <div className="foot-bottom">
          <p className="foot-copy">© <span id="year">2026</span> {site.name.toUpperCase()}</p>
          <a className="hl foot-psalm" href="https://www.bible.com/bible/114/PSA.115.NKJV" target="_blank" rel="noopener">All glory to GOD · Psalm 115</a>
          <div className="foot-social">
            <a className="ghost" href={site.github} target="_blank" rel="noopener">GitHub ↗</a>
            <a className="ghost" href={site.linkedin} target="_blank" rel="noopener">LinkedIn ↗</a>
            <a className="ghost" href={site.codepen} target="_blank" rel="noopener">CodePen ↗</a>
          </div>
        </div>
      </div>
    </footer>
  )
}
