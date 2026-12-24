import LoaderRing from '../LoaderRing/LoaderRing.jsx'

export default function LivePreview() {
  return (
    <section className="os-sec" aria-labelledby="live-title">
      <div className="shell">
        <div className="sec-head">
          <div>
            <span className="label"><b>[03]</b> <span>Live preview</span></span>
            <h2 id="live-title"><span className="os-name stamp" data-letters="">Williams OS</span><span data-split="">, running right here</span></h2>
          </div>
          <a className="arrow-link" data-anim="up" href="https://os.createdbywilliam.co.za/" target="_blank" rel="noopener"><span>Open full size</span><span className="sr-only">(opens in a new tab)</span><span aria-hidden="true">↗</span></a>
        </div>
        <div className="embed-intro">
          <p className="prose" data-anim="up">Yes, it’s real. Click around, open some apps and try not to break anything. (Kidding. It’s built to be broken.) It fits whatever screen you throw at it, phone included.</p>
          <div className="embed-meta" data-anim="up">
            <span>Loads automatically as you scroll to it</span>
            <span>Sandboxed</span>
            <span>Responsive, not scaled</span>
          </div>
        </div>
      </div>
      <div className="os-wide">
        <div className="tour" id="tour">
          <ul className="notes">
            <li className="note n-icons" data-to="icons"><b className="hl">Click any icon</b> <span>to open it</span></li>
            <li className="note n-apps" data-to="apps"><b className="hl">Paint, Calculator, Music:</b> <span>try them</span></li>
            <li className="note n-menu" data-to="menu"><b className="hl">Right-click</b> <span>the desktop: new folders, settings, or a clean slate</span></li>
            <li className="note n-clock" data-to="clock"><b className="hl">That clock</b> <span>is your real time</span></li>
          </ul>
          <div className="embed" data-anim="up">
            <div className="embed-bar">
              <span className="embed-dots" aria-hidden="true"><i></i><i></i><i></i></span>
              <span className="embed-url">os.createdbywilliam.co.za</span>
              <a className="embed-open" href="https://os.createdbywilliam.co.za/" target="_blank" rel="noopener"><span>Open full size</span> ↗<span className="sr-only">(opens in a new tab)</span></a>
            </div>
            <div className="embed-stage">
              <div className="embed-loader" aria-hidden="true">
                <LoaderRing />
              </div>
              <button className="embed-hint" type="button"><span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 2v18l5-5 3.5 7 3-1.4-3.4-6.9H20z" /></svg><span className="hint-text">It's live · click, drag &amp; explore</span></span></button>
              <iframe data-src="https://os.createdbywilliam.co.za/" title="Williams OS (live preview)" referrerPolicy="no-referrer-when-downgrade"></iframe>
            </div>
          </div>
          <svg className="arrows" aria-hidden="true" focusable="false" />
        </div>
      </div>
    </section>
  )
}
