import { Quaternion, Vector3, Matrix4 } from 'three'
import { Body, Universe, V, Y, Z, clamp, radius } from './model'
import { camera, eye, settings, ray } from './view'
export const modes = [
  'Free flight',
  'Orbit',
  'Follow',
  'Cinematic',
  'Surface',
  'Object relative',
  'Collision tracking',
]
export class Pilot {
  mode = 1
  target = ''
  pivot = V()
  keys = new Set<string>()
  velocity = V()
  pointer = -1
  speed = 1
  private goal?: { p: Vector3; q: Quaternion }
  private last?: Vector3
  private orientation?: Quaternion
  set(u: Universe, at: Vector3, look: Vector3, target = '', mode = 1) {
    eye.copy(at)
    camera.clearViewOffset()
    camera.lookAt(look.clone().sub(eye))
    this.pivot.copy(look)
    this.keys.clear()
    this.velocity.setScalar(0)
    this.goal = undefined
    this.track(u, target, mode)
  }
  track(u: Universe, id: string, mode: number) {
    const b = u.bodies.find((b) => b.id === id)
    this.mode = mode
    this.target = id
    this.last = b?.pos.clone()
    this.orientation = b?.q.clone()
    if (b) this.pivot.copy(b.pos)
    if (b && mode === 4) this.focus(u, b, 1.08, mode)
  }
  focus(u: Universe, b: Body, mult = b.rings ? 7 : 4.3, mode = 2) {
    if (this.target !== b.id || mode !== 4) this.track(u, b.id, mode)
    const dir = eye.clone().sub(b.pos)
    if (!dir.lengthSq()) dir.set(0.4, 0.25, 0.9)
    const p = b.pos.clone().addScaledVector(dir.normalize(), radius(b) * mult)
    const q = new Quaternion().setFromRotationMatrix(new Matrix4().lookAt(p, b.pos, Y))
    this.goal = { p, q }
    this.velocity.setScalar(0)
  }
  mouse(dx: number, dy: number, button: number) {
    this.goal = undefined
    if (button === 1) {
      const s = eye.distanceTo(this.pivot) * 0.0015
      const v = V(-dx, dy, 0).applyQuaternion(camera.quaternion).multiplyScalar(s)
      eye.add(v)
      this.pivot.add(v)
      this.mode = 0
      return
    }
    const prev = camera.quaternion.clone()
    camera.rotateY(-dx * 0.004)
    camera.rotateX(-dy * 0.004)
    if (button === 0 && this.mode > 0) {
      const diff = camera.quaternion.clone().multiply(prev.invert())
      eye.sub(this.pivot).applyQuaternion(diff).add(this.pivot)
    } else if (button === 2) this.mode = 0
  }
  wheel(e: WheelEvent, u: Universe) {
    this.goal = undefined
    if (e.ctrlKey || e.altKey) {
      this.speed = clamp(this.speed * Math.exp(-e.deltaY * 0.002), 0.01, 1000)
      return
    }
    const b = u.bodies.find((b) => b.id === this.target)
    const r = b ? radius(b) : 0,
      d = eye.distanceTo(this.pivot)
    if (this.mode) {
      const step = Math.exp(clamp(e.deltaY * 0.0015, -1, 1))
      eye
        .sub(this.pivot)
        .setLength(Math.max(r * 1.002, (d - r) * step + r))
        .add(this.pivot)
    } else
      eye.addScaledVector(
        ray(e.clientX, e.clientY),
        -Math.sign(e.deltaY) * this.distance(u) * 0.18 * this.speed,
      )
  }
  distance(u: Universe) {
    return Math.max(
      0.001,
      Math.min(
        ...u.bodies.map((b) => Math.abs(eye.distanceTo(b.pos) - radius(b))),
        u.bodies.length ? 1e15 : Math.max(1e4, eye.length()),
      ),
    )
  }
  update(u: Universe, dt: number) {
    const b = u.bodies.find((o) => o.id === this.target)
    if (this.mode && b && this.last) {
      const delta = b.pos.clone().sub(this.last)
      eye.add(delta)
      this.goal?.p.add(delta)
      this.pivot.copy(b.pos)
      if ((this.mode === 5 || this.mode === 4) && this.orientation) {
        const spin = b.q.clone().multiply(this.orientation.clone().invert())
        eye.sub(b.pos).applyQuaternion(spin).add(b.pos)
        camera.quaternion.premultiply(spin)
      }
    }
    this.last = b?.pos.clone()
    this.orientation = b?.q.clone()
    if (this.mode === 3) this.mouse(dt * 9, 0, 0)
    if (this.mode === 2 && b && !this.goal) {
      const targetRotation = new Quaternion().setFromRotationMatrix(
        new Matrix4().lookAt(eye, b.pos, Y.clone().applyQuaternion(camera.quaternion)),
      )
      camera.quaternion.slerp(targetRotation, 1 - Math.exp(-dt * 7))
    }
    if (this.mode === 6 && u.bodies.length > 1) {
      const [a, c] = u.bodies
      this.pivot.copy(a.pos).lerp(c.pos, c.fragment ? 0 : 0.5)
      camera.lookAt(this.pivot.clone().sub(eye))
    }
    const held = (k: string) => Number(this.keys.has(k))
    const v = V(held('d') - held('a'), held('e') - held('q'), held('s') - held('w')).normalize()
    if (v.lengthSq()) {
      this.goal = undefined
      this.mode = 0
    }
    if (this.goal) {
      const k = 1 - Math.exp(-dt * 6.5)
      eye.lerp(this.goal.p, k)
      camera.quaternion.slerp(this.goal.q, k)
      if (eye.distanceTo(this.goal.p) < 0.00001 * this.distance(u)) {
        eye.copy(this.goal.p)
        camera.quaternion.copy(this.goal.q)
        this.goal = undefined
      }
    }
    camera.rotateZ((held('[') - held(']')) * dt * 1.4)
    v.applyQuaternion(camera.quaternion).multiplyScalar(
      this.distance(u) * this.speed * (held('shift') ? 3.5 : 0.6),
    )
    this.velocity.lerp(v, settings.inertia ? 1 - Math.exp(-dt * 11) : 1)
    eye.addScaledVector(this.velocity, dt)
  }
}

