import { nav, site } from '../../data/site.js'

export default function Drawer() {
  return (
    <>
    <div id="scrim"></div>
    <aside id="drawer" aria-label="Menu" inert>
      <div className="drawer-top">
        <span className="label">Menu</span>
        <button className="ghost" id="close-drawer" type="button" aria-label="Close menu">✕</button>
      </div>
      {nav.map(({ route, label }, i) => (
        <a key={route} href={`#${route}`} data-route={route}><i aria-hidden="true">0{i + 1}</i><span className="hl">{label}</span></a>
      ))}
      <div className="drawer-foot">
        <a href={`mailto:${site.email}`}>{site.email}</a>
        <a href={site.github} target="_blank" rel="noopener">{site.github.replace('https://', '')}</a>
        <a href={site.codepen} target="_blank" rel="noopener">{site.codepen.replace('https://', '')}</a>
      </div>
    </aside>
    </>
  )
}
