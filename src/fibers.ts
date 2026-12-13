import { hand, motion } from './actions'
import { Model, noise, type Point } from './model'
import { animal, clamp } from './actors'
import { CatmullRomCurve3, Color, Vector3 } from 'three'
import { cords, yarn } from './cords'
const pi = Math.PI,
  cream = '#ffedc3',
  red = '#dc361c',
  blue = '#126b9e',
  gold = '#f5ac36',
  walnut = '#793d21',
  oak = '#e1a060',
  brass = '#df9b46'
const smooth = (p: number) => clamp(p) ** 2 * (3 - 2 * clamp(p))
// A continuous winding around the axle, with the final wrap feeding the yarn.
function bobbin(
  m: Model,
  x: number,
  y: number,
  z: number,
  scale: number,
  turn: number,
  color: string,
) {
  m.shape('bobbin', x, y, z, scale, scale, scale, oak, 'wood', 0, 0, turn)
  const wraps: Point[] = []
  const steps = m.detail ? 216 : 108
  for (let j = 0; j <= steps; j++) {
    const u = j / steps
    const angle = turn + 18 * pi * u
    const radius = scale * (0.068 + 0.005 * Math.sin(pi * u))
    wraps.push([
      x + scale * 0.177 * (u - 0.5),
      y + radius * Math.sin(angle),
      z + radius * Math.cos(angle),
    ])
  }
  m.rod(x - scale * 0.093, y, z, x + scale * 0.093, y, z, 0.132 * scale, color, 'linen')
  m.stroke(wraps, 0.023 * scale, color, 'linen')
  for (const k of [-1, 1]) {
    const end = x + k * 0.125 * scale
    m.rod(end, y, z, end + k * 0.014 * scale, y, z, 0.053 * scale, brass, 'brass')
    m.oval(
      end + k * 0.004 * scale,
      y - scale * 0.071 * Math.sin(turn),
      z + scale * 0.071 * Math.cos(turn),
      0.014 * scale,
      0.024 * scale,
      0.024 * scale,
      brass,
    )
  }
}
function loom(m: Model, i: number, p: number) {
  const weaving = i >= 18,
    progress = i === 19 ? 2 - p : p
  const row = progress > 1 ? 1 : 0,
    f = progress - row,
    travel = smooth((f - 0.1) / 0.69)
  const shed = smooth(f / 0.1) * (1 - smooth((f - 0.79) / 0.13))
  const press = smooth((f - 0.79) / 0.21)
  const y = 1.48 + row * 0.044 + 0.17 * (1 - press)
  // The shuttle clears the outer yarn before the warp closes behind it.
  const x = (row ? -1 : 1) * (-0.91 + 1.82 * travel)
  for (const s of [-1, 1]) {
    const u = s * 0.861
    m.shape('post', u, 1.71, -0.215, 0.124, 1.57, 0.16, walnut, 'wood')
    for (const y of [1.224, 2.197])
      m.shape('timber', u, y, -0.215, 0.134, 0.023, 0.17, brass, 'brass')
    m.shape('loomFoot', u, 0.917, -0.085, 1, 1, 1, oak, 'wood', 0, -pi / 2)
    m.shape('loomBrace', u, 0.917, -0.215, 1, 1, 1, walnut, 'wood', 0, -pi / 2)
    const h = 1.72 + s * 0.643
    m.rod(-1, h, 0, 1, h, 0, 0.137, oak, 'wood', 'roller')
    for (const k of [-1, 1]) {
      m.rod(k * 0.755, h, 0, k * 0.8, h, 0, 0.17, brass, 'brass')
      m.shape('rollerBearing', k * 0.861, h, 0, 1, 1, 1, walnut, 'wood', 0, -pi / 2)
      m.rod(k * 0.928, h, 0, k * 1.01, h, 0, 0.16, brass, 'brass', 'pegCap')
    }
  }
  const count = 12
  const warpX = (j: number) => (j - 5.5) * 0.12
  if (i === 16) {
    // A single length of yarn snakes around the pins on the two beams.
    // Sample the same path for the laid thread, the payout and the bobbin.
    for (let j = 0; j <= count; j++) {
      const u = warpX(j - 0.5),
        h = j % 2 ? 2.363 : 1.077
      m.rod(u, h, 0, u, h, 0.142, 0.109, walnut, 'wood', 'grip')
      m.rod(u, h, 0.132, u, h, 0.177, 0.127, brass, 'brass', 'pegCap')
    }
    const position = 6 * p
    const strand: Point[] = []
    for (let j = 0; j < count && j <= position; j++) {
      const f = clamp(position - j),
        sign = j % 2 ? -1 : 1
      const run = Math.min(1, f / 0.81)
      const u = warpX(j),
        start = 1.72 - sign * 0.643
      for (let n = 0; n <= 12; n++) {
        const t = n / 12
        strand.push([
          u,
          start + sign * 1.286 * run * t,
          0.108 + 0.176 * Math.sin(pi * run) * Math.sin(pi * t),
        ])
      }
      if (f > 0.81) {
        const arc = (f - 0.81) / 0.19
        for (let n = 1; n <= 12; n++) {
          const angle = (pi * arc * n) / 12
          strand.push([
            u + 0.06 * (1 - Math.cos(angle)),
            start + sign * (1.286 + 0.06 * Math.sin(angle)),
            0.108,
          ])
        }
      }
    }
    yarn(m, strand, 0.036, cream)
    const [u, h, z] = strand[strand.length - 1]
    const depth = z + 0.22,
      spin = position * 16
    m.rod(u, h, z, u, h, depth - 0.07, 0.031, cream)
    bobbin(m, u, h, depth, 1, spin, cream)
    m.mark(
      !p ? 'Yarn spool' : p === 2 ? 'Taut warp' : 'Winding the warp',
      p === 2 ? 0.54 : u,
      p === 2 ? 1.74 : h,
      p === 2 ? 0.108 : depth,
    )
    return
  }
  for (let j = 0; j < count; j++) {
    const u = warpX(j)
    const selected = i === 17 && (j === 4 || j === 6)
    const lift = selected ? smooth((p - (j === 6 ? 1 : 0) - 0.58) / 0.42) : 0
    const split = weaving ? (j % 2 ? 1 : -1) * (row ? -1 : 1) * shed * 0.141 : 0
    if (selected) {
      // The heddle tensions the whole span between the two beams.
      yarn(
        m,
        [
          [u, 1.08, 0],
          [u, 1.715, lift * 0.288],
          [u, 1.762, lift * 0.299],
          [u, 2.36, 0],
        ],
        0.048,
        gold,
      )
      continue
    }
    const coords: Point[] = [
      [u, 1.08, 0],
      [u, 1.444 + row * 0.044, 0],
      [u, 1.61, split],
      [u, 1.79, split],
      [u, 1.91, split],
      [u, 2.36, 0],
    ]
    yarn(m, coords, 0.036, cream)
  }
  if (i === 17) {
    for (let j = 0; j < 2; j++) {
      const u = warpX(4 + j * 2),
        a = clamp(p - j)
      const z = 0.294 * smooth((a - 0.58) / 0.42)
      // An oblique eye lets the viewer see both the front and back of the loop.
      const path: Point[] = []
      for (let n = 0; n <= 40; n++) {
        const t = ((pi * 2 * n) / 40) * smooth(a / 0.58)
        path.push([u + 0.077 * Math.sin(t), 1.74 + 0.088 * Math.cos(t), z + 0.107 * Math.cos(t)])
      }
      if (a > 0) {
        yarn(m, path, 0.029, red)
        const tie: Point = [u, 1.936, z + 0.236]
        for (const k of [0, 40]) m.rod(...path[k], ...tie, 0.021, red)
        m.rod(...tie, u, 2.079, z + 0.371, 0.048, walnut, 'wood')
        m.rod(
          u - 0.078,
          2.079,
          z + 0.371,
          u + 0.078,
          2.079,
          z + 0.371,
          0.074,
          oak,
          'wood',
          'heddlePull',
        )
      }
      if ((p <= 1 ? 0 : 1) === j)
        m.mark(a > 0.58 ? 'Raised warp' : a ? 'Heddle loop' : 'Warp thread', u, 1.74, z + 0.06)
    }
    if (p > 1.83) {
      // Trace the passage between the two raised threads and the untouched warp.
      const extent = smooth((p - 1.83) / 0.17)
      for (let j = 0; j < 10 * extent; j++)
        m.oval(-0.32 + j * 0.055, 1.69, 0.135, 0.034, 0.034, 0.034, '#57e4fa')
      m.mark('Gap for the shuttle', -0.06, 1.69, 0.135)
    }
    return
  }
  // A continuous weft bends around alternating warp threads. Unweaving runs the path backwards.
  function weft(r: number, h: number, t: number, c: string) {
    const k = r % 2 ? -1 : 1,
      points: Point[] = []
    // Sample a continuous wave at the actual warp positions. The passing
    // shuttle holds the shed open, then the weft wraps around each warp.
    const depth = 0.046 * (r === row ? 1 - shed : 1)
    const steps = count * (m.detail ? 10 : 6)
    for (let j = 0; j <= Math.ceil(steps * t); j++) {
      const u = Math.min(t, j / steps)
      const x = -0.704 + 1.408 * u
      const z =
        depth * Math.cos((pi * (x - warpX(0))) / 0.12) * smooth((0.704 - Math.abs(x)) / 0.044)
      points.push([k * x, h, z])
    }
    // Turn at the selvedge only once the row has been pressed down.
    if (r < row) {
      for (let j = 1; j <= 8; j++) {
        const angle = (pi * j) / 8
        points.push([k * (0.704 + 0.022 * Math.sin(angle)), h + 0.022 * (1 - Math.cos(angle)), 0])
      }
    }
    yarn(m, points, 0.043, c)
  }
  for (let j = -8; j < 0; j++) weft(j, 1.48 + j * 0.044, 1, j === -3 || j === -6 ? gold : blue)
  if (row) weft(0, 1.48, 1, red)
  if (travel > 0) weft(row, y, travel, row ? '#ed6919' : red)
  // Keep the working row attached to the edge while it slides down to the cloth.
  const edge = row ? 0.704 : -0.704
  if (i !== 19 || travel > 0)
    yarn(
      m,
      [
        [edge, 1.48 + row * 0.044, 0],
        [edge, y, 0],
      ],
      0.037,
      row ? '#ed6919' : red,
    )
  if (i === 19) {
    // Keep the extracted orange pick visible while the next pick comes free.
    const tipX = -0.704 * (row ? -1 : 1) * (1 - 2 * travel)
    function loosePick(tip: number, height: number, freed: number, color: string) {
      const base = 1.839 + 0.069 * freed
      const path: Point[] = [
        [tip, height, 0],
        [tip, height + 0.079, 0.121],
        [tip * 0.77, base, 0.225],
      ]
      const turns = 0.19 + 2.02 * freed
      for (let n = 1; n <= Math.ceil(turns * 24); n++) {
        const t = Math.min(turns, n / 24)
        const angle = 2 * pi * t,
          radius = 0.087 + 0.024 * t
        path.push([
          tip * 0.77 + radius * Math.sin(angle),
          base + 0.087 - radius * Math.cos(angle),
          0.225 + 0.036 * t,
        ])
      }
      yarn(m, path, 0.036, color)
    }
    if (!row) loosePick(0.704, 1.694, 1, '#ed6919')
    loosePick(tipX, y, 1 - travel, row ? '#ed6919' : red)
    if (p === 2) m.mark('Exposed warp', 0, 1.51, 0.02)
    else m.mark(p ? 'Thread pulled free' : 'Loose end', tipX, y + 0.1, 0.14)
    return
  }
  const sy = 1.735 + 0.044 * smooth(progress - 0.5)
  m.shape('boatShuttle', x, sy, 0, 1, 1, 1, oak, 'wood')
  m.rod(x - 0.14, sy, 0, x + 0.14, sy, 0, 0.023, brass, 'brass')
  bobbin(m, x, sy, 0, 0.66, travel * 8 * pi, row ? '#ed6919' : red)
  curvedYarn(
    m,
    [
      [x, sy, 0],
      [x, sy - 0.056, 0],
      [x * (0.704 / 0.91), y, 0],
    ],
    0.032,
    row ? '#ed6919' : red,
  )
  if (p === 0 || p === 2)
    m.mark(
      progress === 2 ? 'Two woven rows' : 'Warp threads',
      -0.19,
      progress === 2 ? 1.52 : 1.89,
      0.03,
    )
  else if (shed > 0.22) m.mark(row ? 'Return pass' : 'Shuttle', x, sy, 0.034)
  else m.mark('Crosswise thread', 0, y, 0.03)
}
// Both lessons use the same folded edges. Each strip follows its local
// tension, so a stitch moves only the fabric it has actually caught.
function panels(m: Model, edge: (z: number) => number, rise: (z: number) => number) {
  for (const side of [-1, 1]) {
    const c = side === 1 ? '#185b7b' : '#267f8e'
    const fabric = new Color(c)
    for (const hem of [false, true]) {
      m.sheet('fabric' + side + hem, 'cloth', (u, v, t, tint) => {
        const z = ((v - 0.5) * 72) / 68,
          gap = edge(z),
          h = rise(z)
        const width = hem ? 0.136 : 0.88 - 0.72 * gap
        const across = side > 0 ? u : 1 - u
        const fold = Math.sin(pi * across)
        const wrinkle = 0.009 * Math.sin(18 * z + across * 7) * Math.sin(across * 11 + z * 7)
        tint.copy(fabric).multiplyScalar((hem ? 1.23 : 1) * (0.77 + 0.23 * t))
        return [
          side * (gap + width * across),
          hem
            ? 1.022 + (0.038 + h) * t + 0.007 * fold
            : 0.924 + 0.106 * t + (wrinkle + 0.55 * h) * fold * t,
          z,
        ]
      })
    }
    for (let j = 1; j < 72; j += 4) {
      const z = (j - 35.5) / 68,
        gap = edge(z),
        h = rise(z)
      m.rod(
        side * (gap + 0.12),
        1.069 + h,
        z,
        side * (edge(z + 0.034) + 0.12),
        1.069 + rise(z + 0.034),
        z + 0.034,
        0.01,
        cream,
      )
    }
    for (let j = 0; j < 56; j++) {
      const d = (j + 0.5) / 56,
        x = side * (edge(0.525) * (1 - 0.72 * d) + 0.88 * d)
      m.rod(
        x,
        1.003,
        0.523,
        x + noise(j) * 0.009,
        0.99 - 0.019 * noise(j * 2),
        0.543 + 0.013 * noise(j + 71),
        0.009,
        c,
        'linen',
      )
    }
    const selvedge: Point[] = []
    for (let j = 0; j <= 72; j++) {
      const z = (j - 36) / 68
      selvedge.push([side * (edge(z) + 0.013), 1.054 + rise(z), z])
    }
    m.stroke(selvedge, 0.032, side === 1 ? '#347b96' : '#429ca6', 'linen')
  }
}
function curvedYarn(m: Model, points: Point[], diameter: number, color: string) {
  const curve = new CatmullRomCurve3(points.map((p) => new Vector3(...p)))
  yarn(
    m,
    curve.getPoints(m.detail ? 24 : 12).map((p) => p.toArray()),
    diameter,
    color,
  )
}
function tearing(m: Model, p: number) {
  const front = -0.56 + 0.685 * p
  const opened = (z: number) => smooth((front - z + 0.109) / 0.33)
  const edge = (z: number) => 0.01 + 0.172 * opened(z)
  const rise = (z: number) => 0.049 * Math.sin(pi * opened(z))
  panels(m, edge, rise)
  for (const side of [-1, 1]) {
    for (let j = 0; j < 35; j++) {
      const z = -0.514 + j * 0.03,
        gap = edge(z)
      if (opened(z) < 0.15) continue
      m.curve(
        [
          [side * gap, 1.054 + rise(z), z],
          [side * (gap - 0.018), 1.072 + rise(z), z + 0.01],
          [side * (gap - 0.073 * noise(j) * opened(z)), 1.023, z + 0.028],
        ],
        0.009,
        cream,
        'matte',
        6,
      )
    }
    for (let j = -3; j <= 3; j++) {
      const z = j * 0.146,
        gap = edge(z),
        h = 1.071 + rise(z)
      const snap = smooth((front - z) / 0.114)
      const jump = Math.sin(pi * snap)
      m.shape(
        'stitchPad',
        side * (gap + 0.079),
        h - 0.007,
        z,
        0.051,
        0.016,
        0.047,
        '#112834',
        'linen',
      )
      curvedYarn(
        m,
        [
          [side * (gap + 0.079), h, z],
          [side * (gap + 0.04), h + 0.017, z],
          [side * gap, h + 0.019 + 0.042 * jump, z + 0.025 * side * snap],
          [side * snap * (gap - 0.043), h + 0.019 + 0.104 * jump, z + 0.059 * side * snap],
        ],
        0.03,
        gold,
      )
    }
  }
  if (p > 1.75) m.mark('Opening for repair', 0, 1.067, 0)
  else m.mark(p ? 'Seam breaking' : 'Damaged seam', 0, 1.08, Math.min(0.438, front))
}
function seam(m: Model, p: number) {
  const [x, y, z] = motion('sewingNeedle', p)
  const first = smooth((p - 0.615) / 0.231),
    second = smooth((p - 1.64) / 0.223)
  const gap = (v: number) => 0.017 - 0.015 * mixStitches(v)
  function mixStitches(v: number) {
    return first + (second - first) * smooth((v + 0.051) / 0.102)
  }
  const seamY = 1.014,
    top = 1.044
  const edge = (v: number) => gap(v) + 0.012
  const thread = '#ffbe33'
  m.shape('round', 0, 0.925, 0, 1.22, 0.017, 0.758, '#142f3c', 'cloth')
  // Bend a thin sheet up into a folded lip. Both sides of each needle
  // pass remain visible above the table.
  for (const k of [-1, 1]) {
    const c = new Color(k < 0 ? '#248498' : '#21587f')
    m.sheet('fold' + k, 'cloth', (u, v, h, tint) => {
      const d = k < 0 ? 1 - u : u,
        along = (v - 0.5) * 0.588
      const bend = smooth(d / 0.162)
      const a = (Math.min(1, d / 0.162) * pi) / 2
      const width =
        gap(along) + 0.012 * h * Math.cos(a) + 0.021 * bend + Math.max(0, d - 0.162) * 0.54
      tint.copy(c).multiplyScalar((1.21 - 0.31 * bend) * (0.79 + 0.21 * h))
      return [
        k * width,
        top - 0.105 * bend + 0.012 * h * Math.sin(a) + 0.003 * Math.sin(57 * along + 12 * d) * bend,
        along,
      ]
    })
    const lip: Point[] = []
    for (let j = 0; j <= 64; j++) {
      const v = (j / 64 - 0.5) * 0.583
      lip.push([k * (gap(v) + 0.006), top, v])
    }
    m.stroke(lip, 0.012, k < 0 ? '#41a5b0' : '#3c78a5', 'linen')
    for (let j = -11; j <= 11; j++) {
      const v = j * 0.024
      m.rod(k * 0.408, 0.956, v, k * 0.408, 0.956, v + 0.014, 0.003, cream)
    }
    for (const v of [-0.051, 0.051]) {
      m.oval(k * edge(v), seamY, v, 0.005, 0.012, 0.012, '#143844')
    }
  }
  const eye: Point = [x - 0.055 * 0.68, y, z]
  m.shape('sewingNeedle', x, y, z, 0.68, 0.84, 0.82, '#f4faff', 'steel', 0, 0, pi / 2)
  // Pass the needle from pushing hand to receiving hand at the folds.
  // On the return path the needle is high enough to clear both edges.
  const rest = smooth((p - 1.97) / 0.03)
  for (const k of [-1, 1]) {
    // The receiving hand arrives before the pushing hand lets go.
    const release = smooth((-k * x - 0.002) / 0.114)
    const t = release + (1 - release) * rest
    const touch =
      k < 0 ? Math.min(-edge(z) - 0.004, x - 0.032) : Math.max(edge(z) + 0.004, x + 0.035)
    const anchor = k < 0 ? -0.23 : 0.243
    const u = touch + (anchor - touch) * release + k * rest * 0.081
    hand(m, [u, y + t * 0.074, z + 0.048 * t], 0.76, (-k * pi) / 2, 0.001 + 0.014 * t)
  }
  const line = (path: Point[]) => m.curve(path, 0.0053, thread, 'linen', 36)
  // The first end is knotted before the needle enters the folded edges.
  const a = edge(-0.051) + 0.007,
    b = edge(0.051) + 0.007
  m.oval(-a - 0.004, seamY, -0.051, 0.013, 0.011, 0.012, thread)
  line([
    [-a - 0.003, seamY, -0.051],
    [-a - 0.01, 1.009, -0.06],
    [-a - 0.012, 0.99, -0.074],
  ])
  line([[eye[0] - 0.025, y - 0.012, z - 0.026], [eye[0] - 0.015, y - 0.005, z - 0.011], eye])
  const mix = (a: Point, b: Point, t: number): Point => a.map((x, k) => x + (b[k] - x) * t) as Point
  const turn = (v: number, d: number, start: number, finish: number) => {
    const left: Point = [-d, seamY, v],
      right: Point = [d, seamY, v]
    const wrap = smooth((p - start) / (finish - start))
    // Follow the eye through the holes before laying thread over the fold.
    if (!wrap) {
      if (eye[0] >= -d && eye[0] <= d) {
        m.rod(...left, ...eye, 0.0053, thread, 'linen')
        return
      }
      const through = eye[0] > d
      if (through) m.rod(...left, ...right, 0.0053, thread, 'linen')
      const from = through ? right : left
      const sag = clamp(Math.abs(eye[0] - from[0]) * 6)
      line([from, [(from[0] + eye[0]) / 2, (seamY + y) / 2 - 0.029 * sag, v + 0.041 * sag], eye])
      return
    }
    m.rod(...left, ...right, 0.0053, thread, 'linen')
    const path: Point[] = [
      right,
      [d + 0.006, top + 0.004, v],
      [0, top + 0.009, v],
      [-d - 0.006, top + 0.004, v],
      left,
    ]
    // Bring each bend into contact in order, leaving the moving end free.
    for (let j = 1; j < path.length; j++) {
      path[j] = mix(mix(right, eye, j / 5), path[j], smooth(2 * wrap - (j - 1) / 3))
    }
    if (wrap < 1) path.push(eye)
    line(path)
    if (wrap < 1) return
    if (v < 0) {
      const feed = smooth((p - 1) / 0.22)
      if (feed)
        line([left, [-a - 0.01, seamY, v + 0.052 * feed], mix(left, [-b, seamY, 0.051], feed)])
      if (p < 1.22)
        line([mix(left, [-b, seamY, 0.051], feed), [eye[0] * 0.63, 1.024, z + 0.024], eye])
    } else {
      const lock = smooth((p - 1.912) / 0.074)
      const loop: Point[] = [path[4]]
      for (let j = 0; j <= 24; j++) {
        const theta = (pi * j) / 12
        loop.push([
          path[4][0] - 0.009 - (0.002 * j) / 24,
          path[4][1] + (0.019 - 0.014 * lock) * Math.sin(theta),
          v + (0.019 - 0.014 * lock) * (1 - Math.cos(theta)),
        ])
      }
      line([
        ...loop,
        [(eye[0] - b) * 0.5, Math.max(0.953, (seamY + y) / 2 - 0.028), z + 0.027],
        eye,
      ])
    }
  }
  turn(-0.051, a, 0.79, 0.99)
  if (p >= 1.22) turn(0.051, b, 1.76, 1.912)
  if (p === 0) m.mark('Folded edges', 0, top, 0)
  else if (p === 2) m.mark('Secured stitches', 0, top, 0.051)
  else if (p > 1.91) m.mark('Tying off', -b, seamY, 0.051)
  else if (p >= 0.88 && p < 1.24) m.mark('First stitch', 0, top, -0.051)
  else if (x > 0.11) m.mark('Drawing edges together', 0, top, z)
  else m.mark(x < -0.072 ? 'Threaded needle' : 'Needle through both folds', x + 0.044, y, z)
}
// The same locks leave the wash, pass under the comb and enter the dye bath.
// Store the curl and the drawn-out shape in the same local coordinates so a
// comb stroke opens each curl without replacing the fleece with loose threads.
function fleece(
  m: Model,
  shift: number,
  h: number,
  alignment: (offset: number) => number,
  tint: (j: number, a: number, x: number, y: number, z: number) => Color,
) {
  for (let j = 0; j < 94; j++) {
    const a = j * 2.4,
      r = Math.sqrt(j / 94) * 0.317
    const offset = r * Math.cos(a),
      opened = alignment(offset)
    const x = shift + offset * (1 + 0.26 * opened)
    const z = r * Math.sin(a) * (1 - 0.1 * opened)
    const height = 0.171 * (noise(j + 13) - 0.5)
    const y = h + height * (1 - 0.26 * opened) - 0.031 * opened
    const color = tint(j, a, x, y, z)
      .clone()
      .multiplyScalar(0.84 + height + 0.07 * noise(j + 41))
    const width = 0.187 + 0.087 * opened
    m.shape(
      'woolLock',
      x,
      y,
      z,
      width,
      0.15 - 0.018 * opened,
      0.174 - 0.042 * opened,
      '#' + color.getHexString(),
      'linen',
      0,
      (1 - opened) * Math.sin(a),
    )
    // Surface locks show the direction of the fibers, with some crimp left even after combing.
    if (height < -0.015) continue
    const strands = m.detail ? 7 : 2
    for (let k = 0; k < strands; k++) {
      const line: Point[] = []
      const phase = j * 1.83 + k * 1.7,
        lane = (k - (strands - 1) / 2) * 0.014
      for (let n = 0; n <= 20; n++) {
        const t = n / 20 - 0.5,
          angle = phase + t * (13 + 6 * noise(j))
        const wave = 0.013 * Math.sin(angle) + 0.006 * Math.sin(2.37 * angle)
        const across = t * (0.182 + 0.035 * noise(j + k)) + 0.015 * Math.cos(angle)
        const twist = Math.sin(a)
        const dx = across * Math.cos(twist) + (lane + wave) * Math.sin(twist)
        const dz = -across * Math.sin(twist) + (lane + wave) * Math.cos(twist)
        const length = 0.235 + 0.04 * noise(j + k)
        line.push([
          x + dx * (1 - opened) + t * length * opened,
          y +
            0.069 +
            0.009 * Math.cos(angle) +
            0.008 * Math.sin(phase + t * 9) * (1 - opened) -
            t * t * (0.135 + 0.038 * opened) -
            lane * lane * 4,
          z + dz * (1 - opened) + (lane + 0.28 * wave) * opened,
        ])
      }
      const shade = color.clone().multiplyScalar(k % 3 === 0 ? 0.68 : 1.11)
      m.stroke(line, m.detail ? 0.0055 : 0.009, '#' + shade.getHexString(), 'linen')
    }
  }
}

