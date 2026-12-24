import Band from '../components/Band/Band.jsx'
import FeaturedProjects from '../components/FeaturedProjects/FeaturedProjects.jsx'
import ProjectGrid from '../components/ProjectGrid/ProjectGrid.jsx'

export default function Projects() {
  return (
    <section className="page" id="page-projects" hidden>
      <h1 className="sr-only">Projects</h1>
      <FeaturedProjects />
      <ProjectGrid />
      <Band
        accent="var(--mint)"
        title="Don't Miss Out"
        text="Warning: Not clicking this button may result in severe FOMO."
        button="Include Me →"
        contactTitle="Welcome to the in-crowd"
      />
    </section>
  )
}
