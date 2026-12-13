import { Model, noise, type Point } from './model'
import { animal, clamp } from './actors'
import { Color } from 'three'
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
    m.shape('round', u, 1.71, 0, 0.124, 1.57, 0.16, walnut, 'wood')
    m.beam(u, 0.986, 0, 0.19, 0.135, 0.92, oak)
    m.rod(u, 1, 0.41, u, 1.4, 0, 0.088, walnut, 'wood', 'board')
    const h = 1.72 + s * 0.643
    m.rod(-1, h, 0, 1, h, 0, 0.137, oak, 'wood')
    for (const k of [-1, 1]) {
      m.rod(k * 0.755, h, 0, k * 0.8, h, 0, 0.17, brass, 'brass')
      m.shape('disk', k * 0.862, h, 0.089, 0.068, 0.025, 0.068, brass, 'brass', 0, 0, pi / 2)
    }
  }
  const count = 18
  for (let j = 0; j < count; j++) {
    const u = (j - 8.5) * 0.078
    const length = i === 16 ? clamp(p * 9 - j) : 1
    if (!length) continue
    const split = weaving ? (j % 2 ? 1 : -1) * (row ? -1 : 1) * shed * 0.113 : 0
    const offset =
      i === 17 && (j === 7 || j === 9) ? 0.13 * smooth((p - (j === 9 ? 1 : 0) - 0.69) / 0.31) : 0
    const top = 1.08 + 1.285 * length
    const coords: Point[] = weaving
      ? [
          [u, 1.08, 0],
          [u, 1.45, 0],
          [u, 1.62, split],
          [u, 1.91, split],
          [u, 2.36, 0],
        ]
      : [
          [u, 1.08, 0],
          [u, (top + 1.08) / 2, offset],
          [u, top, 0],
        ]
    m.stroke(coords, 0.024, cream)
    if (i === 16 && length < 1) m.oval(u, top, 0, 0.053, 0.067, 0.053, gold)
  }
  if (i === 16) {
    const thread = Math.ceil(p * 9) - 1
    if (!p) m.mark('Loom beam', 0, 1.077, 0)
    else
      m.mark(
        p === 2 ? 'Taut warp' : 'Lengthwise warp',
        (thread - 8.5) * 0.078,
        1.08 + 0.94 * (p * 9 - thread),
        0,
      )
    return
  }
  if (i === 17) {
    for (let j = 0; j < 2; j++) {
      const u = (j - 1.5) * 0.078 * 2 + 0.117,
        a = clamp(p - j),
        z = 0.13 * smooth((a - 0.69) / 0.31)
      const path: Point[] = []
      for (let n = 0; n <= 48; n++) {
        const t = ((pi * 2 * n) / 48) * smooth(a / 0.69)
        path.push([u + 0.051 * Math.sin(t), 1.74 + 0.027 * Math.cos(t), z + 0.091 * Math.cos(t)])
      }
      if (a > 0) {
        m.stroke(path, 0.015, red)
        for (const k of [0, 48]) m.rod(...path[k], u, 1.945, z + 0.265, 0.014, red)
        m.rod(u, 1.945, z + 0.265, u, 2.05, z + 0.38, 0.034, walnut, 'wood')
      }
      if ((p <= 1 ? 0 : 1) === j)
        m.mark(a > 0.68 ? 'Raised warp' : a ? 'Heddle loop' : 'Warp thread', u, 1.74, z + 0.06)
    }
    return
  }
  // A continuous weft bends around alternating warp threads. Unweaving runs the path backwards.
  function weft(r: number, h: number, t: number, c: string) {
    const k = r % 2 ? -1 : 1,
      points: Point[] = [[-0.704 * k, h, 0]]
    for (let j = 0; j < count * t; j++) {
      points.push([(j - 8.5) * 0.078 * k, h, (j % 2 ? 1 : -1) * 0.03])
    }
    points.push([(-0.704 + 1.408 * t) * k, h, 0])
    m.stroke(points, 0.043, c)
    if (t === 1 && r !== 1)
      m.curve(
        [
          [0.663 * k, h, 0.03],
          [0.702 * k, h, 0],
          [0.702 * k, h + 0.037, 0],
          [0.663 * k, h + 0.044, -0.03],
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
  const sy = y + 0.078 + 0.086 * press
  for (const sign of [-1, 1]) {
    m.curve(
      [
        [x - 0.167, sy, 0],
        [x - 0.09, sy, 0.058 * sign],
        [x + 0.09, sy, 0.058 * sign],
        [x + 0.167, sy, 0],
      ],
      0.028,
      oak,
      'wood',
      10,
    )
    m.rod(x + sign * 0.08, sy, 0, x + sign * 0.09, sy, 0, 0.084, brass, 'brass')
  }
  m.rod(x - 0.09, sy, 0, x + 0.09, sy, 0, 0.046, walnut, 'wood')
  for (let j = -5; j <= 5; j++)
    m.shape('hoop', x + j * 0.012, sy, 0, 0.07, 0.07, 0.38, row ? '#ed6919' : red, 'matte', 0, pi / 2)
  m.rod(x, sy, 0, x * 0.954, y, 0, 0.018, red)
  if (p === 0 || p === 2)
    m.mark(progress === 2 ? 'Two woven rows' : 'Warp threads', -0.19, progress === 2 ? 1.52 : 1.89, 0.03)
  else if (shed > 0.22) m.mark(i === 19 ? 'Thread coming free' : 'Shuttle', x, sy, 0.034)
  else m.mark('Crosswise thread', 0, y, 0.03)
}
function seam(m: Model, i: number, p: number) {
  const sew = i === 22
  const w = sew ? 0.07 - 0.057 * smooth(p / 2) : 0.008 + 0.086 * p
  for (const side of [-1, 1]) {
    const c = side === 1 ? '#185b7b' : '#267f8e'
    m.shape('round', side * (w + 0.405), 0.985, 0, 0.812, 0.129, 1.054, c, 'cloth')
    m.shape('round', side * (w + 0.049), 1.052, 0, 0.098, 0.026, 1.05, c, 'cloth')
    for (let j = 0; j < 22; j++) {
      const z = -0.499 + j * 0.047
      m.rod(side * (w + 0.085), 1.067, z, side * (w + 0.085), 1.067, z + 0.026, 0.008, cream)
      if (!sew && z < -0.38 + p * 0.39)
        m.curve(
          [
            [side * w, 1.046, z],
            [side * w * 0.85, 1.066, z + 0.014],
            [side * (w - 0.075 * noise(j)), 1.032, z + 0.031],
          ],
          0.006,
          cream,
          'matte',
          6,
        )
    }
  }
  if (!sew) {
    for (let j = -3; j <= 3; j++) {
      const a = clamp(p * 3.5 - j - 3),
        z = j * 0.143
      for (const k of [-1, 1])
        m.curve(
          [
            [k * (w + 0.071), 1.066, z],
            [k * w, 1.079, z],
            [k * a * (w - 0.02), 1.08 + 0.085 * Math.sin(pi * a), z + 0.043 * k * a],
          ],
          0.019,
          gold,
          'matte',
          8,
        )
    }
    m.mark(p ? 'Opened seam' : 'Damaged seam', 0, 1.072, -0.33 + p * 0.16)
    return
  }
  // Work up through the near edge, carry the thread across, then push down
  // through the opposite edge. The second stitch returns in the other direction.
  const r = p > 1 ? 1 : 0,
    f = p - r,
    v = smooth((f - 0.22) / 0.39),
    pull = smooth((f - 0.66) / 0.28)
  const z = (r ? 1 : -1) * 0.131,
    d = w + 0.063,
    dir = r ? -1 : 1
  const start = -dir * d,
    end = -start
  const x = start + (end - start) * v
  const up = smooth(f / 0.26),
    down = smooth((f - 0.6) / 0.23)
  const arc = Math.sin(pi * v)
  const tip: Point = [x, 1.019 + 0.254 * up - 0.342 * down + 0.059 * arc, z]
  const eye: Point = [x - 0.188 * dir * arc, tip[1] - 0.183 * Math.cos(pi * v), z - 0.024 * arc]
  if (r) m.rod(-d, 1.077, -z, d, 1.077, -z, 0.025, gold)
  if (f < 0.83) {
    m.rod(...eye, ...tip, 0.019, '#f2f8ff', 'steel', 'twig')
    m.shape('hoop', ...eye, 0.032, 0.046, 0.185, '#cdd6df', 'steel')
  }
  if (f >= 0.82) {
    m.curve(
      [
        [start, 1.068, z],
        [0, 1.078 + 0.205 * (1 - pull), z + 0.093 * (1 - pull)],
        [end, 1.068, z],
      ],
      0.023,
      gold,
    )
  } else if (up > 0.17) {
    m.curve(
      [
        [start, 1.068, z],
        [start, 1.068 + 0.117 * up, z + 0.088 * up],
        [x * 0.69, 1.076 + 0.237 * up, z + 0.082 * up],
        eye,
      ],
      0.021,
      gold,
    )
  }
  for (const k of [-1, 1]) m.oval(k * d, 1.066, z, 0.035, 0.012, 0.035, '#122731')
  if (p > 1.79) {
    const a = smooth((p - 1.79) / 0.21)
    m.shape('hoop', -d, 1.096, z, 0.125 - 0.082 * a, 0.12 - 0.079 * a, 0.55, gold, 'matte', 0.5, 0.25, 1)
    m.rod(-d, 1.091, z, -d - 0.07, 1.085, z + 0.05, 0.015, gold)
  }
  if (p === 2) m.mark('Secured ends', -d, 1.1, z)
  else if (p === 0) m.mark('Cloth edges', -w, 1.06, 0.02)
  else if (f > 0.82) m.mark('Pulling tight', 0, 1.078 + 0.205 * (1 - pull), z)
  else m.mark(f < 0.22 ? 'Up through cloth' : f > 0.59 ? 'Down through cloth' : 'Needle & thread', ...tip)
}
function cords(m: Model, i: number, p: number) {
  const a = i === 21 ? 2 - p : p,
    cross = smooth(a),
    wrap = smooth(a - 1),
    tight = smooth((a - 1.65) / 0.35)
  const width = 0.31 - 0.19 * tight
  for (const k of [-1, 1]) {
    const c = k === 1 ? blue : red
    const points: Point[] = [
      [k * 0.99, 0.958, 0.31],
      [k * 0.61, 0.959, 0.22],
      [k * width, 0.966, 0.144],
    ]
    // Two turns in opposite directions. The tail returns to its standing side.
    for (let j = 1; j <= 10; j++) {
      const t = j / 10,
        theta = pi * cross * t
      points.push([
        width * k * Math.cos(theta),
        1.008 + 0.048 * k * Math.sin(3 * theta),
        0.144 - 0.153 * t - 0.043 * tight * (1 - t),
      ])
    }
    for (let j = 1; j <= 10; j++) {
      const t = j / 10,
        theta = pi * (cross + wrap * t)
      points.push([
        width * k * Math.cos(theta),
        1.008 + 0.048 * k * Math.sin(3 * theta),
        -0.009 - 0.145 * t + 0.038 * tight * t,
      ])
    }
    const side = k * Math.cos(pi * (cross + wrap))
    points.push([0.43 * side, 0.967, -0.27], [0.66 * side, 0.963, -0.38])
    m.curve(points, 0.073, c, 'matte', 64)
    if (m.detail) {
      const braid: Point[] = []
      for (let j = 0; j < points.length - 1; j++) {
        const [x, y, z] = points[j],
          [u, v, w] = points[j + 1],
          theta = Math.atan2(w - z, u - x)
        for (let n = 0; n < 8; n++) {
          const t = n / 8,
            q = (t + j) * pi * 2
          braid.push([
            x + (u - x) * t + 0.033 * Math.sin(q) * Math.sin(theta),
            y + (v - y) * t + 0.033 * Math.cos(q),
            z + (w - z) * t - 0.033 * Math.sin(q) * Math.cos(theta),
          ])
        }
      }
      m.stroke(braid, 0.012, k === 1 ? '#5caad9' : '#fe8d52')
    }
    for (let j = 0; j < 8; j++)
      m.rod(
        0.66 * side,
        0.961,
        -0.38,
        0.72 * side + 0.04 * Math.cos(j),
        0.948 + noise(j) * 0.03,
        -0.42 - 0.048 * noise(j + 5),
        0.018,
        c,
      )
  }
  m.mark(
    a === 2 ? 'Tightened knot' : a === 0 ? 'Separate cords' : a > 1 ? 'Second turn' : 'First crossing',
    a === 0 ? -0.31 : 0,
    1.026,
    a > 1 ? -0.08 : 0.069,
  )
}
export function textile(m: Model, i: number, p: number) {
  if (i >= 22) return seam(m, i, p)
  if (i >= 20) return cords(m, i, p)
  if (i >= 16) return loom(m, i, p)
  if (i === 11) {
    animal(m, false, 0, p)
    const second = p > 1,
      t = second ? p - 1 : p,
      x = -0.635 + 1.27 * t
    const contour = Math.sqrt(Math.max(0, 1 - (x / 0.694) ** 2))
    const y = 0.738 + (second ? 0.045 : 0.294) * contour,
      z = (second ? 0.288 : 0.109) * contour
    const gap = 0.015 + 0.069 * (1 + Math.cos(14 * pi * t)) * 0.5
    if (p < 2)
      for (const k of [-1, 1]) {
        const v = second ? k * gap : 0,
          w = second ? 0 : k * gap
        m.rod(x - 0.114, y - v, z - w, x + 0.11, y + v, z + w, 0.029, '#b7c6c8', 'steel', 'twig')
        m.shape(
          'hoop',
          x - 0.169,
          y - v,
          z - w,
          0.131,
          0.101,
          0.49,
          walnut,
          'wood',
          0,
          0,
          second ? 0 : pi / 2,
        )
      }
    if (p < 2) m.oval(x, y + 0.013, z + 0.011, 0.042, 0.04, 0.04, brass)
    m.mark(
      p === 2 ? 'Shorn fleece' : p === 0 ? 'Fleece' : 'Shears',
      p === 2 ? -0.26 : p === 0 ? -0.26 : x,
      p === 2 ? 0.15 : p === 0 ? 0.95 : y,
      p === 2 ? 0.51 : p === 0 ? 0.2 : z,
    )
    return
  }
  if (i === 15) {
    const turn = p * pi * 6,
      wound = clamp(p - 1)
    m.shape('disk', 0, 0.958, 0, 0.66, 0.081, 0.66, walnut, 'wood')
    m.shape('twig', 0, 1.337, 0, 0.077, 0.768, 0.077, oak, 'wood')
    m.shape('disk', 0, 1.109, 0, 0.45, 0.079, 0.45, oak, 'wood', 0, turn)
    m.shape('hoop', 0, 1.152, 0, 0.38, 0.38, 0.58, brass, 'brass', 0, 0, pi / 2)
    m.oval(0.134 * Math.cos(turn), 1.15, 0.134 * Math.sin(turn), 0.042, 0.022, 0.042, walnut)
    for (let j = 0; j < 13; j++) {
      const a = j * 2.4
      const points: Point[] = []
      for (let n = 0; n <= 20; n++) {
        const t = n / 20,
          r = 0.009 + 0.15 * (1 - t) ** 2 + 0.085 * (1 - smooth(p)) * noise(j + t) * t
        const phase = a + t * turn
        points.push([-0.53 * (1 - t) + r * Math.sin(phase), 1.866 - 0.264 * t, r * Math.cos(phase)])
      }
      m.stroke(points, 0.012, j % 3 ? '#077c9c' : '#56bed9')
    }
    const coil: Point[] = []
    for (let j = 0; j <= 240 * wound; j++) {
      const a = turn - j * 0.34
      coil.push([0.056 * Math.cos(a), 1.175 + 0.00136 * j, 0.056 * Math.sin(a)])
    }
    m.stroke(coil, 0.032, blue)
    m.stroke([[0, 1.602, 0], ...coil.slice(-1)], 0.029, blue)
    if (wound) m.mark('Wound thread', 0, 1.18 + 0.31 * wound, 0.052)
    else m.mark(p ? 'Twisting fibers' : 'Loose fibers', -0.312, 1.76, 0.04)
    return
  }
  if (i === 13) {
    for (let j = 0; j < (m.detail ? 86 : 32); j++) {
      const line: Point[] = [],
        z = (noise(j) - 0.5) * 0.66
      for (let n = 0; n <= 24; n++) {
        const x = n / 24,
          d = smooth((x - p * 0.5 + 0.14) * 6)
        line.push([
          x * 1.34 - 0.68,
          0.963 + 0.052 * noise(j + 4) + d * (0.1 + 0.109 * Math.sin(n * 0.8 + j)),
          z + 0.108 * Math.cos(j + n * 0.87) * d,
        ])
      }
      m.stroke(line, 0.016, j % 4 ? cream : '#c79761')
    }
    const x = p * 0.684 - 0.69
    m.beam(x, 1.289, 0, 0.092, 0.108, 0.899, walnut)
    for (let j = -8; j <= 8; j++)
      m.rod(x, 1.26, j * 0.049, x - 0.04, 0.946, j * 0.049, 0.021, '#d4d5d2', 'steel', 'twig')
    m.rod(x, 1.32, 0, x + 0.24, 1.55, 0, 0.073, oak, 'wood')
    m.mark(
      p === 2 ? 'Aligned fibers' : p ? 'Comb teeth' : 'Tangled wool',
      p === 2 ? -0.2 : p ? x : 0,
      1.076,
      0.16,
    )
    return
  }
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
  m.shape('disk', 0, 1.28, 0, 1.081, 0.031, 1.081, liquid, 'glaze')
  const dip = smooth(p / 0.86)
  const h = 1.71 - 0.521 * dip + 0.571 * smooth((p - 1.16) / 0.84)
  const ripple = smooth((p - 0.41) * 3) * (1 - smooth((p - 1.54) * 3))
  if (!dye)
    for (let n = 0; n < 54; n++) {
      const f = clamp((p - 0.65 - noise(n) * 0.36) * 1.45)
      if (!f || f === 1) continue
      const a = n * 2.4,
        r = 0.18 + 0.32 * f
      m.oval(r * Math.sin(a), 1.3, r * Math.cos(a), 0.044 * (1 - f), 0.015, 0.042 * (1 - f), '#826247')
    }
  for (let j = 0; j < 94; j++) {
    const a = j * 2.4,
      r = Math.sqrt(j / 94) * 0.317,
      x = r * Math.cos(a),
      z = r * Math.sin(a)
    const y = h + 0.171 * (noise(j + 13) - 0.5)
    const color = new Color(dye ? cream : '#8b633b').lerp(
      new Color(dye ? '#0878bf' : cream),
      dye
        ? smooth((1.343 - Math.min(y, 1.71 - 0.521 * dip + 0.171 * (noise(j + 13) - 0.5))) * 14)
        : smooth((p - 0.68) * 1.96),
    )
    m.shape('bud', x, y, z, 0.187, 0.15, 0.174, '#' + color.getHexString(), 'linen')
    if (p > 1 && p < 1.93 && j % 4 === 0) {
      const f = (p * 3 + noise(j)) % 1
      m.oval(x, (h - 0.07) * (1 - f * f) + 1.298 * f * f, z, 0.018, 0.064, 0.018, liquid)
    }
  }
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
        ? 'White wool'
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
