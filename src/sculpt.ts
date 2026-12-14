import hand from './hand-meshes.json'
import tones from './hand-colors.json'
import figures from './figure-meshes.json'
import actions from './action-meshes.json'
import * as T from 'three'
import exhibits from './exhibit-meshes.json'
import workshop from './workshop-meshes.json'
import textiles from './textile-meshes.json'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'

const { sin, cos, abs, exp } = Math
const library = { ...workshop, ...textiles, ...exhibits, ...actions, ...figures, ...hand }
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
  // Give the top faces of broad, textured pieces enough UV space for the grain.
  const depthScale = ['ashlar', 'brick', 'millstone', 'loaf', 'fieldstone', 'archBrick'].includes(
    name,
  )
    ? 0.74
    : 0.13
  const grain = [
    'tee',
    'jacket',
    'trousers',
    'frock',
    'patchPocket',
    'flapL',
    'flapR',
    'coatArmL',
    'coatArmR',
    'hair',
    'beard',
    'fullBeard',
    'trimBeard',
    'suitEdgeL',
    'suitEdgeR',
    'shtreimel',
  ].includes(name)
    ? 3
    : 1
  for (let i = 0; i < count; i++) {
    const x = p.getX(i),
      y = p.getY(i),
      z = p.getZ(i)
    if (name === 'firstSleeve' || name === 'firstCuff' || name === 'firstHand')
      uv.push(4.5 * (x - 0.6 * y), 4.5 * (z + 0.28 * y))
    else uv.push(0.5 + grain * (x + 0.65 * z), 0.5 + grain * (y + depthScale * z))
    if (name === 'portrait') {
      const cheek = exp(-(((abs(x) - 0.093) / 0.049) ** 2 + ((y + 0.04) / 0.036) ** 2))
      const eye = exp(-(((abs(x) - 0.068) / 0.055) ** 2 + ((y - 0.019) / 0.034) ** 2))
      const t = 1 - 0.21 * eye - 0.22 * T.MathUtils.smoothstep(-y, 0.06, 0.16)
      rgb.push(t + 0.04 * cheek, t - 0.16 * cheek, t - 0.17 * cheek)
    } else if (name === 'earL' || name === 'earR') {
      const bowl = exp(-(((abs(x) - 0.15) / 0.017) ** 2 + ((y + 0.014) / 0.029) ** 2))
      rgb.push(1 - 0.2 * bowl, 1 - 0.6 * bowl, 1 - 0.58 * bowl)
    } else if (
      name === 'hair' ||
      name === 'beard' ||
      name === 'fullBeard' ||
      name === 'trimBeard' ||
      name === 'lock'
    ) {
      const groove = 0.19 * sin(Math.atan2(x, z) * 35 + y * 12)
      const t = 0.91 + groove + 0.47 * y
      rgb.push(t, t, t)
    } else if (name === 'tunic' || name === 'sleeve' || name === 'linenSleeve') {
      const fold = name === 'tunic' ? y + 0.139 : y + 0.33
      const t = 0.92 + y * 0.28 - 0.31 * exp(-420 * fold ** 2)
      rgb.push(t, t, t)
    } else if (name === 'shtreimel') {
      const a = Math.atan2(x, z)
      const t =
        0.64 +
        0.55 * T.MathUtils.smoothstep(y, 0.14, 0.245) +
        0.22 * cos(8 * a + 9 * y) +
        0.11 * sin(37 * a - 18 * y)
      rgb.push(t, t * 0.92, t * 0.86)
    } else if (name === 'srugah') {
      const a = Math.atan2(x, z)
      const chevron = 0.024 + 0.005 * cos(28 * a)
      const band =
        abs(y - chevron) < 0.005 || y < 0.009 || (y > 0.037 && y < 0.05) || (y > 0.059 && y < 0.066)
      const knit = 0.96 + 0.13 * cos(96 * a + 240 * y)
      rgb.push(...(band ? [0.018, 0.105, 0.37] : [0.98 * knit, 0.89 * knit, 0.67 * knit]))
    } else if (name === 'jacket' || name === 'frock' || name === 'tee') {
      const a = Math.atan2(x, z)
      const waist = exp(-(((y + 0.125) / 0.11) ** 2))
      const drape = 0.14 * cos(12 * a + 0.3) * T.MathUtils.smoothstep(-y, 0.2, 0.58)
      const t =
        0.92 +
        drape +
        waist * (0.13 * sin(61 * y + 4 * sin(3 * a)) - 0.09) -
        0.21 * exp(-((y - 0.285) ** 2) * 950)
      rgb.push(t, t, t)
    } else if (name === 'trousers') {
      const crease = 0.16 * exp(-((x / 0.018) ** 2)) * abs(z) * 8
      const tint = 0.86 + crease + 0.11 * cos(11 * y)
      rgb.push(tint, tint, tint)
    } else if (name === 'shoot') {
      const midrib = exp(-2000 * (x - 0.068 * y * y) ** 2)
      const t = 0.49 + 0.65 * y + 0.38 * midrib
      rgb.push(t * (0.6 + 0.68 * y), t, t * 0.84)
    } else if (name === 'grainBowl') {
      const r = Math.hypot(x, z)
      const angle = Math.atan2(x, z)
      const stripe = 0.24 * cos(64 * y) * Math.max(0, 1 - abs(y - 0.75) * 4)
      const petal = exp(-(((r - 0.234) / 0.058) ** 2)) * (0.5 + 0.5 * cos(18 * angle))
      const t = 0.78 + 0.27 * y + stripe + 0.53 * petal
      rgb.push(t, t, t)
    } else if (name === 'loaf') {
      const u = x - 0.18 * z
      const score =
        exp(-(((u - 0.22 * Math.round(u / 0.22)) / 0.03) ** 2) - (z / 0.299) ** 6) *
        T.MathUtils.smoothstep(y, -0.08, 0.116) *
        (1 - T.MathUtils.smoothstep(abs(u), 0.3, 0.4))
      const c = 0.806 + 0.32 * y + 0.059 * sin(81 * x + 10 * z) * sin(63 * z - 12 * y)
      const toast = 0.74 + 0.33 * T.MathUtils.smoothstep(y, -0.29, 0.18)
      rgb.push(c * toast + score * 1.47, c * toast + score * 4.6, c * toast + score * 9.7)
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
    } else if (name === 'neck') {
      const radius = Math.hypot(x, z)
      const bib = radius ? T.MathUtils.smoothstep(x / radius, 0.68, 0.9) : 0
      const shade = 0.91 + 0.13 * sin(5 * x)
      rgb.push(shade + 0.92 * bib, shade + 3.5 * bib, shade + 6.8 * bib)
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
  if (name === 'firstHand' || name === 'firstNails') {
    const colors = Uint8Array.from(atob(tones[name]), (c) => c.charCodeAt(0))
    geo.setAttribute('color', new T.Uint8BufferAttribute(colors, 3, true))
  }
  return geo
}
const assets = Object.fromEntries(
  (Object.keys(library) as (keyof typeof library)[]).map((name) => [name, fromBlender(name)]),
) as Record<keyof typeof library, T.BufferGeometry>
// Lay the grain along each plank, with a narrow slice across its width.
const plank = new RoundedBoxGeometry(1, 1, 1, 2, 0.038)
const { position, uv } = plank.attributes
for (let i = 0; i < uv.count; i++) {
  const x = position.getX(i),
    y = position.getY(i),
    z = position.getZ(i)
  uv.setXY(i, 0.48 + 0.205 * z + 0.072 * y, 0.5 + x + 0.08 * y)
}
export const forms = {
  plank,
  ...assets,
  timber: new RoundedBoxGeometry(1, 1, 1, 1, 0.028),
}
