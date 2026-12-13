import actions from './action-meshes.json'
import * as T from 'three'
import exhibits from './exhibit-meshes.json'
import workshop from './workshop-meshes.json'
import textiles from './textile-meshes.json'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'

const { sin, cos, abs, exp } = Math
const library = { ...workshop, ...textiles, ...exhibits, ...actions }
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
    if (name === 'loaf') {
      const u = x - 0.18 * z
      const score =
        exp(-(((u - 0.22 * Math.round(u / 0.22)) / 0.03) ** 2) - (z / 0.299) ** 6) *
        T.MathUtils.smoothstep(y, -0.08, 0.116) *
        (1 - T.MathUtils.smoothstep(abs(u), 0.3, 0.4))
      const c = 0.806 + 0.32 * y + 0.059 * sin(81 * x + 10 * z) * sin(63 * z - 12 * y)
      rgb.push(c + score * 1.07, c + score * 3.34, c + score * 4.61)
    } else if (name === 'ashlar') {
      const t = 0.93 + 0.068 * sin(47 * x + 18 * y) * cos(17 * z - 26 * x)
      rgb.push(t, t, t)
    } else if (name === 'furLock' || name === 'tuft') {
      const t = 0.74 + 0.43 * y + 0.09 * cos(12 * x + 7 * z)
      rgb.push(t, t, t)
    } else if (name === 'wheatberry') {
      const fold = exp(-x * x * 60) * Math.max(0, z) * 2
      rgb.push(1 - 0.61 * fold, 0.94 - 0.71 * fold, 0.82 - 0.76 * fold)
    } else if (name === 'tongue') {
      const t = y + 0.5
      rgb.push(1.13, 1.4 - 0.92 * t, 1.26 - 0.94 * t)
    } else if (name === 'feather') {
      const rib = 0.81 + 0.14 * cos(118 * (y - 0.33 * abs(x))) + 0.29 * abs(x)
      rgb.push(rib, rib, rib)
    } else if (name === 'brick' || name === 'fieldstone' || name === 'stoneChip') {
      const tint = 0.87 + 0.105 * sin(38 * x - 21 * y + 9 * z) + 0.06 * cos(27 * z - 19 * y)
      rgb.push(tint, tint, tint)
    } else if (name === 'blade' || name === 'hull') {
      const rib = 0.71 + 0.38 * abs(x) + 0.28 * exp(-x * x * 170)
      rgb.push(rib, rib, rib)
    } else if (name === 'doe' || name === 'ewe') {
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
  timber: new RoundedBoxGeometry(1, 1, 1, 1, 0.028),
}
