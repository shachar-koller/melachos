import { flankPoint, hideRest } from './deer'
import { Model, noise } from './model'
const umber = '#5a3830',
  black = '#281f1b',
  cream = '#f1e4cc'
export const clamp = (v: number) => Math.max(0, Math.min(1, v))
export function animal(m: Model, deer: boolean, pose = 0, shorn = 0, peel = 0, breath = 0) {
  const oval = m.oval.bind(m),
    rod = m.rod.bind(m)
  const coat = deer ? '#ad572b' : '#b98a65'
  const down = clamp(pose),
    still = clamp(pose - 1)
  const y = (deer ? 0.92 : 0.69) - (deer ? 0.58 : 0.39) * down
  const dark = deer ? '#673a20' : umber
  if (m.detail) {
    const w = deer ? 2.77 : 2.28
    m.shape('round', 0, -0.055, deer ? 0.27 : 0.17, w, 0.105, deer ? 2.64 : 1.78, '#71462d', 'wood')
    m.shape(
      'round',
      0,
      -0.013,
      deer ? 0.27 : 0.17,
      w - 0.036,
      0.033,
      deer ? 2.6 : 1.74,
      '#ffffff',
      'pasture',
    )
    // Keep the grass on the outer edges, clear of the fleece and hide.
    for (let j = 0; j < 24; j++) {
      const side = j % 2 ? 1 : -1
      const x = side * (w / 2 - 0.079 - 0.124 * noise(j))
      const z = (deer ? 2.32 : 1.49) * (noise(j + 121) - 0.5) + (deer ? 0.27 : 0.17)
      for (let k = 0; k < 5; k++)
        m.shape(
          'shoot',
          x,
          0.002,
          z,
          0.084,
          0.054 + 0.083 * noise(j * 7 + k),
          0.095,
          k % 2 ? '#7f9a33' : '#a3ad40',
          'matte',
          0,
          k * 2.4 + j,
          0.19,
        )
      if (j % 4 < 2)
        m.shape(
          'stoneChip',
          x - 0.072 * side,
          0.011,
          z + 0.054,
          0.087,
          0.057,
          0.079,
          '#948569',
          'mineral',
          j,
          0.28 * j,
        )
    }
  }
  // Offset the far feet so the weight is distributed over all four legs.
  // As the body settles, the knees fold out and the hind hocks tuck under.
  for (const k of [-1, 1])
    for (const r of [-1, 1]) {
      const front = k === 1,
        x = k * 0.407,
        z = r * 0.143
      const stride = r * k * (deer ? 0.054 : 0.036) * (1 - down)
      const joint = x + (front ? 0.018 : -0.098) + 0.208 * k * down + stride * 0.38
      const ankle = x + (front ? 0.006 : -0.043) + 0.187 * down + stride
      const knee = y * (front ? 0.48 : 0.46)
      const leg = deer ? '#99512e' : '#9e7152'
      const sock = deer ? '#6c3824' : '#674838'
      const pastern = 0.165 - 0.054 * down
      const upper = front ? 0.211 : 0.262
      rod(x, y + 0.115, z * 0.76, joint, knee, z, upper, coat, 'linen', 'haunch')
      oval(joint, knee, z, 0.085, 0.107, 0.086, leg)
      rod(joint, knee + 0.016, z, ankle, pastern, z, 0.083, leg, 'matte', 'pastern')
      oval(ankle, pastern, z, 0.076, 0.083, 0.071, sock)
      rod(ankle, pastern, z, ankle + 0.022, 0.073, z, 0.074, sock)
      for (const toe of [-1, 1])
        m.shape(
          'hoof',
          ankle + 0.039,
          0.051,
          z + 0.021 * toe,
          0.117,
          0.091,
          0.042,
          black,
          'matte',
          -0.093,
          -toe * 0.043,
        )
    }
  if (deer) {
    const rise = breath * 0.085
    m.shape(
      'deerBody',
      0,
      y + rise * 0.225,
      0,
      1,
      1 + rise,
      1 + rise,
      peel ? '#c8ae8d' : '#ffffff',
      peel ? 'linen' : 'pelt',
    )
    m.shape('seed', -0.664, y + 0.118, 0, 0.117, 0.254, 0.143, '#f7dfac', 'linen', 0.59)
    m.shape('seed', -0.65, y + 0.151, 0, 0.082, 0.228, 0.13, '#703718', 'linen', 0.65)
  } else {
    oval(-0.657, y + 0.116, -0.01, 0.135, 0.265, 0.125, cream, -0.57)
    m.shape('flank', 0, y, 0, 1, 1, 1, coat, 'linen')
  }
  if (peel > 0) {
    m.skin = (u, v) => {
      const { x, angle } = hideRest(u, v)
      const across = 2 * u - 1
      const open = clamp((peel - v * 1.31) / 0.69)
      const lift = open * open * (3 - 2 * open)
      const settle = clamp((peel - 1.24) / 0.76)
      const [, height, depth] = flankPoint(x, angle, 0.009)
      const arc = Math.sin(lift * Math.PI)
      return [
        x * (1 + 0.12 * lift) - 0.154 * lift,
        (y + height) * (1 - lift) +
          lift * (0.035 + (0.29 + 0.052 * Math.cos(across * 4)) * (1 - settle)) +
          arc * 0.39,
        depth * (1 - lift) + lift * (1.225 - 0.79 * v) + arc * 0.09,
      ]
    }
    for (const end of [0, 1]) {
      const edge: [number, number, number][] = []
      const side: [number, number, number][] = []
      for (let j = 0; j <= 40; j++) {
        edge.push(m.skin(j / 40, end))
        side.push(m.skin(end, j / 40))
      }
      m.stroke(edge, end ? 0.017 : 0.034, '#ffe1ae')
      m.stroke(side, 0.016, '#efc289')
    }
    m.mark(peel === 2 ? 'Detached hide' : 'Lifting hide', ...m.skin(0.45, 0))
  }
  if (!deer) {
    // Collect the clipped fleece beside the sheep, clear of its feet.
    m.shape('round', -0.25, 0.019, 0.59, 1.12, 0.038, 0.46, '#235365', 'cloth')
    for (let j = 0; j < 292; j++) {
      const a = j * 2.4,
        t = -1 + (2 * j) / 292,
        s = Math.sqrt(1 - t * t)
      const h = Math.sin(a) * s
      // Each clipping leaves the moving cutting edge, then lands in the pile.
      const at = (h > 0.38 ? 0 : 1) + (t + 1) * 0.454
      const f = clamp((shorn - at) / 0.09)
      const size = (0.131 + noise(j) * 0.087) * (1 - f * 0.52)
      const x = 0.623 * t * (1 - f) + (0.74 * noise(j + 9) - 0.62) * f
      const z = 0.275 * Math.cos(a) * s * (1 - f) + (0.48 + 0.23 * noise(j + 2)) * f
      const cy =
        (y + 0.055 + 0.293 * h) * (1 - f) +
        (0.092 + 0.12 * noise(j + 8)) * f +
        0.19 * Math.sin(Math.PI * f)
      m.shape(
        'woolLock',
        x,
        cy,
        z,
        size,
        size * 0.95,
        size,
        j % 4 ? '#f4ebd5' : '#e6d9ba',
        'linen',
        a + 1.2 * (noise(j + 21) - 0.5),
        0.7 * Math.sin(j * 3.7),
      )
    }
  }
  const X = 0.593 + down * 0.168 + still * 0.05,
    Y = y + (deer ? 0.627 : 0.373) - down * 0.29 - still * 0.29
  rod(0.344, y - 0.041, 0, X - 0.014, Y + 0.016, 0, 0.409, coat, 'linen', 'neck')
  if (!deer) oval(0.426, y + 0.093, 0, 0.405, 0.496, 0.39, coat, -0.23)
  m.shape(deer ? 'doe' : 'ewe', X, Y, 0, 1, 1, 1, coat, 'linen')
  if (!deer)
    for (let j = 0; j < 16; j++) {
      const a = j * 2.4,
        r = 0.108 * Math.sqrt(j / 16)
      m.shape(
        'woolLock',
        X - 0.055 + r * Math.sin(a),
        Y + 0.193 - (0.044 * r) / 0.108,
        r * Math.cos(a),
        0.124,
        0.103,
        0.103,
        cream,
        'linen',
        a,
      )
    }
  const nose = X + (deer ? 0.321 : 0.28)
  m.shape('ball', nose, Y - 0.1, 0, 0.087, 0.071, 0.147, '#291c1a', 'eye', -0.33)
  for (const r of [-1, 1]) {
    oval(nose + 0.03, Y - 0.095, r * 0.043, 0.017, 0.014, 0.025, '#130f0e', -0.33)
    m.curve(
      [
        [nose - 0.117, Y - 0.144, 0.085 * r],
        [nose - 0.057, Y - 0.152, 0.082 * r],
        [nose + 0.007, Y - 0.142, 0.058 * r],
      ],
      0.008,
      dark,
    )
    const angle = deer ? 0.52 + 0.42 * still + 0.053 * breath * r : 1.22
    m.shape(
      'ear',
      X - 0.094,
      Y + 0.116,
      0.18 * r,
      0.143,
      deer ? 0.352 : 0.315,
      0.099,
      coat,
      'matte',
      angle,
      0,
      r * 0.86,
    )
    m.shape(
      'ear',
      X - 0.061,
      Y + 0.116,
      0.194 * r,
      0.09,
      0.223,
      0.063,
      '#c78271',
      'matte',
      angle,
      0,
      r * 0.86,
    )
    if (deer && still >= 0.65) {
      m.curve(
        [
          [X + 0.036, Y + 0.035, 0.158 * r],
          [X + 0.078, Y + 0.019, 0.152 * r],
          [X + 0.117, Y + 0.035, 0.138 * r],
        ],
        0.014,
        black,
      )
    } else {
      const turn = r * 0.32
      oval(X + 0.077, Y + 0.024, 0.139 * r, 0.103, 0.073, 0.031, '#e0ae71', -0.24, turn)
      oval(X + 0.078, Y + 0.029, 0.148 * r, 0.084, 0.063, 0.025, '#391c14', -0.21, turn)
      m.shape(
        'ball',
        X + 0.081,
        Y + 0.028,
        0.155 * r,
        0.062,
        0.054,
        0.037,
        '#733d21',
        'eye',
        0,
        turn,
      )
      oval(X + 0.086, Y + 0.031, 0.167 * r, 0.042, 0.044, 0.018, '#170f10', 0, turn)
      oval(X + 0.093, Y + 0.041, 0.175 * r, 0.013, 0.013, 0.007, '#fffaf1')
      m.curve(
        [
          [X + 0.024, Y + 0.057, 0.155 * r],
          [X + 0.069, Y + 0.063, 0.15 * r],
          [X + 0.124, Y + 0.029, 0.132 * r],
        ],
        0.009,
        dark,
        'matte',
        8,
      )
    }
    if (deer) {
      const z = 0.102 * r
      const horn = '#a6794b'
      for (let j = 0; j < 3; j++)
        oval(
          X - 0.054 - 0.004 * j,
          Y + 0.154 + 0.011 * j,
          z * (1.12 + 0.041 * j),
          0.067 - 0.008 * j,
          0.018,
          0.063 - 0.005 * j,
          '#7a4d2b',
          0.42,
        )
      m.curve(
        [
          [X - 0.04, Y + 0.115, z],
          [X - 0.088, Y + 0.221, z * 1.35],
          [X - 0.134, Y + 0.32, z * 1.68],
        ],
        0.037,
        horn,
        'matte',
        12,
      )
      rod(
        X - 0.134,
        Y + 0.31,
        z * 1.66,
        X - 0.11,
        Y + 0.485,
        z * 2.15,
        0.035,
        '#d1ac78',
        'matte',
        'antler',
      )
      rod(
        X - 0.134,
        Y + 0.311,
        z * 1.66,
        X - 0.261,
        Y + 0.415,
        z * 2.25,
        0.034,
        horn,
        'matte',
        'antler',
      )
      rod(
        X - 0.089,
        Y + 0.221,
        z * 1.35,
        X + 0.043,
        Y + 0.367,
        z * 1.78,
        0.031,
        horn,
        'matte',
        'antler',
      )
    }
  }
}
