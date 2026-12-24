import { AFTER } from '../../data/afterHours.js'
import { ACCENTS, IMG_BASE } from '../../lib/dom.js'

const DOWNLOADS = 'https://createdbywilliam.co.za/Images/'

function Tile({ item, index }) {
  const [title, text] = item.text
  return (
    <article className="tile" data-anim="up"
      style={{ '--accent': ACCENTS[index % 4], '--accent-2': ACCENTS[(index + 1) % 4] }}>
      <div className="ph">
        <img src={IMG_BASE + item.img} alt="" loading="lazy" decoding="async" onError={(e) => { e.currentTarget.hidden = true }} />
      </div>
      <div className="tile-cap">
        <h3>{title}</h3>
        <p>{text}</p>
        {item.url && <a className="arrow-link tile-link" href={item.url} target="_blank" rel="noopener"><span>On Steam</span><span>↗</span></a>}
        {item.dl && <a className="arrow-link tile-link" href={DOWNLOADS + item.dl} download=""><span>Download</span><span>↓</span></a>}
      </div>
    </article>
  )
}

export default function AfterHours() {
  return (
    <div className="tinted-2">
      <div className="shell">
        <section className="sec">
          <div className="sec-head">
            <div>
              <span className="label"><b>[04]</b> <span>After hours</span></span>
              <h2 data-split="">What I make for fun</h2>
            </div>
          </div>
          <div className="gallery" id="after">
            {AFTER.map((item, i) => <Tile key={item.text[0]} item={item} index={i} />)}
          </div>
        </section>
      </div>
    </div>
  )
}
