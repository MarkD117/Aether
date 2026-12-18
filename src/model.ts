import { Vector3, Quaternion, Matrix3, Matrix4 } from 'three'
export const V = (x = 0, y = 0, z = 0) => new Vector3(x, y, z)
export const X = V(1),
  Y = V(0, 1),
  Z = V(0, 0, 1)
export const axes = [X, Y, Z]
export const G = 6.6743e-20,
  AU = 149597870.7,
  SOL = 1.98847e30,
  EARTH = 5.9722e24,
  DAY = 86400,
  YEAR = 365.25 * DAY
export const rad = Math.PI / 180
export const clamp = (n: number, min: number, max: number) => Math.max(min, Math.min(max, n))
export const rng = (seed: number) => () => {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
  return seed / 4294967296
}
export type Kind =
  'earth' | 'rock' | 'gas' | 'ice' | 'lava' | 'star' | 'hole' | 'ocean' | 'terrestrial' | 'comet' | 'dust'
export function body(
  name: string,
  kind: Kind = 'earth',
  mass = EARTH,
  radius = 6371,
  color = '#71b5e3',
  seed = 42,
) {
  return {
    id: crypto.randomUUID() as string,
    name,
    kind,
    mass,
    radius,
    color,
    seed,
    pos: V(),
    vel: V(),
    scale: new Matrix3(),
    q: new Quaternion(),
    spin: kind === 'hole' ? 0 : 24,
    temperature: kind === 'star' ? 5778 : 288,
    albedo: 0.3,
    greenhouse: 33,
    water: 0.7,
    pressure: 1,
    autoClimate: false,
    age: 4.5e9,
    lum: kind === 'star' ? 1 : 0,
    composition: kind === 'star' ? 'Hydrogen, helium' : 'Silicate, iron',
    rings: false,
    frozen: false,
    accretion: 1,
    jets: 0,
    fragment: false,
    stage: '',
    overrides: [] as string[],
  }
}
export type Body = ReturnType<typeof body>
// Keep full linear deformation in the rotating body frame. This preserves
// earlier stretches when scaling along a different set of axes.
export const orientation = (b: Body) =>
  new Matrix3().setFromMatrix4(new Matrix4().makeRotationFromQuaternion(b.q))
export function shape(b: Body, local = false) {
  return local ? b.scale.clone() : orientation(b).multiply(b.scale)
}
export function extents(b: Body, local = false) {
  const e = shape(b, local).elements
  return V(Math.hypot(e[0], e[3], e[6]), Math.hypot(e[1], e[4], e[7]), Math.hypot(e[2], e[5], e[8]))
}
export function resize(b: Body, dimensions: Vector3, local: boolean) {
  const factor = dimensions.clone().clampScalar(0.001, 1e4).divide(extents(b, local))
  const stretch = new Matrix3().set(factor.x, 0, 0, 0, factor.y, 0, 0, 0, factor.z)
  if (!local) {
    const r = orientation(b)
    stretch.multiply(r).premultiply(r.clone().transpose())
  }
  const next = stretch.multiply(b.scale)
  if (next.determinant() > 1e-12) b.scale.copy(next)
}
const identity = new Matrix3()
export const spherical = (b: Body) => b.scale.equals(identity)
export function radius(b: Body) {
  if (spherical(b)) return b.radius
  // Upper bound on the largest singular value for broad-phase checks.
  const m = b.scale.clone().multiply(b.scale.clone().transpose()).elements
  return (
    b.radius *
    Math.sqrt(Math.max(...[0, 3, 6].map((i) => Math.abs(m[i]) + Math.abs(m[i + 1]) + Math.abs(m[i + 2]))))
  )
}
export type Universe = { name: string; bodies: Body[]; time: number; gravity: number; seed: number }
export function empty(name = 'Genesis', seed = 42): Universe {
  return { name, bodies: [], time: 0, gravity: 1, seed }
}
export function sample() {
  const u = empty('Earth orbit'),
    earth = body('Earth'),
    moon = body('Luna', 'rock', 7.342e22, 1737, '#b9beca'),
    sun = body('Sun', 'star', SOL, 696340, '#ffb96a')
  earth.q.setFromAxisAngle(Y, -1.69)
  sun.pos.set(-0.83, 0.56, 0.45).normalize().multiplyScalar(AU)
  moon.pos.set(-120000, 38000, -360000)
  u.bodies = [earth, moon, sun]
  return u
}
