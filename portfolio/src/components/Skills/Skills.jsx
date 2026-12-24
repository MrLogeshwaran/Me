import { useRef, useState } from 'react'
import { SKILLS } from '../../data/skills.js'
import { ACCENTS, reduced } from '../../lib/dom.js'

const SHAKE = [
  { transform: 'none' },
  { transform: 'scale(1.012) translate(-7px, 3px) rotate(-.5deg)' },
  { transform: 'scale(1.008) translate(6px, -4px) rotate(.45deg)' },
  { transform: 'translate(-4px, 2px) rotate(-.25deg)' },
  { transform: 'translate(3px, -1px) rotate(.15deg)' },
  { transform: 'translate(-1px, 1px)' },
  { transform: 'none' },
]

function SkillTab({ skill, index, active, onSelect, onKeyDown }) {
  return (
    <button className="sk-tab" type="button" role="tab" id={`sk-tab-${index}`} aria-controls={`sk-panel-${index}`}
      aria-selected={active} tabIndex={active ? 0 : -1} data-i={index} style={{ '--accent': skill.accent }}
      onClick={onSelect} onKeyDown={onKeyDown}>
      <span className="sk-n" aria-hidden="true"><b>◆</b> 0{index + 1}</span>
      <span className="sk-t">{skill.cat}</span>
    </button>
  )
}

function SkillPanel({ skill, index, active }) {
  const average = Math.round(skill.items.reduce((sum, [, level]) => sum + level, 0) / skill.items.length)
  const accent2 = ACCENTS[(ACCENTS.indexOf(skill.accent) + 1) % ACCENTS.length]
  return (
    <div className={active ? 'sk-panel is-on' : 'sk-panel'} role="tabpanel" id={`sk-panel-${index}`}
      aria-labelledby={`sk-tab-${index}`} tabIndex={0} style={{ '--accent': skill.accent, '--accent-2': accent2 }}>
      <div className="sk-card">
        <span className="label"><b>◆</b> {skill.items.length} skills</span>
        <h3 className="sk-title">{skill.cat}</h3>
        <p className="sk-avg"><b>{average}</b><span className="label">Avg. level</span></p>
      </div>
      <ul className="sk-stats">
        {skill.items.map(([name, level], k) => (
          <li className="sk-stat" key={name} style={{ '--n': k }}>
            <span className="sk-name">{name}</span>
            <span className="sk-val">{level}<small>/100</small></span>
            <span className="sk-bar" aria-hidden="true" style={{ '--v': `${level}%`, '--s': Math.max(1, Math.round(level / 5)) }}><i></i></span>
          </li>
        ))}
      </ul>
    </div>
  )
}

export default function Skills() {
  const [selected, setSelected] = useState(0)
  const root = useRef(null)

  function select(i) {
    if (i === selected) return
    setSelected(i)
    if (reduced) return
    root.current.classList.add('is-live')
    root.current.animate(SHAKE, { duration: 460, easing: 'ease-out' })
  }

  function onKeyDown(e, i) {
    const n = SKILLS.length
    const to = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: n - 1 }[e.key]
    if (to === undefined) return
    e.preventDefault()
    const next = (to + n) % n
    root.current.querySelectorAll('[role="tab"]')[next].focus()
    select(next)
  }

  return (
    <div className="tinted" id="skills-tinted">
      <div id="skills-fx" aria-hidden="true"></div>
      <div className="shell">
        <section className="sec">
          <div className="sec-head">
            <div>
              <span className="label"><b>[02]</b> <span>Skills</span></span>
              <h2 data-split="">What I reach for</h2>
            </div>
          </div>
          <div className="sk" id="skills" ref={root}>
            <div className="sk-tabs" role="tablist" aria-label="Skill categories">
              {SKILLS.map((skill, i) => (
                <SkillTab key={skill.cat} skill={skill} index={i} active={i === selected}
                  onSelect={() => select(i)} onKeyDown={(e) => onKeyDown(e, i)} />
              ))}
            </div>
            <div className="sk-stage">
              {SKILLS.map((skill, i) => <SkillPanel key={skill.cat} skill={skill} index={i} active={i === selected} />)}
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}
