export default function Lightbox() {
  return (
    <dialog className="lightbox" id="lightbox" aria-label="Photos">
      <figure className="lb-card">
        <div className="lb-media"></div>
        <figcaption aria-live="polite"><span className="lb-cap"></span><span className="lb-count"></span></figcaption>
      </figure>
      <button className="ghost lb-btn lb-prev" type="button" aria-label="Previous photo">←</button>
      <button className="ghost lb-btn lb-next" type="button" aria-label="Next photo">→</button>
      <button className="ghost lb-btn lb-close" type="button" aria-label="Close" ref={(el) => el?.setAttribute('autofocus', '')}>✕</button>
    </dialog>
  )
}
