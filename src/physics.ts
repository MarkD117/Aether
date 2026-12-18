import { Vector3, Quaternion, Matrix3 } from 'three'
import { Body, Universe, G, Y, X, V, rad, radius, shape, spherical, DAY, clamp } from './model'

export function cloneBody(b: Body): Body {
  return {
    ...b,
    pos: V().copy(b.pos),
    vel: V().copy(b.vel),
    scale: new Matrix3().copy(b.scale),
    q: new Quaternion().copy(b.q),
    overrides: [...b.overrides],
  }
}
export function copy(u: Universe): Universe {
  return { ...u, bodies: u.bodies.map(cloneBody) }
}
export function center(list: Body[]) {
  const pos = V(),
    vel = V()
  let mass = 0
  for (const b of list) {
    mass += b.mass
    pos.addScaledVector(b.pos, b.mass)
    vel.addScaledVector(b.vel, b.mass)
  }
  return { pos: pos.divideScalar(mass || 1), vel: vel.divideScalar(mass || 1), mass }
}
export function orbit(b: Body, parent: Body, d: number, inc = 0, phase = 0, gravity = 1) {
  const n = Y.clone().applyAxisAngle(X, inc * rad)
  const radial = X.clone().applyAxisAngle(n, phase * rad)
  b.pos.copy(parent.pos).addScaledVector(radial, d)
  b.vel
    .copy(parent.vel)
    .addScaledVector(n.cross(radial), Math.sqrt((gravity * G * (parent.mass + b.mass)) / d))
}
export function reference(u: Universe, b: Body) {
  let candidate: Body | undefined,
    weight = 0
  for (const o of u.bodies)
    if (o !== b && o.mass > b.mass) {
      const w = o.mass / Math.max(1, o.pos.distanceToSquared(b.pos))
      if (w > weight) {
        candidate = o
        weight = w
      }
    }
  return candidate
}
export function elements(b: Body, parent: Body, g = 1) {
  const p = b.pos.clone().sub(parent.pos),
    v = b.vel.clone().sub(parent.vel)
  const h = p.clone().cross(v),
    d = p.length(),
    mu = G * (b.mass + parent.mass) * g
  const e = v.clone().cross(h).divideScalar(mu).sub(p.clone().normalize()).length()
  const a = 1 / (2 / d - v.lengthSq() / mu)
  const period = a > 0 ? Math.PI * 2 * Math.sqrt(a ** 3 / mu) : Infinity
  return { e, d, a, period, n: h.normalize(), inclination: h.angleTo(Y) / rad }
}
// Kick-drift-kick leapfrog. A pair contributes equal and opposite impulses.
// Bound both angular motion and the distance covered in a fast encounter.
const delta = V(),
  relative = V()
