export default function Process() {
  return (
    <section className="process" id="process" aria-labelledby="process-title">
      <div className="pr-stage">
        <div className="pr-intro">
          <div className="shell pr-intro-in">
            <h2 className="pr-heading" id="process-title" data-letters="">How I work</h2>
            <p className="statement pr-statement">Site falls apart on mobile? Loads slower than a Monday? Built by a guy who’s since moved to Australia and isn’t answering emails? Been there, fixed that. I’ll pull your site’s code apart and put it back together as a proper work of art. Fair warning: it’ll never be the same again.</p>
            <p className="pr-kicker stamp is-idle" data-letters="">Boring process. Great website.</p>
          </div>
        </div>
        <div className="pr-steps" id="pr-steps" role="region" aria-roledescription="carousel" aria-label="How I work, step by step">
          <article className="pr-step" style={{ '--accent': 'var(--pink)' }} aria-roledescription="slide" aria-label="1 of 3">
            <picture>
              <source media="(max-width: 760px)" srcSet="Images/Process/scope-m.webp" />
              <img className="pr-bg" src="Images/Process/scope.webp" srcSet="Images/Process/scope-960.webp 960w, Images/Process/scope.webp 1920w" sizes="(max-aspect-ratio: 3/2) 150vh, 100vw" alt="" loading="lazy" decoding="async" />
            </picture>
            <span className="pr-num" aria-hidden="true">01</span>
            <div className="shell pr-copy">
              <span className="pr-n"><i className="morph" aria-hidden="true"></i><span>01 / SCOPE</span></span>
              <h3 className="pr-title" data-letters="">Questions first. Code later.</h3>
              <p>I ask all the annoying questions up front, so you don’t get 47 emails from me later. Then you get a sketch and a plain-English plan to sign off before I write a single line of code. (Building the same thing twice is not my love language.)</p>
            </div>
          </article>
          <article className="pr-step" style={{ '--accent': 'var(--mint)' }} aria-roledescription="slide" aria-label="2 of 3">
            <picture>
              <source media="(max-width: 760px)" srcSet="Images/Process/build-m.webp" />
              <img className="pr-bg" src="Images/Process/build.webp" srcSet="Images/Process/build-960.webp 960w, Images/Process/build.webp 1920w" sizes="(max-aspect-ratio: 3/2) 150vh, 100vw" alt="" loading="lazy" decoding="async" />
            </picture>
            <span className="pr-num" aria-hidden="true">02</span>
            <div className="shell pr-copy">
              <span className="pr-n"><i className="morph" aria-hidden="true"></i><span>02 / BUILD</span></span>
              <h3 className="pr-title" data-letters="">Bite-sized, not big-bang</h3>
              <p>First up is usually the login page. Three business days, give or take a “quick fix” that eats a weekend. After that, you’ll get an update every two weeks or so. You can’t rush art, but you can keep people in the loop. Unlike the guy who vanished for three months and came back with a hero section.</p>
            </div>
          </article>
          <article className="pr-step" style={{ '--accent': 'var(--blue)' }} aria-roledescription="slide" aria-label="3 of 3">
            <picture>
              <source media="(max-width: 760px)" srcSet="Images/Process/handover-m.webp" />
              <img className="pr-bg" src="Images/Process/handover.webp" srcSet="Images/Process/handover-960.webp 960w, Images/Process/handover.webp 1920w" sizes="(max-aspect-ratio: 3/2) 150vh, 100vw" alt="" loading="lazy" decoding="async" />
            </picture>
            <span className="pr-num" aria-hidden="true">03</span>
            <div className="shell pr-copy">
              <span className="pr-n"><i className="morph" aria-hidden="true"></i><span>03 / HAND OVER</span></span>
              <h3 className="pr-title" data-letters="">No hostage situations</h3>
              <p>You get the keys, the docs and a proper walkthrough (if I’m feeling generous). Any bugs still hiding behind the server rack get evicted, and then it’s the real deal: going live. No pressure. Okay, a little pressure.</p>
            </div>
          </article>
        </div>
        <div className="shell pr-nav">
          <span className="sc-count" id="pr-count" aria-hidden="true">01 / 03</span>
          <button className="sc-btn" type="button" data-step="-1" aria-label="Previous step" aria-disabled="true"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6" /></svg></button>
          <button className="sc-btn sc-btn--next" type="button" data-step="1" aria-label="Next step" aria-disabled="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg></button>
          <p className="sr-only" id="pr-live" aria-live="polite" aria-atomic="true"></p>
        </div>
        <div className="pr-bars" aria-hidden="true"><i><b></b></i><i><b></b></i><i><b></b></i></div>
      </div>
    </section>
  )
}
