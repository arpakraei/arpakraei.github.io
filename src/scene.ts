import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { records, type TileRecord } from './data/seed'
import { spiral, turnToFront } from './spiral'

const GLAZES = ['#4fc6bf', '#2f9fa8', '#79d8ce', '#35b0b0'], RED = '#d1264f', INK = '#0d1c4e'
const PIXELS_PER_TURN = 1100
const FONT = '"Familjen Grotesk Variable", sans-serif'

function star(r: number): THREE.Shape {
  const shape = new THREE.Shape()
  for (let i = 0; i < 16; i++) {
    const a = (i * Math.PI) / 8, d = i % 2 ? r * 0.7654 : r
    if (i) shape.lineTo(d * Math.cos(a), d * Math.sin(a))
    else shape.moveTo(d, 0)
  }
  shape.closePath()
  return shape
}

const extrude = (r: number, depth: number, bevel: number) => {
  const g = new THREE.ExtrudeGeometry(star(r), { depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 3 })
  g.translate(0, 0, -depth / 2)
  return g
}

/** White text on transparent, tinted by the material: dark on glaze, white when lit. */
function labelTexture(label: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 256
  const c = canvas.getContext('2d')!
  const words = label.split(' '), split = words.length === 3 && label.length > 12 ? 2 : 1
  const lines = words.length < 2 ? words : [words.slice(0, split).join(' '), words.slice(split).join(' ')]
  let size = 48
  do c.font = `700 ${size}px ${FONT}`
  while (Math.max(...lines.map(l => c.measureText(l).width)) > 196 && --size > 24)
  c.fillStyle = '#fff'
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  lines.forEach((l, i) => c.fillText(l, 128, 128 + (i - (lines.length - 1) / 2) * size * 1.05))
  const t = new THREE.CanvasTexture(canvas)
  t.anisotropy = 8
  return t
}

export interface Scene { setLit(names: Set<string>): void; dispose(): void }

