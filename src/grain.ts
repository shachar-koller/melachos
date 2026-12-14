import { hand, motion } from './actions'
import { Model, noise, type Point } from './model'
import { yarn } from './cords'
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
const lerp = (a: string, b: string, f: number) =>
  '#' + new Color(a).lerp(new Color(b), f).getHexString()
function dish(m: Model, x: number, y: number, z: number, d: number, h: number, c = '#a34623') {
  m.shape('bowlFoot', x, y + 0.045 * h, z, 0.514 * d, 0.09 * h, 0.514 * d, c, 'glaze')
  m.shape('grainBowl', x, y, z, d, h, d, c, 'glaze')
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
    ['#e69a35', '#f6b951', '#e6952e', '#ffca64'][j % 4],
    'matte',
    (noise(j) - 0.5) * 0.4,
    a,
    -pi / 2 + 0.38 * (noise(35 + j) - 0.5),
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
    // Flag leaves wrap the stalk, while alternating rows of kernels sit
    // at a slight angle to the stem and taper towards the awns.
    m.shape(
      'shoot',
      ...point(h * (0.28 + k * 0.093)),
      0.224,
      h * 0.411,
      k * 0.107 + 0.146,
      k > 0 ? '#c69424' : '#c0801f',
      'matte',
      -a - k * 0.198,
      yaw,
    )
    for (let n = 0; n < 5; n++) {
      const t = h - 0.213 + 0.043 * n + k * 0.007
      m.shape(
        'wheatberry',
        ...point(t, k * 0.022),
        0.047 - 0.003 * n,
        0.089 - 0.003 * n,
        0.049 - 0.002 * n,
        n === 4 ? '#ffe18a' : k === 1 ? honey : '#e5a139',
        'matte',
        -a - k * 0.436,
        yaw,
      )
      if (m.detail || n === 4)
        m.rod(
          ...point(t, k * 0.025),
          ...point(t + 0.132 - n * 0.006, k * (0.072 - n * 0.006)),
          0.0034,
          '#ffe19c',
          'matte',
          'twig',
        )
    }
  }
}
export function crop(m: Model, i: number, p: number) {
  const f = clamp(p),
    s = clamp(p - 1)
  if (i === 1) {
    m.shape('board', 0, 0.032, 0, 2.24, 0.064, 1.74, '#835031', 'soil')
    for (const k of [-1, 1])
      m.shape('board', 0, 0.07, k * 0.523, 2.24, 0.14, 0.694, '#e7ba96', 'soil')
  } else m.shape('round', 0, 0.07, 0, 2.24, 0.14, 1.74, '#e7ba96', 'soil')
  for (const z of [-0.887, 0.887])
    m.shape('plank', 0, 0.094, z, 2.32, 0.192, 0.067, '#f1bd82', 'wood')
  for (const x of [-1.122, 1.122]) m.beam(x, 0.094, 0, 0.063, 0.192, 1.85, oak)
  for (const a of [-1, 1])
    for (const b of [-1, 1]) {
      const x = a * 1.123,
        z = b * 0.887
      m.shape('timber', x, 0.1, z, 0.094, 0.203, 0.097, '#593726', 'wood')
      m.shape('timber', x, 0.196, z, 0.108, 0.024, 0.107, '#a46a36', 'brass')
      m.shape('disk', x, 0.211, z, 0.045, 0.011, 0.045, '#ffcd73', 'brass')
      for (const h of [0.057, 0.146]) {
        m.shape('timber', x - 0.072 * a, h, z + 0.047 * b, 0.217, 0.032, 0.01, '#68472e', 'steel')
        m.oval(x - 0.139 * a, h, z + 0.053 * b, 0.016, 0.016, 0.014, '#deab54')
      }
    }
  for (let j = 0; j < (m.detail ? 570 : 136); j++) {
    const x = noise(j) * 2.14 - 1.07,
      z = noise(j + 600) * 1.63 - 0.815,
      sz = 0.017 + noise(j + 453) ** 2 * 0.078
    if (i === 1 && Math.abs(z) < 0.176 && x < p - 1) continue
    if (
      i === 0 &&
      Math.hypot(x - Math.round(x / 0.379) * 0.379, z - Math.round(z / 0.388) * 0.388) < 0.123
    )
      continue
    m.shape(
      'pebble',
      x,
      0.141,
      z,
      sz,
      sz * 0.63,
      sz * 0.89,
      ['#775338', '#533322', '#614029', '#473023'][j % 4],
      'mineral',
      x,
      z,
    )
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
      const radius = 0.149 * Math.sqrt((14 - j) / 13)
      const u = mix(start[0] + radius * Math.cos(j * 2.4), x, fall),
        v = mix(start[1] - 0.004 * j, 0.18, fall) + 1.78 * fall * (1 - fall) - 0.083 * cover,
        w = mix(start[2] + radius * Math.sin(j * 2.4), z, fall)
      m.shape('ball', x, 0.141, z, 0.21, 0.014, 0.192, '#382216', 'mineral')
      if (cover < 1) kernel(m, u, v, w, j, 1.77)
      if (j === 7)
        m.mark(
          p > 1.49 ? 'Later · green shoots' : p > 1 ? 'Covering soil' : 'Wheat seed',
          u,
          p > 1.49 ? 0.39 : p > 1 ? 0.226 : v,
          w,
        )

      // The banks fall over the grain, leaving a low mound at the root.
      for (let n = 0; n < 16; n++) {
        const q = 17 * j + n,
          a = n * 2.4 + noise(q + 31) * 0.73
        const t = smooth(cover * 1.35 - noise(q) * 0.35)
        const r = mix(0.102 + 0.066 * noise(q + 107), 0.082 * Math.sqrt(n / 16), t)
        const size = 0.043 + 0.077 * noise(q + 77)
        m.shape(
          'stoneChip',
          x + r * Math.sin(a),
          0.13 + 0.031 * t + 0.04 * Math.sin(pi * t),
          z + r * Math.cos(a),
          size,
          0.044 + 0.045 * noise(q + 154),
          size * 0.88,
          ['#825335', '#653f28', '#74462a', '#57341e'][q % 4],
          'mineral',
          0.29 * t,
          a,
          0.26 * noise(q),
        )
      }
      if (grow) {
        const h = grow * (0.291 + 0.11 * noise(50 + j))
        m.rod(x, 0.168, z, x, 0.188 + 0.36 * h, z, 0.026 * grow, '#61842a', 'matte', 'twig')
        const azimuth = j * 2.4
        for (let n = 0; n < 4; n++) {
          const angle = azimuth + n * 2.43 + noise(j + n) * 0.36
          const length = h * (0.62 + n * 0.148)
          m.shape(
            'shoot',
            x,
            0.184 + h * 0.039 * n,
            z,
            grow * (0.334 - 0.04 * n),
            length,
            h * (0.72 - 0.145 * n),
            ['#4d8c27', '#72ac28', '#8fc02e', '#b0d445'][n],
            'matte',
            0,
            angle,
            (3 - n) * 0.112,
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
            0.108 +
              loose * (0.052 + 0.078 * noise(q + 64)) +
              (0.088 + 0.058 * n) * Math.sin(pi * loose),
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
    m.shape('ploughShare', x, 0, 0, 1, 1, 1, '#a8bac1', 'steel')
    m.rod(x, 0.138, 0, x + 0.061, 0.31, 0.059, 0.122, '#69553b', 'brass', 'gateHinge')
    m.rod(x, 0.168, 0, x + 0.32, 0.914, 0.31, 0.08, oak, 'wood')
    m.rod(x + 0.32, 0.914, 0.14, x + 0.32, 0.914, 0.48, 0.097, dark, 'wood', 'grip')
    m.mark(p > 1 ? 'Open furrow' : 'Soil breaking', p > 1 ? -0.33 : x, 0.071, 0)
  } else if (i === 2) {
    const [x, y, z] = motion('sickle', p)
    // Both cuts travel right to left. The inner edge is x=0 at the belly
    // of the hook. The outer spine never triggers a cut.
    for (let group = 0; group < 2; group++) {
      for (let j = 0; j < 8; j++) {
        const u = 0.765 - 0.913 * group - 0.072 * j
        const v = 0.048 + (noise(j + 12) - 0.5) * 0.132
        const offset = 0.015 * (1 - Math.cos(15 * (v - z)))
        const cut = group === 1 && p > 1.8 ? 1 : smooth((u - x + offset) / 0.168)
        m.rod(u, 0.143, v, u, 0.3, v, 0.027, straw)
        if (cut) m.oval(u, 0.301, v, 0.031, 0.01, 0.031, cream)
        // Heads fan away from the standing crop, leaving the cut face visible.
        wheat(
          m,
          u - 0.022 * cut,
          0.3 - 0.093 * cut ** 2,
          v - 0.061 * cut,
          0.662 + 0.081 * noise(j + group * 8),
          (noise(j + 86) - 0.5) * 0.213 * (1 - cut) - (pi / 2) * cut,
          -1.04 -
            0.25 * noise(j + 30) -
            0.78 * (1 - group) +
            1.54 * (1 - cut) * (noise(j + 52) - 0.5),
        )
      }
    }
    m.shape('sickle', x, y, z, 1, 1, 1, '#c5d5e1', 'steel', 0, 0, pi / 2)
    m.curve(
      [
        [x - 0.196, y + 0.011, z - 0.249],
        [x - 0.082, y + 0.011, z - 0.183],
        [x - 0.018, y + 0.011, z - 0.091],
        [x, y + 0.011, z],
        [x - 0.006, y + 0.011, z + 0.074],
        [x - 0.036, y + 0.011, z + 0.146],
        [x - 0.112, y + 0.011, z + 0.217],
        [x - 0.225, y + 0.011, z + 0.255],
      ],
      0.009,
      '#f1f6fc',
      'steel',
    )
    m.rod(x - 0.19, y, z + 0.28, x - 0.521, y, z + 0.28, 0.076, oak, 'wood', 'grip')
    m.rod(x - 0.189, y, z + 0.28, x - 0.254, y, z + 0.28, 0.08, '#d69b54', 'brass', 'gateHinge')
    hand(m, [x - 0.379, y, z + 0.28], 0.93, pi, 'grip', undefined, [
      x - 0.598,
      y + 0.167,
      z + 0.766,
    ])
    if (p === 0) m.mark('Growing wheat', 0.406, 0.56, 0.048)
    else if ((p > 0.78 && p < 1.16) || p > 1.78)
      m.mark('Rooted stubble', p > 1.78 ? -0.44 : 0.47, 0.3, 0.058)
    else m.mark('Inside cutting edge', x, y + 0.012, z)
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
      yarn(m, rope, 0.032, cream)
      const [x, y, z] = rope[80]
      m.rod(x, y, z, x + 0.18 - 0.09 * s, y + 0.094, z + 0.15 * (1 - s), 0.032, cream)
    }
    m.mark(p > 1 ? 'Binding twine' : 'Cut stalks', p > 1 ? -0.108 : 0.56, 0.496, 0.08)
  }
}
// Two enlarged wheat heads. Every kernel starts inside a pair of husks.
// Each impact frees one ear. Loose grain and chaff land together.
function thresh(m: Model, p: number) {
  m.shape('round', 0, 0.931, 0, 2.06, 0.028, 1.19, '#173f48', 'cloth')
  const [x, y, z] = motion('paddle', p)
  m.shape('paddle', x, y, z, 1, 1, 1, '#b16632', 'wood')
  for (const side of [-0.184, 0.376])
    m.shape('round', x + side, y, z, 0.025, 0.149, 0.21, '#663218', 'leather')
  hand(m, [x - 0.43, y, z], 0.98, 0, 'grip')
  for (let row = 0; row < 2; row++) {
    const release = p - row - 0.39
    const recoil = clamp(release / 0.24)
    const base = (row ? 1 : -1) * 0.234 + 0.018 * Math.sin(2 * pi * recoil)
    m.rod(-0.943, 0.969, base, 0.398, 0.969, base, 0.029, straw)
    for (const k of [-1, 1]) {
      m.shape(
        'blade',
        -0.626,
        0.966,
        base + k * 0.06,
        0.069,
        0.402,
        0.025,
        '#b48935',
        'matte',
        -pi / 2,
        k * -0.31,
        0,
      )
      for (let j = 0; j < 6; j++) {
        const id = row * 12 + 2 * j + (k + 1) / 2
        const u = -0.148 + j * 0.091,
          v = base + k * 0.043
        const t = clamp((release - 0.075) / (0.26 + noise(id) * 0.182))
        const open = smooth(release / 0.135)
        // The paired husks enclose each kernel until the paddle makes contact.
        // Leave the lower half and its awn on the ear as a visible empty socket.
        const angle = -k * 0.702
        m.shape(
          'hull',
          u,
          0.983 - 0.018 * open,
          v + k * 0.054 * open,
          0.089,
          0.15,
          0.044,
          '#daae53',
          'matte',
          0,
          angle - 0.314 * k * open,
          pi / 2,
        )
        m.rod(
          u - 0.046,
          0.973,
          base,
          u + 0.164,
          0.974,
          v + k * (0.084 + 0.06 * open),
          0.006,
          '#f7d289',
        )
        const travel = 1 - (1 - t) ** 1.65
        const X = mix(u, 0.455 + j * 0.075 + 0.089 * noise(id + 46), travel)
        const Z = mix(
          v,
          (row ? 1 : -1) * (0.268 + 0.28 * (noise(id + 21) - 0.5)) + k * 0.081,
          travel,
        )
        const Y = mix(1.011, 0.976, t) + 0.095 * Math.abs(Math.sin(2 * pi * t)) * (1 - t)
        m.shape(
          'wheatberry',
          X,
          Y,
          Z,
          0.072,
          0.123,
          0.066,
          '#f39a16',
          'matte',
          0,
          angle + t * (2 + id),
          pi / 2,
        )
        const drift = smooth((release - 0.075) / (0.362 + 0.12 * noise(id + 14)))
        m.shape(
          'hull',
          mix(u - 0.014, 0.297 + 0.516 * noise(id + 84), drift),
          1.037 - 0.071 * drift + 0.097 * Math.sin(pi * drift),
          mix(v + k * 0.017, (row ? 1 : -1) * (0.074 + 0.424 * noise(id + 3)), drift),
          0.069,
          0.143,
          0.038,
          '#ffe4a2',
          'matte',
          0,
          angle + id * drift,
          pi / 2 + 2 * pi * drift,
        )
        if (row === (p <= 1 ? 0 : 1) && j === 3 && k === 1) {
          if (p === 2) m.mark('Loose grain and chaff', X, Y, Z)
          else if (t > 0) m.mark('Kernel knocked free', X, Y, Z)
          else if (p <= 0.2) m.mark('Grain inside the husk', u, 1.04, 0.277)
          else m.mark('Wooden beater', x, y + 0.077, z)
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
  const fingers = motion('pick', p)
  for (let j = 0; j < 3; j++) {
    const t = clamp(j === 0 ? p : s * 2 - j + 1)
    const drop = clamp((t - 0.74) / 0.16)
    const [u, h, v] = motion(
      'pick',
      (j === 0 ? 0 : 1 + (j - 1) * 0.5) + (j === 0 ? 1 : 0.5) * Math.max(0.22, Math.min(0.74, t)),
    )
    const y = mix(h, 1.002, drop ** 2) + 0.016 * Math.sin(pi * clamp((t - 0.9) / 0.08))
    m.shape('stoneChip', u, y, v, 0.113, 0.113, 0.12, '#42434d', 'mineral', j + drop * 1.7, j)
    if (j !== active) continue
    const open = 1 - smooth((t - 0.14) / 0.08) + smooth((t - 0.71) / 0.06)
    hand(m, fingers, 1.53, -0.46, 0.043 + 0.025 * open)
    m.mark(
      p === 2
        ? 'Stones set aside'
        : t <= 0.22
          ? 'Stone among grain'
          : drop < 1
            ? 'Picked by hand'
            : 'Stone set aside',
      u,
      y,
      v,
    )
  }
}
// A hand mill with an exposed grinding surface. Pass one cracks each kernel,
// pass two crushes those same fragments into a fine layer of meal.
function mill(m: Model, p: number) {
  m.shape('ashlar', 0, 1.002, 0, 2.03, 0.17, 1.128, '#484950', 'mineral')
  const x = -0.804 + 1.608 * (p <= 1 ? smooth(p) : 1 - smooth(p - 1))
  const h = 1.284,
    radius = 0.187,
    turn = -x / radius
  m.shape('millstone', x, h, 0, radius * 2, radius * 2, 1.028, '#a89886', 'mineral', turn)
  for (const k of [-1, 1]) {
    m.rod(x, h, k * 0.49, x, h, k * 0.704, 0.107, oak, 'wood', 'grip')
    m.rod(x, h, k * 0.66, x, h, k * 0.718, 0.113, dark, 'wood')
  }
  for (let j = 0; j < 16; j++) {
    const a = turn + (j * pi) / 8,
      u = x + radius * Math.cos(a),
      v = h + radius * Math.sin(a)
    m.rod(u, v, -0.48, u, v, 0.48, 0.005, '#746656')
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
  const s = clamp(p - 1),
    shake = clamp(s / 0.8)
  const [x, y, z] = motion('flourSieve', p)
  const floor = 0.659
  m.shape('round', 0, floor - 0.012, 0, 1.46, 0.024, 1.18, '#173c45', 'cloth')
  m.shape('flourSieve', x, y, z, 1, 1, 1, oak, 'wood', pi / 2)
  for (const k of [-1, 1]) {
    m.shape('ring', x, y + 0.048 * k, z, 0.945, 0.02, 0.945, '#774324', 'wood')
    m.rod(x + 0.444 * k, y, z, x + 0.704 * k, y, z, 0.067, dark, 'wood', 'grip')
    hand(m, [x + 0.594 * k, y, z], 0.85, 0, 'grip')
    for (let j = -7; j <= 7; j++) {
      const u = j * 0.055,
        v = Math.sqrt(0.429 ** 2 - u * u)
      if (k === 1)
        m.rod(x + u, y - 0.063, z - v, x + u, y - 0.063, z + v, 0.009, '#514234', 'steel')
      else m.rod(x - v, y - 0.067, z + u, x + v, y - 0.067, z + u, 0.009, '#514234', 'steel')
    }
  }
  const remaining = 1 - smooth(shake)
  for (let j = 0; j < 32; j++) {
    const a = j * 2.4 + shake * (0.29 + noise(j)),
      r = Math.sqrt(noise(j)) * 0.347
    const hop = Math.abs(Math.sin(8 * pi * shake + j)) * Math.sin(pi * shake)
    m.shape(
      'hull',
      x * 0.74 + r * Math.sin(a),
      y - 0.047 + 0.09 * remaining * (1 - r * r * 2) + 0.047 * hop,
      z + r * Math.cos(a),
      0.086,
      0.116,
      0.031,
      j % 3 ? '#8d370d' : '#be6828',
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
      y - 0.062 + 0.046 * remaining,
      z,
      0.827 * remaining ** 0.12,
      0.092 * remaining,
      0.827 * remaining ** 0.12,
      cream,
      'linen',
    )
  // Each stream originates between two wires at the instant of release.
  for (let j = 0; j < (m.detail ? 790 : 330); j++) {
    const start = noise(j) * 0.654,
      f = (s - start) / 0.183
    if (f <= 0 || f >= 1) continue
    const u = (Math.floor(noise(j + 345) * 12) - 5.5) * 0.055
    const v = (Math.floor(noise(j + 76) * 12) - 5.5) * 0.055
    if (Math.hypot(u, v) > 0.354) continue
    const [dx, top] = motion('flourSieve', 1 + start)
    const drift = (motion('flourSieve', 1.01 + start)[0] - dx) * 2 * f
    m.shape(
      'pebble',
      u + dx + drift,
      mix(top - 0.067, floor + 0.128 * s * (1 - 2 * Math.hypot(u, v)), f * f),
      v,
      0.024,
      0.034,
      0.024,
      cream,
    )
  }
  const caught = smooth((s - 0.115) / 0.718)
  if (caught) {
    m.shape(
      'ball',
      0,
      floor,
      0,
      0.954 * caught ** 0.3,
      0.277 * caught,
      0.821 * caught ** 0.3,
      cream,
      'linen',
    )
    for (let j = 0; j < 90; j++) {
      const a = j * 2.4,
        r = (0.33 + 0.15 * noise(j)) * caught ** 0.3
      m.oval(1.12 * r * Math.sin(a), floor + 0.009, r * Math.cos(a), 0.036, 0.028, 0.033, cream)
    }
  }
  if (!s) m.mark('Bran in flour', x, y + 0.033, z + 0.186)
  else if (s < 0.82) m.mark('Fine flour falls', x, 0.872, 0.189)
  else m.mark('Bran stays above', x, y - 0.026, z + 0.135)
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
    m.rod(u, h, v, u + 0.243, h + 0.49, v - 0.132, 0.075, oak, 'wood', 'mixingHandle')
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
  m.shape('hearthSlab', 0, 1.014, -0.106, 1.866, 0.195, 1.141, '#be8155', 'mineral')
  m.shape('hearthSlab', 0, 0.964, -0.106, 1.88, 0.035, 1.155, '#733e29', 'mineral')
  m.shape('ovenBack', 0, 1.098, -0.523, 1, 1, 1, '#321b18', 'linen')
  for (let j = 0; j < 13; j++) {
    const a = ((j + 0.5) * pi) / 13
    const courses = m.detail ? 3 : 1
    for (let k = 0; k < courses; k++) {
      const key = j === 6 && k === 0
      const center = 0.443 - ((k + 0.5) * 1.078) / courses
      m.shape(
        'archBrick',
        0,
        1.098,
        center + (key ? 0.017 : 0),
        1,
        1,
        0.994 / courses,
        key ? '#dfac72' : ['#be603e', '#9f452d', '#d17349', '#b65432'][(j + k) % 4],
        'mineral',
        a,
      )
    }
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
  m.shape('peel', 0, boardY, boardZ, 1, 1, 1, oak, 'wood', 0, 0, pi / 2)
  m.rod(0, boardY, boardZ + 0.355, 0, boardY, boardZ + 1.067, 0.079, dark, 'wood', 'peelHandle')
  const rise = smooth((p - 1) / 0.626),
    brown = smooth((p - 1.235) / 0.537)
  const h = 0.151 + 0.251 * rise,
    width = 0.731 + 0.092 * rise,
    depth = 0.53 + 0.089 * rise
  const base = 1.1645 - 0.051 * withdraw,
    y = base + 0.36 * h
  const crust = lerp(lerp(cream, '#f9b34d', rise), '#c36116', brown)
  m.shape('loaf', 0, y, z, width, h, depth, crust, 'mineral')
  m.mark(
    out > 0
      ? 'Baked loaf'
      : brown > 0.15
        ? 'Browning crust'
        : rise > 0
          ? 'Dough rising'
          : 'Soft dough',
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
