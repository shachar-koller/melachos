import { crop, bread } from './grain'
import { textile } from './fibers'
import * as T from 'three'
import { Model, noise, type Point } from './model'
import { animal, clamp } from './actors'
import { lessons } from './lessons'
import { solid } from './world'
const dark = '#65402a',
  wood = '#b47441',
  oak = '#e8ac70',
  cream = '#faf0d5',
  gold = '#e6ac37',
  ink = '#241b1c',
  grey = '#868079'
const PI = Math.PI
function table(m: Model) {
  for (const x of [-0.84, 0.84])
    for (const z of [-0.49, 0.49]) {
      m.beam(x, 0.435, z, 0.12, 0.87, 0.12, dark)
      m.rod(x, 0.43, z, 0.5 * x, 0.85, z, 0.091, wood, 'wood', 'board')
    }
  for (const z of [-0.49, 0.49]) m.beam(0, 0.767, z, 2, 0.14, 0.079, wood)
  for (let j = -2; j <= 2; j++) m.beam(0, 0.864, j * 0.264, 2.18, 0.105, 0.261, oak)
}
function hides(m: Model, i: number, p: number) {
  const f = clamp(p),
    s = clamp(p - 1)
  if (i === 24) {
    animal(m, true)
    const angle = 1.39 * (1 - clamp(p / 1.78)),
      gate = (u: number, h: number): Point => [
        -1.195 + Math.cos(angle) * u,
        h,
        0.82 + Math.sin(angle) * u,
      ]
    for (const k of [-1, 1]) {
      for (const z of [-0.82, 0.82]) {
        m.beam(k * 1.21, 0.778, z, 0.113, 1.556, 0.113, wood)
        m.shape('peak', k * 1.21, 1.601, z, 0.154, 0.108, 0.154, oak, 'wood')
      }
      m.rod(
        ...gate(1.185 + k * 1.095, 0.104),
        ...gate(1.185 + k * 1.095, 1.475),
        0.079,
        dark,
        'wood',
        'board',
      )
      m.shape('pole', -1.19, 0.815 + 0.478 * k, 0.827, 0.165, 0.161, 0.165, grey, 'steel')
    }
    m.rod(...gate(0.119, 0.17), ...gate(2.268, 1.361), 0.083, wood, 'wood', 'board')
    for (let j = 0; j < 5; j++) {
      const h = 0.22 + j * 0.297
      for (const k of [-1, 1]) m.beam(k * 1.21, h, 0, 0.068, 0.078, 1.67, oak)
      m.beam(0, h, -0.82, 2.44, 0.078, 0.068, wood)
      m.beam(...gate(1.19, h), 2.38, 0.071, 0.065, oak, 0, -angle)
      for (const u of [0.097, 2.277]) m.oval(...gate(u, h + 0.032), 0.046, 0.044, 0.045, grey)
    }
    const lock = clamp((p - 1.78) / 0.22)
    m.rod(
      ...gate(2.138, 1.233),
      ...gate(2.14 + lock * 0.322, 1.556 - lock * 0.323),
      0.051,
      '#34343a',
      'steel',
    )
    if (p < 1.78) m.mark('Open gap', 1.11, 0.81, 1.04)
    else m.mark('Gate latch', ...gate(2.26, 1.244))
    return
  }
  if (i === 25 || i === 26) {
    animal(m, true, i === 25 ? p : 2, 0, i === 26 ? p : 0)
    if (i === 25) {
      const h = 1.578 - f * 0.87 - s * 0.288
      if (p < 1.64) {
        const b = Math.sin(p * 23) * 0.012
        m.oval(0, 0.95 - 0.58 * f, 0.019, 0.961, 0.531 + b, 0.546 + b, '#a26437')
      }
      m.mark(p < 1.65 ? 'Living deer' : 'Netilas neshama', 0.629 + 0.168 * f, h, 0.151)
    } else if (!p) m.mark('Attached hide', -0.15, 0.52, 0.21)
    return
  }
  const leather =
    i === 27 ? '#' + new T.Color('#dda779').lerp(new T.Color('#874025'), s).getHexString() : '#a45a35'
  const off = i === 30 ? 0.165 * clamp((s - 0.826) / 0.174) : 0
  if (i === 30) {
    m.shape('board', -0.28, 0.954, 0, 1.077, 0.071, 1.076, leather, 'linen')
    m.shape('board', 0.538 + off, 0.954 + off * 0.157, 0, 0.557, 0.071, 1.076, leather, 'linen')
  } else {
    for (let j = 0; j < 56; j++) {
      const z = (j - 27.5) * 0.019,
        w = 1.63 + 0.124 * Math.cos(j * 0.21) - 0.085 * Math.cos(j * 0.432) + 0.051 * noise(j)
      m.shape('board', 0.042 * Math.sin(j * 0.242), 0.954, z, w, 0.072, 0.0192, leather, 'linen')
    }
  }
  if (i === 27) {
    for (let j = 0; j < 246; j++) {
      const fall = clamp(f * 4 - noise(j + 300) * 3),
        absorb = 1 - clamp(s * 1.57 - noise(j + 600) * 0.57)
      if (!fall || !absorb) continue
      const x = (noise(j) - 0.5) * 1.397,
        z = (noise(j + 7) - 0.5) * 0.965,
        d = 0.043 * absorb
      m.shape('pebble', x, 1.011 + 0.514 * (1 - fall * fall), z, d, d, d, cream, 'matte', j)
    }
    m.mark(p === 0 ? 'Raw hide' : s > 0.63 ? 'Preserved hide' : 'Salt crystals', -0.17, 1.022, 0)
  } else if (i === 28) {
    const x = -0.85 + p * 0.856
    for (let j = 0; j < (m.detail ? 862 : 360); j++) {
      const u = (noise(j) - 0.5) * 1.484,
        z = (noise(j + 432) - 0.5) * 0.99,
        d = clamp((x - u) * 5)
      const X = u * (1 - d) + (x + 0.094 * noise(j + 10)) * d,
        y = 1 + 0.041 * noise(j) * d
      m.rod(
        X,
        y,
        z,
        X + 0.057,
        y + 0.091 * noise(j + 3) * (1 - 0.91 * d),
        z + 0.033,
        0.009,
        j % 2 ? dark : '#301d14',
        'matte',
        'twig',
      )
    }
    m.shape('round', x, 1.094, 0, 0.036, 0.214, 1.034, '#a1acaf', 'steel', 0.295)
    m.rod(x - 0.034, 1.197, -0.62, x - 0.034, 1.197, 0.62, 0.079, oak, 'wood')
    for (const k of [-1, 1])
      m.rod(x - 0.033, 1.187, k * 0.401, x - 0.282, 1.316, k * 0.412, 0.061, dark, 'wood')
    m.mark(
      p === 2 ? 'Smooth surface' : p ? 'Scraping edge' : 'Hair on hide',
      p === 2 ? -0.2 : p ? x : 0,
      1.046,
      0.185,
    )
  } else {
    const marking = i === 29 ? s : f,
      cut = i === 30 ? clamp(s / 0.826) : 0
    const x = i === 29 ? 0.737 - 0.563 * f : 0.174
    if (i === 29 || p <= 1) {
      m.beam(x, 1.018, 0, 0.155, 0.052, 1.197, '#f7c16b')
      for (let j = -20; j <= 20; j++) {
        const l = j % 5 ? 0.043 : 0.093
        m.rod(x + 0.07 - l, 1.045, j * 0.028, x + 0.07, 1.045, j * 0.028, 0.006, ink)
      }
    }
    if (marking && !off) m.rod(0.258, 0.998, -0.536, 0.258, 0.998, -0.536 + marking * 1.072, 0.009, ink)
    if (cut && !off) m.rod(0.258, 0.997, -0.536, 0.258, 0.997, -0.536 + cut * 1.072, 0.024, '#361a13')
    const z = -0.536 + 1.072 * (s && i === 30 ? cut : marking)
    if (s && i === 30) {
      if (cut < 1) {
        m.shape('disk', 0.26, 1.101, z, 0.217, 0.025, 0.217, '#aab3ba', 'steel', PI / 2)
        m.rod(0.27, 1.101, z, 0.546, 1.392, z + 0.133, 0.066, dark, 'wood')
        m.oval(0.277, 1.101, z, 0.031, 0.05, 0.05, gold)
      }
    } else if (marking && marking < 1) {
      m.rod(0.393, 1.368, z + 0.166, 0.259, 1.001, z, 0.027, ink, 'matte', 'twig')
      m.rod(0.393, 1.368, z + 0.166, 0.291, 1.089, z + 0.041, 0.049, oak, 'wood')
    }
    if (off) m.mark('Measured strip', 0.556 + off, 1.013, 0)
    else
      m.mark(
        cut ? 'Cut follows line' : marking ? 'Guideline' : 'Straightedge',
        marking ? 0.258 : x,
        1.04,
        marking ? z : 0,
      )
  }
}

