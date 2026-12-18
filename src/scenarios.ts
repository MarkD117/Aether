import { Universe, Body, V, X, Z, AU, SOL, DAY, YEAR, rng, empty, clamp } from './model'
import { solar, make, balance, nearEarth } from './systems'
import { orbit } from './physics'
import { impact, nova } from './events'
import { eventHorizon } from './hole'
export const scenarios = [
  ['Our Solar System', 'Explore the planets, moons and dwarf planets of our home system.'],
  ['The Last Sunrise', 'A red giant swells toward a chain of inner worlds.'],
  ['Impact', 'Two terrestrial planets in the final minutes before contact.'],
  ['The Abyss', 'A wandering black hole approaches a planetary system.'],
  ['Twin Suns', 'Follow planets around a tight stellar binary.'],
  ['Rogue Planet', 'An interstellar giant cuts across planetary orbits.'],
  ['The Death of a Star', 'Watch a massive star collapse and eject its envelope.'],
  ['Saturn’s Sky', 'Look out from a small moon toward the rings.'],
  ['Chaos', 'A compact cluster of giants with unstable inclined orbits.'],
  ['Genesis', 'An empty expanse for your own universe.'],
  ['Pale Blue Dot', 'Start close to Earth and fly beyond the Moon.'],
  ['Event Horizon', 'Orbit the glowing disc of a supermassive black hole.'],
]
export function generate(seed: number) {
  const u = empty('System ' + seed, seed),
    random = rng(seed),
    s = make(10, seed)
  s.name = 'Helios'
  u.bodies = [s]
  for (let i = 0; i < 8; i++) {
    const b = make([6, 8, 7, 9, 3, 4, 5, 6][Math.floor(random() * 8)], Math.floor(random() * 1e6))
    b.name += ' ' + (i + 1)
    b.autoClimate = true
    orbit(b, s, (0.36 + i * 0.42 + random() * 0.2) * AU, random() * 36 - 18, random() * 360)
    u.bodies.push(b)
  }
  balance(u)
  return u
}
export function belt(u: Universe, s: Body, d: number, count: number) {
  const rand = rng(u.seed + u.bodies.length)
  for (let i = 0; i < count; i++) {
    const b = make(13, i)
    b.name = 'Rock ' + (i + 1)
    orbit(b, s, d * (0.86 + 0.25 * rand()), rand() * 10 - 5, rand() * 360, u.gravity)
    u.bodies.push(b)
  }
}
export function twin() {
  const u = empty('Twin Suns'),
    a = make(10),
    b = make(10)
  a.name = 'Aster'
  b.name = 'Vela'
  b.color = '#94ccff'
  orbit(b, a, 4.7e6, 18, 8)
  u.bodies = [a, b]
  balance(u)
  for (let i = 0; i < 4; i++) {
    const o = make(6 + i)
    orbit(o, { ...a, mass: 2 * SOL, pos: V(), vel: V() }, AU * (i + 0.35), i * 6, i * 84)
    u.bodies.push(o)
  }
  return u
}
export function saturn() {
  const u = empty('Saturn’s Sky'),
    p = make(4),
    m = make(1)
  p.q.setFromAxisAngle(Z, 0.32).multiply(p.q.clone().setFromAxisAngle(X, 0.33))
  m.name = 'Mimas'
  m.radius = 198
  m.mass = 3.75e19
  orbit(m, p, 185539, 0, 270)
  u.bodies = [p, m]
  return u
}
export function scene(
  i: number,
): [Universe, ReturnType<typeof V>, ReturnType<typeof V>, string, number, number] {
  let u = empty(scenarios[i][0]),
    at = V(0, 0, 2.4e4),
    look = V(),
    target = '',
    speed = 1,
    cam = 1
  if (i === 0) {
    u = solar()
    belt(u, u.bodies[0], AU * 2.7, 18)
    at = V(0, 36 * AU, 48 * AU)
    speed = 6
  }
  if (i === 1 || i === 6) {
    const s = make(i === 1 ? 10 : 11)
    s.stage = i === 1 ? 'Expanding' : 'Unstable'
    s.name = i === 1 ? 'Solis' : 'Rigel'
    s.age = i === 1 ? 1e10 : 1e7
    u.bodies.push(s)
    if (i === 1) {
      s.color = '#ff8340'
      s.radius = 8e6
      s.lum = 120
      for (let j = 0; j < 3; j++) {
        const b = make(6 + j)
        orbit(b, s, 1.9e7 + j * 1e7, 0, 20 + j * 80)
        u.bodies.push(b)
      }
    }
    at = V(-s.radius * 1.1, s.radius * 0.5, s.radius * 5)
    speed = 4
  }
  if (i === 2) {
    u = impact()
    at = V(3000, 3800, 44000)
    speed = 3
    cam = 6
  }
  if (i === 3 || i === 5) {
    u = generate(i * 17)
    u.name = scenarios[i][0]
    const b = make(i === 3 ? 15 : 3)
    if (i === 5) b.mass *= 11
    b.pos.set(-4 * AU, 0.47 * AU, -1.2 * AU)
    b.vel.set(33, -4, 12)
    u.bodies.push(b)
    speed = 6
    at = V(-AU, AU * 4, AU * 8)
  }
  if (i === 4) {
    u = twin()
    at = V(0, 2300000, 10600000)
    speed = 4
  }
  if (i === 7) {
    u = saturn()
    at = V(0, 205, 185539)
    look = V(0, 1000, 0)
    target = u.bodies[1].id
    cam = 5
  }
  if (i === 8) {
    const random = rng(43)
    for (let j = 0; j < 7; j++) {
      const b = make(3 + (j % 3), j * 7)
      b.name += ' ' + (j + 1)
      b.pos.set(random() - 0.5, random() - 0.5, random() - 0.5).multiplyScalar(2.4e6)
      b.vel.set(random() - 0.5, random() - 0.5, random() - 0.5).multiplyScalar(13)
      u.bodies.push(b)
    }
    at = V(0, 8e5, 34e5)
    speed = 4
  }
  if (i === 9) at = V(24000, 20000, 60000)
  if (i === 10) {
    u = nearEarth()
    at = V(0, 0, 7900)
    look = V(0, 6600, 1850)
    target = u.bodies[0].id
    cam = 5
  }
  if (i === 11) {
    u = eventHorizon()
    at = V(0, 0, u.bodies[0].radius * 7.7)
    target = u.bodies[0].id
  }
  return [u, at, look, target, speed, cam]
}
export function climate(b: Body, sources: Body[]) {
  let flux = 0
  for (const s of sources) flux += (s.lum * AU ** 2) / Math.max(1, b.pos.distanceToSquared(s.pos))
  return Math.max(
    3,
    278.3 * Math.pow((1 - b.albedo) * flux, 0.25) + b.greenhouse * Math.min(2, Math.sqrt(b.pressure)),
  )
}
export function environment(u: Universe, dt: number, onEvent: (b: Body, r: number) => void) {
  const sources = u.bodies.filter((b) => b.kind === 'star')
  for (const b of u.bodies) {
    b.age += dt / YEAR
    if (b.autoClimate || b.fragment) {
      const target = climate(b, sources)
      b.temperature += (target - b.temperature) * (1 - Math.exp(-dt / (b.fragment ? 2 * DAY : 15 * DAY)))
    }
    if (b.kind !== 'star' || b.stage === 'Remnant') continue
    const life = 1e10 * (b.mass / SOL) ** -2.5
    if (b.stage === 'Unstable') {
      const f = clamp(u.time / 32000, 0, 1)
      b.radius = 3.7e6 * (1 + 0.04 * Math.sin(f * 58)) * (1 - 0.91 * f ** 9)
      if (f >= 1) {
        nova(u, b)
        onEvent(b, 3.7e6)
      }
    } else if (b.stage === 'Expanding') b.radius = Math.min(5e7, b.radius + dt * 420)
    else if (b.age > life * 1.1) {
      if (b.mass >= 8 * SOL) {
        const r = b.radius
        nova(u, b)
        onEvent(b, r)
      } else {
        b.stage = 'Remnant'
        b.name += ' · White dwarf'
        b.radius = 7000
        b.color = '#b0d7ff'
        b.lum = 0.01
      }
    } else if (b.age > life) {
      b.stage = 'Giant'
      b.color = '#ff7841'
      b.lum = 100
      b.radius = Math.min(AU, b.radius * (1 + dt / (life * YEAR * 0.01)))
    }
  }
}
