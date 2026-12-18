import { Universe, G, Y, Z, EARTH, SOL, AU, empty, sample, Kind, body } from './model'
import { orbit, center } from './physics'
export const templates: [string, Kind, number, number, string][] = [
  ['Earth', 'earth', 1, 6371, '#84bae6'],
  ['Luna', 'rock', 0.0123, 1737, '#c7c9cd'],
  ['Mars', 'rock', 0.107, 3390, '#dc8055'],
  ['Jupiter', 'gas', 317.8, 69911, '#ebba92'],
  ['Saturn', 'gas', 95.2, 58232, '#ffe0ae'],
  ['Neptune', 'gas', 17.15, 24622, '#5593ed'],
  ['Aurelia', 'terrestrial', 1.1, 6530, '#d7c17f'],
  ['Niflheim', 'ice', 0.83, 5412, '#83cef7'],
  ['Ignis', 'lava', 1.3, 6790, '#49302a'],
  ['Pelagos', 'ocean', 1.9, 7950, '#74c5f8'],
  ['Sun', 'star', SOL / EARTH, 696340, '#ffb96a'],
  ['Blue giant', 'star', (14 * SOL) / EARTH, 3700000, '#86bdff'],
  ['Red dwarf', 'star', (0.22 * SOL) / EARTH, 213000, '#ff7943'],
  ['Asteroid', 'rock', 3e-7, 71, '#a89285'],
  ['Comet', 'comet', 1e-10, 5, '#b4d7f0'],
  ['Singularity', 'hole', (10 * SOL) / EARTH, 29.53, '#ffb36b'],
  ['Desert world', 'terrestrial', 0.62, 4900, '#e5af7e'],
  ['Hot Jupiter', 'gas', 422, 78700, '#ed7958'],
  ['Red giant', 'star', (2 * SOL) / EARTH, 32e6, '#ff7737'],
  ['White dwarf', 'star', (0.72 * SOL) / EARTH, 7240, '#c9eeff'],
  ['Neutron star', 'star', (1.45 * SOL) / EARTH, 12, '#75c6ff'],
  ['Supermassive', 'hole', (3.6e6 * SOL) / EARTH, 10632000, '#ef7647'],
  ['Alien world', 'terrestrial', 1.35, 7380, '#a97bc7'],
  ['Exotic giant', 'gas', 70, 49382, '#9774d8'],
]
export function make(i: number, seed = 42) {
  const [name, kind, m, r, c] = templates[i]
  const b = body(name, kind, m * EARTH, r, c, seed)
  if (kind === 'gas') {
    b.spin = 10
    b.composition = 'Hydrogen, helium, methane'
    b.temperature = 140
  }
  if (i === 4) {
    b.rings = true
    b.q.setFromAxisAngle(Z, -0.35)
  }
  if (kind === 'lava') b.temperature = 1660
  if (kind === 'ice') b.temperature = 163
  if (kind === 'rock') {
    b.temperature = 207
    b.water = 0
    b.pressure = 0
  }
  if (kind === 'star') {
    b.lum = (b.mass / SOL) ** 3.5
    b.temperature = i === 11 ? 18000 : i === 12 ? 3600 : 5778
    b.age = 1e6
    b.spin = 615
  }
  if (kind === 'hole') {
    b.composition = 'Event horizon'
    b.temperature = 10000
    b.spin = 1
  }
  if (kind === 'ocean') b.water = 1
  if (i === 16) {
    b.water = 0.08
    b.temperature = 337
  }
  if (i === 17) b.temperature = 1420
  if (i === 18) {
    b.stage = 'Giant'
    b.temperature = 3500
    b.lum = 420
  }
  if (i === 19 || i === 20) {
    b.stage = 'Remnant'
    b.spin = i === 19 ? 1.3 : 0.0004
    b.lum = 0.01
    b.temperature = i === 19 ? 13000 : 800000
  }
  if (i === 22) b.water = 0.42
  if (kind === 'hole') b.radius = (2 * G * b.mass) / 299792.458 ** 2
  return b
}
export function balance(u: Universe) {
  const c = center(u.bodies)
  for (const b of u.bodies) {
    b.vel.sub(c.vel)
    b.pos.sub(c.pos)
  }
}
export function nearEarth() {
  const u = sample(),
    [e, m, s] = u.bodies
  s.pos.normalize().multiplyScalar(AU)
  e.vel
    .copy(Y)
    .cross(e.pos.clone().sub(s.pos))
    .normalize()
    .multiplyScalar(Math.sqrt((G * SOL) / AU))
  orbit(m, e, 384400, 5.1, 104)
  e.vel.addScaledVector(m.vel.clone().sub(e.vel), -m.mass / e.mass)
  return u
}
export function solar() {
  const u = empty('Solar System'),
    s = make(10)
  u.bodies.push(s)
  const data: [number, string, number, number, number, string, number, number][] = [
    [1, 'Mercury', 0.0553, 2440, 0.387, '#ada496', 7, 121],
    [2, 'Venus', 0.815, 6052, 0.723, '#efd09b', 3.4, 204],
    [0, 'Earth', 1, 6371, 1, '#78b0ee', 0, 42],
    [2, 'Mars', 0.107, 3390, 1.524, '#cf744c', 1.85, 295],
    [3, 'Jupiter', 317.8, 69911, 5.203, '#dfb599', 1.3, 140],
    [4, 'Saturn', 95.2, 58232, 9.54, '#ffe5b6', 2.5, 26],
    [5, 'Uranus', 14.54, 25362, 19.19, '#9bdce3', 0.77, 243],
    [5, 'Neptune', 17.15, 24622, 30.07, '#467ef2', 1.77, 32],
    [7, 'Pluto', 0.00218, 1188, 39.48, '#d7bbad', 17, 155],
    [1, 'Ceres', 0.000157, 470, 2.77, '#aba8a6', 10, 345],
  ]
  for (const [i, name, mass, radius, d, color, angle, phase] of data) {
    const b = Object.assign(make(i, phase), { name, mass: mass * EARTH, radius, color })
    orbit(b, s, d * AU, angle, phase)
    u.bodies.push(b)
  }
  const moons: [number, string, number, number, number][] = [
    [3, 'Luna', 0.0123, 1737, 384400],
    [5, 'Io', 0.015, 1822, 421700],
    [5, 'Europa', 0.008, 1561, 671100],
    [5, 'Ganymede', 0.0248, 2634, 1070400],
    [5, 'Callisto', 0.018, 2410, 1882700],
    [6, 'Titan', 0.0225, 2575, 1221870],
    [8, 'Triton', 0.0036, 1353, 354759],
  ]
  for (const [p, name, mass, r, d] of moons) {
    const b = body(name, 'rock', mass * EARTH, r, '#c5bfab', p)
    orbit(b, u.bodies[p], d, name === 'Triton' ? 157 : 3, d % 360)
    u.bodies.push(b)
  }
  balance(u)
  return u
}
