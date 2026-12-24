import { CATS } from '../../data/projects.js'
import { ACCENTS, IMG_BASE } from '../../lib/dom.js'

function Screenshot({ img }) {
  const src = IMG_BASE + img
  // Pictures in Images/Projects also exist in 360px and 720px versions.
  const sizes = img.startsWith('Projects/')
    ? {
        srcSet: `${src.replace(/\.webp$/, '-360.webp')} 360w, ${src.replace(/\.webp$/, '-720.webp')} 720w, ${src} 1440w`,
        sizes: '(max-width: 760px) 46vw, 400px',
      }
    : {}
  return (
    <img loading="lazy" decoding="async" {...sizes} src={src} alt=""
      onLoad={(e) => e.currentTarget.classList.add('ready')} onError={(e) => { e.currentTarget.hidden = true }} />
  )
}

export default function ProjectCard({ project, index, hidden }) {
  const live = project.url && project.url !== '#'
  return (
    <article className="card" data-cat={project.cat} style={{ '--accent': ACCENTS[index % 4] }} hidden={hidden}>
      <div className="shot">
        <div className="art">
          <span className="loading" role="img" aria-label="Loading preview">
            {ACCENTS.slice(0, 3).map((c, i) => <i className="pulse-dot" key={c} style={{ '--c': c, animationDelay: `${i * 0.16}s` }}></i>)}
          </span>
        </div>
        {project.img && <Screenshot img={project.img} />}
      </div>
      <div className="card-body">
        <span className="label">{CATS[project.cat]}</span>
        <h4>{project.t}</h4>
        <p>{project.desc}</p>
        <div className="tags">{project.tech.map((x) => <span className="tag" key={x}>{x}</span>)}</div>
        {live
          ? <a className="arrow-link" href={project.url} target="_blank" rel="noopener"><span>Visit site</span><span>↗</span></a>
          : <span className="label">Private link</span>}
      </div>
    </article>
  )
}
