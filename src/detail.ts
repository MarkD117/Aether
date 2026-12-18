import * as T from 'three'
import { rng, V, Y } from './model'

// Render-only geometry. These samples are shared between instances and
// never enter the N-body state, history, picker or prediction worker.
const random = rng(3114)
const positions: number[] = [],
  colors: number[] = []
for (let i = 0; i < 4200; i++) {
  const t = random() ** 1.65,
    w = (0.17 + t * 1.52) * Math.sqrt(random()),
    a = random() * Math.PI * 2
  positions.push(Math.sin(a) * w, t * 17 + 0.71, Math.cos(a) * w + 0.9 * t * t)
  const light = (1 - t) * 0.65
  colors.push(0.4 * light, 0.82 * light, light)
}
const tailGeometry = new T.BufferGeometry()
tailGeometry.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
tailGeometry.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
const glow = new T.DataTexture(new Uint8Array(32 * 32 * 4), 32, 32)
for (let y = 0; y < 32; y++)
  for (let x = 0; x < 32; x++) {
    const d = ((x - 15.5) ** 2 + (y - 15.5) ** 2) / 256
    glow.image.data!.set([255, 255, 255, Math.round(255 * Math.exp(-5 * d))], (y * 32 + x) * 4)
  }
glow.needsUpdate = true
export function cometTail() {
  return new T.Points(
    tailGeometry,
    new T.PointsMaterial({
      vertexColors: true,
      transparent: true,
      opacity: 0.14,
      map: glow,
      blending: T.AdditiveBlending,
      sizeAttenuation: false,
      size: 21,
      depthWrite: false,
    }),
  )
}
export function ringParticles() {
  const count = 7500
  const rocks = new T.InstancedMesh(
    new T.DodecahedronGeometry(1, 0),
    new T.MeshBasicMaterial({ color: 0xffffff }),
    count,
  )
  const obj = new T.Object3D()
  for (let i = 0; i < count; i++) {
    const a = random() * Math.PI * 2
    let r = 1.38 + random() * 0.94
    if (Math.abs(r - 1.955) < 0.031) r += 0.076
    if (Math.abs(r - 2.203) < 0.007) r += 0.015
    const s = 0.0007 + 0.004 * random() ** 3
    obj.position.set(r * Math.cos(a), (random() - 0.5) * 0.032, r * Math.sin(a))
    obj.scale.set(s * 0.8, s * 0.6, s)
    obj.rotation.set(random() * 6, random() * 6, random() * 6)
    obj.updateMatrix()
    rocks.setMatrixAt(i, obj.matrix)
    rocks.setColorAt(i, new T.Color(0.94, 0.82, 0.67).multiplyScalar(0.18 + random() * 0.67))
  }
  rocks.matrixAutoUpdate = false
  rocks.frustumCulled = false
  return rocks
}
export function alignTail(tail: T.Points, light: T.Vector3) {
  tail.quaternion.setFromUnitVectors(Y, V().copy(light).negate().normalize())
}
