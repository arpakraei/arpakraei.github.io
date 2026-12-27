import { useEffect } from 'react'

const ENTER = -78, LEAVE = 64

const clamp = (n: number) => Math.min(1, Math.max(0, n))

/** Angle in degrees for a block at `top`..`bottom` in a window of height `view`: behind the axis below, flat to read, past the front above. */
export function angleFor(top: number, bottom: number, view: number): number {
  const entering = clamp((top - view * 0.5) / (view * 0.52))
  if (entering > 0) return ENTER * entering ** 1.4
  return LEAVE * clamp((view * 0.34 - bottom) / (view * 0.42)) ** 1.2
}

/** Swings every [data-turn] block around the axis of the spiral as the page scrolls. */
export function useTurning() {
  useEffect(() => {
    const calm = matchMedia('(prefers-reduced-motion: reduce)'), narrow = matchMedia('(max-width: 860px)')
    const angles = new WeakMap<HTMLElement, number>()
    let id = 0, last = 0

    const tick = (now: number) => {
      const ease = 1 - Math.exp(-Math.min((now - last) / 1000, 0.05) * 12)
      last = now
      const blocks = [...document.querySelectorAll<HTMLElement>('[data-turn]')]
      const spiral = document.querySelector('.spiral')?.getBoundingClientRect()
      const axis = narrow.matches || !spiral ? innerWidth / 2 : spiral.left + spiral.width / 2
      // Measure layout first, without the transforms, then write.
      const spots = blocks.map(el => {
        let top = -scrollY, left = 0
        for (let n: HTMLElement | null = el; n; n = n.offsetParent as HTMLElement | null) { top += n.offsetTop; left += n.offsetLeft }
        return { el, top, left, height: el.offsetHeight }
      })
      let moving = false
      for (const { el, top, left, height } of spots) {
        const goal = calm.matches ? 0 : angleFor(top, top + height, innerHeight)
        // A block that has just appeared, such as a new answer, swings in.
        const from = angles.get(el) ?? (calm.matches ? 0 : Math.max(goal - 55, ENTER))
        const angle = Math.abs(goal - from) < 0.05 || calm.matches ? goal : from + (goal - from) * ease
        if (angle !== goal) moving = true
        angles.set(el, angle)
        if (angle === 0) { el.style.transform = el.style.opacity = el.style.pointerEvents = ''; continue }
        const radius = narrow.matches ? innerWidth * 0.6 : 0
        el.style.transformOrigin = `${axis - left}px 50%`
        el.style.transform = `perspective(1500px) translateZ(${-radius}px) rotateY(${angle.toFixed(2)}deg) translateZ(${radius}px)`
        // Leaving blocks come towards the reader, so they fade sooner and never catch clicks meant for the next block.
        el.style.opacity = Math.max(0, angle < 0 ? 1 - (angle / -74) ** 3 : 1 - (angle / 34) ** 1.5).toFixed(3)
        el.style.pointerEvents = Math.abs(angle) > 20 ? 'none' : ''
      }
      id = moving ? requestAnimationFrame(tick) : 0
    }
    const wake = () => { if (!id) { last = performance.now(); id = requestAnimationFrame(tick) } }

    const changes = new MutationObserver(wake), sizes = new ResizeObserver(wake)
    changes.observe(document.body, { childList: true, subtree: true })
    sizes.observe(document.body)
    addEventListener('scroll', wake, { passive: true })
    addEventListener('resize', wake)
    calm.addEventListener('change', wake)
    wake()
    return () => {
      cancelAnimationFrame(id)
      changes.disconnect()
      sizes.disconnect()
      removeEventListener('scroll', wake)
      removeEventListener('resize', wake)
      calm.removeEventListener('change', wake)
    }
  }, [])
}
