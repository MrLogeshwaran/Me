export default function RecordPlayer() {
  return (
    <div className="a5-side">
      <div className="a5-deck v0" id="deck">
        <figure className="a5-sleeve">
          <img id="a5-cover" src="Images/Me/logeshwaran-suit.webp" alt="Logeshwaran" width="800" height="800" decoding="async" />
          <span className="a5-sticker" aria-hidden="true">WS</span>
          <figcaption id="a5-cap">Hi, that's me, all dressed up</figcaption>
        </figure>
        <div className="a5-disc" id="disc" aria-hidden="true">
          <div className="a5-spin"><div className="a5-label"><img id="a5-label" src="Images/Me/logeshwaran-suit.webp" alt="" width="800" height="800" decoding="async" /></div></div>
          <i className="a5-sheen"></i><i className="a5-hole"></i>
        </div>
        <div className="a5-arm" aria-hidden="true">
          <svg viewBox="0 0 100 220"><circle cx="74" cy="26" r="18" fill="#D9D6DE" /><circle cx="74" cy="26" r="7" fill="#8E8A99" /><path d="M74 26 L70 150 L46 196" fill="none" stroke="#8E8A99" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" /><rect x="30" y="186" width="28" height="16" rx="4" transform="rotate(-30 44 194)" fill="#13111A" /></svg>
        </div>
      </div>
      <div className="a5-controls">
        <button className="ghost" id="a5-play" type="button"><span aria-hidden="true">▶&#xFE0E;</span> Play</button>
        <button className="ghost" id="shuffle" type="button"><span aria-hidden="true">↻</span> <span className="shuffle-text">Too cool? Skip ahead</span></button>
      </div>
    </div>
  )
}
