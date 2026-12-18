import { Body, Universe, G, V, SOL, Z, radius, empty, clamp, body } from './model'
import { merge, center } from './physics'
import { make } from './systems'
import { collapse, schwarzschild, tidalLimit } from './hole'
export const dynamics = { slow: true, max: 128 }
export function impact() {
  const u = empty('Impact')
  const a = make(0),
    b = make(2)
  a.name = 'Gaia'
  b.name = 'Theia'
  b.radius = 6080
  b.mass = a.mass * 0.91
  a.pos.set(-11400, -1600, 1300)
  b.pos.copy(a.pos).negate()
  a.vel.set(5, 0.67, -0.38)
  b.vel.copy(a.vel).negate()
  u.bodies = [a, b]
  return u
}
export function outcome(a: Body, b: Body) {
  const sum = a.mass + b.mass,
    dv = b.vel.clone().sub(a.vel)
  const n = b.pos.clone().sub(a.pos).normalize()
  const normalSpeed = Math.abs(dv.dot(n)),
    v = dv.length()
  const incidence = normalSpeed / (v || 1)
  const energy = ((0.5 * a.mass * b.mass) / sum) * v * v
  const volume = a.radius ** 3 * a.scale.determinant() + b.radius ** 3 * b.scale.determinant()
  const binding = (0.6 * G * sum ** 2) / Math.cbrt(volume)
  const strength = [a, b].some((o) => o.kind === 'ice')
    ? 0.72
    : [a, b].some((o) => o.kind === 'gas')
      ? 1.27
      : 1
  const ratio = energy / (binding * strength)
  const severity = ratio * (0.3 + 0.7 * incidence)
  const kind =
    incidence < 0.34 && v > 0 && n.lengthSq() > 0
      ? 'Grazing contact'
      : severity > 1
        ? 'Catastrophic disruption'
        : severity > 0.31
          ? 'Partial fragmentation'
          : severity > 0.04
            ? 'Planetary merger'
            : severity > 0.001
              ? 'Cratering impact'
              : 'Minor impact'
  return { kind, ratio, severity, energy, binding, incidence, n }
}
// Antipodal pairs conserve the centre of mass and cancel net ejecta momentum.
export function eject(u: Universe, b: Body, fraction: number, pairs = 5) {
  pairs = Math.min(pairs, Math.floor((dynamics.max - u.bodies.length) / 2))
  if (pairs <= 0) return
  const total = b.mass,
    r = radius(b),
    part = fraction / (pairs * 2)
  const speed = Math.sqrt((2 * G * total) / r)
  b.mass = total * (1 - fraction)
  if (b.kind !== 'hole') {
    b.radius = r * Math.cbrt(1 - fraction)
    b.scale.identity()
  }
  for (let i = 0; i < pairs; i++) {
    const a = ((i + 0.5) * Math.PI) / pairs
    const dir = V(Math.cos(a), Math.sin(a), 0.3 * Math.sin(a * 4)).normalize()
    const tangent = dir.clone().cross(Z).normalize()
    for (const sign of [-1, 1]) {
      const weight = 0.35 + (1.3 * (i + 0.5)) / pairs
      const piece = body(
        'Ejecta ' + (i * 2 + (sign === 1 ? 2 : 1)),
        'lava',
        total * part * weight,
        r * Math.cbrt(part * weight),
        '#58372c',
        b.seed + i,
      )
      piece.fragment = true
      piece.temperature = 490 + i * 114
      piece.scale.set(0.6 + 0.17 * i, 0, 0, 0, 1.14, 0, 0, 0, 0.86)
      piece.q.setFromAxisAngle(Z, a)
      piece.pos.copy(b.pos).addScaledVector(dir, sign * r * (1.65 + 0.35 * i))
      piece.vel
        .copy(b.vel)
        .addScaledVector(tangent, sign * speed * 0.6)
        .addScaledVector(dir, sign * speed * (0.22 + 0.12 * i))
      u.bodies.push(piece)
    }
  }
}
export function collide(a: Body, b: Body, u: Universe) {
  if (a.kind === 'hole' || b.kind === 'hole') {
    const o = a.kind === 'hole' ? a : b
    const c = center([a, b])
    o.mass = c.mass
    o.pos.copy(c.pos)
    o.vel.copy(c.vel)
    o.radius = schwarzschild(c.mass)
    o.accretion = 2
    u.bodies.splice(u.bodies.indexOf(o === a ? b : a), 1)
    return { kind: 'Accretion', body: o }
  }
  const result = outcome(a, b)
  if (result.kind === 'Grazing contact') {
    const n = result.n,
      v = b.vel.clone().sub(a.vel).dot(n)
    const w = a.mass / (a.mass + b.mass)
    if (v < 0) {
      a.vel.addScaledVector(n, 1.42 * v * (1 - w))
      b.vel.addScaledVector(n, -1.42 * v * w)
    }
    const offset = (radius(a) + radius(b)) * 1.001 - a.pos.distanceTo(b.pos)
    a.pos.addScaledVector(n, -offset * (1 - w))
    b.pos.addScaledVector(n, offset * w)
    return { kind: result.kind, body: a }
  }
  const o = merge(a, b, u)
  if (o.kind !== 'star' && result.severity > 0.01) {
    o.kind = 'lava'
    o.color = '#493028'
    o.temperature = clamp(result.severity * 12000, 980, 5100)
    if (!a.fragment && !b.fragment && result.severity > 0.065) {
      eject(u, o, clamp(result.severity * 0.21, 0.014, 0.87))
      o.rings = result.severity > 0.22
    }
  }
  return { kind: result.kind, body: o }
}
export function nova(u: Universe, b: Body) {
  const massive = b.mass > 20 * SOL
  eject(u, b, 0.57, 7)
  b.stage = 'Remnant'
  b.spin = 0.001
  if (massive) collapse(b)
  else {
    b.radius = 14
    b.temperature = 1e6
    b.color = '#abdeff'
    b.lum = 0.01
    b.name += ' · Neutron star'
  }
}
export function detect(u: Universe) {
  let slow = false
  for (let i = 0; i < u.bodies.length; i++)
    for (let j = i + 1; j < u.bodies.length; j++) {
      let a = u.bodies[i],
        b = u.bodies[j]
      if (b.kind === 'hole') [a, b] = [b, a]
      const d = a.pos.distanceTo(b.pos)
      if (
        a.kind === 'hole' &&
        b.kind !== 'hole' &&
        !b.fragment &&
        d < tidalLimit(a, b) &&
        d > radius(a) + radius(b)
      ) {
        b.fragment = true
        eject(u, b, 0.74, 3)
        return { slow, disrupted: b }
      }
      if (
        !a.fragment &&
        !b.fragment &&
        d < 1.46 * (radius(a) + radius(b)) &&
        a.vel.clone().sub(b.vel).dot(a.pos.clone().sub(b.pos)) < 0
      )
        slow = true
    }
  return { slow }
}