function combWool(m: Model, p: number) {
  const second = p > 1
  const t = second ? p - 1 : p
  const direction = second ? -1 : 1
  const draw = smooth((t - 0.23) / 0.64)
  // Return above the wool before engaging the other half.
  const x = (second ? 0.63 : -0.59) * (1 - smooth(t / 0.19)) + direction * 0.63 * draw
  const lift = 0.328 * (1 - smooth((t - 0.1) / 0.15) + smooth((t - 0.82) / 0.16))
  const base = 1.337 + lift
  m.shape('round', 0, 0.93, 0, 1.68, 0.026, 1.03, '#21434c', 'cloth')
  const clean = new Color(cream)
  fleece(
    m,
    0,
    1.103,
    (offset) => {
      const travel = offset >= 0 && second ? 1 : offset < 0 && !second ? 0 : draw
      return smooth((travel * 0.63 - Math.abs(offset) * 1.26) / 0.16)
    },
    () => clean,
  )

  m.shape('combBack', x, base, 0, 1, 1, 1, walnut, 'wood', 0, pi / 2)
  m.shape('combHandle', x, base, 0, 1, 1, 1, oak, 'wood', 0, pi / 2)
  for (let j = -8; j <= 8; j++) {
    m.shape('combTooth', x, base, j * 0.047, 1, 1, 1, '#d2e3ed', 'steel')
  }
  for (const side of [-1, 1]) {
    m.rod(
      x - 0.059,
      base + 0.011,
      side * 0.21,
      x + 0.059,
      base + 0.011,
      side * 0.21,
      0.028,
      brass,
      'brass',
    )
  }
  if (p === 0) m.mark('Washed wool', 0, 1.239, 0.07)
  else if (p === 2) m.mark('Combed wool', 0.16, 1.19, 0.064)
  else if (t >= 0.87) m.mark('Straightened locks', direction * 0.23, 1.18, 0.07)
  else m.mark('Comb teeth', x, base - 0.19, 0.376)
}