function letters(m: Model, i: number, p: number) {
  const writing = i === 31,
    n = writing ? p : 2 - p
  m.shape('round', 0, 1.465, 0, 1.732, 1.092, 0.134, cream, 'linen')
  for (const k of [-1, 1]) {
    m.rod(k * 0.824, 0.977, 0, k * 0.824, 1.985, 0, 0.154, cream, 'linen')
    m.rod(k * 0.824, 0.916, 0, k * 0.824, 2.079, 0, 0.087, wood, 'wood')
    for (const j of [-1, 1])
      m.shape('disk', k * 0.824, 1.478 + j * 0.522, 0, 0.193, 0.042, 0.193, dark, 'wood')
    m.rod(-0.695, 1.484 + k * 0.333, 0.069, 0.698, 1.484 + k * 0.333, 0.069, 0.004, '#b69971')
  }
  // The active tip traverses each stroke. Lift between disconnected strokes.
  const paths = [
    [
      [0.59, 1.195],
      [0.147, 1.807],
    ],
    [
      [0.596, 1.799],
      [0.381, 1.519],
    ],
    [
      [0.178, 1.204],
      [0.31, 1.563],
    ],
    [
      [-0.584, 1.769],
      [-0.17, 1.769],
    ],
    [
      [-0.17, 1.769],
      [-0.17, 1.242],
    ],
    [
      [-0.612, 1.242],
      [-0.1, 1.242],
    ],
  ]
  const active = Math.min(5, Math.floor(n * 3))
  paths.forEach(([[x, y], [X, Y]], j) => {
    const t = clamp(n * 3 - j),
      u = clamp(t / 0.813)
    let A = x + (X - x) * u,
      B = y + (Y - y) * u
    if (u) {
      m.rod(x, y, 0.079, A, B, 0.079, 0.046, ink)
      m.oval(A, B, 0.079, 0.047, 0.047, 0.039, ink)
      m.oval(x, y, 0.079, 0.047, 0.047, 0.039, ink)
    }
    if (j !== active || p === 2) return
    const lift = clamp((t - 0.813) / 0.187),
      Z = 0.098 + 0.142 * Math.sin(PI * lift)
    if (j < 5) {
      A += (paths[j + 1][0][0] - A) * lift
      B += (paths[j + 1][0][1] - B) * lift
    }
    if (writing) {
      m.rod(A, B, Z, A + 0.23, B + 0.306, Z + 0.13, 0.017, ink, 'matte', 'twig')
      m.rod(A + 0.034, B + 0.045, Z + 0.02, A + 0.363, B + 0.49, Z + 0.194, 0.024, oak, 'wood')
      for (let b = 0; b < 22; b++) {
        const d = b * 0.009
        for (const k of [-1, 1])
          m.rod(
            A + 0.161 + d,
            B + 0.214 + d * 1.34,
            Z + 0.09 + d * 0.54,
            A + 0.202 + d + k * 0.064 * Math.sin(b * 0.144),
            B + 0.275 + d * 1.34 - k * 0.041 * Math.sin(b * 0.144),
            Z + 0.11 + d * 0.54,
            0.015,
            b % 3 ? '#345668' : '#508896',
          )
      }
    } else {
      m.shape('round', A, B, Z + 0.03, 0.14, 0.121, 0.092, '#656261', 'cloth', -0.22)
      m.shape('round', A, B, Z + 0.096, 0.166, 0.129, 0.072, oak, 'wood', -0.22)
    }
    m.mark(writing ? (n < 1 ? 'Aleph' : 'Beis') : 'Erasing', A, B, Z)
  })
  if (p === 2) m.mark(writing ? 'Two letters' : 'Space for two letters', 0, 1.502, 0.077)
}
function masonry(m: Model, i: number, p: number) {
  const n = i === 33 ? p : 2 - p
  m.shape('round', 0, 0.069, 0, 2.319, 0.136, 0.772, '#a59070', 'stone')
  for (let j = 0; j < 12; j++) {
    const level = Math.floor(j / 4),
      k = j % 4
    const f = clamp((n <= 1 ? n * 4 : 4 + (n - 1) * 8) - j)
    const slide = f * f * (3 - 2 * f)
    const start = (j % 2 ? 1 : -1) * 1.392
    const x = start + ((k - 1.5) * 0.508 + 0.133 * ((level % 2) - 0.5) - start) * slide
    const y =
      0.177 +
      0.339 * (5 - Math.floor(j / 2)) * (1 - slide) +
      (0.122 + 0.337 * level) * slide +
      0.511 * Math.sin(PI * f)
    const z = -0.48 * (1 - slide)
    m.shape(
      'round',
      x,
      y,
      z,
      0.506,
      0.336,
      0.563,
      j % 3 ? '#d4b491' : '#e2c9a8',
      'linen',
      0,
      (1 - slide) * PI * 0.5,
    )
    if (m.detail)
      for (let b = 0; b < 16; b++)
        m.shape(
          'pebble',
          x + (noise(j * 20 + b) - 0.5) * 0.434,
          y + (noise(j * 14 + b) - 0.5) * 0.244,
          z + 0.278,
          0.026,
          0.012,
          0.008,
          '#a07e64',
        )
    if (f > 0 && f < 1) m.mark(i === 33 ? 'Setting a stone' : 'Lifting a stone', x, y, z + 0.23)
  }
  if (!m.note)
    m.mark(
      n === 2 ? 'Fitted courses' : n === 1 ? 'First course' : 'Foundation',
      -0.236,
      n === 2 ? 0.991 : n === 1 ? 0.304 : 0.111,
      0.291,
    )
}
function hearth(m: Model, i: number, p: number, t: number) {
  const damping = i === 35,
    n = damping ? 2 - p : p
  const fire = clamp((n - 0.28) / 1.72)
  m.shape('disk', 0, 0.043, 0, 1.374, 0.084, 1.374, '#49393a', 'linen')
  for (let j = 0; j < 14; j++) {
    const a = (j * PI) / 7
    m.shape(
      'bud',
      0.684 * Math.sin(a),
      0.127,
      0.684 * Math.cos(a),
      0.31,
      0.235 + 0.084 * noise(j),
      0.318,
      j % 3 ? grey : '#716862',
      'linen',
      j,
    )
  }
  for (let j = 0; j < 76; j++) {
    const r = 0.531 * Math.sqrt(noise(j))
    m.shape(
      'pebble',
      r * Math.sin(j),
      0.13,
      r * Math.cos(j),
      0.128,
      0.116,
      0.128,
      n > noise(j + 51) * 0.771 && j % 3 ? (j % 2 ? '#ff7c19' : '#ec3a0e') : '#302523',
      n > noise(j + 51) * 0.771 && j % 3 ? 'light' : 'matte',
      j,
    )
  }
  for (let j = 0; j < 5; j++) {
    const x = Math.sin(j) * 0.491,
      z = Math.cos(j) * 0.491
    const move = j === 4 && !damping ? 1 - clamp((p - 1) * 2) : 0
    const u = 0.994 * move,
      y = 0.202 + 0.035 * j - 0.267 * move + 0.646 * Math.sin(PI * move)
    m.rod(x + u, y, z, -x + u, y + 0.09, -z, 0.146, damping ? '#3c2f27' : '#b36f43', 'bark')
    for (const k of [-1, 1])
      m.rod(
        k * x + u,
        y + (1 - k) * 0.045,
        k * z,
        k * x * 1.02 + u,
        y + (1 - k) * 0.045,
        k * z * 1.02,
        0.124,
        damping ? '#372f2e' : oak,
      )
  }
  if (!damping && p < 0.89) {
    const near = clamp(p * 3) * (1 - clamp((p - 0.52) * 3))
    const u = -0.65 + 0.51 * near,
      h = 0.73 - 0.434 * near
    m.rod(u, h, 0.14, u - 0.42, h + 0.17, 0.24, 0.036, oak, 'wood')
    m.shape('flame', u, h + 0.081, 0.14, 0.079, 0.178, 0.079, '#ffac22', 'light')
  }
  if (fire > 0)
    for (let j = 0; j < 19; j++) {
      const r = 0.327 * Math.sqrt(j / 19),
        x = r * Math.cos(j * 2.4),
        z = r * Math.sin(j * 2.4)
      const h = (1 - r * 1.4 + Math.sin(t * 7 + j) * 0.112) * fire
      for (let k = 0; k < 2; k++) {
        const H = h * (k ? 0.66 : 1),
          d = (0.122 + 0.091 * fire) * (k ? 0.879 : 1)
        m.shape(
          'flame',
          x,
          0.293 + H * 0.5,
          z + k * 0.057,
          d,
          H,
          d,
          k ? '#ffdc53' : j % 3 ? '#ff7120' : '#e84110',
          'light',
          0.136 * Math.sin(t * 5 + j),
          t + j,
        )
      }
      const u = (t * 0.82 + noise(j)) % 1
      m.oval(x + 0.14 * Math.sin(u * 6 + j), 0.347 + u * fire, z, 0.013, 0.037, 0.012, '#ffbd4d')
    }
  if (damping && p > 0 && p < 1.85) {
    const rise = 0.35 * (1 - clamp(p * 4)) + clamp((p - 1.59) * 4) * 0.7
    m.shape('jug', -0.886, 1.141 + rise, 0, 0.325, 0.354, 0.325, '#a75734', 'glaze', -1.644)
  }
  if (damping && p > 0) {
    for (let j = 0; j < 64; j++) {
      const f = (p * 4 + noise(j)) % 1
      if (p > 0.18 && p < 1.617)
        m.shape(
          'seed',
          -0.547 + (0.643 + 0.36 * Math.sin(j)) * f,
          1.134 - 0.89 * f * f,
          Math.cos(j) * 0.316 * f,
          0.022,
          0.08,
          0.022,
          '#83c3df',
          'glaze',
          0.471,
        )
      if (j % 6 === 0 && p > 1.24) {
        const u = (t * 0.47 + noise(j)) % 1,
          d = 0.126 * u
        m.shape(
          'ball',
          Math.sin(j) * 0.206 + u * 0.141,
          0.426 + 0.642 * u,
          Math.cos(j) * 0.117,
          d,
          d * 1.37,
          d,
          '#97968b',
        )
      }
    }
  }
  if (!damping && p > 1 && p < 1.5)
    m.mark(
      'Fresh fuel',
      0.994 * (3 - 2 * p),
      0.387 - 0.267 * (3 - 2 * p) + 0.646 * Math.sin(PI * (3 - 2 * p)),
      0,
    )
  else
    m.mark(
      n === 0 ? (damping ? 'Charcoal' : 'Kindling') : fire > 0.05 ? 'Flame' : 'Embers',
      0,
      0.353 + 0.514 * fire,
      0.144,
    )
}
function stone(m: Model, p: number) {
  m.shape('round', 0, 1.16, 0, 1.355, 0.489, 0.741, '#c2b6a6', 'linen')
  for (let j = -12; j <= 12; j++)
    m.rod(j * 0.049, 1.39, 0.341, j * 0.049 + 0.026, 1.4, 0.24, 0.007, '#9e927f')
  const s = clamp(p - 1),
    hit = clamp(s / 0.476),
    flight = clamp((s - 0.476) / 0.524)
  const a = (0.166 + 0.791 * clamp(p) ** 2) * (1 - hit * hit) + 0.42 * Math.sin(PI * flight),
    x = 0.493 + 0.408 * flight,
    y = 1.397 + 0.202 * Math.sin(PI * flight) - 0.396 * flight * flight
  m.shape('bud', x, y, 0.117 + 0.207 * flight, 0.239, 0.204, 0.257, '#b6a490', 'linen', flight * 6)
  const X = 0.493 + 0.706 * (Math.cos(a) - 1),
    Y = 1.666 + 0.706 * Math.sin(a) + 0.329 * (1 - clamp(p))
  m.rod(
    -0.215 - 0.156 * Math.cos(a),
    1.666 - 0.156 * Math.sin(a) + 0.329 * (1 - clamp(p)),
    0.117,
    X,
    Y,
    0.117,
    0.072,
    oak,
    'wood',
  )
  m.shape('round', X, Y, 0.117, 0.217, 0.342, 0.234, '#605d60', 'steel', a)
  m.shape(
    'round',
    X + 0.133 * Math.sin(a),
    Y - 0.133 * Math.cos(a),
    0.117,
    0.226,
    0.069,
    0.244,
    '#bcb9ae',
    'steel',
    a,
  )
  if (flight > 0)
    for (let j = 0; j < 13; j++) {
      const t = clamp(flight * 1.44)
      m.shape(
        'pebble',
        0.493 + noise(j) * t * 0.498,
        1.464 + 0.321 * Math.sin(t * PI) * noise(j + 7) - 0.522 * t * t,
        0.117 + 0.476 * t * noise(j + 23),
        0.036,
        0.041,
        0.053,
        '#c2b6a6',
      )
    }
  m.mark(
    flight > 0.58 ? 'Finished edge' : flight ? 'Chip breaks free' : 'Unfinished ridge',
    flight > 0.58 ? 0.49 : x,
    flight > 0.58 ? 1.406 : y + 0.075,
    0.142,
  )
}
function parcel(m: Model, p: number) {
  for (let j = -3; j <= 3; j++) m.beam(-0.512, 1.024, j * 0.157, 0.941, 0.184, 0.152, oak)
  for (const z of [-0.502, 0.502]) m.beam(-0.91, 1.436, z, 0.092, 1.045, 0.091, dark)
  m.shape('board', -0.897, 1.458, 0, 0.07, 0.787, 0.999, cream, 'plaster')
  m.shape('board', -0.499, 1.458, -0.502, 0.796, 0.787, 0.064, cream, 'plaster')
  for (let j = -1; j <= 1; j++) m.beam(-0.49 + j * 0.381, 1.487, -0.453, 0.048, 0.825, 0.065, dark)
  for (let j = -2; j <= 2; j++)
    for (let k = 0; k < 4; k++)
      m.shape(
        'round',
        0.16 + k * 0.235,
        0.972,
        j * 0.243,
        0.232,
        0.11,
        0.237,
        j % 2 ? '#aca091' : '#968e83',
        'linen',
      )
  m.shape('round', 0, 1.052, 0, 0.106, 0.141, 1.165, '#de9537', 'brass')
  m.beam(-0.502, 1.898, -0.386, 0.982, 0.096, 0.347, wood)
  const transfer = clamp((p - 1) / 0.631),
    down = clamp((p - 1.631) / 0.369)
  const x = -0.498 + transfer * 1.056,
    y = 1.266 + 0.344 * clamp(p) - 0.433 * down
  m.shape('round', x, y, 0, 0.358, 0.295, 0.342, '#22799b', 'cloth')
  for (const k of [-1, 1])
    m.shape('round', x, y, 0, k === 1 ? 0.363 : 0.019, 0.303, k === 1 ? 0.019 : 0.349, cream)
  for (const k of [-1, 1])
    m.shape('hoop', x + 0.043 * k, y + 0.185, 0, 0.106, 0.052, 0.325, cream, 'matte', k * 0.456)
  m.mark(
    p === 0
      ? 'Reshus hayachid'
      : p <= 1
        ? 'Akirah · lifting'
        : down
          ? 'Hanachah · setting down'
          : 'Crossing the threshold',
    x,
    y,
    0.174,
  )
}
function finishing(m: Model, i: number, p: number, t: number) {
  if (i <= 32) letters(m, i, p)
  else if (i <= 34) masonry(m, i, p)
  else if (i <= 36) hearth(m, i, p, t)
  else if (i === 37) stone(m, p)
  else parcel(m, p)
}
export function drawStation(group: T.Group, i: number, p: number, time: number, detail = false) {
  const m = new Model(detail)
  if (i < 4) crop(m, i, p)
  else if (i === 11) textile(m, i, p)
  else {
    if ((i < 24 || i > 26) && (i < 33 || i > 36)) table(m)
    if (i <= 10) bread(m, i, p)
    else if (i <= 23) textile(m, i, p)
    else if (i <= 30) hides(m, i, p)
    else finishing(m, i, p, time)
  }
  m.bake(group, true, true)
  return m
}

