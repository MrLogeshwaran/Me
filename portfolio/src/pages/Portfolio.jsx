import Band from '../components/Band/Band.jsx'
import Hero from '../components/Hero/Hero.jsx'
import LivePreview from '../components/LivePreview/LivePreview.jsx'
import Process from '../components/Process/Process.jsx'
import SelectedWork from '../components/SelectedWork/SelectedWork.jsx'

export default function Portfolio() {
  return (
    <section className="page" id="page-portfolio">
      <Hero />
      <SelectedWork />
      <Process />
      <LivePreview />
      <Band
        accent="var(--pink)"
        title="Well done, you made it to the bottom."
        text="To say thank you, how about I take you out for a coffee? Just click the black button (definitely not my contact us page or anything)."
        button="GIVE ME THAT COFFEE →"
        contactTitle="Right, about that coffee…"
      />
    </section>
  )
}