export function textile(m: Model, i: number, p: number) {
  if (i === 23) return tearing(m, p)
  if (i === 22) return seam(m, p)
  if (i >= 20) return cords(m, i, p)
  if (i >= 16) return loom(m, i, p)
  if (i === 11) {
    // Pause clipping while the shears travel back for the second pass.
    const back = clamp(p / 0.93),
      side = clamp((p - 1.1) / 0.9)
    animal(m, false, 0, back + side)
    const reposition = smooth((p - 0.93) / 0.17)
    const t = back + side - reposition
    const x = -0.618 + 1.232 * t
    const contour = Math.sqrt(Math.max(0, 1 - (x / 0.69) ** 2))
    const lift = Math.sin(pi * reposition)
    const y = 0.769 + (0.35 - 0.298 * reposition) * contour + 0.127 * lift
    const z = (0.194 + 0.173 * reposition) * contour + 0.251 * lift
    const angle = 0.78 * (1 - reposition)
    const gap = 0.017 + 0.081 * (1 + Math.cos(14 * pi * (back + side))) * 0.5
    if (p < 2) {
      for (const k of [-1, 1]) {
        const point = (dx: number, dy: number): Point => [
          x + dx,
          y + k * dy * Math.cos(angle),
          z - k * dy * Math.sin(angle),
        ]
        m.rod(...point(-0.153, -gap), x, y, z, 0.035, '#7b8996', 'steel')
        m.rod(x, y, z, ...point(0.156, gap), 0.06, '#d9e7ed', 'steel', 'shearJaw')
        m.shape(
          'shearLoop',
          ...point(-0.204, -0.052 - 0.69 * gap),
          1,
          1,
          1,
          '#9a3122',
          'glaze',
          0,
          0,
          -angle,
        )
      }
      m.oval(x, y + 0.02, z + 0.021, 0.064, 0.063, 0.064, brass)
    }
    m.mark(
      p === 2 ? 'Shorn fleece' : p === 0 ? 'Fleece' : 'Shears',
      p === 2 ? -0.26 : p === 0 ? -0.26 : x,
      p === 2 ? 0.15 : p === 0 ? 0.95 : y,
      p === 2 ? 0.51 : p === 0 ? 0.2 : z,
    )
    return
  }
  if (i === 15) {
    // A front-facing cutaway. Follow the same fibers from the fan of wool
    // into a twisted strand, then down onto the spindle.
    const twist = clamp(p),
      wound = clamp(p - 1)
    const turn = 2 * pi * (5 * twist + 9 * wound)
    const feed = smooth((p - 0.93) / 0.09)
    const x = 0.54
    m.shape('whorl', x, 0.96, 0, 0.51, 0.085, 0.51, walnut, 'wood')
    m.shape('spindle', x, 1.367, 0, 0.094, 0.805, 0.094, oak, 'wood')
    m.shape('whorl', x, 1.086, 0, 0.47, 0.079, 0.47, oak, 'wood', 0, -turn)
    for (let j = 0; j < 3; j++) {
      const a = turn + (j * pi * 2) / 3
      m.rod(x, 1.129, 0, x + 0.211 * Math.cos(a), 1.129, 0.211 * Math.sin(a), 0.025, walnut)
    }
    // An off-center brass pin makes each revolution visible from the front.
    m.rod(
      x + 0.206 * Math.cos(turn),
      1.063,
      0.206 * Math.sin(turn),
      x + 0.206 * Math.cos(turn),
      1.163,
      0.206 * Math.sin(turn),
      0.045,
      gold,
      'brass',
    )
    m.shape('spindleEye', x, 1.749, 0, 0.034, 0.14, 0.137, brass, 'brass', 0, pi / 2)
    const colors = ['#62d9fc', '#137fb5', '#a7eeff', '#0c5898']
    // A short distaff holds the unspun supply at the same height as the spindle eye.
    m.shape('whorl', -0.827, 0.959, -0.067, 0.38, 0.084, 0.38, walnut, 'wood')
    m.rod(-0.827, 0.984, -0.067, -0.827, 1.449, -0.067, 0.063, oak, 'wood', 'spindle')
    for (const side of [-1, 1]) {
      m.curve(
        [
          [-0.827, 1.371, -0.067],
          [-0.827 + side * 0.087, 1.492, -0.054],
          [-0.827 + side * 0.118, 1.637, -0.063],
        ],
        0.032,
        oak,
        'wood',
      )
    }
    // The dyed locks taper into the loose ends of the fan.
    for (let j = 0; j < 48; j++) {
      const a = j * 2.4
      const r = Math.sqrt(j / 48)
      const spread = 0.264 * r * Math.sin(a)
      m.shape(
        'woolLock',
        -0.841 + 0.078 * wound + 0.111 * r * Math.cos(a),
        1.73 + spread,
        -0.062 + 0.095 * (noise(j + 42) - 0.5),
        0.243 - 0.081 * wound,
        0.134 + 0.051 * noise(j),
        0.167,
        ['#1184bc', '#248fc4', '#197bb4', '#3299c5'][j % 4],
        'linen',
        -0.72 * spread + 0.32 * Math.sin(3 * a),
        0.44 * Math.sin(j * 0.713),
      )
    }
    // The twist travels from the spindle toward the loose supply of wool.
    for (let j = 0; j < 16; j++) {
      const line: Point[] = []
      const start = -0.86 + 0.11 * noise(j) + 0.078 * wound
      const offset = (j - 7.5) / 15
      const samples = m.detail ? 96 : 48
      for (let n = 0; n <= samples; n++) {
        const t = n / samples,
          a = (j * pi) / 8
        const tight = smooth((t - 0.97 + 0.83 * twist) / 0.21)
        const radius = 0.029 + 0.007 * Math.sin(j * 7)
        const phase = a + 2 * pi * 5 * Math.max(0, t - 1 + twist) - wound * 2 * pi * 9
        const loose =
          (0.6 * offset + 0.034 * Math.sin(12 * t + j) + 0.016 * Math.sin(30 * t + j * 4)) * (1 - t)
        line.push([
          start + (x - start) * t,
          1.73 + 0.014 * t + (1 - tight) * loose + tight * radius * Math.cos(phase),
          (1 - tight) * 0.082 * Math.sin(a * 5) * (1 - t) + tight * radius * Math.sin(phase),
        ])
      }
      m.stroke(line, 0.022, colors[Math.floor(j / 4)])
    }
    const coil: Point[] = []
    for (let j = 0; j <= Math.ceil(216 * wound); j++) {
      const u = Math.min(wound, j / 216)
      const angle = turn - u * 18 * pi
      coil.push([x - 0.071 * Math.cos(angle), 1.16 + 0.423 * u, -0.071 * Math.sin(angle)])
    }
    if (wound > 0) yarn(m, coil, 0.051, '#269ed3')
    if (feed > 0) {
      const contact = 1.16 + 0.423 * wound
      curvedYarn(
        m,
        [
          [x, 1.743, 0],
          [x - 0.079 * feed, 1.743 - 0.082 * feed, 0.014],
          [x - 0.071 * feed, 1.743 + (contact - 1.743) * feed, 0],
        ],
        0.042,
        blue,
      )
    }
    if (wound > 0.05) m.mark('Wound yarn', x, 1.16 + 0.36 * wound, 0.07)
    else if (twist > 0.92) m.mark('One twisted thread', 0.04, 1.735, 0.03)
    else if (twist > 0) m.mark('Twist', 0.49 - twist * 0.99, 1.74, 0.03)
    else m.mark('Loose wool fibers', -0.56, 1.82, 0.02)
    return
  }
  if (i === 13) return combWool(m, p)
  const dye = i === 14,
    liquid = dye ? '#004378' : '#4babbc'
  m.shape('barrel', 0, 1.103, 0, 1.156, 0.364, 1.156, oak, 'wood')
  for (let j = 0; j < 28; j++) {
    const a = (j * pi) / 14
    m.shape(
      'stave',
      0.552 * Math.sin(a),
      1.119,
      0.552 * Math.cos(a),
      0.12,
      0.405,
      0.048,
      j % 2 ? oak : '#cb8853',
      'wood',
      0,
      a,
    )
  }
  for (const y of [1.01, 1.251]) m.shape('ring', 0, y, 0, 1.186, 0.039, 1.186, '#4c4440', 'steel')
  // During washing, the flecks leave the wool and cloud the bath.
  const wash = smooth((p - 0.68) * 1.4)
  const bath = dye
    ? liquid
    : '#' + new Color(liquid).lerp(new Color('#8b7454'), wash).getHexString()
  m.shape('disk', 0, 1.28, 0, 1.081, 0.031, 1.081, bath, 'glaze')
  const dip = smooth(p / 0.86)
  const soak = smooth((p - 0.5) / 0.32) * (1 - smooth((p - 1.15) / 0.29))
  const h = 1.71 - 0.502 * dip + 0.571 * smooth((p - 1.16) / 0.84) + 0.032 * soak * Math.sin(16 * p)
  const shift = 0.073 * soak * Math.sin(12 * p)
  // The wool rests across two lifting rods. They agitate it while immersed.
  for (const k of [-1, 1]) {
    const x = shift + 0.154 * k
    m.rod(x, h - 0.091, 0.268, x, h - 0.091, -0.261, 0.048, oak, 'wood')
    m.rod(x, h - 0.091, -0.261, x + 0.189, h + 0.319, -0.315, 0.049, oak, 'wood')
  }
  m.rod(
    shift + 0.003,
    h + 0.319,
    -0.315,
    shift + 0.375,
    h + 0.319,
    -0.315,
    0.08,
    walnut,
    'wood',
    'heddlePull',
  )
  const ripple = smooth((p - 0.41) * 3) * (1 - smooth((p - 1.54) * 3))
  if (!dye)
    for (let n = 0; n < 54; n++) {
      const f = clamp((p - 0.65 - noise(n) * 0.36) * 1.45)
      if (!f || f === 1) continue
      const a = n * 2.4,
        r = 0.18 + 0.32 * f
      m.oval(
        r * Math.sin(a),
        1.3,
        r * Math.cos(a),
        0.044 * (1 - f),
        0.015,
        0.042 * (1 - f),
        '#826247',
      )
    }
  fleece(
    m,
    shift,
    h,
    () => (dye ? 1 : 0),
    (j, a, x, y, z) => {
      if (!dye && j % 2 === 0) {
        const off = smooth((p - 0.65 - noise(j) * 0.4) * 2.6)
        const u = x * (1 - off) + (0.394 + 0.121 * noise(j + 4)) * Math.cos(a + 0.2 * off) * off,
          v = z * (1 - off) + (0.394 + 0.121 * noise(j + 4)) * Math.sin(a + 0.2 * off) * off
        m.shape('bud', u, (y + 0.073) * (1 - off) + 1.306 * off, v, 0.057, 0.037, 0.051, '#634122')
      }
      const color = new Color(dye ? cream : '#b49465').lerp(
        new Color(dye ? '#0878bf' : cream),
        dye
          ? smooth((1.343 - Math.min(y, 1.71 - 0.521 * dip + 0.171 * (noise(j + 13) - 0.5))) * 14)
          : smooth((p - 0.68) * 1.96),
      )
      if (h > 1.39 && p > 1 && p < 1.96 && j % 4 === 0) {
        const f = (p * 3 + noise(j)) % 1
        m.oval(
          x,
          (h - 0.07) * (1 - f * f) + 1.298 * f * f,
          z,
          0.025,
          0.072,
          0.025,
          dye ? liquid : '#81c4d6',
        )
      }
      return color
    },
  )
  if (ripple)
    for (let j = 0; j < 3; j++)
      m.shape(
        'hoop',
        0,
        1.301,
        0,
        0.64 + 0.38 * ((j / 3 + p * 1.45) % 1),
        0.64 + 0.38 * ((j / 3 + p * 1.45) % 1),
        0.1 * ripple,
        dye ? '#236f9e' : '#97d4d4',
        'glaze',
        0,
        0,
        pi / 2,
      )
  m.mark(
    p === 0
      ? dye
        ? 'Combed wool'
        : 'Soiled wool'
      : p < 1.4
        ? dye
          ? 'Dye bath'
          : 'Washing'
        : dye
          ? 'Dyed wool'
          : 'Clean wool',
    0,
    Math.max(1.307, h),
    0.185,
  )
}
