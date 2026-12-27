import { records, type TileRecord } from '../data/seed'

const COLS = 6, P = 100
/** Eight-pointed star: a square and the same square turned 45 degrees. Between stars, crosses appear. */
const star = (cx: number, cy: number, r: number) =>
  Array.from({ length: 16 }, (_, i) => {
    const a = (i * Math.PI) / 8, d = i % 2 ? r * 0.7654 : r
    return `${(cx + d * Math.cos(a)).toFixed(1)},${(cy + d * Math.sin(a)).toFixed(1)}`
  }).join(' ')

// The photo takes the four places in the middle of the first rows.
const places = Array.from({ length: 30 }, (_, i) => [i % COLS, Math.floor(i / COLS)] as const).filter(([c, r]) => !((c === 2 || c === 3) && (r === 1 || r === 2)))
// Spread each table over the wall instead of filling it row by row.
const order = places.map((_, i) => (i * 11) % places.length)

function lines(label: string): string[] {
  const words = label.split(' ')
  if (words.length < 2) return words
  const split = words.length === 3 && label.length > 12 ? 2 : 1
  return [words.slice(0, split).join(' '), words.slice(split).join(' ')]
}

export function TileWall({ lit, onPick }: { lit: Set<string>; onPick: (r: TileRecord) => void }) {
  return (
    <svg className="wall" viewBox="0 0 600 500" role="img" aria-label={`Portrait of Reza in a wall of star-shaped tiles, one for each row in the database. ${lit.size} lit.`}>
      <defs><clipPath id="portrait"><polygon points={star(300, 200, 97)} /></clipPath></defs>
      {records.map((record, i) => {
        const [c, r] = places[order[i]!]!
        const x = c * P + 50, y = r * P + 50, on = lit.has(record.name), text = lines(record.label)
        return (
          <g key={record.name} className={`tile tone${(c * 2 + r * 3) % 4}${on ? ' on' : ''}`} style={{ transitionDelay: `${Math.round(Math.hypot(x - 300, y - 200) * 0.8)}ms` }} onClick={() => onPick(record)}>
            <title>{record.name}</title>
            <polygon className="glaze" points={star(x, y, 48.5)} />
            <polygon className="edge" points={star(x, y, 40)} />
            <text x={x} y={y + 4.5 - (text.length - 1) * 7}>{text.map((l, n) => <tspan key={l} x={x} dy={n ? 14 : 0}>{l}</tspan>)}</text>
          </g>
        )
      })}
      <image href="./img/reza.webp" x="200" y="100" width="200" height="200" clipPath="url(#portrait)" />
      <polygon className="frame" points={star(300, 200, 95)} />
    </svg>
  )
}