export function workshop(scene: T.Scene) {
  const stations = lessons.map(({ x, z, face, i }) => {
    const group = new T.Group()
    scene.add(group)
    group.position.set(x, 0, z)
    group.rotation.y = (face * PI) / 2
    solid(x, z, 1.55, 2.2, i < 4 ? 0.24 : i === 11 ? 1.4 : 1.75)
    return { group, current: 0, goal: 0 }
  })
  function draw(i: number, p: number, t: number) {
    drawStation(stations[i].group, i, p, t)
  }
  lessons.forEach((l) => draw(l.i, 0, 0))
  function stage(i: number, value: number, immediate = false) {
    const item = stations[i]
    if (!value || (item.current === 2 && value === 1) || (item.goal === 2 && value === 1)) {
      item.current = 0
      draw(i, 0, 0)
    }
    item.goal = value
    if (immediate) {
      item.current = value
      draw(i, value, 0)
    }
  }
  function tick(dt: number, time: number, pos: T.Vector3) {
    for (let i = 0; i < stations.length; i++) {
      const item = stations[i]
      if (item.goal !== item.current) {
        item.current = Math.min(item.goal, item.current + dt * (i === 25 ? 0.67 : 0.75))
        draw(i, item.current, time)
      } else if ((i === 35 || i === 36) && item.group.position.distanceTo(pos) < 14)
        draw(i, item.current, time)
    }
  }
  return { stage, tick }
}