export function forces(u: Universe, acc: Vector3[] = u.bodies.map(() => V())) {
  const bs = u.bodies,
    g = G * u.gravity
  let max = 365 * DAY
  for (const a of acc) a.set(0, 0, 0)
  for (let i = 0; i < bs.length; i++)
    for (let j = i + 1; j < bs.length; j++) {
      const a = bs[i],
        b = bs[j]
      delta.subVectors(b.pos, a.pos)
      const r2 = Math.max(1e-16, delta.lengthSq()),
        d = Math.sqrt(r2)
      const f = g / (r2 * d)
      acc[i].addScaledVector(delta, f * b.mass)
      acc[j].addScaledVector(delta, -f * a.mass)
      const crossing = d / Math.max(1e-20, relative.subVectors(a.vel, b.vel).length())
      max = Math.min(max, 0.045 / Math.sqrt(f * (a.mass + b.mass)), crossing * 0.14)
    }
  return { acc, max }
}
export type Hit = (a: Body, b: Body, u: Universe) => void
// Perram-Wertheim contact function for two oriented ellipsoids.
// The scalar maximum is one at external tangency.
export function contact(a: Body, b: Body) {
  if (a.pos.distanceToSquared(b.pos) > (radius(a) + radius(b)) ** 2) return false
  if (spherical(a) && spherical(b)) return true
  const d = b.pos.clone().sub(a.pos)
  const tensor = (o: Body) => {
    const m = shape(o).multiplyScalar(o.radius)
    return m.multiply(m.clone().transpose())
  }
  const A = tensor(a),
    B = tensor(b),
    m = new Matrix3()
  function f(t: number) {
    for (let j = 0; j < 9; j++) m.elements[j] = t * A.elements[j] + (1 - t) * B.elements[j]
    return t * (1 - t) * d.dot(d.clone().applyMatrix3(m.invert()))
  }
  let lo = 0,
    hi = 1
  for (let k = 0; k < 34; k++) {
    const l = (2 * lo + hi) / 3,
      r = (lo + 2 * hi) / 3
    if (f(l) > f(r)) hi = r
    else lo = l
  }
  return f((lo + hi) / 2) <= 1 + 1e-10
}
export function overlaps(u: Universe): [Body, Body] | undefined {
  const list = u.bodies
  for (let i = 0; i < list.length; i++)
    for (let j = i + 1; j < list.length; j++) {
      const a = list[i],
        b = list[j]
      if (contact(a, b)) return [a, b]
    }
}
export function merge(a: Body, b: Body, u: Universe) {
  if (a.mass < b.mass) [a, b] = [b, a]
  const c = center([a, b])
  a.pos.copy(c.pos)
  a.vel.copy(c.vel)
  a.mass = c.mass
  a.radius = Math.cbrt(a.radius ** 3 * a.scale.determinant() + b.radius ** 3 * b.scale.determinant())
  a.scale.identity()
  u.bodies.splice(u.bodies.indexOf(b), 1)
  return a
}
export function evolve(
  u: Universe,
  requested: number,
  limit = 96,
  hit?: Hit,
  record?: (u: Universe) => void,
) {
  let elapsed = 0,
    steps = 0,
    collision = false
  const list = u.bodies,
    rot = new Quaternion()
  let field = forces(u)
  while (elapsed < requested && steps < limit) {
    const pair = overlaps(u)
    if (pair) {
      collision = true
      if (!hit) break
      hit(pair[0], pair[1], u)
      field = forces(u)
      steps++
      continue
    }
    const dt = Math.min(requested - elapsed, field.max)
    for (let i = 0; i < list.length; i++) {
      const b = list[i]
      if (b.frozen) continue
      b.vel.addScaledVector(field.acc[i], dt * 0.5)
      b.pos.addScaledVector(b.vel, dt)
      if (Math.abs(b.spin) > 1e-12)
        b.q.multiply(rot.setFromAxisAngle(Y, (dt * Math.PI) / (1800 * b.spin))).normalize()
    }
    field = forces(u, field.acc)
    for (let i = 0; i < list.length; i++)
      if (!list[i].frozen) list[i].vel.addScaledVector(field.acc[i], dt * 0.5)
    u.time += dt
    elapsed += dt
    steps++
    record?.(u)
  }
  return { elapsed, steps, collision, limited: elapsed < requested * 0.99999 }
}
export function predict(state: Universe, id: string) {
  const u = copy(state),
    b = u.bodies.find((o) => o.id === id)!
  const other = reference(u, b)
  const span = other ? elements(b, other, u.gravity).period : Infinity
  const horizon = Number.isFinite(span)
    ? span * 1.04
    : Math.max(DAY * 100, (radius(b) * 50) / (b.vel.length() || 1))
  const points = [...b.pos.toArray()]
  let collision = false
  const budget = clamp(Math.floor(250000 / u.bodies.length ** 2), 80, 640)
  for (let i = 0; i < budget; i++) {
    const step = evolve(
      u,
      (horizon / Math.min(budget, 260)) * Math.min(1, 2 ** (i - 18)),
      3,
      undefined,
      () => {},
    )
    points.push(...b.pos.toArray())
    if (step.collision) {
      collision = true
      break
    }
    if (u.time - state.time >= horizon) break
  }
  return { id, points, collision, span: u.time - state.time }
}
export class Timeline {
  past: Universe[] = []
  future: Universe[] = []
  frames: Universe[] = []
  index = 0
  checkpoints: Universe[] = []
  reset(u: Universe) {
    this.past = []
    this.future = []
    this.frames = []
    this.checkpoints = []
    this.record(u)
  }
  record(u: Universe) {
    this.frames.splice(this.index + 1)
    this.frames.push(copy(u))
    const excess = this.frames.length - Math.min(600, Math.floor(24000 / (u.bodies.length || 1)))
    if (excess > 0) this.frames.splice(0, excess)
    this.index = this.frames.length - 1
  }
  commit(before: Universe, u: Universe) {
    this.past.push(before)
    if (this.past.length > 64) this.past.shift()
    this.future = []
    this.record(u)
  }
  undo(u: Universe, redo = false) {
    const from = redo ? this.future : this.past,
      to = redo ? this.past : this.future
    const saved = from.pop()
    if (!saved) return u
    to.push(copy(u))
    this.record(saved)
    return copy(saved)
  }
  seek(i: number) {
    this.index = clamp(i, 0, this.frames.length - 1)
    return copy(this.frames[this.index])
  }
  bookmark(u: Universe) {
    this.checkpoints.push(copy(u))
    if (this.checkpoints.length > 20) this.checkpoints.shift()
  }
}
