import { useEffect, useRef, useState } from 'react'
import type { TileRecord } from '../data/seed'
import type { Scene } from '../scene'
import { TileWall } from './TileWall'

/** The 3D spiral, or the flat tile wall where 3D is not available. */
export function TileSpiral({ lit, onPick }: { lit: Set<string>; onPick: (r: TileRecord) => void }) {
  const host = useRef<HTMLDivElement>(null)
  const scene = useRef<Scene | null>(null)
  const latest = useRef({ lit, onPick })
  latest.current = { lit, onPick }
  const [flat, setFlat] = useState(false)

  useEffect(() => {
    let gone = false
    import('../scene')
      .then(m => m.createScene(host.current!, r => latest.current.onPick(r)))
      .then(s => {
        if (gone) return s.dispose()
        scene.current = s
        s.setLit(latest.current.lit)
      })
      .catch(() => { if (!gone) setFlat(true) })
    return () => { gone = true; scene.current?.dispose(); scene.current = null }
  }, [])

  useEffect(() => { scene.current?.setLit(lit) }, [lit])

  if (flat) return <div className="spiral"><TileWall lit={lit} onPick={onPick} /></div>
  return <div className="spiral" ref={host} role="img" aria-label={`Portrait of Reza with star-shaped tiles turning around it, one for each row in the database. ${lit.size} lit.`} />
}
