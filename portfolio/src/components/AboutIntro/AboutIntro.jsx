import RecordPlayer from '../RecordPlayer/RecordPlayer.jsx'

export default function AboutIntro() {
  return (
    <div className="shell block a5">
      <section aria-labelledby="about-title">
        <div className="a5-top">
          <RecordPlayer />
          <div className="a5-head">
            <span className="label"><b>[01]</b> <span>About</span></span>
            <h1 className="a5-title" id="about-title"><span className="sr-only">Build Eat Pray Sleep Repeat</span>{' '}
              <span className="a5-track v0 is-on" aria-hidden="true"><b>A1</b><span className="a5-w">Build</span><span className="a5-eq"><i></i><i></i><i></i></span></span>{' '}
              <span className="a5-track v1" aria-hidden="true"><b>A2</b><span className="a5-w">Eat</span><span className="a5-eq"><i></i><i></i><i></i></span></span>{' '}
              <span className="a5-track v2" aria-hidden="true"><b>A3</b><span className="a5-w">Pray</span><span className="a5-eq"><i></i><i></i><i></i></span></span>{' '}
              <span className="a5-track v3" aria-hidden="true"><b>B1</b><span className="a5-w">Sleep</span><span className="a5-eq"><i></i><i></i><i></i></span></span>{' '}
              <span className="a5-track v4" aria-hidden="true"><b>B2</b><span className="a5-w">Repeat</span><span className="a5-eq"><i></i><i></i><i></i></span></span>
            </h1>
          </div>
        </div>
        <div className="a5-more">
          <div className="a5-words">
            <p className="lead" data-split=""><span>I'm Logeshwaran, a</span> <span className="a5-role">full-stack developer</span> <span>from Krugersdorp. I build websites that load fast, read well and are easy to look after.</span></p>
            <p className="prose" data-anim="up"><span>Every project I take on is an opportunity to grow, learn, and refine my skills as a developer.</span> <span className="stamp is-idle" data-letters="">I give all the glory to God.</span></p>
          </div>
          <pre className="codeblock" data-anim="up"><span className="k">const</span>{' '}<span className="p">logeshwaran</span>{' = {'}
            {'\n  '}<span className="p">home</span>{':     '}<span className="s">'Krugersdorp, Gauteng'</span>,
            {'\n  '}<span className="p">dayJob</span>{':   '}<span className="s">'Senior Web Developer'</span>,
            {'\n  '}<span className="p">speaks</span>:   [<span className="s">'English'</span>{', '}<span className="s">'Afrikaans'</span>],
            {'\n  '}<span className="p">passions</span>: [
            {'\n    '}<span className="s">'websites'</span>{', '}<span className="s">'digital art'</span>,
            {'\n    '}<span className="s">'3D models'</span>{', '}<span className="s">'game design'</span>
            {'\n  '}]
            {'\n'}{'}'};</pre>
        </div>
      </section>
    </div>
  )
}
