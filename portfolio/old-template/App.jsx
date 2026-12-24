import { useEffect, useRef, useState } from 'react'
import Lenis from 'lenis'
import 'lenis/dist/lenis.css'
import Kolam from './Kolam.jsx'
import { projects, services, site } from './content.js'
import './App.css'

function useMotion(root) {
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((e) => {
        if (!e.isIntersecting) return
        e.target.classList.add('in')
        observer.unobserve(e.target)
      }),
      { threshold: 0.2 },
    )
    root.current.querySelectorAll('[data-reveal]').forEach((el) => observer.observe(el))

    let lenis
    const words = [...root.current.querySelectorAll('.about span')]
    const update = () => {
      root.current.style.setProperty('--turn', `${window.scrollY * 0.04}deg`)
      const line = window.innerHeight * 0.72
      words.forEach((w) => w.classList.toggle('lit', w.getBoundingClientRect().top < line))
    }
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      lenis = new Lenis({ autoRaf: true, anchors: true })
      window.addEventListener('scroll', update, { passive: true })
      update()
    } else {
      words.forEach((w) => w.classList.add('lit'))
    }
    return () => {
      observer.disconnect()
      lenis?.destroy()
      window.removeEventListener('scroll', update)
    }
  }, [root])
}

export default function App() {
  const root = useRef(null)
  const [seed, setSeed] = useState(8)
  useMotion(root)

  return (
    <div ref={root}>
      <header className="nav">
        <a href="#top">{site.name.join(' ')}</a>
        <nav aria-label="Main">
          <a href="#work">Work</a>
          <a href="#about">About</a>
          <a href="#contact">Contact</a>
        </nav>
      </header>

      <main>
        <section className="hero" id="top">
          <button className="hero-kolam" type="button" onClick={() => setSeed((s) => s + 1)} aria-label="Draw a new kolam">
            <Kolam size={7} seed={seed} className="draw" />
          </button>
          <h1>
            {site.name.map((part, i) => (
              <span className="mask" key={part}><span style={{ '--d': `${200 + i * 120}ms` }}>{part}</span></span>
            ))}
          </h1>
          <div className="hero-foot">
            <p>{site.role}<br />{site.place}</p>
            <p>{site.intro}</p>
          </div>
        </section>

        <section className="work" id="work">
          <h2>Selected work</h2>
          {projects.map((p) => (
            <article className={`project ${p.tone}`} key={p.title}>
              <div className="project-text">
                <p>{p.kind}, {p.year}</p>
                <h3>{p.title}</h3>
                <p>{p.text}</p>
                {p.href !== '#' && <a href={p.href}>Visit the site</a>}
              </div>
              <div className="project-art" data-reveal>
                {p.image ? <img src={p.image} alt={p.title} /> : <Kolam size={5} seed={p.seed} />}
              </div>
            </article>
          ))}
        </section>

        <section className="about" id="about">
          <h2>About</h2>
          <p>{site.about.split(' ').map((w, i) => <span key={i}>{w} </span>)}</p>
        </section>

        <section className="services" aria-labelledby="services-title">
          <h2 id="services-title">What I do</h2>
          <ul>
            {services.map((s) => (
              <li key={s.title} data-reveal><h3>{s.title}</h3><p>{s.text}</p></li>
            ))}
          </ul>
        </section>
      </main>

      <footer className="contact" id="contact" data-reveal>
        <Kolam size={9} seed={23} />
        <h2>Have a site in mind?</h2>
        <a className="email" href={`mailto:${site.email}`}>{site.email}</a>
        <div className="social">
          {site.social.map((s) => <a key={s.label} href={s.href} target="_blank" rel="noreferrer">{s.label}</a>)}
        </div>
      </footer>
    </div>
  )
}
