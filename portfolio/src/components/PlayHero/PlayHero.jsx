export default function PlayHero() {
  return (
    <section className="f-hero" aria-labelledby="play-title">
      <canvas className="f-field" aria-hidden="true"></canvas>
      <div className="shell f-hero-in">
        <span className="label"><b>[01]</b> <span>Playground</span></span>
        <h1 className="f-title hop" id="play-title" data-letters="" data-stamp="">Things I built after hours</h1>
        <p className="prose" data-split="" data-delay=".8">Experiments, widgets and games, all self-contained and running on their own pages.</p>
      </div>
    </section>
  )
}
