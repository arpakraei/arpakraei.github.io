import { expect, it } from 'vitest'
import { spiral, turnToFront } from './spiral'

it('runs from top to bottom and leaves the middle free for the portrait', () => {
  const spots = spiral(26)
  expect(spots).toHaveLength(26)
  for (let i = 1; i < spots.length; i++) expect(spots[i]!.y).toBeLessThan(spots[i - 1]!.y)
  expect(Math.min(...spots.map(s => Math.abs(s.y)))).toBeGreaterThan(1.8)
})

it('turns the shortest way to bring tiles to the front', () => {
  expect(turnToFront(0, [Math.PI / 2])).toBeCloseTo(-Math.PI / 2)
  expect(turnToFront(12, [0.5]) + 0.5).toBeCloseTo(4 * Math.PI)
  expect(turnToFront(3, [])).toBe(3)
  expect(turnToFront(3, [0, Math.PI])).toBe(3)
})
