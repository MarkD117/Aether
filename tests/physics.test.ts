import { test } from 'node:test'
import assert from 'node:assert/strict'
import { body, empty, AU, SOL, G, V, Y } from '../src/model'
import { forces, evolve, orbit, elements, center, predict, Timeline, copy, merge } from '../src/physics'
function pair() {
  const u = empty(),
    s = body('Sol', 'star', SOL, 696000),
    p = body('Earth')
  u.bodies.push(s, p)
  orbit(p, s, AU, 48, 37)
  return { u, s, p }
}
test('inverse square acceleration on three axes', () => {
  const { u, p } = pair(),
    a = forces(u).acc[1]
  assert.ok(a.angleTo(p.pos.clone().negate()) < 1e-7)
  assert.ok(Math.abs(a.length() - (G * SOL) / AU ** 2) < 1e-18)
})
test('inclined circular placement and live trajectory', () => {
  const { u, p, s } = pair()
  const el = elements(p, s)
  assert.ok(el.e < 1e-10 && Math.abs(el.inclination - 48) < 1e-9)
  const f = predict(u, p.id)
  assert.ok(f.points.length > 500 && f.points[4] !== p.pos.y)
  assert.equal(u.time, 0)
})
test('stable radius, energy and momentum after ten years', () => {
  const { u, s, p } = pair()
  const energy = () =>
    (s.mass * s.vel.lengthSq()) / 2 +
    (p.mass * p.vel.lengthSq()) / 2 -
    (G * p.mass * s.mass) / p.pos.distanceTo(s.pos)
  const e = energy(),
    v = center(u.bodies).vel
  const dt = elements(p, s).period / 1000
  for (let i = 0; i < 10000; i++) evolve(u, dt)
  assert.ok(Math.abs(p.pos.distanceTo(s.pos) / AU - 1) < 0.0001)
  assert.ok(Math.abs(energy() / e - 1) < 1e-8)
  assert.ok(center(u.bodies).vel.distanceTo(v) < 1e-14)
})
test('timeline restores creation, deletion and branches', () => {
  const { u } = pair(),
    h = new Timeline()
  h.reset(u)
  const before = copy(u)
  u.bodies.pop()
  h.commit(before, u)
  const two = h.undo(u)
  assert.equal(two.bodies.length, 2)
  assert.equal(h.undo(two, true).bodies.length, 1)
  assert.equal(h.seek(0).bodies.length, 2)
  h.record(u)
  assert.equal(h.frames.length, 2)
})
test('3D collision and merger conserve mass and momentum', () => {
  const { u, p, s } = pair()
  p.pos.set(0, 0, s.radius + p.radius + 2000)
  p.vel.set(0, 0, -12)
  const c = center(u.bodies)
  evolve(u, 200, 100, merge)
  assert.equal(u.bodies.length, 1)
  assert.equal(c.mass, s.mass)
  assert.ok(s.vel.distanceTo(c.vel) < 1e-12)
})

import { schwarzschild } from '../src/hole'
test('Schwarzschild radius scales linearly with mass', () => {
  assert.ok(Math.abs(schwarzschild(SOL) - 2.953) < 0.001)
  assert.equal(schwarzschild(10 * SOL).toFixed(3), (10 * schwarzschild(SOL)).toFixed(3))
})

import { impact, collide } from '../src/events'
test('impact fragments conserve 3D momentum and mass', () => {
  const u = impact(),
    before = center(u.bodies)
  evolve(u, 1400, 300, collide)
  const after = center(u.bodies)
  assert.ok(u.bodies.length > 2)
  assert.ok(after.vel.distanceTo(before.vel) < 1e-10)
  assert.ok(Math.abs(after.mass / before.mass - 1) < 1e-12)
})

