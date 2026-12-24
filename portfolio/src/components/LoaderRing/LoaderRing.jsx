const TEXT = 'NOW LOADING...✦'

export default function LoaderRing() {
  return (
    <div className="loader-ring">
      {[...TEXT].map((letter, i) => letter !== ' ' && <span key={i} style={{ '--i': i }}>{letter}</span>)}
    </div>
  )
}
