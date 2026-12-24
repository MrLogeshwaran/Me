import AboutIntro from '../components/AboutIntro/AboutIntro.jsx'
import AfterHours from '../components/AfterHours/AfterHours.jsx'
import Band from '../components/Band/Band.jsx'
import Coaster from '../components/Coaster/Coaster.jsx'
import Skills from '../components/Skills/Skills.jsx'

export default function About() {
  return (
    <section className="page" id="page-about" hidden>
      <AboutIntro />
      <Skills />
      <Coaster />
      <AfterHours />
      <Band
        accent="var(--blue)"
        title="Curious about the code?"
        text="Ask me about it... No really just do it. I promise I won't bite ;)"
        button="Fine, I'll ask you about it →"
        contactTitle="Go on then, ask away"
      />
    </section>
  )
}
