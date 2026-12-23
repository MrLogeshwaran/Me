import { useMemo } from 'react'

function random(seed) {
  let a = seed * 7919 + 1
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

// Dots sit at odd coordinates. A line travels diagonally between the gaps and
// either crosses or bounces at each one, which gives closed loops around dots.
function drawKolam(size, seed) {
  const max = size * 2
  const rand = random(seed)
  const choice = new Map()
  const bounces = (x, y) => {
    if (x === 0 || y === 0 || x === max || y === max) return true
    // Fold the point into one eighth of the grid so the result is symmetrical.
    const a = Math.min(x, max - x)
    const b = Math.min(y, max - y)
    const key = a < b ? `${a},${b}` : `${b},${a}`
    if (!choice.has(key)) choice.set(key, rand() < 0.36)
    return choice.get(key)
  }

  const seen = new Set()
  const paths = []
  for (let sy = 0; sy <= max; sy++) {
    for (let sx = 0; sx <= max; sx++) {
      if ((sx + sy) % 2 === 0) continue
      for (const [ix, iy] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
        let [x, y, dx, dy] = [sx, sy, ix, iy]
        if (x + dx < 0 || x + dx > max || y + dy < 0 || y + dy > max) continue
        const edge = () => `${x + dx / 2},${y + dy / 2}`
        if (seen.has(edge())) continue
        let d = `M${edge()}`
        while (!seen.has(edge())) {
          seen.add(edge())
          x += dx
          y += dy
          if (bounces(x, y)) {
            if (x % 2 === 0) dx = -dx
            else dy = -dy
          }
          d += `Q${x},${y} ${edge()}`
        }
        paths.push(`${d}Z`)
      }
    }
  }
  return paths
}

export default function Kolam({ size = 5, seed = 1, className = '' }) {
  const paths = useMemo(() => drawKolam(size, seed), [size, seed])
  const dots = Array.from({ length: size * size }, (_, i) => [(i % size) * 2 + 1, Math.floor(i / size) * 2 + 1])
  const c = size
  const r = size * Math.SQRT2
  return (
    <svg className={`kolam ${className}`} viewBox={`${c - r} ${c - r} ${r * 2} ${r * 2}`} aria-hidden="true">
      <g key={seed} transform={`rotate(45 ${c} ${c})`}>
        {dots.map(([x, y]) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r=".13" style={{ '--d': `${(x + y) * 25}ms` }} />
        ))}
        {paths.map((d, i) => (
          <path key={i} d={d} pathLength="1" style={{ '--d': `${350 + Math.min(i, 8) * 140}ms` }} />
        ))}
      </g>
    </svg>
  )
}
