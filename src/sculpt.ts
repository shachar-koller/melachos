import * as T from 'three'
import library from './workshop-meshes.json'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'

// Model in local coordinates once. The same indexed meshes can then be
// instanced, posed and recolored by both the village and the inspection camera.
type Sample = [number, number, number, number?, number?, number?]
const { sin, cos, abs, pow, exp, PI } = Math
function sculpt(cols: number, rows: number, sample: (x: number, y: number, z: number) => Sample) {
  const mesh = new T.SphereGeometry(1, cols, rows)
  const p = mesh.attributes.position,
    tint = new T.BufferAttribute(new Float32Array(p.count * 3), 3)
  for (let i = 0; i < p.count; i++) {
    const [x, y, z, r = 1, g = r, b = g] = sample(p.getX(i), p.getY(i), p.getZ(i))
    p.setXYZ(i, x, y, z)
    tint.setXYZ(i, r, g, b)
  }
  mesh.setAttribute('color', tint)
  mesh.computeVertexNormals()
  const n = mesh.attributes.normal
  // The UV seam and poles have duplicate vertices. Weld their shading.
  for (let j = 0; j <= rows; j++) {
    const start = j * (cols + 1),
      step = j === 0 || j === rows ? 1 : cols
    const normal = new T.Vector3()
    for (let i = 0; i <= cols; i += step) normal.add(new T.Vector3().fromBufferAttribute(n, start + i))
    normal.normalize()
    for (let i = 0; i <= cols; i += step) n.setXYZ(start + i, ...normal.toArray())
  }
  return mesh
}
const signed = (x: number, e: number) => Math.sign(x) * pow(abs(x), e)
function quarried() {
  const g = new RoundedBoxGeometry(1, 1, 1, 3, 0.063)
  const p = g.attributes.position,
    tint = new T.BufferAttribute(new Float32Array(p.count * 3), 3)
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      y = p.getY(i),
      z = p.getZ(i)
    const chip = sin(33 * x + 12 * y) * cos(22 * y - 14 * z) * sin(11 * x + 28 * z)
    const edge = pow(2 * Math.min(0.5, Math.max(abs(x * y), abs(x * z), abs(y * z)) * 2), 6)
    const f = 1 - edge * (0.023 + 0.045 * chip)
    p.setXYZ(i, x * f, y * f, z * f)
    const c = 1 - 0.19 * edge + 0.105 * chip
    tint.setXYZ(i, c, c, c)
  }
  g.setAttribute('color', tint)
  g.computeVertexNormals()
  return g
}
// Decode the evaluated Blender subdivision meshes at startup, once per asset.
function fromBlender(name: keyof typeof library) {
  const bytes = Uint8Array.from(atob(library[name]), (c) => c.charCodeAt(0))
  const [count] = new Uint16Array(bytes.buffer, 0, 1)
  const positions = new Int16Array(bytes.buffer, 2, count * 3)
  const geo = new T.BufferGeometry()
  geo.setAttribute(
    'position',
    new T.BufferAttribute(
      Float32Array.from(positions, (n) => n / 32767),
      3,
    ),
  )
  geo.setIndex(new T.BufferAttribute(new Uint16Array(bytes.buffer, 2 + count * 6), 1))
  geo.computeVertexNormals()
  const p = geo.attributes.position,
    uv = [],
    rgb = []
  for (let i = 0; i < count; i++) {
    const x = p.getX(i),
      y = p.getY(i),
      z = p.getZ(i)
    uv.push(0.5 + x + 0.65 * z, 0.5 + y + 0.13 * z)
    if (name === 'doe' || name === 'ewe') {
      const jaw = T.MathUtils.smoothstep(-y - 0.25 * x, 0.061, 0.104)
      const brow = exp(-((x - 0.077) ** 2 + (y - 0.07) ** 2) * 450)
      rgb.push(
        0.96 + 0.5 * jaw + 0.27 * brow,
        0.93 + 1.4 * jaw + 0.41 * brow,
        0.94 + 2.9 * jaw + 0.49 * brow,
      )
    }
  }
  geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  if (rgb.length) geo.setAttribute('color', new T.Float32BufferAttribute(rgb, 3))
  return geo
}
const assets = Object.fromEntries(
  (Object.keys(library) as (keyof typeof library)[]).map((name) => [name, fromBlender(name)]),
) as Record<keyof typeof library, T.BufferGeometry>
export const forms = {
  ...assets,
  ashlar: quarried(),
  timber: new RoundedBoxGeometry(1, 1, 1, 1, 0.028),
  // Ventral crease runs the full length of each grain.
  wheatberry: sculpt(16, 9, (x, y, z) => {
    const fold = exp(-x * x * 26) * Math.max(0, -z),
      bulge = 1 - 0.14 * y
    return [
      x * 0.49 * bulge,
      y * 0.5,
      (z + 0.4 * fold) * 0.48 * bulge,
      1 - 0.64 * fold,
      0.97 - 0.74 * fold,
      0.92 - 0.8 * fold,
    ]
  }),
  hull: sculpt(12, 8, (x, y, z) => {
    const rib = exp(-x * x * 90),
      width = 1 - 0.55 * y
    return [
      x * 0.44 * width,
      y * 0.5,
      z * 0.13 + 0.57 * x * x + 0.26 * y * y - 0.13 * rib,
      0.81 + 0.17 * rib - 0.13 * y,
    ]
  }),
  blade: sculpt(10, 10, (x, y, z) => [
    x * (0.45 - 0.24 * y),
    y * 0.5,
    0.14 * z + 0.35 * x * x + 0.42 * y * y,
    0.84 + 0.16 * abs(x),
  ]),
  stoneChip: sculpt(10, 7, (x, y, z) => {
    const k = 0.47 + 0.058 * sin(4 * x + 7 * y) * cos(6 * z - 3 * x)
    return [k * x, k * signed(y, 0.77), k * z, k * 1.86]
  }),
  tuft: sculpt(14, 10, (x, y, z) => {
    const crimp = sin(8 * x + 3 * z) * cos(9 * y - 4 * x) * sin(7 * z + 2 * y)
    const k = 0.49 + 0.057 * crimp
    return [k * x, k * y, k * z, 0.87 + 0.12 * crimp + 0.07 * y]
  }),
  // Flatten the sole, round the shoulders and open three diagonal scores.
  loaf: sculpt(112, 76, (x, y, z) => {
    const u = 0.5 * signed(x, 0.86),
      v = 0.5 * signed(z, 0.87)
    const score =
      exp(
        -pow((u - 0.175 * v - Math.round((u - 0.175 * v) / 0.222) * 0.222) / 0.035, 2) -
          pow(v / 0.285, 6),
      ) *
      Math.min(1, Math.max(0, (0.38 - abs(u)) / 0.08)) *
      Math.min(1, Math.max(0, y * 3))
    const crumb = 0.012 * sin(42 * x + 5 * z) * sin(31 * z - 13 * y) + 0.008 * cos(61 * x - 20 * z)
    const height = y < 0 ? -0.34 + 0.16 * pow(1 + y, 4) : -0.18 + 0.68 * pow(y, 0.82)
    const c = 0.72 + 0.28 * y + crumb * 4
    return [u, height - 0.081 * score + crumb, v, c + score * 1.22, c + score * 3.9, c + score * 5.3]
  }),
  dough: sculpt(40, 24, (x, y, z) => {
    const fold = sin(7 * x + 3 * z) * cos(8 * z + 3 * y)
    const k = 0.5 + 0.025 * fold
    return [x * k, y < 0 ? -0.35 + 0.35 * pow(1 + y, 2) : k * y, k * z, 0.95 + 0.05 * fold]
  }),
  ear: sculpt(20, 14, (x, y, z) => {
    const inner = Math.max(0, z) ** 3
    return [
      0.52 * x * (1 - 0.34 * y),
      0.5 * y,
      0.48 * z - 0.39 * inner + 0.14 * y * y,
      1 - 0.1 * inner,
      1 - 0.46 * inner,
      1 - 0.36 * inner,
    ]
  }),
  hoof: sculpt(18, 12, (x, y, z) => [
    0.5 * signed(x, 0.8) - 0.09 * y,
    0.5 * signed(y, 0.52),
    0.48 * signed(z, 0.8),
    0.86 + 0.14 * y,
  ]),
  tongue: sculpt(16, 14, (x, y, z) => {
    const t = (y + 1) / 2,
      w = 0.72 * (1 - t) ** 0.87
    return [
      x * w + 0.17 * t * sin(2 * PI * t + 1),
      0.5 * y,
      z * w + 0.06 * t * t,
      1,
      1 - 0.55 * t,
      0.94 - 0.7 * t,
    ]
  }),
}
