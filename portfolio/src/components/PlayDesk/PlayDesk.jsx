import LoaderRing from '../LoaderRing/LoaderRing.jsx'

export default function PlayDesk() {
  return (
    <section className="c-pl" aria-labelledby="pl-title">
      <h2 className="sr-only" id="pl-title">Pick one and play</h2>
      <div className="c-desk">
        <div className="c-win" id="pl-win">
          <div className="c-tbar">
            <span className="c-lights" aria-hidden="true"><i></i><i></i><i></i></span>
            <span className="c-wtitle"><span className="c-ico" aria-hidden="true" data-now="glyph"></span><b data-now="title"></b></span>
            <a className="arrow-link" data-now-href="" href="https://os.createdbywilliam.co.za/" target="_blank" rel="noopener"><span>Open full size</span><span className="sr-only">(opens in a new tab)</span><span aria-hidden="true">↗</span></a>
            <button className="c-fold" id="pl-fold" type="button" aria-expanded="true" aria-controls="pl-side" aria-label="Hide the list"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6" /></svg></button>
          </div>
          <div className="c-body">
            <div className="c-side" id="pl-side">
              <button className="c-more" type="button" data-dir="-1" tabIndex="-1" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M15 6l-6 6 6 6" /></svg></button>
              <button className="c-more" type="button" data-dir="1" tabIndex="-1" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M9 6l6 6-6 6" /></svg></button>
              <div className="c-tabs" id="pl-tabs" role="tablist" aria-orientation="vertical" aria-label="Things to play with"></div>
              <p className="c-desc" data-now="desc"></p>
            </div>
            <div className="c-main" id="pl-panel" role="tabpanel">
              <div className="c-stage embed-stage" id="pl-stage">
                <div className="ld" aria-hidden="true">
                  <div className="ld-wipe"><i></i><i></i></div>
                  <div className="embed-loader">
                    <LoaderRing />
                  </div>
                </div>
                <button className="embed-hint" type="button"><span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 2v18l5-5 3.5 7 3-1.4-3.4-6.9H20z" /></svg><span className="hint-text">It's live · click, drag &amp; explore</span></span></button>
                <p className="sr-only" role="status" id="pl-status"></p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
