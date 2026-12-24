import { site } from '../../data/site.js'

export default function Hero() {
  return (
    <section className="ly" id="ly-hero" aria-labelledby="ly-name">
      <svg className="ly-floor" id="ly-floor" viewBox="0 0 1200 100" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path id="ly-floor-path" d="M-2 44Q300 30 600 44T1202 44V102H-2Z" /></svg>
      <div className="ly-field" id="ly-field" aria-hidden="true"></div>
      <div className="shell ly-copy" id="ly-copy">
        <h1 className="ly-name" id="ly-name">
          <span className="sr-only">{site.name}</span>
          <span className="nm" aria-hidden="true">
            <span className="nm-w">
              {[...site.name].map((letter, i) => <span key={i} style={{ '--i': i }}>{letter}</span>)}
              <i className="ly-stop" id="ly-stop"></i>
            </span>
          </span>
        </h1>
        <p className="hero-sub" id="ly-sub">Full-stack developer. I make the internet look good.</p>
        <p className="hero-sub hero-punch" id="ly-punch">You're welcome.</p>
        <div className="ly-cta">
          <a className="btn btn-accent" href="#projects">Hall Of Fame</a>
          <a className="btn btn-line" href="#contact" data-contact-title="You clicked. Now find out.">Click &amp; Find Out</a>
        </div>
        <div className="socials">
          <a className="soc" href={site.github} target="_blank" rel="noopener">GitHub ↗</a>
          <a className="soc" href={site.linkedin} target="_blank" rel="noopener">LinkedIn ↗</a>
          <a className="soc" href={`mailto:${site.email}`}>Gmail ↗</a>
          <a className="soc" href={site.company} target="_blank" rel="noopener">Company ↗</a>
          
        </div>
        <p className="ly-hint"><i className="morph" aria-hidden="true"></i><span className="ly-hint-text" id="ly-hint">Click my badge to see the back.</span><span className="ly-bops" id="ly-bops-wrap" hidden><b id="ly-bops">0</b> <span id="ly-bops-word">bops</span></span></p>
      </div>
      <div className="ly-rig">
        <svg className="ly-strap" aria-hidden="true" focusable="false">
          <path id="ly-path" className="ly-band" />
          <text className="ly-print" dominantBaseline="central"><textPath href="#ly-path" id="ly-tp"></textPath></text>
          <text className="ly-print" id="ly-measure" visibility="hidden"></text>
        </svg>
        <div className="ly-badge" id="ly-badge">
          <div className="ly-flip">
            <div className="ly-face ly-front">
              <div className="ly-head"><span className="ly-slot" aria-hidden="true"></span><span className="ly-pass">All access</span></div>
              <img className="ly-photo" src="Images/Me/logeshwaran-suit.webp" alt={site.name} width="800" height="800" fetchPriority="high" draggable="false" />
              <p className="ly-who" aria-hidden="true">{site.name}</p>
              <p className="ly-role">Software Development Engineer 1</p>
              <p className="ly-role">@ JusLynk</p>
              <div className="ly-foot">
                <span className="status"><span className="dot" aria-hidden="true"></span><span>A follower of JusLynk</span></span>
                <svg className="ly-bars" viewBox="0 0 74 24" aria-hidden="true"><path fill="currentColor" d="M0 0h3v24H0zM5 0h1v24H5zM8 0h2v24H8zM12 0h4v24h-4zM18 0h1v24h-1zM21 0h3v24h-3zM26 0h1v24h-1zM29 0h2v24h-2zM33 0h4v24h-4zM39 0h1v24h-1zM42 0h2v24h-2zM46 0h3v24h-3zM51 0h1v24h-1zM54 0h4v24h-4zM60 0h1v24h-1zM63 0h2v24h-2zM67 0h3v24h-3zM72 0h2v24h-2z" /></svg>
              </div>
            </div>
            <div className="ly-face ly-back">
              <div className="ly-head"><span className="ly-slot" aria-hidden="true"></span><span className="ly-pass">#1 Spider-Man fan</span></div>
              <ul className="ly-stats">
                <li><b>4</b><span>Years shipping for the web</span></li>
                <li><b>50+</b><span>Projects completed</span></li>
                <li><b>36</b><span>Live sites in this portfolio</span></li>
                <li><b>30+</b><span>Technologies in rotation</span></li>
              </ul>
              <img className="ly-spider" src="Images/Spiderman/spider-logo.webp" alt="" width="398" height="540" loading="lazy" decoding="async" fetchPriority="low" draggable="false" />
              <p className="ly-note">WS-0036 · valid anywhere with Wi-Fi</p>
            </div>
          </div>
          <button className="ghost ly-turn" id="ly-turn" type="button" aria-pressed="false">Flip ↻</button>
        </div>
      </div>
      <p className="sr-only" id="ly-stack-sr"></p>
    </section>
  )
}
