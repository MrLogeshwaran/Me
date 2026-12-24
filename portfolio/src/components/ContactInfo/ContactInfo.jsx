import { site } from '../../data/site.js'

export default function ContactInfo() {
  return (
    <div className="c3-side">
      <h2 className="label">Direct lines</h2>
      <dl className="lines">
        <div className="line wide k-pink"><dt>Email</dt><dd className="c3-mail"><a id="c3-mail" href={`mailto:${site.email}`}>{site.email}</a><button className="ghost" id="c3-copy" type="button">Copy</button></dd></div>
        <div className="line k-mint"><dt>Location</dt><dd>Krugersdorp, Gauteng, South Africa</dd></div>
        <div className="line k-diamond"><dt>Time zone</dt><dd>SAST · UTC+2</dd></div>
        <div className="line wide k-blue"><dt>GitHub</dt><dd><a href={site.github} target="_blank" rel="noopener">{site.github.replace('https://', '')}</a></dd></div>
        <div className="line wide k-yellow"><dt>CodePen</dt><dd><a href={site.codepen} target="_blank" rel="noopener">{site.codepen.replace('https://', '')}</a></dd></div>
      </dl>
      <p className="sr-only" id="c3-copied" role="status"></p>
      <h2 className="label">Before you write</h2>
      <div className="faq">
        <details><summary>Are you available right now?</summary><p>I'm a full-time software developer, so freelance work happens evenings and weekends. That means I take on fewer projects but finish the ones I start.</p></details>
        <details><summary>What do you work on most?</summary><p>WordPress and Laravel builds, Umbraco and Perfex CRM work, Azure hosting and performance rescues. Anything from a landing page to a multi-market corporate platform.</p></details>
        <details><summary>Do you do 3D and game work too?</summary><p>Yes. Blender, Maya, Unreal and Radiant. I've shipped custom Call of Duty zombie maps and mod tools to the Steam Workshop.</p></details>
      </div>
    </div>
  )
}
