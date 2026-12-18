import { Universe, empty, body } from './model'

export type CameraState = {
  eye: number[]
  rotation: number[]
  pivot: number[]
  target: string
  mode: number
  fov: number
  rate: number
  paused: boolean
}
export function encode(u: Universe, view: CameraState) {
  return JSON.stringify({
    format: 'AETHER-1',
    view,
    universe: {
      ...u,
      bodies: u.bodies.map((b) => ({
        ...b,
        pos: b.pos.toArray(),
        vel: b.vel.toArray(),
        q: b.q.toArray(),
        scale: b.scale.toArray(),
      })),
    },
  })
}
function valid(value: unknown): asserts value {
  if (!value) throw new Error('Invalid or incompatible AETHER file')
}
function bounded(x: unknown, min: number, max: number) {
  return typeof x === 'number' && Number.isFinite(x) && x >= min && x <= max
}
function vector(a: unknown, d = 3): a is number[] {
  return Array.isArray(a) && a.length === d && a.every((k) => bounded(k, -1e30, 1e30))
}
function orientation(a: unknown): a is number[] {
  return vector(a, 4) && Math.abs(Math.hypot(...a) - 1) < 1e-5
}
const kinds = [
  'earth',
  'rock',
  'gas',
  'ice',
  'lava',
  'star',
  'hole',
  'ocean',
  'terrestrial',
  'comet',
  'dust',
]
export function decodeBody(data: Record<string, unknown>) {
  const b = body('')
  for (const [key, base] of Object.entries(b)) {
    if (typeof base === 'object') continue
    const x = data[key]
    valid(typeof base === typeof x)
    if (typeof x === 'number') valid(bounded(x, -1e40, 1e40))
    if (typeof x === 'string') valid(x.length < 512)
    Object.assign(b, { [key]: x })
  }
  valid(b.id && kinds.includes(b.kind) && /^#[0-9a-f]{6}$/i.test(b.color))
  valid(
    b.mass > 0 &&
      b.radius > 0 &&
      b.radius <= 1e20 &&
      b.albedo >= 0 &&
      b.albedo <= 1 &&
      b.temperature >= 0 &&
      b.lum >= 0,
  )
  valid(
    vector(data.pos) &&
      vector(data.vel) &&
      vector(data.scale, 9) &&
      data.scale.every((x) => Math.abs(x) <= 2e4) &&
      orientation(data.q),
  )
  valid(
    Array.isArray(data.overrides) && data.overrides.every((x) => typeof x === 'string' && x.length < 64),
  )
  b.pos.fromArray(data.pos)
  b.vel.fromArray(data.vel)
  b.scale.fromArray(data.scale)
  valid(b.scale.determinant() > 1e-12)
  b.q.fromArray(data.q)
  b.overrides = data.overrides
  return b
}
export function decode(text: string) {
  valid(text.length <= 5e6)
  const { format, view, universe: u } = JSON.parse(text)
  valid(format === 'AETHER-1' && view && u && typeof u.name === 'string' && u.name.length < 512)
  valid(
    bounded(u.gravity, 0, 1e5) &&
      bounded(u.time, 0, 1e30) &&
      bounded(u.seed, -1e20, 1e20) &&
      Array.isArray(u.bodies) &&
      u.bodies.length <= 512,
  )
  valid(
    vector(view.eye) && vector(view.pivot) && orientation(view.rotation) && typeof view.target === 'string',
  )
  valid(
    Number.isInteger(view.rate) &&
      bounded(view.rate, 0, 9) &&
      Number.isInteger(view.mode) &&
      bounded(view.mode, 0, 6) &&
      bounded(view.fov, 15, 110) &&
      typeof view.paused === 'boolean',
  )
  const state = empty(u.name, u.seed)
  state.bodies = u.bodies.map(decodeBody)
  state.gravity = u.gravity
  state.time = u.time
  valid(new Set(state.bodies.map((b) => b.id)).size === state.bodies.length)
  return { state, view: view as CameraState }
}
export type Slot = { id: string; name: string; date: number; image: string; text: string }
function store<T>(write: boolean, run: (table: IDBObjectStore) => IDBRequest<T>) {
  return new Promise<T>((resolve, reject) => {
    const request = indexedDB.open('aether-1', 1)
    request.onupgradeneeded = () => request.result.createObjectStore('universes', { keyPath: 'id' })
    request.onerror = () => reject(request.error)
    request.onsuccess = () => {
      const db = request.result,
        tx = db.transaction('universes', write ? 'readwrite' : 'readonly')
      const op = run(tx.objectStore('universes'))
      tx.oncomplete = () => {
        resolve(op.result)
        db.close()
      }
      tx.onabort = () => {
        reject(tx.error)
        db.close()
      }
    }
  })
}
export const saveSlot = (slot: Slot) => store(true, (t) => t.put(slot))
export const loadSlots = async () =>
  ((await store(false, (t) => t.getAll())) as Slot[]).sort((a, b) => b.date - a.date)
export function download(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob),
    a = document.createElement('a')
  a.href = url
  a.download = name
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 4000)
}
export function thumbnail(canvas: HTMLCanvasElement) {
  const c = document.createElement('canvas')
  c.width = 256
  c.height = 144
  c.getContext('2d')!.drawImage(canvas, 0, 0, c.width, c.height)
  return c.toDataURL('image/jpeg', 0.84)
}
