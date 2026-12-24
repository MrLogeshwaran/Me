import Award from '../Award/Award.jsx'
import Showcase from '../Showcase/Showcase.jsx'

export default function SelectedWork() {
  return (
    <section className="showcase" aria-roledescription="carousel" aria-labelledby="sc-home-title">
      <div className="shell sc-head">
        <span className="label"><b>[01]</b> <span>Selected work</span></span>
        <h2 className="sr-only" id="sc-home-title">Work that went live</h2>
        <a className="arrow-link" href="#projects"><span>All projects</span><span>→</span></a>
      </div>
      <Showcase />
      <Award />
    </section>
  )
}
