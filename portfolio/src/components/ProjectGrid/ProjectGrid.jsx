import { useEffect, useRef, useState } from 'react'
import { CATS, FEATURED, PROJECTS } from '../../data/projects.js'
import { GS } from '../../lib/dom.js'
import ProjectCard from '../ProjectCard/ProjectCard.jsx'

// Everything that isn't already in the carousel above.
const inCarousel = FEATURED.filter((f) => !f.grid).map((f) => f.key)
const projects = PROJECTS.filter((p) => !inCarousel.includes(p.t))
const filters = [['all', 'All'], ...[...new Set(projects.map((p) => p.cat))].map((cat) => [cat, CATS[cat]])]

export default function ProjectGrid() {
  const [filter, setFilter] = useState('all')
  const firstRender = useRef(true)
  const matches = (p) => filter === 'all' || p.cat === filter

  // The page height changes with the filter, so scroll animations need new positions.
  useEffect(() => {
    if (firstRender.current) firstRender.current = false
    else if (GS) window.ScrollTrigger.refresh()
  }, [filter])

  return (
    <div className="tinted">
      <div className="shell">
        <section className="sec">
          <div className="subhead">
            <h3>Everything else</h3>
            <span className="label" id="proj-count">{projects.length} sites</span>
          </div>
          <div className="filters" id="filters" role="group" aria-label="Filter projects">
            {filters.map(([cat, label]) => (
              <button className="chip" type="button" key={cat} data-cat={cat} aria-pressed={cat === filter} onClick={() => setFilter(cat)}>{label}</button>
            ))}
          </div>
          <div className="cards" id="all-cards">
            {projects.map((p, i) => <ProjectCard key={p.t} project={p} index={i} hidden={!matches(p)} />)}
          </div>
          <p id="no-results" className="prose" hidden={projects.some(matches)} style={{ paddingTop: '22px' }}>Nothing in that category — try another filter.</p>
        </section>
      </div>
    </div>
  )
}