import { generate, scene, climate, environment } from '../src/scenarios'
test('generated systems repeat a seed and vary with new seeds', () => {
  const snapshot = (seed: number) => generate(seed).bodies.map(({ id, ...b }) => b)
  assert.deepEqual(snapshot(78), snapshot(78))
  assert.notDeepEqual(snapshot(78), snapshot(79))
})
test('all twelve scenarios evolve with finite coordinates', () => {
  for (let i = 0; i < 12; i++) {
    const [state] = scene(i)
    evolve(state, 3600, 64, collide)
    environment(state, 3600, () => {})
    for (const b of state.bodies)
      assert.ok(
        [...b.pos.toArray(), ...b.vel.toArray(), b.mass, b.temperature, b.radius].every(Number.isFinite),
      )
  }
})
test('climate responds to stellar distance', () => {
  const { p, s } = pair()
  const temp = climate(p, [s])
  p.pos.multiplyScalar(2)
  assert.ok(climate(p, [s]) < temp)
  assert.ok(climate(p, []) < temp)
})

import { decode, encode } from '../src/storage'
test('save round trip preserves physics and camera, rejects invalid files', () => {
  const u = generate(314)
  evolve(u, 600)
  const view = {
    eye: [1, 2, 3],
    rotation: [0, 0, 0, 1],
    pivot: [0, 0, 0],
    target: u.bodies[0].id,
    mode: 2,
    rate: 1,
    fov: 45,
    paused: false,
  }
  const file = encode(u, view),
    loaded = decode(file)
  assert.equal(encode(loaded.state, loaded.view), file)
  const data = JSON.parse(file)
  data.universe.bodies[1].mass = -1
  assert.throws(() => decode(JSON.stringify(data)))
  assert.throws(() => decode('{"bodies":[]}'))
})

import { resize, extents } from '../src/model'
import { contact } from '../src/physics'
test('world and local stretches, 3D ellipsoid contact and rotation', () => {
  const a = body('A', 'rock', 1, 1),
    b = body('B', 'rock', 1, 1)
  a.q.setFromAxisAngle(Y, Math.PI / 2)
  resize(a, V(4, 1, 1), false)
  assert.ok(extents(a, true).distanceTo(V(1, 1, 4)) < 1e-8)
  b.pos.set(0, 0, 3)
  assert.equal(contact(a, b), false)
  b.pos.set(4.99, 0, 0)
  assert.equal(contact(a, b), true)
  a.q.identity()
  assert.equal(contact(a, b), false)
  b.pos.set(0, 0, 4)
  assert.equal(contact(a, b), true)
  resize(a, V(2, 1, 3), true)
  assert.ok(extents(a, true).distanceTo(V(2, 1, 3)) < 1e-8)
})

test('coincident bodies resolve and the clock resumes', () => {
  const { u, p, s } = pair()
  p.pos.copy(s.pos)
  const result = evolve(u, 10, 16, collide)
  assert.equal(u.bodies.length, 1)
  assert.equal(result.elapsed, 10)
})
test('restoring an encounter returns the original bodies and vectors', () => {
  const u = impact(),
    h = new Timeline()
  h.reset(u)
  const original = JSON.stringify(u)
  evolve(u, 1400, 300, collide)
  h.record(u)
  assert.notEqual(JSON.stringify(u), original)
  const restored = h.seek(0)
  assert.equal(JSON.stringify(restored), original)
  restored.bodies[0].pos.x = 123
  assert.equal(JSON.stringify(h.seek(0)), original)
})
test('worker transport leaves an inclined forecast unchanged', () => {
  const { u, p } = pair()
  resize(p, V(2, 0.8, 1), true)
  p.q.setFromAxisAngle(Y, 1.3)
  const sent = structuredClone({
    ...u,
    bodies: u.bodies.map((b) => ({ ...b, q: { x: b.q.x, y: b.q.y, z: b.q.z, w: b.q.w } })),
  })
  assert.deepEqual(predict(sent as unknown as typeof u, p.id), predict(u, p.id))
})
