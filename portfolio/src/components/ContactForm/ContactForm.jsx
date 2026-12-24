export default function ContactForm() {
  return (
    <div className="c3-card" id="form-card">
      <form id="contact-form" action="contact.php" method="POST" noValidate>
        <input className="honey" type="text" name="_honey" tabIndex="-1" autoComplete="off" aria-hidden="true" />
        <div className="trap" aria-hidden="true" style={{ position: 'absolute', left: '-10000px', width: '1px', height: '1px', overflow: 'hidden' }}><label htmlFor="c-website">Leave this empty</label><input type="text" id="c-website" name="website" tabIndex="-1" autoComplete="off" /></div>
        <div className="two">
          <div className="field">
            <label htmlFor="c-name">Your name</label>
            <input type="text" id="c-name" name="name" autoComplete="name" placeholder="Logeshwaran" required maxLength="100" aria-describedby="e-name" />
            <span className="err" id="e-name"></span>
          </div>
          <div className="field">
            <label htmlFor="c-email">Email</label>
            <input type="email" id="c-email" name="email" autoComplete="email" inputMode="email" placeholder="you@definitelyreal.com" required maxLength="254" aria-describedby="e-email" />
            <span className="err" id="e-email"></span>
          </div>
        </div>
        <div className="field">
          <label htmlFor="c-subject"><span>Subject</span> <span className="opt">(<span>optional</span>)</span></label>
          <input type="text" id="c-subject" name="subject" placeholder="I have an idea (it’s a good one)" maxLength="150" />
        </div>
        <div className="field">
          <label htmlFor="c-msg">What are you trying to build?</label>
          <textarea id="c-msg" name="message" placeholder="A sentence or ten. Deadlines, budget, existing code, or just any excuse to chat. I’ll take it." required minLength="12" maxLength="5000" aria-describedby="e-msg"></textarea>
          <span className="err" id="e-msg"></span>
        </div>
        <div className="form-foot">
          <button className="btn btn-accent" type="submit">Send message →</button>
          <p className="form-note">I usually reply within one working day.</p>
          <p className="form-status" id="form-status" role="status"></p>
        </div>
      </form>
    </div>
  )
}
