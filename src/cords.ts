import { Color, Vector3 } from 'three'
import type { Model, Point } from './model'
import { hand, motion } from './actions'
import { knotPath, matY, cordRadius, cordScale } from './knot'

const tau = 2 * Math.PI
const ivory = '#fff0ca'
const vermilion = ['#d83d23', '#ef502a', '#d63421']
const turquoise = ['#0994ba', '#16b2ce', '#087ba6']

// Sweep three actual plies around a transported frame. Measure twist from
// the bound end so the fibers move with that end as cord pays out.
function rope(m: Model, time: number, isRed: boolean) {
  const { length, point } = knotPath(time, isRed)
  const palette = isRed ? vermilion : turquoise
  // Twelve samples per twist in close-up. At this scale additional hairline
  // fibers shimmer over the braid when the camera moves.
  const steps = Math.ceil(length * (m.detail ? 194 : 127))
  const center: Point[] = [],
    paths: Point[][] = [[], [], []]
  const u = new Vector3(0, 1, 0),
    v = new Vector3()
  for (let j = 0; j <= steps; j++) {
    const s = (length * j) / steps,
      here = point(s)
    center.push(here.toArray())
    const tangent = point(s + 0.006)
      .sub(point(s - 0.006))
      .normalize()
    v.crossVectors(tangent, u).normalize()
    u.crossVectors(v, tangent)
    for (let k = 0; k < 3; k++) {
      const angle = tau * ((length - s) / (0.224 * cordScale) + k / 3)
      const normal = u.clone().multiplyScalar(Math.cos(angle)).addScaledVector(v, Math.sin(angle))
      const ply = here.clone().addScaledVector(normal, 0.023 * cordScale)
      paths[k].push(ply.toArray())
    }
  }
  m.stroke(center, 0.079 * cordScale, isRed ? '#942211' : '#065273', 'linen')
  paths.forEach((path, j) =>
    m.stroke(path, 2 * (cordRadius - 0.023 * cordScale), palette[j], 'linen'),
  )
  // The ivory whipping travels with the tip and makes it identifiable even
  // when the rest of the cord crosses itself.
  for (let n = 0; n < 5; n++) {
    const s = length - (0.02 + n * 0.012) * cordScale
    m.rod(
      ...point(s - 0.0067 * cordScale).toArray(),
      ...point(s + 0.0067 * cordScale).toArray(),
      0.108 * cordScale,
      n % 2 ? ivory : '#e6c38f',
      'linen',
      'whipping',
    )
  }
  const tip = point(length)
  m.oval(...tip.toArray(), 0.027, 0.027, 0.027, palette[0])
  return { tip, grip: point(length - 0.04) }
}

export function cords(m: Model, i: number, p: number) {
  const [time, lift, gap] = motion('turns', i === 20 ? p : 2 - p)
  m.shape('round', 0, matY - 0.014, 0, 1.68, 0.028, 0.986, '#183746', 'cloth')
  for (const k of [-1, 1]) {
    const x = k * 0.269
    m.shape(
      'cordGuide',
      x,
      matY - 0.002,
      0.29 * cordScale,
      cordScale,
      cordScale,
      cordScale,
      '#dd9443',
      'brass',
      0,
      Math.PI / 2,
    )
    for (let j = -17; j <= 17; j++)
      m.rod(
        j * 0.045 - 0.014,
        matY + 0.001,
        k * 0.458,
        j * 0.045 + 0.014,
        matY + 0.001,
        k * 0.458,
        0.004,
        '#ddbf90',
      )
  }
  const red = rope(m, time, true),
    blue = rope(m, time, false)
  for (const { tip, grip } of [red, blue]) {
    const sign = tip === red.tip ? -1 : 1
    // Approach opposite sides of the crossing. The wrists swing around the
    // outside of the first turn before the hands make the return pass.
    const yaw = (sign < 0 ? Math.PI : 0) - sign * Math.atan(tip.x * 11)
    hand(m, [grip.x + sign * lift, grip.y + lift, grip.z], 0.64, yaw, 0.011 + gap)
  }
  if (time === 2) m.mark('Lasting join', 0, matY + 0.058, -0.042)
  else if (time === 1) m.mark('First turn', 0, matY + 0.068, 0.075)
  else if (time > 1.7)
    m.mark(i === 20 ? 'Pulling tight' : 'Opening the knot', 0, matY + 0.057, -0.05)
  else m.mark(time === 0 ? 'Free end' : 'Red end', red.tip.x, red.tip.y + 0.017, red.tip.z, 'left')
}

// At table distance a single continuous strand is enough. In close-up
// give the yarn three plies with a constant twist per unit of length.
export function yarn(m: Model, points: Point[], diameter: number, color: string) {
  if (!m.detail) return m.stroke(points, diameter, color, 'linen')
  const paths: Point[][] = [[], [], []]
  const u = new Vector3(),
    v = new Vector3(),
    a = new Vector3(),
    tangent = new Vector3(),
    p = new Vector3()
  let distance = 0
  for (let j = 1; j < points.length; j++) {
    a.fromArray(points[j - 1])
    tangent.fromArray(points[j]).sub(a)
    const length = tangent.length()
    if (length < 1e-6) continue
    tangent.normalize()
    if (!distance || Math.abs(tangent.dot(u)) > 0.999) {
      if (Math.abs(tangent.y) < 0.9) u.set(0, 1, 0)
      else u.set(1, 0, 0)
    }
    v.crossVectors(tangent, u).normalize()
    u.crossVectors(v, tangent)
    const steps = Math.ceil((length * 2.4) / diameter)
    for (let n = distance ? 1 : 0; n <= steps; n++) {
      const s = (length * n) / steps
      for (let k = 0; k < 3; k++) {
        const angle = tau * ((distance + s) / (diameter * 4.5) + k / 3)
        p.copy(a)
          .addScaledVector(tangent, s)
          .addScaledVector(u, diameter * 0.195 * Math.cos(angle))
          .addScaledVector(v, diameter * 0.195 * Math.sin(angle))
        paths[k].push(p.toArray())
      }
    }
    distance += length
  }
  paths.forEach((path, j) =>
    m.stroke(
      path,
      diameter * 0.61,
      '#' + new Color(color).multiplyScalar([0.76, 1, 1.08][j]).getHexString(),
      'linen',
    ),
  )
}
