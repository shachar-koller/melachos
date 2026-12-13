import { CatmullRomCurve3, Vector3 } from 'three'

const ease = (t: number) => {
  const u = Math.min(1, Math.max(0, t))
  return u * u * (3 - 2 * u)
}
const pi = Math.PI
export const cordScale = 0.28
export const cordRadius = 0.0515 * cordScale
export const matY = 0.945

// A reef knot has two opposite turns. Both cords traverse each turn
// from opposite sides. At the same x their heights must be opposite:
// each tip passes through the gap left by the other cord.
function turns(phase: number, red: boolean) {
  // One hand feeds its end ahead of the other so the fingers can pass.
  const u = phase < 1 ? phase : Math.min(1, (phase - 1) / 0.71)
  const time = phase + (red ? -1 : 1) * 0.116 * Math.sin(pi * u) ** 2

  const side = red ? -1 : 1
  const pull = ease((time - 1.66) / 0.34)
  const width = 0.356 - 0.172 * pull
  const radius = 0.095 - 0.038 * pull
  const spread = 0.263 - 0.13 * pull
  const mid = matY + 0.054 + radius
  const points: Vector3[] = []
  const pt = (x: number, y: number, z: number) => points.push(new Vector3(side * x, y, z))
  const rest = matY + 0.054
  const zIn = spread
  const zOut = -zIn
  // The fixed ends slide through the two edge guides as slack is taken up.
  pt(1.02, rest, 0.29)
  pt(0.84, rest, 0.29)
  pt(0.62, rest, 0.27 + (zIn - 0.27) * 0.54)
  pt(width + 0.101, mid - side * radius, zIn + 0.06)
  let firstTurn = 0
  for (let pass = 0; pass < 2; pass++) {
    const direction = pass === 0 ? 1 : -1
    for (let j = 0; j <= 40; j++) {
      const u = j / 40,
        angle = 2 * pi * u
      pt(
        direction * width * (1 - 2 * u),
        mid - side * radius * Math.cos(angle),
        direction * (spread - radius * Math.sin(angle)),
      )
    }
    if (pass === 0) {
      for (let j = 1; j < 28; j++) {
        if (j === 14) firstTurn = points.length
        const angle = (pi * j) / 28
        pt(
          -width - (0.137 - 0.051 * pull) * Math.sin(angle),
          mid - side * radius,
          zIn * Math.cos(angle),
        )
      }
    }
  }
  pt(width + 0.101, mid - side * radius, zOut - 0.06)
  pt(0.552 + 0.022 * pull, rest + 0.019, zOut - 0.019)
  pt(0.65 + 0.13 * pull, rest, zOut - 0.046)
  pt(0.768 + 0.904 * pull, rest, zOut - 0.055)
  const spline = new CatmullRomCurve3(points)
  spline.arcLengthDivisions = 480
  const distance = spline.getLengths()
  const at = (j: number) => distance[Math.round((j * 480) / (points.length - 1))]
  // Feed each bound tip along its continuous path. The second half is
  // mirrored in time for untying, including the release of tension.
  const start = at(3),
    halfway = at(firstTurn),
    finish = at(points.length - 1)
  const step = time < 1 ? ease(time) : ease((time - 1) / 0.71)
  const length = time < 1 ? start + (halfway - start) * step : halfway + (finish - halfway) * step
  // Start with both ends resting on the mat. Sweep them inward before
  // the first crossing, keeping the section inside each guide straight.
  const aboveMat = (p: Vector3) => {
    p.y = Math.max(rest, p.y) - matY
    p.multiplyScalar(cordScale)
    p.y += matY
    return p
  }
  if (time < 0.39) {
    const loose = new CatmullRomCurve3([
      points[0],
      points[1],
      new Vector3(side * 0.55, rest, 0.24),
      new Vector3(side * 0.39, rest, 0.07),
      new Vector3(side * 0.45, rest, -0.23),
      new Vector3(side * 0.28, rest, -0.36),
    ])
    const blend = ease(time / 0.39)
    const sweep = new CatmullRomCurve3(
      Array.from({ length: 41 }, (_, j) =>
        loose.getPointAt(j / 40).lerp(spline.getPointAt((length * j) / (40 * finish)), blend),
      ),
    )
    const span = sweep.getLength()
    return {
      length: span * cordScale,
      point: (s: number) =>
        aboveMat(sweep.getPointAt(Math.max(0, Math.min(1, s / (span * cordScale))))),
    }
  }
  return {
    length: length * cordScale,
    point: (s: number) =>
      aboveMat(spline.getPointAt(Math.max(0, Math.min(1, s / (finish * cordScale))))),
  }
}

// Include the coils when testing the full length and clearance of the cords.
export function knotPath(time: number, isRed: boolean) {
  const path = turns(time, isRed)
  // Pay out a flat coil on each side. The tips can move a full turn while
  // the total length of each cord stays fixed. Start at the bound tip when
  // measuring twist so its whipping never slides along the braid.
  const length = 1.93,
    slack = length - path.length
  const side = isRed ? -1 : 1
  const point = (s: number) => {
    s = Math.max(0, Math.min(length, s))
    if (s >= slack) return path.point(s - slack)
    const back = slack - s,
      lead = 0.252
    const q = path.point(0)
    if (back <= lead) {
      q.x += side * back
      return q
    }
    const r = 0.156,
      pitch = 0.006
    const angle = (r - Math.sqrt(r * r - 2 * pitch * (back - lead))) / pitch
    const radius = r - angle * pitch
    q.x += side * (lead + radius * Math.sin(angle))
    q.z += r - radius * Math.cos(angle)
    return q
  }
  return { length, point }
}
