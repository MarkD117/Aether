import { Euler, Quaternion, Vector3, Vector2 } from 'three'
import { Body, Universe, V, X, Y, Z, axes, clamp, rad, extents, resize } from './model'
import { ctx, project, eye, units, ray } from './view'
import { copy, cloneBody, elements, reference, center, forces } from './physics'
export const tools = ['g', 'r', 's', 'v']
export const names = ['Move', 'Rotate', 'Scale', 'Velocity']
export const colors = ['#ff525e', '#66f699', '#459cff']
export const guides = {
  grid: false,
  plane: false,
  trails: true,
  prediction: true,
  vectors: false,
  gravity: false,
  center: false,
  zone: false,
  labels: true,
}
const cyan = '#76ebff'
export function line(points: Vector3[], color: string, width = 1, closed = false) {
  ctx.beginPath()
  let drawing = false
  for (const p of points) {
    if (p.z <= 0) {
      drawing = false
      continue
    }
    if (drawing) ctx.lineTo(p.x, p.y)
    else ctx.moveTo(p.x, p.y)
    drawing = true
  }
  ctx.strokeStyle = color
  ctx.lineWidth = width
  ctx.stroke()
  if (closed) {
    ctx.closePath()
    ctx.fillStyle = color
    ctx.fill()
  }
}
export function dot(p: Vector3, r: number, c: string, fill = false) {
  if (p.z <= 0) return
  ctx.beginPath()
  ctx.arc(p.x, p.y, r, 0, Math.PI * 2)
  ctx.strokeStyle = c
  ctx.lineWidth = 1.35
  if (fill) {
    ctx.fillStyle = c
    ctx.fill()
  } else ctx.stroke()
}
export function label(p: Vector3, text: string, c = '#daeafa', x = 10, y = -9) {
  if (p.z <= 0) return
  ctx.save()
  ctx.fillStyle = c
  ctx.shadowColor = 'black'
  ctx.shadowBlur = 6
  ctx.font = '11px "IBM Plex Mono"'
  ctx.fillText(text, p.x + x, p.y + y)
  ctx.restore()
}
const dist = (a: Vector3, b: Vector3) => Math.hypot(a.x - b.x, a.y - b.y)
function seg(p: Vector3, a: Vector3, b: Vector3) {
  const x = b.x - a.x,
    y = b.y - a.y
  const t = clamp(((p.x - a.x) * x + (p.y - a.y) * y) / (x * x + y * y || 1), 0, 1)
  return dist(p, a.clone().lerp(b, t))
}
export function arrow(p: Vector3, end: Vector3, c: string, square = false, w = 2) {
  if (p.z <= 0 || end.z <= 0) return
  const angle = Math.atan2(end.y - p.y, end.x - p.x)
  line([p, end], c, w)
  ctx.save()
  ctx.translate(end.x, end.y)
  ctx.rotate(angle)
  ctx.fillStyle = c
  if (square) ctx.fillRect(-6, -6, 12, 12)
  else {
    ctx.beginPath()
    ctx.moveTo(6, 0)
    ctx.lineTo(-11, 6)
    ctx.lineTo(-11, -6)
    ctx.fill()
  }
  ctx.restore()
}
export function ring(center: Vector3, a: Vector3, b: Vector3, r: number) {
  const pts = []
  for (let i = 0; i <= 120; i++) {
    const t = (Math.PI * i) / 60
    pts.push(
      project(
        center
          .clone()
          .addScaledVector(a, r * Math.cos(t))
          .addScaledVector(b, r * Math.sin(t)),
      ),
    )
  }
  return pts
}
export function path(points: number[], color: string, dash = false) {
  const list = []
  for (let i = 0; i < points.length; i += 3) list.push(project(V().fromArray(points, i)))
  if (dash) ctx.setLineDash([6, 5])
  line(list, color, 1.45)
  ctx.setLineDash([])
}
export function references(u: Universe, b?: Body) {
  const c = b?.pos || V(),
    anchor = project(c)
  const unit = units(Math.max(1, anchor.z))
  if (guides.grid) {
    const cell = 10 ** Math.round(Math.log10(unit * 64))
    for (let i = -16; i <= 16; i++)
      for (const [a, d] of [
        [X, Z],
        [Z, X],
      ]) {
        const start = c.clone().addScaledVector(a, cell * i)
        line(
          [-16, 16].map((k) => project(start.clone().addScaledVector(d, k * cell))),
          i ? '#86b7d634' : '#9adeff77',
        )
      }
    label(anchor, 'Grid · ' + cell.toPrecision(2) + ' km', '#89b4c8', 10, 40)
  }
  if (guides.center) {
    const p = project(center(u.bodies).pos)
    dot(p, 6, '#ffe9b2')
    label(p, 'Barycentre')
  }
  if (guides.zone)
    for (const o of u.bodies)
      if (o.lum > 0)
        for (const r of [0.95, 1.67])
          line(ring(o.pos, X, Z, r * 149597870.7 * Math.sqrt(o.lum)), '#71ffab70', 2)
  if (!b) return
  if (guides.plane) {
    const par = reference(u, b)
    const n = par ? elements(b, par, u.gravity).n : Y
    const a = (par ? b.pos.clone().sub(par.pos) : X.clone()).normalize()
    const d = n.clone().cross(a).normalize()
    for (let i = 1; i <= 5; i++) line(ring(c, a, d, unit * 90 * i), '#70edff65')
    line(
      [
        project(c.clone().addScaledVector(d, -unit * 450)),
        project(c.clone().addScaledVector(d, unit * 450)),
      ],
      '#70edff65',
    )
  }
  if (guides.gravity) {
    const a = forces(u).acc[u.bodies.indexOf(b)]
    if (a.lengthSq())
      arrow(anchor, project(c.clone().addScaledVector(a.normalize(), 120 * unit)), '#ffc579')
  }
  if (guides.vectors && b.vel.lengthSq())
    arrow(anchor, project(c.clone().addScaledVector(b.vel.clone().normalize(), unit * 150)), cyan)
}
export function onPlane(x: number, y: number, origin: Vector3, normal: Vector3) {
  const d = ray(x, y),
    den = d.dot(normal)
  if (Math.abs(den) < 0.00001) return origin.clone()
  return eye.clone().addScaledVector(d, origin.clone().sub(eye).dot(normal) / den)
}
export function basis(q: Quaternion, local: boolean) {
  return axes.map((a) => (local ? a.clone().applyQuaternion(q) : a.clone()))
}
const velScale = (b: Body) => {
  const towardEye = eye.clone().sub(b.pos).normalize()
  const transverse = b.vel.clone().cross(towardEye).length()
  // Keep the tip in front of the camera even for near-radial motion.
  return Math.max(0.25, b.vel.length() * 0.12, transverse, b.vel.dot(towardEye) * units(1) * 300) / 172
}
export class Editor {
  mode = ''
  lock = ''
  local = false
  sensitivity = 1
  hover = ''
  armed = false
  handles: { key: string; pts: Vector3[] }[] = []
  drag?: { snapshot: Universe; b: Body; x: number; y: number; key: string; dirs: Vector3[]; depth: number }
  get active() {
    return !!this.drag || this.armed
  }
  reset() {
    this.mode = this.hover = this.lock = ''
    this.drag = undefined
    this.armed = false
    this.handles = []
  }
  set(mode: string, armed = false) {
    this.reset()
    this.mode = mode
    this.armed = armed
  }
  values(b: Body) {
    if (this.mode === 'r') {
      const e = new Euler().setFromQuaternion(b.q, this.local ? 'XYZ' : 'ZYX')
      return V(e.x / rad, e.y / rad, e.z / rad)
    }
    if (this.mode === 's') return extents(b, this.local)
    const v = (this.mode === 'v' ? b.vel : b.pos).clone()
    return this.local ? v.applyQuaternion(b.q.clone().invert()) : v
  }
  write(b: Body, v: Vector3) {
    if (this.mode === 'r')
      b.q.setFromEuler(new Euler(v.x * rad, v.y * rad, v.z * rad, this.local ? 'XYZ' : 'ZYX'))
    else if (this.mode === 's') resize(b, v, this.local)
    else (this.mode === 'v' ? b.vel : b.pos).copy(this.local ? v.applyQuaternion(b.q) : v)
  }
  hit(x: number, y: number) {
    const p = V(x, y, 1)
    let best = 10,
      key = ''
    for (const h of this.handles) {
      const pts = h.pts
      if (pts.length === 1 && dist(p, pts[0]) < 11) return h.key
      for (let i = 1; i < pts.length; i++) {
        const d = seg(p, pts[i - 1], pts[i])
        if (d < best) {
          key = h.key
          best = d
        }
      }
      if (h.key.length === 2 && dist(p, pts[0].clone().lerp(pts[2], 0.5)) < 12) return h.key
    }
    return key
  }
  paint(b: Body) {
    this.handles = []
    if (!this.mode) return
    const p = project(b.pos)
    if (p.z <= 0) return
    const dirs = this.drag?.dirs || basis(b.q, this.local)
    const len = units(p.z) * clamp(innerHeight * 0.162, 88, 164),
      hot = this.lock || this.drag?.key || this.hover
    ctx.save()
    ctx.shadowBlur = 5
    ctx.shadowColor = '#000d'

    for (let i = 0; i < 3; i++) {
      const key = 'xyz'[i],
        a = dirs[(i + 1) % 3],
        d = dirs[(i + 2) % 3],
        axis = dirs[i]
      const c = hot === key ? '#ffeb8a' : colors[i],
        w = hot === key ? 3.5 : 2.4
      if (this.mode === 'r') {
        const pts = ring(b.pos, a, d, len * 0.85)
        line(pts, c, w)
        this.handles.push({ key, pts })
      } else {
        const end = project(b.pos.clone().addScaledVector(axis, len))
        arrow(p, end, c, this.mode === 's', w)
        label(end, key.toUpperCase(), c, 7, -8)
        this.handles.push({ key, pts: [p, end] })
        if (this.mode !== 's') {
          const plane = 'xyz'[(i + 1) % 3] + 'xyz'[(i + 2) % 3]
          const pts = [
            [0.16, 0.16],
            [0.33, 0.16],
            [0.33, 0.33],
            [0.16, 0.33],
            [0.16, 0.16],
          ].map(([x, y]) =>
            project(
              b.pos
                .clone()
                .addScaledVector(a, len * x)
                .addScaledVector(d, len * y),
            ),
          )
          line(pts, hot === plane ? '#ffe285bf' : c + '77', 1.5, true)
          this.handles.push({ key: plane, pts })
        }
      }
    }
    if (this.mode === 'v') {
      const end = project(b.pos.clone().addScaledVector(b.vel, units(p.z) / velScale(this.drag?.b || b)))
      arrow(p, end, cyan, false, 3)
      dot(end, 8, cyan)
      label(end, b.vel.length().toFixed(2) + ' km/s', cyan, 14, -13)
      this.handles.unshift({ key: 'velocity', pts: [end] })
    }
    if (this.lock) {
      const i = 'xyz'.indexOf(this.lock)
      line(
        [-6, 6].map((k) => project(b.pos.clone().addScaledVector(dirs[i], k * len))),
        colors[i] + 'aa',
      )
    }
    dot(p, 7, '#efffff', true)
    dot(p, 5, '#13253d', true)
    this.handles.unshift({ key: 'free', pts: [p] })
    ctx.restore()
  }
  begin(u: Universe, b: Body, x: number, y: number, key: string) {
    this.drag = {
      snapshot: copy(u),
      b: cloneBody(b),
      x,
      y,
      key,
      dirs: basis(b.q, this.local),
      depth: project(b.pos).z,
    }
    this.armed = false
  }
  move(b: Body, x: number, y: number, fine = false) {
    const d = this.drag
    if (!d) return
    const key = this.lock || d.key,
      axis = key.length === 1 ? 'xyz'.indexOf(key) : -1,
      from = d.b
    const gain = this.sensitivity * (fine ? 0.1 : 1),
      unit = units(d.depth)
    const view = eye.clone().sub(from.pos).normalize()
    const dx = x - d.x,
      dy = y - d.y
    const a = axis >= 0 ? d.dirs[axis] : view
    if (this.mode === 'r') {
      let angle = (dx - dy) * 0.012
      if (Math.abs(view.dot(a)) > 0.16) {
        const va = onPlane(d.x, d.y, from.pos, a).sub(from.pos),
          vb = onPlane(x, y, from.pos, a).sub(from.pos)
        if (va.length() > unit * 9 && vb.length() > unit * 3)
          angle = Math.atan2(va.clone().cross(vb).dot(a), va.dot(vb))
      }
      b.q
        .copy(from.q)
        .premultiply(new Quaternion().setFromAxisAngle(a, angle * gain))
        .normalize()
      return
    }
    const start = project(from.pos),
      end = project(from.pos.clone().addScaledVector(a, unit * 100))
    const dir = new Vector2(end.x - start.x, end.y - start.y)
    const along = dir.length() > 12 ? new Vector2(dx, dy).dot(dir.normalize()) : dx - dy
    if (this.mode === 's') {
      b.scale.copy(from.scale)
      const dimensions = extents(from, this.local)
      const factor = Math.exp(clamp((axis < 0 ? dx - dy : along) * gain * 0.009, -8, 8))
      if (axis >= 0) dimensions.setComponent(axis, dimensions.getComponent(axis) * factor)
      else dimensions.multiplyScalar(factor)
      resize(b, dimensions, this.local)
      return
    }
    const n =
      key.length === 2 ? d.dirs['xyz'.indexOf('xyz'.split('').find((k) => !key.includes(k))!)] : view
    // The projected velocity tip can be much closer or farther than the body.
    // Drag through its own depth so it stays under the cursor.
    const origin =
      key === 'velocity' ? from.pos.clone().addScaledVector(from.vel, unit / velScale(from)) : from.pos
    let delta = onPlane(x, y, origin, n).sub(onPlane(d.x, d.y, origin, n))
    if (axis >= 0) delta = a.clone().multiplyScalar(along * unit)
    if (this.mode === 'g') b.pos.copy(from.pos).addScaledVector(delta, gain)
    else b.vel.copy(from.vel).addScaledVector(delta, (gain * velScale(from)) / unit)
  }
}
