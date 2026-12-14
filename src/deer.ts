import * as T from 'three'
import type { Point } from './model'

const { sin, cos, PI, exp } = Math
const half = 0.655

// Cross-sections run from rump to brisket. The removable sheet uses these
// same sections at rest, including the dip between shoulder and hip.
export function flankPoint(x: number, angle: number, offset = 0): Point {
  const hip = exp(-(((x + 0.412) / 0.204) ** 2))
  const shoulder = exp(-(((x - 0.365) / 0.211) ** 2))
  const waist = exp(-(((x + 0.202) / 0.171) ** 2))
  const end = Math.sqrt(Math.max(0, 1 - (x / half) ** 4))
  const height = (0.28 + 0.039 * hip + 0.052 * shoulder - 0.035 * waist) * end
  const width = (0.248 + 0.02 * hip + 0.023 * shoulder - 0.009 * waist) * end
  const center = 0.022 + 0.044 * waist + 0.052 * hip - 0.013 * shoulder
  return [x, center + (height + offset) * sin(angle), (width + offset) * cos(angle)]
}

const coatUV = (x: number, angle: number) => [
  0.5 + x / (2 * half),
  0.5 + Math.asin(sin(angle)) / PI,
]
export function deerBody() {
  const sections = 52,
    sides = 48
  const positions: number[] = [],
    uv: number[] = [],
    indices: number[] = []
  // Share the seam vertices and close each end with a single fan. The coat
  // has matching coordinates on both flanks, including across the spine.
  for (let i = 0; i <= sections; i++) {
    const x = -half * cos((i * PI) / sections)
    const start = positions.length / 3
    const pole = i === 0 || i === sections
    for (let j = 0; j < (pole ? 1 : sides); j++) {
      const angle = (2 * PI * j) / sides
      positions.push(...flankPoint(x, angle))
      uv.push(...coatUV(x, angle))
    }
    if (i === 0) continue
    for (let j = 0; j < sides; j++) {
      const a = start + j,
        b = start + ((j + 1) % sides)
      if (i === 1) indices.push(0, a, b)
      else if (i === sections) indices.push(a - sides, start, b - sides)
      else indices.push(a - sides, a, b - sides, b - sides, a, b)
    }
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  g.setIndex(indices)
  g.computeVertexNormals()
  return g
}

export function hideRest(u: number, v: number) {
  const w = 0.55 + 0.066 * cos(v * PI * 4) - 0.035 * cos(v * PI * 8)
  return { x: w * (2 * u - 1), angle: 3.02 * v - 1.32 }
}

export function mapHide(g: T.PlaneGeometry) {
  const uv = g.attributes.uv
  for (let i = 0; i < uv.count; i++) {
    const { x, angle } = hideRest(uv.getX(i), 1 - uv.getY(i))
    const [u, v] = coatUV(x, angle)
    uv.setXY(i, u, v)
  }
}

// Paint both flanks with the same markings. Fur and spots travel with the
// sheet as it is lifted instead of separate pieces intersecting its surface.
export function deerCoat() {
  const canvas = document.createElement('canvas')
  canvas.width = 768
  canvas.height = 512
  const ctx = canvas.getContext('2d')!
  const shades = ctx.createLinearGradient(0, 0, 0, 512)
  for (const [stop, color] of [
    [0, '#58301d'],
    [0.085, '#874122'],
    [0.29, '#bf6432'],
    [0.52, '#bb6732'],
    [0.64, '#a34e25'],
    [0.71, '#df9c60'],
    [0.735, '#ffdfaa'],
    [0.92, '#fff0d0'],
  ] as const)
    shades.addColorStop(stop, color)
  ctx.fillStyle = shades
  ctx.fillRect(0, 0, 768, 512)
  let seed = 387
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  for (let row = 0; row < 5; row++) {
    for (let j = 0; j < 14; j++) {
      if (random() < 0.18 || (j > 10 && row > 1)) continue
      const x = 113 + j * 39 + random() * 19 + 12 * (row % 2)
      const y = 84 + row * 46 + random() * 19 + 18 * sin(x * 0.011 - 2)
      const r = 5 + random() * 6
      ctx.fillStyle = row === 4 ? '#e6a971' : '#ffebbc'
      ctx.beginPath()
      ctx.ellipse(x, y, r * 1.24, r * 0.82, random() * 0.7 - 0.33, 0, 2 * PI)
      ctx.fill()
    }
  }
  for (let j = 0; j < 34000; j++) {
    const x = 780 * random(),
      y = 520 * random() - 8
    ctx.strokeStyle = j % 2 ? '#ffdd9a2a' : '#56291b38'
    ctx.beginPath()
    ctx.moveTo(x, y)
    ctx.lineTo(x - 3 - 6 * random(), y + 3 + 3 * sin(x / 70) + 2 * random())
    ctx.stroke()
  }
  const coat = new T.CanvasTexture(canvas)
  coat.colorSpace = T.SRGBColorSpace
  coat.anisotropy = 4
  return coat
}
