import Showcase from '../Showcase/Showcase.jsx'

export default function FeaturedProjects() {
  return (
    <section className="showcase" aria-roledescription="carousel" aria-labelledby="sc-proj-title">
      <div className="shell sc-head">
        <span className="label"><b>[01]</b> <span>Projects · 2021—2026</span></span>
        <h2 className="sr-only" id="sc-proj-title">Thirty-six sites, live right now</h2>
      </div>
      <Showcase />
    </section>
  )
}
