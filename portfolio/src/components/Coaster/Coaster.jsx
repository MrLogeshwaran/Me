export default function Coaster() {
  return (
    <section className="block coaster" id="coaster" aria-labelledby="exp-title">
      <div className="shell">
        <div className="sec-head">
          <div>
            <span className="label"><b>[03]</b> <span>Experience</span></span>
            <h2 id="exp-title" data-split="">Logeshwaran’s tour so far</h2>
          </div>
          <a className="arrow-link" href="#contact" data-contact-title="So, you want the full story?"><span>Ask for my CV</span><span>→</span></a>
        </div>
      </div>
      <div className="coaster-stage">
        <div className="coaster-clip">
          <div className="coaster-world" id="cz-world" aria-hidden="true"></div>
          <div className="cz-boards" id="cz-boards"></div>
          <div className="cz-fx cz-fx--click" aria-hidden="true"></div>
        </div>
      </div>
    </section>
  )
}
