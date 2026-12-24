// The coloured call-to-action strip at the bottom of each page.
export default function Band({ accent, title, text, button, contactTitle }) {
  return (
    <div className="shell block">
      <div className="band" style={{ '--accent': accent }}>
        <div className="band-fx" aria-hidden="true"></div>
        <div>
          <h2 data-split="">{title}</h2>
          <p>{text}</p>
        </div>
        <a className="btn" href="#contact" data-contact-title={contactTitle}>{button}</a>
      </div>
    </div>
  )
}
