import { Model, noise, type Point } from './model'
import { clamp } from './actors'
import { Color } from 'three'
const cream = '#fff2d5',
  straw = '#ce9335',
  honey = '#ffbf51',
  dark = '#653519',
  oak = '#d9955c',
  water = '#62bbdc',
  pi = Math.PI
const smooth = (p: number) => clamp(p) ** 2 * (3 - 2 * clamp(p))
const mix = (a: number, b: number, p: number) => a + (b - a) * p
const lerp = (a: string, b: string, f: number) => '#' + new Color(a).lerp(new Color(b), f).getHexString()
function dish(m: Model, x: number, y: number, z: number, d: number, h: number, c = '#a34623') {
  m.shape('bowl', x, y, z, d, h, d, c, 'glaze')
  m.shape('hoop', x, y + h, z, d, d, h * 1.54, '#ffcf89', 'glaze', 0, 0, pi / 2)
  m.shape('hoop', x, y + h * 0.77, z, d * 0.962, d * 0.962, h * 1.24, cream, 'glaze', 0, 0, pi / 2)
}
function kernel(m: Model, x: number, y: number, z: number, j: number, size = 1) {
  const a = j * 7
  m.shape(
    'wheatberry',
    x,
    y,
    z,
    0.039 * size,
    0.084 * size,
    0.038 * size,
    j % 3 ? honey : '#d88625',
    'matte',
    0,
    a,
    pi / 2,
  )
}
// Stem coordinates rotate with the ear as it falls. Chaff stays on the rachis after threshing.
function wheat(m: Model, x: number, y: number, z: number, h: number, a: number, yaw = 0) {
  const point = (l: number, w = 0): Point => [
    x + (l * Math.sin(a) + w * Math.cos(a)) * Math.cos(yaw),
    y + l * Math.cos(a) - w * Math.sin(a),
    z - (l * Math.sin(a) + w * Math.cos(a)) * Math.sin(yaw),
  ]
  m.rod(x, y, z, ...point(h), 0.022, straw)
  for (const k of [-1, 1]) {
    m.shape(
      'blade',
      ...point(0.43 * h, k * 0.046),
      0.054,
      0.39 * h,
      0.03,
      '#b38526',
      'matte',
      -a - k * 0.24,
      yaw,
    )
    for (let n = 0; n < 5; n++) {
      const t = h - 0.21 + 0.045 * n
      m.shape(
        'wheatberry',
        ...point(t, k * 0.022),
        0.038,
        0.087,
        0.046,
        k === 1 ? honey : '#e5a139',
        'matte',
        -a - k * 0.436,
        yaw,
      )
      if (m.detail) m.rod(...point(t, k * 0.025), ...point(t + 0.122, k * 0.061), 0.004, '#f8d08b')
    }
  }
}
export function crop(m: Model, i: number, p: number) {
  const f = clamp(p),
    s = clamp(p - 1)
  if (i === 1) {
    m.shape('board', 0, 0.032, 0, 2.24, 0.064, 1.74, '#835031', 'soil')
    for (const k of [-1, 1]) m.shape('board', 0, 0.07, k * 0.523, 2.24, 0.14, 0.694, '#e7ba96', 'soil')
  } else m.shape('round', 0, 0.07, 0, 2.24, 0.14, 1.74, '#e7ba96', 'soil')
  for (const z of [-0.887, 0.887]) m.beam(0, 0.094, z, 2.32, 0.192, 0.067, oak)
  for (const x of [-1.122, 1.122]) m.beam(x, 0.094, 0, 0.063, 0.192, 1.85, oak)
  for (let j = 0; j < (m.detail ? 420 : 136); j++) {
    const x = noise(j) * 2.14 - 1.07,
      z = noise(j + 600) * 1.63 - 0.815,
      sz = 0.03 + noise(j + 453) * 0.086
    if (i === 1 && Math.abs(z) < 0.176 && x < p - 1) continue
    if (
      i === 0 &&
      Math.hypot(x - Math.round(x / 0.379) * 0.379, z - Math.round(z / 0.388) * 0.388) < 0.123
    )
      continue
    m.shape('pebble', x, 0.142, z, sz, 0.063, sz, j % 3 ? '#65422a' : '#412a1d', 'matte', x, z)
  }
  if (i === 0) {
    const start: Point = [-0.775, 0.345, -0.56]
    dish(m, -0.775, 0.157, -0.56, 0.469, 0.167)

    for (let j = 1; j < 15; j++) {
      const x = ((j % 5) - 2) * 0.379,
        z = (Math.floor(j / 5) - 1) * 0.388
      const fall = smooth((f - j * 0.051) * 4.34),
        cover = smooth(s * 4.3 - j * 0.073),
        grow = smooth((s - 0.45) * 2 - noise(j) * 0.12)
      const u = mix(start[0] + 0.14 * Math.cos(j * 2.4), x, fall),
        v = mix(start[1], 0.18, fall) + 1.78 * fall * (1 - fall) - 0.03 * cover,
        w = mix(start[2] + 0.119 * Math.sin(j * 2.4), z, fall)
      m.oval(x, 0.142, z, 0.235, 0.018, 0.204, '#372013')
      kernel(m, u, v, w, j, 1.94)
      if (j === 7)
        m.mark(
          p > 1.49 ? 'Later · green shoots' : p > 1 ? 'Covering soil' : 'Wheat seed',
          u,
          p > 1.49 ? 0.39 : p > 1 ? 0.226 : v,
          w,
        )

      // Loose earth rolls into each depression from its two banks.
      for (let n = 0; n < 10; n++) {
        const k = n % 2 ? 1 : -1,
          t = smooth(cover * 1.35 - noise(j * 10 + n) * 0.35)
        m.shape(
          'bud',
          x + (Math.floor(n / 2) - 2) * 0.05,
          0.157 + 0.043 * t + 0.064 * Math.sin(pi * t),
          z + k * mix(0.131 + 0.025 * noise(n + j), 0.031, t),
          0.104,
          0.079 + 0.041 * noise(n),
          0.117,
          n % 3 ? '#76462a' : '#59351f',
          'matte',
          t * k,
          n,
        )
      }
      if (grow) {
        const h = grow * (0.27 + 0.12 * noise(50 + j))
        m.rod(x, 0.196, z, x, 0.217 + h, z, 0.022, '#579128', 'matte', 'twig')
        for (const k of [-1, 1]) {
          const a = j * 2.4 + k * 1.32,
            dx = h * Math.sin(a),
            dz = h * Math.cos(a)
          m.curve(
            [
              [x, 0.21 + h * 0.18, z],
              [x + dx * 0.19, 0.21 + h * 0.59, z + dz * 0.19],
              [x + dx * 0.42, 0.21 + h * 0.69, z + dz * 0.42],
            ],
            0.036 * grow,
            '#61992b',
            'matte',
            6,
          )
          m.shape(
            'blade',
            x + dx * 0.4,
            0.21 + h * 0.65,
            z + dz * 0.4,
            0.088 * grow,
            h * 0.64,
            0.031 * grow,
            k > 0 ? '#92ca32' : '#62ad26',
            'matte',
            0,
            a,
            1.02,
          )
        }
      }
    }
  } else if (i === 1) {
    const x = p - 1
    for (let j = 0; j < 42; j++) {
      const u = (j - 20.5) * 0.053,
        loose = smooth((x - u + 0.1) / 0.24)
      if (loose < 1) m.shape('board', u, 0.098 - 0.08 * loose, 0, 0.054, 0.084, 0.354, '#644027')
      if (!loose) continue
      for (const k of [-1, 1]) {
        for (let n = 0; n < 3; n++) {
          const q = 6 * j + 3 * k + n,
            size = 0.071 + 0.086 * noise(q)
          m.shape(
            'bud',
            u + 0.04 * noise(q + 21),
            0.108 + loose * (0.052 + 0.078 * noise(q + 64)) + (0.088 + 0.058 * n) * Math.sin(pi * loose),
            k * (0.042 + loose * (0.116 + 0.066 * n + 0.056 * noise(q + 12))),
            size,
            size * 1.2,
            size * 1.34,
            n === 0 ? '#60351f' : j % 3 ? '#855033' : '#714024',
            'matte',
            k * loose * 3,
            q,
          )
        }
      }
    }
    // A V-shaped share divides and lifts the soil as it advances.
    for (const k of [-1, 1]) {
      m.shape(
        'round',
        x - 0.044,
        0.202,
        k * 0.092,
        0.286,
        0.217,
        0.034,
        '#bccbd0',
        'steel',
        0,
        k * 0.74,
        -k * 0.29,
      )
      m.rod(x + 0.064, 0.091, 0, x - 0.148, 0.12, k * 0.214, 0.034, '#e1e2d7', 'steel')
    }
    m.rod(x, 0.168, 0, x + 0.32, 0.914, 0.31, 0.08, oak, 'wood')
    m.rod(x + 0.32, 0.914, 0.14, x + 0.32, 0.914, 0.48, 0.097, dark, 'wood', 'grip')
    m.mark(p > 1 ? 'Open furrow' : 'Soil breaking', p > 1 ? -0.33 : x, 0.071, 0)
  } else if (i === 2) {
    for (let j = 0; j < 20; j++) {
      const u = ((j % 10) - 4.5) * 0.182,
        z = j < 10 ? 0.217 : -0.224,
        x = u + noise(j) * 0.066
      const row = Math.floor(j / 10)
      const cut = smooth((p - row - (x + 0.96) / 2.32) / 0.19)
      m.rod(x, 0.14, z, x, 0.293, z, 0.031, straw)
      if (cut) m.oval(x, 0.294, z, 0.036, 0.012, 0.036, cream)
      // Bend from the cut, then fall away from the rooted stump.
      const yaw = (row ? -1 : 1) * (0.56 + noise(j + 42) * 0.136) * cut
      wheat(
        m,
        x + Math.max(0, -x - 0.19) * 0.77 * cut ** 3,
        0.292 - 0.087 * cut ** 3,
        z + (row ? -1 : 1) * 0.061 * cut,
        0.68 + 0.095 * noise(j + 15),
        -0.046 - 1.525 * cut,
        yaw,
      )
    }
    const x = (p > 1 ? p - 1 : p) * 2.32 - 1,
      z = p > 1 ? -0.224 : 0.217
    m.curve(
      [
        [x - 0.26, 0.29, z + 0.27],
        [x, 0.29, z + 0.15],
        [x + 0.04, 0.29, z],
        [x, 0.29, z - 0.163],
        [x - 0.14, 0.29, z - 0.22],
      ],
      0.068,
      '#e4eff2',
      'steel',
    )
    m.rod(x - 0.26, 0.291, z + 0.27, x - 0.63, 0.34, z + 0.336, 0.1, oak, 'wood', 'grip')
    m.mark(p > 1.7 ? 'Rooted stubble' : 'Cutting point', p > 1.7 ? 0.46 : x, 0.293, z)
  } else {
    for (let j = 0; j < 20; j++) {
      const z = (j - 9.5) * 0.078
      const gather = smooth((f - (0.76 - Math.abs(z)) * 0.52) / 0.62)
      const twist = j * 2.4,
        r = 0.15 * Math.sqrt((j + 1) / 20)
      const angle = mix((noise(j + 18) - 0.5) * 0.31, 0.185 * Math.sin(twist), gather)
      const height = mix(0.207, 0.354 + r * Math.cos(twist), gather)
      const waist = mix(z, r * Math.sin(twist), gather)
      const length = 1.38 + noise(j) * 0.145
      const base = mix(-0.98 + noise(j) * 0.46, -0.75 + 0.114 * noise(j), gather)
      const join = 0.105
      // Stems bow in under tension while the heads and cut ends fan out.
      const neck = waist * (1 - 0.35 * smooth(s * 2))
      m.curve(
        [
          [base, height, waist + (gather - 0.52) * Math.sin(angle)],
          [-0.12, height - (height - 0.354) * 0.35 * smooth(s * 2), neck],
          [join, height, waist],
        ],
        0.024,
        straw,
        'matte',
        8,
      )
      wheat(m, join, height, waist, length - (join - base), pi / 2, -angle)
    }
    if (s) {
      const radius = 0.18 - 0.063 * smooth(s * 2)
      const turns = 3 * s
      const rope = Array.from({ length: 81 }, (_, n): Point => {
        const t = n / 80,
          a = t * turns * 2 * pi
        return [-0.19 + 0.145 * t * s, 0.354 + radius * Math.cos(a), radius * Math.sin(a)]
      })
      m.stroke(rope, 0.032, cream)
      const [x, y, z] = rope[80]
      m.rod(x, y, z, x + 0.18 - 0.09 * s, y + 0.094, z + 0.15 * (1 - s), 0.032, cream)
    }
    m.mark(p > 1 ? 'Binding twine' : 'Cut stalks', p > 1 ? -0.108 : 0.56, 0.496, 0.08)
  }
}
// Four enlarged wheat heads. Every kernel starts inside a pair of husks.
// Each impact frees one section. Loose grain and chaff land together.
function thresh(m: Model, p: number) {
  m.shape('round', 0, 0.931, 0, 2.06, 0.028, 1.19, '#25464b', 'cloth')
  const beat = Math.min(3, Math.floor(2 * p)),
    phase = 2 * p - beat
  const center = (i: number) => -0.35 + i * 0.126
  const impact = smooth(phase / 0.35) * (1 - smooth((phase - 0.35) / 0.52))
  const x =
    center(beat) - 0.17 * (1 - impact) + (beat < 3 ? 0.126 : -0.63) * smooth((phase - 0.65) / 0.35)
  const y = 1.54 - 0.439 * impact
  // A narrow crossbar hits the same part of each head.
  m.rod(x, y, -0.49, x, y, 0.49, 0.131, oak, 'wood')
  m.rod(x, y, -0.434, x - 0.47, y + 0.246, -0.63, 0.088, dark, 'wood', 'grip')
  for (const side of [-1, 1])
    for (let n = 0; n < 3; n++)
      m.shape('hoop', x, y, side * (0.418 + n * 0.018), 0.12, 0.12, 0.45, '#62321c')
  for (let row = 0; row < 4; row++) {
    const recoil = clamp((phase - 0.35) * 3)
    const z = (row - 1.5) * 0.246 + Math.sin(2 * pi * recoil) * 0.018 * (row % 2 ? 1 : -1)
    m.rod(-0.966, 0.969, z, 0.125, 0.969, z, 0.024, straw)
    for (const k of [-1, 1]) {
      m.rod(-0.836, 0.97, z, -0.51, 0.973, z + k * 0.081, 0.031, straw, 'matte', 'twig')
      for (let col = 0; col < 4; col++) {
        const j = row * 8 + col * 2 + (k + 1) / 2
        const u = center(col),
          v = z + k * 0.047
        const release = 2 * p - col - 0.35
        const t = clamp(release / (0.48 + noise(j) * 0.15))
        const destX = 0.29 + 0.162 * col + 0.082 * noise(j)
        const destZ = (row - 1.5) * 0.246 + k * 0.047 + 0.055 * (noise(j + 42) - 0.5)
        const flight = clamp(t / 0.8),
          bounce = clamp((t - 0.8) / 0.2)
        const X = mix(u, destX, t),
          Y =
            mix(1.01, 0.98, flight) +
            (0.8 + 0.41 * noise(j + 26)) * flight * (1 - flight) +
            0.038 * Math.sin(pi * bounce),
          Z = mix(v, destZ, t)
        const a = k * 1.025 + t * (1.8 + noise(j) * 5)
        m.shape('wheatberry', X, Y, Z, 0.076, 0.124, 0.073, '#f49a1d', 'matte', 0, a, pi / 2)
        // One papery half stays open on the stalk, the other breaks off.
        const open = smooth(release * 6)
        m.shape(
          'hull',
          u - 0.014,
          0.994 - 0.03 * open,
          v - k * 0.023,
          0.082,
          0.163,
          0.026,
          '#d8af61',
          'matte',
          0,
          k * (1.17 - 0.54 * open),
          pi / 2,
        )
        m.rod(u - 0.057, 0.973, z, u + 0.122, 0.981, z + k * (0.09 + 0.026 * open), 0.009, '#e5bd69')
        const f = clamp(release / (0.59 + 0.055 * noise(j + 12)))
        const hx = mix(u, destX - 0.067, f),
          hz = mix(v + k * 0.029, destZ - k * 0.044, f)
        m.shape(
          'hull',
          hx,
          1.017 - 0.058 * f + 0.173 * Math.sin(f * pi),
          hz,
          0.072,
          0.166,
          0.024,
          '#fff0ac',
          'matte',
          0,
          k * 0.97 + j * f,
          pi / 2 + f * 2 * pi,
        )
        if (row === 2 && k === 1 && col === beat) {
          if (p === 2) m.mark('Loose kernels and husks', destX, 0.98, destZ)
          else if (t > 0) m.mark('Released kernel', X, Y, Z)
          else if (p === 0) m.mark('Kernel in its husk', center(3), 1.036, v)
          else m.mark('Threshing stick', x, y, v)
        }
      }
    }
  }
}
function sort(m: Model, i: number, p: number) {
  const select = i === 6,
    x = -0.381,
    s = clamp(p - 1)
  // A quick upward snap launches both materials, then the bowl drops to catch the grain.
  const lift = select ? 0 : 0.21 * smooth((p - 0.23) / 0.37) * (1 - smooth((p - 0.6) / 0.45))
  dish(m, x, 0.918 + lift, 0, 1.157, 0.22, '#165667')
  if (!select)
    for (const side of [-1, 1])
      m.curve(
        [
          [x + side * 0.52, 1.1 + lift, -0.165],
          [x + side * 0.679, 1.158 + lift, 0],
          [x + side * 0.52, 1.1 + lift, 0.165],
        ],
        0.048,
        oak,
        'wood',
        10,
      )
  if (select) dish(m, 0.659, 0.918, 0, 0.66, 0.149)
  else m.shape('round', 0.678, 0.925, 0, 0.8, 0.015, 1.02, '#25464b', 'cloth')
  const throwTime = clamp((p - 0.56) / 1.28)
  for (let j = 0; j < (m.detail ? 192 : 88); j++) {
    const r = Math.sqrt(noise(j)) * 0.426,
      a = j * 2.4,
      light = !select && j % 3 === 0
    // Chaff stays aloft while the denser kernels have already fallen back.
    const t = select ? 0 : clamp((p - 0.54 - 0.112 * noise(j + 530)) / (light ? 1.22 : 0.76))
    const drift = light ? smooth((t - 0.19) / 0.81) : 0
    const X = x + Math.sin(a) * r * (1 - 0.33 * drift) + 1.06 * drift + 0.059 * Math.sin(t * pi),
      Z = Math.cos(a) * r + (light ? 0.048 * Math.sin(t * 4 * pi + j) * Math.sin(pi * t) : 0)
    const y = 1.108 + 0.067 * (1 - r * 2) + 0.031 * noise(j + 18)
    const Y =
      mix(y + lift, light ? 0.948 : y, t * t) +
      4 * t * (1 - t) * ((light ? 0.56 : 0.384) + noise(j + 77) * 0.18)
    if (light) {
      const flutter = Math.sin(j + 13 * t) * Math.sin(pi * t)
      m.shape(
        'hull',
        X,
        Y,
        Z,
        0.073,
        0.17,
        0.018,
        '#fff0ac',
        'matte',
        0,
        j + t * 6,
        pi / 2 + 1.14 * flutter,
      )
    } else kernel(m, X, Y, Z, j, 1.32)
  }
  if (!select) {
    // Short streaks make the direction of the breeze visible during the toss.
    if (throwTime > 0 && throwTime < 1) {
      for (let j = 0; j < 3; j++) {
        const t = (throwTime * 1.6 + j / 3) % 1
        const x0 = -0.94 + 1.62 * t,
          y = 1.61 + 0.116 * j
        m.curve(
          [
            [x0 - 0.2, y, -0.22],
            [x0, y + 0.04, -0.22],
            [x0 + 0.35, y, -0.22],
          ],
          0.017 * Math.sin(pi * t),
          '#adedef',
          'light',
          12,
        )
      }
    }
    m.mark(
      p < 0.56
        ? 'Grain & chaff'
        : p < 1
          ? 'Tossed mixture'
          : p < 1.65
            ? 'Wind carries chaff'
            : 'Separated husks',
      x + 1.06 * smooth((throwTime - 0.23) / 0.77),
      1.14 + lift + 0.595 * Math.sin(pi * throwTime) - 0.192 * throwTime ** 2,
      0.054,
    )
    return
  }
  const active = p < 1 ? 0 : s < 0.5 ? 1 : 2
  for (let j = 0; j < 3; j++) {
    const t = clamp(j === 0 ? p : s * 2 - j + 1),
      travel = smooth((t - 0.24) / 0.46),
      arc = Math.sin(pi * travel)
    const X = mix(x + (j - 1) * 0.23, 0.657 + (j - 1) * 0.155, travel),
      Z = mix(0.154 * (j % 2 ? 1 : -1), j === 1 ? 0.103 : -0.062, travel)
    const drop = clamp((t - 0.745) / 0.138)
    const held = mix(1.204, 1.316, travel) + 0.293 * arc
    const Y = mix(held, 1.027, drop ** 2) + 0.026 * Math.sin(pi * clamp((t - 0.883) / 0.087))
    m.shape('stoneChip', X, Y, Z, 0.183, 0.144, 0.163, '#303745', 'linen', j + drop * 1.7, j)
    if (j !== active) continue
    if (p === 2) {
      m.mark('Stones set aside', 0.657, 1.09, 0)
      continue
    }
    // Fingers close before the lift and let go above the receiving dish.
    const back = smooth((t - 0.81) / 0.19)
    const open = 1 - smooth((t - 0.13) / 0.11) + smooth((t - 0.7) / 0.065)
    const h =
      mix(held + 0.018 + 0.25 * (1 - smooth(t / 0.16)), j === 2 ? 1.875 : 1.472, back) +
      0.15 * Math.sin(pi * back)
    const palmX = mix(X, j === 2 ? 0.92 : x + j * 0.23, back)
    const palmZ = mix(Z, 0.154 * ((j + 1) % 2 ? 1 : -1), back)
    m.oval(palmX + 0.035, h + 0.243, palmZ - 0.101, 0.309, 0.238, 0.228, '#d9986c', -0.23)
    m.rod(
      palmX + 0.04,
      h + 0.277,
      palmZ - 0.11,
      palmX + 0.093,
      h + 0.44,
      palmZ - 0.297,
      0.211,
      '#da9769',
    )
    m.rod(
      palmX + 0.087,
      h + 0.406,
      palmZ - 0.261,
      palmX + 0.172,
      h + 0.55,
      palmZ - 0.481,
      0.253,
      '#23607a',
      'cloth',
    )
    for (const k of [-1, 1]) {
      const v = palmX + k * (0.112 + 0.064 * open)
      const b = palmX + k * (0.137 + 0.041 * open)
      const nail = k === 1
      m.rod(v, h, palmZ, b, h + 0.111, palmZ + 0.008, 0.083, '#da9769')
      m.oval(b, h + 0.111, palmZ + 0.008, 0.089, 0.104, 0.086, '#da9769')
      m.rod(b, h + 0.111, palmZ + 0.008, palmX + 0.092 * k, h + 0.242, palmZ - 0.053, 0.093, '#da9769')
      m.oval(v, h, palmZ, 0.081, 0.109, 0.089, '#e4a172', -0.29 * k)
      m.oval(
        v + 0.029 * k,
        h + 0.003,
        palmZ + 0.029,
        nail ? 0.041 : 0.046,
        0.062,
        0.012,
        '#f2be9e',
        -0.33 * k,
        0.699 * k,
      )
    }
    for (let n = 0; n < 3; n++) {
      const u = palmX + 0.083 + n * 0.052
      m.oval(u, h + 0.149 + n * 0.014, palmZ - 0.133, 0.07, 0.204 - n * 0.021, 0.084, '#d99261', -0.32)
      m.oval(u - 0.027, h + 0.083 + n * 0.02, palmZ - 0.088, 0.076, 0.092, 0.111, '#d99261')
    }
    m.mark(travel === 0 ? 'Stone among grain' : drop < 1 ? 'Picked by hand' : 'Stone set aside', X, Y, Z)
  }
}
// A hand mill with an exposed grinding surface. Pass one cracks each kernel,
// pass two crushes those same fragments into a fine layer of meal.
function mill(m: Model, p: number) {
  m.shape('ashlar', 0, 1.002, 0, 2.03, 0.17, 1.128, '#484950', 'linen')
  const x = -0.804 + 1.608 * (p <= 1 ? smooth(p) : 1 - smooth(p - 1))
  const h = 1.284,
    radius = 0.187,
    turn = -x / radius
  m.rod(x, h, -0.514, x, h, 0.514, radius * 2, '#928776', 'linen', 'roller')
  for (const k of [-1, 1]) {
    m.rod(x, h, k * 0.49, x, h, k * 0.704, 0.107, oak, 'wood', 'grip')
    m.rod(x, h, k * 0.66, x, h, k * 0.718, 0.113, dark, 'wood')
  }
  for (let j = 0; j < 16; j++) {
    const a = turn + (j * pi) / 8,
      u = x + radius * Math.cos(a),
      v = h + radius * Math.sin(a)
    m.rod(u, v, -0.51, u, v, 0.51, 0.011, '#514c42')
    m.rod(x, h, 0.517, u, v, 0.517, 0.008, '#5c5145')
  }
  // Scatter kernels in an oval bed. The roller compresses each one before fragments spread.
  for (let j = 0; j < 94; j++) {
    const a = j * 2.4,
      r = Math.sqrt((j + 0.5) / 94)
    const u = 0.684 * r * Math.cos(a) + 0.025 * (noise(j) - 0.5)
    const v = 0.421 * r * Math.sin(a) + 0.028 * (noise(j + 43) - 0.5)
    const crack = p >= 1 ? 1 : smooth((x - u + 0.116) / 0.13)
    const grind = p <= 1 ? 0 : smooth((u - x + 0.09) / 0.18)
    if (crack < 1) kernel(m, u, 1.115 - 0.027 * crack, v, j, 1.55 * (1 - crack))
    if (crack && grind < 1) {
      for (let k = 0; k < 4; k++) {
        const angle = j * 4 + k * 2.4,
          distance = (0.023 + 0.047 * noise(4 * j + k)) * crack
        const scale = crack * (1 - grind)
        m.shape(
          'pebble',
          u + distance * Math.cos(angle),
          1.104 + 0.02 * Math.sin(pi * crack),
          v + distance * Math.sin(angle),
          0.064 * scale,
          0.046 * scale,
          0.055 * scale,
          k === 0 ? '#b96726' : '#f7ce82',
          'matte',
          angle,
        )
      }
    }
    if (grind) {
      m.shape(
        'ball',
        u,
        1.088,
        v,
        (0.225 + 0.07 * noise(j)) * grind,
        (0.073 + 0.076 * (1 - r) + 0.034 * noise(j)) * grind,
        0.219 * grind,
        cream,
        'linen',
      )
      for (let k = 0; k < 4; k++) {
        const angle = j + 2.4 * k
        m.oval(
          u + 0.137 * Math.cos(angle),
          1.094,
          v + 0.136 * Math.sin(angle),
          0.022 * grind,
          0.017 * grind,
          0.018 * grind,
          '#ffe7b3',
        )
      }
    }
  }
  if (!p) m.mark('Whole kernel', 0.056, 1.14, 0)
  else if (p <= 1) m.mark('Cracked grain', Math.max(-0.62, x - 0.22), 1.127, 0.1)
  else m.mark('Fine flour', Math.min(0.62, x + 0.22), 1.13, 0.1)
}
function sieve(m: Model, p: number) {
  m.shape('round', 0, 0.93, 0, 1.39, 0.024, 1.18, '#173c45', 'cloth')
  const s = clamp(p - 1),
    x = 0.138 * Math.sin(s * 10 * pi),
    y = 1.145 + 0.499 * smooth(p) + 0.042 * Math.sin(s * 10 * pi) ** 2
  m.shape('ring', x, y, 0, 1.151, 0.202, 1.151, oak, 'wood')
  for (const k of [-1, 1]) {
    m.shape('ring', x, y + 0.072 * k, 0, 1.162, 0.025, 1.162, '#69482f', 'steel')
    for (let j = -8; j <= 8; j++) {
      const u = j * 0.064,
        v = Math.sqrt(0.535 ** 2 - u ** 2)
      if (k === 1) m.rod(x + u, y - 0.086, -v, x + u, y - 0.086, v, 0.011, '#49362a', 'steel')
      else m.rod(x - v, y - 0.09, u, x + v, y - 0.09, u, 0.011, '#49362a', 'steel')
    }
  }
  // The bran bounces and skids over the wires as the flour drains away.
  const remaining = 1 - smooth(s)
  for (let j = 0; j < 39; j++) {
    const a = j * 2.4 + s * (0.29 + noise(j)),
      r = Math.sqrt(noise(j)) * 0.433
    const hop = Math.abs(Math.sin(10 * pi * s + j)) * Math.sin(pi * s)
    m.shape(
      'hull',
      x + r * Math.sin(a) - x * 0.32,
      y - 0.065 + 0.126 * remaining * (1 - r * r * 1.42) + 0.062 * hop,
      r * Math.cos(a),
      0.096,
      0.127,
      0.031,
      j % 3 ? '#983c0c' : '#bd661f',
      'matte',
      0,
      a + hop,
      pi / 2 + 0.55 * hop,
    )
  }
  if (remaining)
    m.shape(
      'ball',
      x,
      y - 0.084 + 0.064 * remaining,
      0,
      1.028 * remaining ** 0.12,
      0.128 * remaining,
      1.028 * remaining ** 0.12,
      cream,
      'linen',
    )
  // Start each stream in an actual opening and inherit the sideways velocity at release.
  for (let j = 0; j < (m.detail ? 820 : 330); j++) {
    const start = noise(j) * 0.78,
      f = (s - start) / 0.22
    if (f <= 0 || f >= 1) continue
    const u = (Math.floor(noise(j + 345) * 14) - 6.5) * 0.064
    const v = (Math.floor(noise(j + 76) * 14) - 6.5) * 0.064
    if (Math.hypot(u, v) > 0.454) continue
    const dx = 0.138 * Math.sin(10 * pi * start) + 0.106 * f * Math.cos(10 * pi * start)
    const top = 1.554 + 0.042 * Math.sin(10 * pi * start) ** 2
    m.shape(
      'pebble',
      u + dx,
      mix(top, 0.955 + 0.176 * s * (1 - 2 * Math.hypot(u, v)), f * f),
      v,
      0.028,
      0.044,
      0.028,
      cream,
    )
  }
  const caught = smooth((s - 0.16) / 0.84)
  if (caught) {
    m.shape(
      'ball',
      0,
      0.94,
      0,
      1.076 * caught ** 0.3,
      0.387 * caught,
      0.962 * caught ** 0.3,
      cream,
      'linen',
    )
    for (let j = 0; j < 90; j++) {
      const a = j * 2.4,
        r = (0.39 + 0.166 * noise(j)) * caught ** 0.3
      m.oval(1.12 * r * Math.sin(a), 0.95, r * Math.cos(a), 0.043, 0.034, 0.038, cream)
    }
  }
  m.mark(
    s === 1 ? 'Bran stays above' : s ? 'Fine flour falls' : 'Sieve mesh',
    x,
    s === 1 ? y - 0.012 : s ? 1.333 : y - 0.084,
    s === 0 ? 0.5 : 0.135,
  )
}
function knead(m: Model, p: number) {
  const f = clamp(p),
    s = clamp(p - 1),
    mixing = smooth(s)
  dish(m, 0, 0.917, 0, 1.251, 0.324, '#146075')
  const tilt = 1.89 * Math.sin(pi * f)
  const x = -0.59 + 0.337 * Math.sin(pi * f),
    y = 1.837 - 0.139 * Math.sin(pi * f)
  if (f < 1) {
    const jug = (height: number, side = 0): Point => [
      x - height * Math.sin(tilt) + side * Math.cos(tilt),
      y - height * Math.cos(tilt) - side * Math.sin(tilt),
      0,
    ]
    m.shape('pitcher', ...jug(0.179), 0.324, 0.358, 0.324, '#be6036', 'glaze', -tilt)
    m.curve(
      [jug(0.061, -0.065), jug(0.079, -0.202), jug(0.206, -0.237), jug(0.239, -0.126)],
      0.039,
      '#be6036',
      'glaze',
    )
    m.shape('disk', ...jug(0.016), 0.153, 0.009, 0.153, water, 'glaze', -tilt)
    if (f > 0.225 && f < 0.775) {
      const lip = jug(0, 0.084)
      m.curve(
        [lip, [lip[0] + 0.133, lip[1] - 0.098, 0], [-0.048, 1.241, 0]],
        0.064 * Math.sin(((f - 0.225) * pi) / 0.55),
        water,
        'glaze',
      )
    }
  }
  const phase = pi * 6 * s,
    press = (1 - Math.cos(phase)) / 2
  const wet = smooth((f - 0.225) / 0.55) * (1 - smooth(s / 0.62))
  // A well in loose flour holds the water. Each sweep pulls another sector inward.
  const radius = 0.389 - 0.251 * mixing
  const u = radius * Math.cos(phase),
    v = radius * Math.sin(phase)
  m.oval(
    0,
    1.132,
    0,
    1.038 - 0.33 * mixing,
    0.172,
    1.038 - 0.33 * mixing,
    lerp(cream, '#efb76d', mixing),
  )
  if (wet)
    m.shape(
      'ball',
      -0.026,
      1.222 + 0.031 * wet,
      0,
      0.625 * Math.sqrt(wet),
      0.076,
      0.574 * Math.sqrt(wet),
      water,
      'glaze',
    )
  for (let j = 0; j < 108; j++) {
    const angle = j * 2.4
    const drag = smooth((phase - (angle % (2 * pi)) - 0.78 * noise(j)) / 10.7)
    const a = angle + drag * 2.43
    const r = (0.311 + 0.146 * noise(j + 18)) * (1 - 0.77 * drag)
    const size = 0.128 + 0.089 * noise(j)
    m.shape(
      'bud',
      r * Math.cos(a),
      1.225 + 0.034 * noise(j + 13) - 0.102 * drag,
      r * Math.sin(a),
      size,
      0.131,
      size,
      lerp(cream, '#edb567', smooth(drag * 2)),
    )
    if (drag < 0.65)
      m.shape(
        'pebble',
        1.103 * r * Math.cos(a),
        1.284 - 0.088 * drag,
        1.103 * r * Math.sin(a),
        0.051,
        0.059,
        0.046,
        cream,
      )
  }
  if (s) {
    const mass = smooth(s / 0.81),
      fold = Math.sin(pi * s) * press
    const color = lerp('#f7deb0', '#eab56f', mass)
    m.shape(
      'dough',
      -u * 0.22 * fold,
      1.184 + 0.03 * mass,
      0,
      0.765 * mass + 0.099 * fold,
      (0.427 - 0.093 * fold) * mass,
      0.708 * mass,
      color,
      'linen',
    )
    // The spoon lifts the trailing edge and presses it back into the dough.
    const flap = Math.sin(pi * s) ** 0.6
    m.oval(
      0.69 * u,
      1.198 + 0.109 * mass + 0.106 * fold,
      0.69 * v,
      0.352 * flap,
      0.205 * flap,
      0.549 * flap,
      color,
      0.51 * press,
      -phase,
    )
  }
  if (s > 0 && s < 1) {
    const h = 1.333 + 0.109 * mixing - 0.093 * press + 0.303 * smooth((s - 0.87) / 0.13)
    m.rod(u, h, v, u + 0.243, h + 0.49, v - 0.132, 0.063, oak, 'wood')
    m.shape('spoon', u, h, v, 0.218, 0.297, 0.073, oak, 'wood', -0.473, -phase)
  }
  m.mark(
    p < 0.225
      ? 'Dry flour'
      : p <= 1
        ? 'Water in the flour'
        : s < 0.83
          ? 'Folding dough'
          : 'One mass of dough',
    s > 0 && s < 0.83 ? u * 0.69 : 0,
    p < 0.225 ? 1.301 : p <= 1 ? 1.278 : 1.412,
    p < 0.225 ? 0.39 : s < 0.83 ? v * 0.69 : 0,
  )
}
function bake(m: Model, p: number) {
  const f = smooth(p),
    s = smooth(p - 1)
  m.shape('round', 0, 1.014, -0.106, 1.866, 0.195, 1.141, '#a5623d', 'linen')
  m.shape('round', 0, 1.369, -0.523, 1.687, 0.746, 0.154, '#351d16')
  for (let j = 0; j < 13; j++) {
    const a = ((j + 0.5) * pi) / 13
    m.shape(
      'ashlar',
      0.737 * Math.cos(a),
      1.098 + 0.737 * Math.sin(a),
      -0.096,
      0.262,
      0.175,
      1.079,
      j % 2 ? '#ad522e' : '#c9693f',
      'linen',
      a,
    )
  }
  const heat = Math.sin(pi * smooth((p - 0.78) / 1.01))
  for (const side of [-1, 1]) {
    for (let j = 0; j < 7; j++) {
      const x = side * (0.514 + 0.022 * noise(j)),
        z = -0.352 + j * 0.116
      m.shape('bud', x, 1.145, z, 0.133, 0.092, 0.141, j % 2 ? '#ff6716' : '#d33a0a', 'light')
      const h = 0.133 + (0.076 + heat * 0.209) * (0.55 + 0.45 * Math.sin(41 * p + j * 4 + side))
      m.shape('tongue', x, 1.164 + h / 2, z, 0.116, h, 0.117, '#ff8116', 'light', side * 0.096)
      m.shape(
        'tongue',
        x - side * 0.029,
        1.159 + h * 0.32,
        z + 0.014,
        0.074,
        h * 0.68,
        0.086,
        '#ffe486',
        'light',
      )
    }
  }
  // Leave the dough on the hearth, then slide the peel back under the baked loaf.
  const out = smooth((p - 1.71) / 0.29)
  const z = 0.79 - 0.844 * f + 0.76 * out
  const withdraw = smooth((p - 1) / 0.195) * (1 - smooth((p - 1.515) / 0.195))
  const boardZ = z + 1.021 * withdraw
  const boardY = 1.14 - 0.034 * withdraw
  m.beam(0, boardY, boardZ, 0.846, 0.049, 0.702, oak)
  m.rod(0, boardY, boardZ + 0.274, 0, boardY, boardZ + 1.067, 0.072, dark, 'wood')
  const rise = smooth((p - 1) / 0.626),
    brown = smooth((p - 1.235) / 0.537)
  const h = 0.151 + 0.251 * rise,
    width = 0.731 + 0.092 * rise,
    depth = 0.53 + 0.089 * rise
  const base = 1.1645 - 0.051 * withdraw,
    y = base + 0.36 * h
  const crust = lerp(lerp(cream, '#f9b34d', rise), '#ac440f', brown)
  m.shape('loaf', 0, y, z, width, h, depth, crust, 'linen')
  m.mark(
    out > 0 ? 'Baked loaf' : brown > 0.15 ? 'Browning crust' : rise > 0 ? 'Dough rising' : 'Soft dough',
    0,
    y + 0.5 * h,
    z,
  )
}
export function bread(m: Model, i: number, p: number) {
  if (i === 4) thresh(m, p)
  else if (i <= 6) sort(m, i, p)
  else if (i === 7) mill(m, p)
  else if (i === 8) sieve(m, p)
  else if (i === 9) knead(m, p)
  else bake(m, p)
}