/** Draws the portrait with the tiles turning around it. Throws if WebGL is unavailable. */
export async function createScene(host: HTMLElement, onPick: (r: TileRecord) => void): Promise<Scene> {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
  await Promise.allSettled([document.fonts.load(`700 48px ${FONT}`)])
  const calm = matchMedia('(prefers-reduced-motion: reduce)')
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
  const canvas = renderer.domElement
  canvas.setAttribute('aria-hidden', 'true')
  host.append(canvas)

  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(30, 1, 1, 60)
  const pmrem = new THREE.PMREMGenerator(renderer)
  const environment = pmrem.fromScene(new RoomEnvironment(), 0.04)
  scene.environment = environment.texture
  scene.environmentIntensity = 0.55
  const sun = new THREE.DirectionalLight('#fff', 1.9)
  sun.position.set(-4, 6, 9)
  scene.add(sun)
  scene.fog = new THREE.Fog('#14296b', 14, 24)

  const tilt = new THREE.Group(), turning = new THREE.Group()
  tilt.add(turning)
  scene.add(tilt)

  const body = extrude(0.53, 0.1, 0.035), face = new THREE.PlaneGeometry(0.94, 0.94)
  const tiles = spiral(records.length).map((spot, i) => {
    const record = records[i]!, glaze = new THREE.Color(GLAZES[(i * 3) % 4])
    const material = new THREE.MeshPhysicalMaterial({ color: glaze, roughness: 0.32, clearcoat: 0.6, clearcoatRoughness: 0.42 })
    const ink = new THREE.MeshBasicMaterial({ map: labelTexture(record.label), color: INK, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 })
    const mesh = new THREE.Mesh(body, material), label = new THREE.Mesh(face, ink), holder = new THREE.Group()
    label.position.z = 0.1
    holder.add(mesh, label)
    holder.position.set(spot.x, spot.y, spot.z)
    holder.rotation.y = spot.angle
    turning.add(holder)
    mesh.userData.index = i
    return { record, spot, glaze, material, ink, mesh, holder, lit: 0, goal: 0 }
  })

  const frame = new THREE.Mesh(extrude(1.27, 0.16, 0.05), new THREE.MeshPhysicalMaterial({ color: '#f4f7ff', roughness: 0.3, clearcoat: 1 }))
  const portraitShape = new THREE.ShapeGeometry(star(1.22)), uv = portraitShape.attributes.uv as THREE.BufferAttribute
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 2.44 + 0.5, uv.getY(i) / 2.44 + 0.5)
  const photo = await new THREE.TextureLoader().loadAsync('./img/reza.webp')
  photo.colorSpace = THREE.SRGBColorSpace
  photo.anisotropy = 8
  const portrait = new THREE.Mesh(portraitShape, new THREE.MeshBasicMaterial({ map: photo, fog: false }))
  portrait.position.z = 0.135
  const center = new THREE.Group()
  center.add(frame, portrait)
  tilt.add(center)

  const red = new THREE.Color(RED), ink = new THREE.Color(INK), white = new THREE.Color('#fff')
  let offset = 0, turn = 0, lean = 0, frameId = 0, last = 0, visible = true
  const scrolled = () => (calm.matches ? 0 : (scrollY / PIXELS_PER_TURN) * 2 * Math.PI)
  const leanGoal = () => (calm.matches ? 0.05 : 0.1 - Math.min(scrollY / 1400, 1) * 0.2)

  // Draws only while something is moving.
  const tick = (now: number) => {
    const dt = Math.min((now - last) / 1000, 0.05), ease = calm.matches ? 1 : 1 - Math.exp(-dt * 7)
    last = now
    const turnGap = scrolled() + offset - turn, leanGap = leanGoal() - lean
    turn += turnGap * ease
    lean += leanGap * ease
    let moving = Math.abs(turnGap) > 0.0005 || Math.abs(leanGap) > 0.0005
    turning.rotation.y = turn
    tilt.rotation.x = lean
    center.rotation.y = Math.sin(turn) * 0.16
    for (const t of tiles) {
      const gap = t.goal - t.lit
      if (Math.abs(gap) > 0.001) { t.lit += gap * ease; moving = true } else t.lit = t.goal
      t.material.color.lerpColors(t.glaze, red, t.lit)
      t.ink.color.lerpColors(ink, white, t.lit)
      const out = 1 + t.lit * 0.1
      t.holder.position.set(t.spot.x * out, t.spot.y, t.spot.z * out)
      t.holder.scale.setScalar(1 + t.lit * 0.1)
    }
    renderer.render(scene, camera)
    frameId = moving && visible ? requestAnimationFrame(tick) : 0
  }
  const wake = () => { if (!frameId && visible) { last = performance.now(); frameId = requestAnimationFrame(tick) } }

  const resizer = new ResizeObserver(() => {
    const w = host.clientWidth, h = host.clientHeight
    if (!w || !h) return
    renderer.setSize(w, h)
    camera.aspect = w / h
    // Step back until both the height and the width of the spiral fit.
    const half = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2))
    camera.position.z = Math.max(4.3 / half, 2.85 / (half * camera.aspect)) + 1
    // A tight depth range keeps labels cleanly in front of their tiles.
    camera.near = camera.position.z - 5
    camera.far = camera.position.z + 5
    const fog = scene.fog as THREE.Fog
    fog.near = camera.position.z - 1
    fog.far = camera.position.z + 7
    camera.updateProjectionMatrix()
    wake()
  })
  resizer.observe(host)
  const watcher = new IntersectionObserver(([e]) => { visible = !!e?.isIntersecting; wake() })
  watcher.observe(host)

  const ray = new THREE.Raycaster(), point = new THREE.Vector2()
  const hit = (e: PointerEvent) => {
    const b = canvas.getBoundingClientRect()
    point.set(((e.clientX - b.left) / b.width) * 2 - 1, 1 - ((e.clientY - b.top) / b.height) * 2)
    ray.setFromCamera(point, camera)
    const first = ray.intersectObjects([frame, ...tiles.map(t => t.mesh)])[0]
    return first && first.object !== frame ? tiles[first.object.userData.index as number] : undefined
  }
  let drag: { x: number; offset: number; moved: boolean } | null = null
  const down = (e: PointerEvent) => { drag = { x: e.clientX, offset, moved: false } }
  const move = (e: PointerEvent) => {
    if (drag && (e.buttons || e.pointerType === 'touch')) {
      if (Math.abs(e.clientX - drag.x) > 6 && !drag.moved) { drag.moved = true; canvas.setPointerCapture(e.pointerId) }
      if (drag.moved) { offset = drag.offset + (e.clientX - drag.x) * 0.009; wake() }
    }
    canvas.style.cursor = drag?.moved ? 'grabbing' : hit(e) ? 'pointer' : 'grab'
  }
  const up = (e: PointerEvent) => {
    const picked = drag && !drag.moved ? hit(e) : undefined
    drag = null
    if (picked) onPick(picked.record)
  }
  const cancel = () => { drag = null }
  canvas.addEventListener('pointerdown', down)
  canvas.addEventListener('pointermove', move)
  canvas.addEventListener('pointerup', up)
  canvas.addEventListener('pointercancel', cancel)
  addEventListener('scroll', wake, { passive: true })
  calm.addEventListener('change', wake)

  return {
    setLit(names) {
      const angles: number[] = []
      for (const t of tiles) {
        t.goal = names.has(t.record.name) ? 1 : 0
        if (t.goal) angles.push(t.spot.angle)
      }
      offset = turnToFront(scrolled() + offset, angles) - scrolled()
      wake()
    },
    dispose() {
      cancelAnimationFrame(frameId)
      visible = false
      resizer.disconnect()
      watcher.disconnect()
      removeEventListener('scroll', wake)
      calm.removeEventListener('change', wake)
      scene.traverse(o => {
        if (!(o instanceof THREE.Mesh)) return
        o.geometry.dispose()
        const m = o.material as THREE.MeshBasicMaterial
        m.map?.dispose()
        m.dispose()
      })
      environment.dispose()
      pmrem.dispose()
      renderer.dispose()
      canvas.remove()
    },
  }
}
