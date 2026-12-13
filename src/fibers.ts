import { Model, noise, type Point } from './model'
import { animal, clamp } from './actors'
import { CatmullRomCurve3, Color, Vector3 } from 'three'
const pi = Math.PI,
  cream = '#ffedc3',
  red = '#dc361c',
  blue = '#126b9e',
  gold = '#f5ac36',
  walnut = '#793d21',
  oak = '#e1a060',
  brass = '#df9b46'
const smooth = (p: number) => clamp(p) ** 2 * (3 - 2 * clamp(p))
function loom(m: Model, i: number, p: number) {
  const weaving = i >= 18,
    progress = i === 19 ? 2 - p : p
  const row = progress > 1 ? 1 : 0,
    f = progress - row,
    travel = smooth((f - 0.1) / 0.69)
  const shed = smooth(f / 0.15) * (1 - smooth((f - 0.76) / 0.2))
  const press = smooth((f - 0.79) / 0.21)
  const y = 1.48 + row * 0.044 + 0.17 * (1 - press)
  const x = (row ? -1 : 1) * (-0.738 + 1.476 * travel)
  for (const s of [-1, 1]) {
    const u = s * 0.861
    m.shape('post', u, 1.71, 0, 0.124, 1.57, 0.16, walnut, 'wood')
    for (const y of [1.224, 2.197]) m.shape('timber', u, y, 0, 0.134, 0.023, 0.17, brass, 'brass')
    m.beam(u, 0.986, 0, 0.19, 0.135, 0.92, oak)
    m.rod(u, 1, 0.41, u, 1.4, 0, 0.088, walnut, 'wood', 'board')
    const h = 1.72 + s * 0.643
    m.rod(-1, h, 0, 1, h, 0, 0.137, oak, 'wood')
    for (const k of [-1, 1]) {
      m.rod(k * 0.755, h, 0, k * 0.8, h, 0, 0.17, brass, 'brass')
      m.shape('disk', k * 0.862, h, 0.089, 0.068, 0.025, 0.068, brass, 'brass', 0, 0, pi / 2)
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
      m.rod(u, h, 0.138, u, h, 0.158, 0.127, brass, 'brass')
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
    m.stroke(strand, 0.036, cream)
    const [u, h, z] = strand[strand.length - 1]
    const depth = z + 0.22,
      spin = position * 16
    m.rod(u, h, z, u, h, depth - 0.07, 0.031, cream)
    m.rod(u - 0.117, h, depth, u + 0.117, h, depth, 0.139, blue)
    for (let j = -4; j <= 4; j++) {
      const x = u + j * 0.022
      m.rod(x - 0.009, h, depth, x + 0.009, h, depth, 0.148, cream)
    }
    for (const k of [-1, 1]) {
      const x = u + 0.114 * k
      m.rod(x - 0.015, h, depth, x + 0.015, h, depth, 0.201, blue, 'glaze')
      m.rod(x, h, depth, x, h + 0.101 * Math.sin(spin), depth + 0.101 * Math.cos(spin), 0.034, gold)
    }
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
      m.stroke(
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
    m.stroke(coords, 0.036, cream)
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
        m.stroke(path, 0.029, red)
        const tie: Point = [u, 1.936, z + 0.236]
        for (const k of [0, 40]) m.rod(...path[k], ...tie, 0.021, red)
        m.rod(...tie, u, 2.079, z + 0.371, 0.048, walnut, 'wood')
        m.rod(u - 0.078, 2.079, z + 0.371, u + 0.078, 2.079, z + 0.371, 0.058, oak, 'wood')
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
      points: Point[] = [[-0.704 * k, h, 0]]
    for (let j = 0; (j + 0.5) / count < t; j++) {
      points.push([warpX(j) * k, h, (j % 2 ? -1 : 1) * 0.046 * (r === row ? 1 - shed : 1)])
    }
    points.push([(-0.704 + 1.408 * t) * k, h, 0])
    m.stroke(points, 0.043, c)
    if (t === 1 && r !== 1)
      m.curve(
        [
          [0.663 * k, h, -0.046],
          [0.702 * k, h, 0],
          [0.702 * k, h + 0.037, 0],
          [0.663 * k, h + 0.044, 0.046],
        ],
        0.039,
        c,
        'matte',
        7,
      )
  }
  for (let j = -8; j < 0; j++) weft(j, 1.48 + j * 0.044, 1, j === -3 || j === -6 ? gold : blue)
  if (row) weft(0, 1.48, 1, red)
  if (travel > 0) weft(row, y, travel, row ? '#ed6919' : red)
  // Keep the working row attached to the edge while it slides down to the cloth.
  const edge = row ? 0.704 : -0.704
  if (i !== 19 || travel > 0)
    m.rod(edge, 1.48 + row * 0.044, 0, edge, y, 0, 0.032, row ? '#ed6919' : red)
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
      m.stroke(path, 0.036, color)
    }
    if (!row) loosePick(0.704, 1.694, 1, '#ed6919')
    loosePick(tipX, y, 1 - travel, row ? '#ed6919' : red)
    if (p === 2) m.mark('Exposed warp', 0, 1.51, 0.02)
    else m.mark(p ? 'Thread pulled free' : 'Loose end', tipX, y + 0.1, 0.14)
    return
  }
  const sy = 1.735 + 0.044 * smooth(progress - 0.5)
  const sz = 0.208 * (1 - smooth((0.738 - Math.abs(x)) / 0.205))
  for (const sign of [-1, 1]) {
    m.curve(
      [
        [x - 0.186, sy, sz],
        [x - 0.09, sy, sz + 0.078 * sign],
        [x + 0.09, sy, sz + 0.078 * sign],
        [x + 0.186, sy, sz],
      ],
      0.028,
      oak,
      'wood',
      10,
    )
    m.rod(x + sign * 0.08, sy, sz, x + sign * 0.09, sy, sz, 0.084, brass, 'brass')
  }
  m.rod(x - 0.09, sy, sz, x + 0.09, sy, sz, 0.046, walnut, 'wood')
  for (let j = -5; j <= 5; j++)
    m.shape('hoop', x + j * 0.012, sy, sz, 0.108, 0.108, 0.38, row ? '#ed6919' : red, 'matte', 0, pi / 2)
  m.rod(x, sy, sz, x * 0.954, y, 0, 0.028, row ? '#ed6919' : red)
  if (p === 0 || p === 2)
    m.mark(progress === 2 ? 'Two woven rows' : 'Warp threads', -0.19, progress === 2 ? 1.52 : 1.89, 0.03)
  else if (shed > 0.22) m.mark(row ? 'Return pass' : 'Shuttle', x, sy, sz + 0.034)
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
      m.oval(side * (gap + 0.079), h - 0.007, z, 0.051, 0.016, 0.047, '#112834')
      m.curve(
        [
          [side * (gap + 0.079), h, z],
          [side * (gap + 0.04), h + 0.017, z],
          [side * gap, h + 0.019 + 0.042 * jump, z + 0.025 * side * snap],
          [side * snap * (gap - 0.043), h + 0.019 + 0.104 * jump, z + 0.059 * side * snap],
        ],
        0.03,
        gold,
        'matte',
        12,
      )
    }
  }
  if (p > 1.75) m.mark('Opening for repair', 0, 1.067, 0)
  else m.mark(p ? 'Seam breaking' : 'Damaged seam', 0, 1.08, Math.min(0.438, front))
}
function seam(m: Model, p: number) {
  const first = smooth((p - 0.74) / 0.26),
    second = smooth((p - 1.74) / 0.26)
  const edge = (z: number) => 0.129 - 0.116 * (first + (second - first) * smooth((z + 0.15) / 0.3))
  panels(m, edge, () => 0)
  const r = p > 1 ? 1 : 0,
    f = p - r,
    dir = r ? -1 : 1
  const z = -dir * 0.15,
    d = edge(z) + 0.083
  const start = -dir * d,
    end = -start
  const up = smooth(f / 0.23),
    v = smooth((f - 0.23) / 0.34)
  const down = smooth((f - 0.57) / 0.23),
    pull = smooth((f - 0.74) / 0.26)
  const arc = Math.sin(pi * v)
  // Rotate the needle about its midpoint once the eye has cleared the cloth.
  const cx = start + (end - start) * v,
    cy = 0.889 + 0.362 * up - 0.369 * down + 0.079 * arc
  const along = (distance: number, offset = 0): Point => [
    cx + dir * (distance * arc + offset * Math.cos(pi * v)),
    cy + distance * Math.cos(pi * v) - offset * arc,
    z,
  ]
  const tip = along(0.148),
    eye = along(-0.112)
  for (const k of [-1, 1]) {
    m.oval(k * d, 1.064, z, 0.06, 0.016, 0.049, '#122731')
    if (r) m.oval(k * 0.096, 1.064, -z, 0.06, 0.016, 0.049, '#122731')
  }
  if (r) {
    m.rod(-0.096, 1.081, -z, 0.096, 1.081, -z, 0.041, gold)
    m.rod(0.096, 1.051, -z, d, 1.051, z, 0.025, gold)
  }
  if (f < 0.8) {
    m.rod(...along(-0.079), ...along(0.093), 0.031, '#e6eff6', 'steel')
    m.rod(...along(0.093), ...tip, 0.026, '#ffffff', 'steel', 'peak')
    for (const k of [-1, 1])
      m.curve([along(-0.079), along(-0.11, 0.022 * k), along(-0.145)], 0.012, '#dee8ef', 'steel', 8)
  }
  if (eye[1] > 1.065 || down > 0) {
    const slack = 1 - pull
    const height = 1.081 + slack * (0.074 + 0.168 * up)
    const last: Point = eye[1] < 1.065 ? [end, 1.071, z] : eye
    m.curve(
      [
        [start, 1.071, z],
        [start * 0.88, 1.081 + (height - 1.081) * 0.76, z + 0.097 * slack],
        [(start + last[0]) / 2, height, z + 0.13 * slack],
        last,
      ],
      0.036,
      gold,
      'linen',
      28,
    )
  }
  if (p > 1.79) {
    const a = smooth((p - 1.79) / 0.21)
    const loop: Point[] = []
    for (let j = 0; j <= 32; j++) {
      const angle = (j * pi) / 16
      loop.push([
        -d - (0.092 - 0.068 * a) * (1 - Math.cos(angle)),
        1.094 + (0.018 * j) / 32,
        z + (0.075 - 0.047 * a) * Math.sin(angle),
      ])
    }
    m.stroke(loop, 0.025, gold)
    m.rod(-d, 1.112, z, -d - 0.086, 1.081, z + 0.069, 0.022, gold)
  }
  if (p === 2) m.mark('Secured ends', -d, 1.1, z)
  else if (p === 0) m.mark('Cloth edges', -edge(0), 1.06, 0)
  else if (f > 0.74) m.mark('Pulling tight', 0, 1.081 + 0.242 * (1 - pull), z)
  else
    m.mark(
      f < 0.23 ? 'Up through cloth' : f > 0.57 ? 'Down through cloth' : 'Needle & thread',
      ...(down > 0.4 ? eye : tip),
    )
}
function cords(m: Model, i: number, p: number) {
  const a = i === 21 ? 2 - p : p
  const tight = smooth((a - 1.68) / 0.32)
  const width = 0.296 - 0.112 * tight
  const radius = 0.077 - 0.023 * tight
  const spread = 0.171 - 0.06 * tight
  m.shape('round', 0, 0.926, 0, 2.09, 0.018, 1.12, '#dabd8d', 'linen')
  for (const k of [-1, 1]) {
    const c = k === 1 ? blue : red
    const points: Point[] = [
      [k * 0.99, 0.978, 0.32 - 0.134 * tight],
      [k * 0.59, 0.983, 0.26 - 0.126 * tight],
    ]
    // Each half turn winds around the horizontal axis through the pair.
    // Reverse the winding on the return so the two bights interlock.
    let side = k,
      lift = 0
    for (let pass = 0; pass <= 1; pass++) {
      const direction = pass ? -1 : 1
      const f = smooth((a - pass) / (pass ? 0.72 : 0.8))
      for (let j = 0; j <= 24; j++) {
        const t = (j / 24) * f,
          angle = 2 * pi * t
        points.push([
          k * direction * width * (1 - 2 * t),
          1.046 - k * direction * radius * Math.sin(angle),
          direction * spread + k * radius * Math.cos(angle),
        ])
        if (!f) break
      }
      side = k * direction * Math.cos(pi * f)
      lift = (0.162 - 0.076 * k * direction) * Math.sin(pi * f)
      if (f < 1) break
      if (!pass) {
        const bend = smooth((a - 0.8) / 0.2)
        if (bend > 0)
          for (let n = 1; n <= 10; n++) {
            const angle = (pi * bend * n) / 10
            points.push([
              -k * (width + 0.081 * Math.sin(angle)),
              1.046,
              k * radius + spread * Math.cos(angle),
            ])
          }
        if (bend < 1) break
      }
    }
    const tail = 0.71 + tight * 0.097
    points.push(
      [0.465 * side, 1.008 + lift, -0.295 + tight * 0.087],
      [tail * side, 0.979 + lift, -0.405 + tight * 0.142],
    )
    const spline = new CatmullRomCurve3(points.map((point) => new Vector3(...point)))
    // Place the lighter ply by distance along the rope so it follows the bends.
    const samples = m.detail ? 176 : 72
    const path = spline.getSpacedPoints(samples)
    m.stroke(
      path.map((v) => v.toArray()),
      0.079,
      c,
      'linen',
    )
    if (m.detail) {
      const frame = spline.computeFrenetFrames(samples, false)
      const braid = path.map((v, j) => {
        const angle = (j / samples) * spline.getLength() * 52
        return v
          .clone()
          .addScaledVector(frame.normals[j], 0.037 * Math.sin(angle))
          .addScaledVector(frame.binormals[j], 0.037 * Math.cos(angle))
          .toArray()
      })
      m.stroke(braid, 0.017, k === 1 ? '#67badd' : '#ff9264')
    }
    const [x, y, z] = points[points.length - 1]
    for (let j = 0; j < 8; j++)
      m.rod(
        x,
        y,
        z,
        x + 0.058 * side + 0.031 * Math.cos(j),
        y - 0.017 + noise(j) * 0.031,
        z - 0.047 * noise(j + 5),
        0.016,
        c,
      )
  }
  m.mark(
    a === 2
      ? 'Tightened knot'
      : a === 0
        ? 'Separate cords'
        : i === 21
          ? a > 1
            ? 'Loosen the knot'
            : 'Ends coming apart'
          : a > 1
            ? 'Second turn'
            : 'First crossing',
    a === 0 ? -0.31 : 0,
    1.026,
    a > 1 ? -0.08 : 0.069,
  )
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
    const width = 0.187 + 0.087 * opened
    m.shape(
      'tuft',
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
    const strands = m.detail ? 4 : 2
    for (let k = 0; k < strands; k++) {
      const line: Point[] = []
      const phase = j * 1.83 + k * 1.7,
        lane = (k - (strands - 1) / 2) * 0.021
      for (let n = 0; n <= 20; n++) {
        const t = n / 20 - 0.5,
          angle = phase + t * pi * 2.48
        const dx = 0.058 * Math.cos(angle) + lane * 0.7
        const dz = 0.052 * Math.sin(angle) + lane * 0.4
        const length = 0.235 + 0.04 * noise(j + k)
        line.push([
          x + dx * (1 - opened) + t * length * opened,
          y +
            0.065 +
            0.012 * Math.cos(phase + t * 9) * (1 - 0.7 * opened) -
            t * t * (0.077 + 0.099 * opened),
          z + dz * (1 - opened) + (lane + 0.005 * Math.sin(t * 10 + phase)) * opened,
        ])
      }
      const shade = color.clone().multiplyScalar(k % 3 === 0 ? 0.68 : 1.11)
      m.stroke(line, 0.009, '#' + shade.getHexString(), 'linen')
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

  m.shape('round', x, base, 0, 0.103, 0.087, 0.821, walnut, 'wood')
  for (let j = -8; j <= 8; j++) {
    m.rod(x, base - 0.027, j * 0.047, x, base - 0.382, j * 0.047, 0.024, '#e1e8ec', 'steel', 'twig')
    m.oval(x, base + 0.043, j * 0.047, 0.022, 0.011, 0.022, brass)
  }
  m.rod(x, base, 0, x, base + 0.14, 0, 0.082, oak, 'wood')
  m.rod(x, base + 0.14, -0.147, x, base + 0.14, 0.147, 0.095, walnut, 'wood', 'grip')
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
        m.rod(x, y, z, ...point(0.156, gap), 0.052, '#e0ecf4', 'steel', 'twig')
        const loop: Point[] = []
        for (let j = 0; j <= 28; j++) {
          const a = (j * pi) / 14
          loop.push(point(-0.204 + 0.077 * Math.cos(a), -0.052 - 0.69 * gap + 0.05 * Math.sin(a)))
        }
        m.stroke(loop, 0.029, '#912f1e', 'glaze')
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
    m.shape('hoop', x, 1.749, 0, 0.122, 0.118, 0.51, brass, 'brass')
    const colors = ['#62d9fc', '#137fb5', '#a7eeff', '#0c5898']
    // The twist travels from the spindle toward the loose supply of wool.
    for (let j = 0; j < 16; j++) {
      const line: Point[] = []
      const start = -0.86 + 0.11 * noise(j) + 0.255 * wound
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
    if (wound > 0) {
      m.stroke(coil, 0.051, blue)
      m.stroke(
        coil.map(([a, b, c]) => [a, b + 0.017, c]),
        0.024,
        '#6fd6f3',
      )
    }
    if (feed > 0) {
      const contact = 1.16 + 0.423 * wound
      m.curve(
        [
          [x, 1.743, 0],
          [x - 0.079 * feed, 1.743 - 0.082 * feed, 0.014],
          [x - 0.071 * feed, 1.743 + (contact - 1.743) * feed, 0],
        ],
        0.042,
        blue,
      )
    }
    // A light ply continues down from the spindle eye into the coil.
    if (feed > 0 && m.detail) {
      const lead: Point[] = []
      const drop = (0.583 - 0.423 * wound) * feed
      for (let n = 0; n <= 48; n++) {
        const t = n / 48,
          phase = turn + 21 * pi * t * drop
        lead.push([
          x - feed * 0.071 * (1 - (1 - t) ** 6) + 0.017 * Math.cos(phase),
          1.743 - drop * t,
          0.017 * Math.sin(phase) + 0.011,
        ])
      }
      m.stroke(lead, 0.012, '#99e9ff')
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
    m.beam(
      0.552 * Math.sin(a),
      1.119,
      0.552 * Math.cos(a),
      0.12,
      0.405,
      0.048,
      j % 2 ? oak : '#cb8853',
      0,
      a,
    )
  }
  for (const y of [1.01, 1.251]) m.shape('ring', 0, y, 0, 1.186, 0.039, 1.186, '#4c4440', 'steel')
  // During washing, the flecks leave the wool and cloud the bath.
  const wash = smooth((p - 0.68) * 1.4)
  const bath = dye ? liquid : '#' + new Color(liquid).lerp(new Color('#8b7454'), wash).getHexString()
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
  m.rod(shift + 0.003, h + 0.319, -0.315, shift + 0.375, h + 0.319, -0.315, 0.065, walnut, 'wood')
  const ripple = smooth((p - 0.41) * 3) * (1 - smooth((p - 1.54) * 3))
  if (!dye)
    for (let n = 0; n < 54; n++) {
      const f = clamp((p - 0.65 - noise(n) * 0.36) * 1.45)
      if (!f || f === 1) continue
      const a = n * 2.4,
        r = 0.18 + 0.32 * f
      m.oval(r * Math.sin(a), 1.3, r * Math.cos(a), 0.044 * (1 - f), 0.015, 0.042 * (1 - f), '#826247')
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
