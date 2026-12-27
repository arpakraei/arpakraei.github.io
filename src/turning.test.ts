import { expect, it } from 'vitest'
import { angleFor } from './turning'

it('keeps a block flat while it is being read', () => {
  expect(angleFor(100, 400, 800)).toBe(0)
  expect(angleFor(-900, 700, 800)).toBe(0)
})

it('comes from behind and leaves past the front, always turning the same way', () => {
  const angles = Array.from({ length: 40 }, (_, i) => 820 - i * 30).map(top => angleFor(top, top + 200, 800))
  expect(angles[0]).toBeLessThan(-70)
  expect(angles.at(-1)).toBeGreaterThan(60)
  for (let i = 1; i < angles.length; i++) expect(angles[i]!).toBeGreaterThanOrEqual(angles[i - 1]!)
})