type Key = { p: Vector3; q: Quaternion; fov: number }
export class Sequence {
  keys: Key[] = []
  path = -1
  elapsed = 0
  capture() {
    return { p: eye.clone(), q: camera.quaternion.clone(), fov: settings.fov }
  }
  clear() {
    this.keys = []
    this.path = -1
  }
  play(path: number) {
    this.elapsed = 0
    this.path = path
  }
  update(dt: number, pilot: Pilot, u: Universe) {
    if (this.path < 0) return
    this.elapsed += dt
    const f = this.elapsed / 6,
      index = Math.floor(f)
    if (this.path === 6) {
      const a = this.keys[index],
        b = this.keys[index + 1]
      if (!b) {
        this.path = -1
        return
      }
      const t = 0.5 - 0.5 * Math.cos((f - index) * Math.PI)
      eye.lerpVectors(a.p, b.p, t)
      camera.quaternion.slerpQuaternions(a.q, b.q, t)
      settings.fov = a.fov + (b.fov - a.fov) * t
    } else if (this.path === 0) pilot.mouse(dt * 12, -dt * 1.25, 0)
    else if (this.path === 1) pilot.mouse(dt * 38, dt * 4, 0)
    else if (this.path === 2)
      eye.addScaledVector(Z.clone().applyQuaternion(camera.quaternion), -pilot.distance(u) * dt * 0.22)
    else if (this.path === 3 || this.path === 5) {
      const o = u.bodies.find((b) => b.id === pilot.target),
        r = o ? radius(o) * 1.03 : 0
      const v = eye.sub(pilot.pivot)
      const next = (v.length() - r) * Math.exp((this.path === 3 ? -0.17 : 0.28) * dt) + r
      v.setLength(next).add(pilot.pivot)
    } else if (this.path === 4) pilot.mode = 6
  }
}
