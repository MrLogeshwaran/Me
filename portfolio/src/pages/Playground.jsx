import Band from '../components/Band/Band.jsx'
import PlayDesk from '../components/PlayDesk/PlayDesk.jsx'
import PlayHero from '../components/PlayHero/PlayHero.jsx'

export default function Playground() {
  return (
    <section className="page" id="page-play" hidden>
      <PlayHero />
      <PlayDesk />
      <Band
        accent="var(--yellow)"
        title="Don't press the button"
        text="No, really, don't press the button in black. It might take you someplace nice, like my contact page. Ooh, so scary."
        button="The Button →"
        contactTitle="You pressed it, didn’t you?"
      />
    </section>
  )
}
