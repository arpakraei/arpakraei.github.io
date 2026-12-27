export interface Spot { angle: number; x: number; y: number; z: number }

export const RADIUS = 2.15
const TURNS = 1.25, TOP = 3.2, INNER = 1.88

/** Places `count` tiles on a spiral that runs from top to bottom, with a gap in the middle for the portrait. */
export function spiral(count: number): Spot[] {
  const upper = Math.ceil(count / 2), lower = count - upper
  return Array.from({ length: count }, (_, i) => {
    const isUpper = i < upper, n = isUpper ? upper : lower, t = (isUpper ? i : i - upper) / Math.max(n - 1, 1)
    const angle = (isUpper ? 0 : TURNS * 2 * Math.PI + 0.6) + t * TURNS * 2 * Math.PI
    const y = isUpper ? TOP - t * (TOP - INNER) : -INNER - t * (TOP - INNER)
    return { angle, x: RADIUS * Math.sin(angle), y, z: RADIUS * Math.cos(angle) }
  })
}

/** The rotation closest to `current` that brings the middle of `angles` to the front. */
export function turnToFront(current: number, angles: number[]): number {
  if (!angles.length) return current
  const x = angles.reduce((s, a) => s + Math.sin(a), 0), z = angles.reduce((s, a) => s + Math.cos(a), 0)
  // Tiles spread evenly all the way round have no middle, so stay put.
  if (Math.hypot(x, z) / angles.length < 0.05) return current
  const full = 2 * Math.PI, target = -Math.atan2(x, z)
  return target + full * Math.round((current - target) / full)
}
