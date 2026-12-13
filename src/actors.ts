import * as T from 'three'
import { Model, noise } from './model'
const umber = '#5a3830',
  black = '#281f1b',
  cream = '#f1e4cc',
  skin = '#b1774d'
export const clamp = (v: number) => Math.max(0, Math.min(1, v))
export function animal(m: Model, deer: boolean, pose = 0, shorn = 0, peel = 0, breath = 0) {
  const oval = m.oval.bind(m),
    rod = m.rod.bind(m)
  const coat = deer ? '#a26437' : '#b98a65'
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
      '#5d7454',
      'linen',
    )
  }
  // Hindquarters, chest and four articulated legs.
  for (const k of [-1, 1])
    for (const r of [-1, 1]) {
      const x = k * 0.41,
        z = r * 0.148,
        bend = k === 1 ? 1 : -1
      const joint = x + (k === 1 ? 0.012 : -0.09) + 0.24 * bend * down,
        ankle = x - 0.007 * bend + 0.22 * down
      const knee = y * 0.48
      rod(x, y + 0.058, z * 0.78, joint, knee, z, k === 1 ? 0.187 : 0.224, coat, 'matte', 'haunch')
      oval(joint, knee, z, 0.075, 0.099, 0.084, coat)
      rod(joint, knee, z, ankle, 0.106, z, 0.081, coat, 'matte', 'pastern')
      m.shape('hoof', ankle + 0.028, 0.059, z, 0.126, 0.105, 0.082, black, 'matte', -0.12)
    }
  oval(0, y - 0.084, 0, 1.05, 0.436, 0.45, deer ? '#e4c19c' : cream)
  oval(-0.657, y + 0.116, -0.01, 0.135, 0.265, 0.125, cream, -0.57)
  // The chest and its markings expand together. A neutral model underneath
  // the removable coat keeps the separation diagram non-graphic.
  const rise = deer ? breath * 0.061 : 0
  if (deer) oval(0, y + 0.032 + rise / 2, 0, 1.31, 0.554 + rise, 0.55 + rise, peel ? '#c8ae8d' : coat)
  else m.shape('flank', 0, y, 0, 1, 1, 1, coat, 'linen')
  if (peel > 0) {
    m.skin = (u, v) => {
      const theta = 3.02 * v - 1.32
      const across = 2 * u - 1
      const open = clamp((peel - v * 1.31) / 0.69)
      const lift = open * open * (3 - 2 * open)
      const settle = clamp((peel - 1.24) / 0.76)
      const w = 0.55 + 0.066 * Math.cos(v * Math.PI * 4) - 0.035 * Math.cos(v * Math.PI * 8)
      const x = w * across
      const radius = 0.29 * Math.sqrt(1 - (x / 0.666) ** 2)
      const height = y + 0.032 + radius * Math.sin(theta)
      const arc = Math.sin(lift * Math.PI)
      return [
        x * (1 + 0.12 * lift) - 0.154 * lift,
        height * (1 - lift) +
          lift * (0.035 + (0.29 + 0.052 * Math.cos(across * 4)) * (1 - settle)) +
          arc * 0.39,
        radius * Math.cos(theta) * (1 - lift) + lift * (1.225 - 0.79 * v) + arc * 0.09,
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
      m.shape('tuft', x, cy, z, size, size * 0.95, size, j % 4 ? '#f4ebd5' : '#e6d9ba', 'linen', a)
      if (m.detail)
        for (let k = 0; k < 3; k++)
          m.shape(
            'bud',
            x + size * 0.31 * Math.sin(a + k * 2),
            cy + size * 0.28 * Math.cos(a + k * 2),
            z + size * 0.241,
            size * 0.5,
            size * 0.52,
            size * 0.53,
            cream,
            'linen',
            k,
          )
    }
  } else {
    // Keep the same constellation of spots on the animal and the loose sheet.
    for (let j = 0; j < 30; j++) {
      const u = 0.11 + (j % 10) * 0.083 + 0.039 * noise(j)
      const v = 0.47 + Math.floor(j / 10) * 0.106 + 0.078 * noise(j + 31)
      const size = 0.035 + 0.023 * noise(j + 71)
      if (m.skin) {
        const [x, h, z] = m.skin(u, v)
        oval(x, h + 0.005, z + 0.005 * (1 - clamp(peel - 1)), size, 0.023, 0.029, cream)
      } else {
        const x = (2 * u - 1) * 0.55
        const radius = Math.sqrt(1 - (x / 0.655) ** 2)
        const theta = 3.02 * v - 1.32
        const h = y + 0.032 + rise / 2 + (0.277 + rise / 2) * radius * Math.sin(theta)
        for (const r of [-1, 1])
          oval(x, h, r * (0.275 + rise / 2) * radius * Math.cos(theta), size, 0.028, 0.021, cream)
      }
    }
  }
  const X = 0.593 + down * 0.168 + still * 0.05,
    Y = y + (deer ? 0.627 : 0.373) - down * 0.29 - still * 0.29
  rod(0.344, y - 0.041, 0, X - 0.014, Y + 0.016, 0, 0.409, coat, 'linen', 'neck')
  oval(0.426, y + 0.093, 0, 0.405, 0.496, 0.39, coat, -0.23)
  m.shape(deer ? 'doe' : 'ewe', X, Y, 0, 1, 1, 1, coat, 'linen')
  if (!deer)
    for (let j = 0; j < 16; j++) {
      const a = j * 2.4,
        r = 0.108 * Math.sqrt(j / 16)
      m.shape(
        'tuft',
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
  oval(nose, Y - 0.1, 0, 0.083, 0.066, 0.14, black, -0.33)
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
    const angle = deer ? 0.71 : 1.22
    m.shape(
      'ear',
      X - 0.089,
      Y + 0.113,
      0.17 * r,
      0.143,
      0.315,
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
      oval(X + 0.076, Y + 0.025, 0.144 * r, 0.083, 0.059, 0.026, dark, -0.28)
      oval(X + 0.081, Y + 0.031, 0.154 * r, 0.048, still > 0.65 ? 0.008 : 0.042, 0.026, black)
      if (still < 0.65) oval(X + 0.092, Y + 0.038, 0.166 * r, 0.011, 0.011, 0.008, '#fffaf1')
    }
    if (deer) {
      const z = 0.102 * r
      rod(X - 0.038, Y + 0.113, z, X - 0.146, Y + 0.351, z * 1.74, 0.041, '#8e6b49', 'matte', 'twig')
      rod(
        X - 0.146,
        Y + 0.351,
        z * 1.74,
        X - 0.134,
        Y + 0.48,
        z * 2.15,
        0.026,
        '#c7a776',
        'matte',
        'twig',
      )
      rod(
        X - 0.144,
        Y + 0.31,
        z * 1.62,
        X - 0.26,
        Y + 0.406,
        z * 2.25,
        0.027,
        '#b08e62',
        'matte',
        'twig',
      )
      rod(
        X - 0.091,
        Y + 0.219,
        z * 1.4,
        X + 0.031,
        Y + 0.355,
        z * 1.75,
        0.025,
        '#b08e62',
        'matte',
        'twig',
      )
    }
  }
}
export function avatar(parent: T.Scene) {
  const group = new T.Group()
  parent.add(group)
  const limbs: T.Group[] = []
  const body = new Model(),
    ink = '#243142',
    cloth = '#376186'
  for (const side of [-1, 1]) {
    for (const arm of [false, true]) {
      const limb = new T.Group(),
        m = new Model()
      limb.position.set(side * (arm ? 0.263 : 0.114), arm ? 1.362 : 0.861, 0)
      if (arm) {
        m.oval(0, -0.125, 0, 0.173, 0.437, 0.204, cloth, side * 0.12)
        m.rod(side * 0.024, -0.28, 0, side * 0.03, -0.55, 0.072, 0.148, cloth, 'linen', 'twig')
        m.oval(0.03 * side, -0.62, 0.068, 0.102, 0.211, 0.126, '#d69466')
      } else {
        m.oval(0, -0.195, 0, 0.208, 0.529, 0.24, ink)
        m.rod(0, -0.375, 0, 0, -0.77, 0, 0.177, ink, 'matte', 'twig')
        m.oval(0, -0.776, 0.044, 0.174, 0.18, 0.323, umber)
      }
      m.bake(limb)
      group.add(limb)
      limbs.push(limb)
    }
    body.oval(0.08 * side, 1.64, 0.141, 0.027, 0.014, 0.023, black)
    body.oval(0.145 * side, 1.636, 0, 0.043, 0.079, 0.056, skin)
  }
  body.oval(0, 1.119, 0, 0.529, 0.73, 0.338, cloth)
  body.rod(0, 1.385, 0, 0, 1.557, 0, 0.167, skin)
  body.shape('barrel', 0, 0.926, 0, 0.464, 0.29, 0.299, cloth)
  body.shape('barrel', 0, 0.97, 0, 0.502, 0.076, 0.332, umber)
  body.oval(0, 1.631, 0, 0.302, 0.395, 0.326, '#cb906a')
  body.oval(0, 1.69, -0.049, 0.315, 0.322, 0.307, '#432c21')
  body.oval(0, 1.786, -0.04, 0.295, 0.136, 0.276, '#182535')
  body.bake(group)
  return { group, limbs }
}
export function hands(parent: T.Group) {
  const m = new Model(),
    tan = '#bb794e',
    leather = '#75432b'
  m.rod(0, 0, 0.65, 0, 0, -0.016, 0.249, '#41617b', 'linen', 'twig')
  m.shape('barrel', 0, 0, 0.044, 0.218, 0.119, 0.214, leather, 'wood', 0, 0, Math.PI / 2)
  for (const z of [0, 0.085]) m.shape('hoop', 0, 0, z, 0.217, 0.215, 0.192, '#cd974c', 'steel')
  m.oval(0, -0.01, -0.105, 0.16, 0.132, 0.235, tan)
  m.oval(0, 0.004, -0.047, 0.147, 0.151, 0.174, tan)
  m.oval(-0.063, 0.037, -0.124, 0.064, 0.076, 0.139, tan, -0.18, -0.34)
  m.oval(-0.044, 0.055, -0.187, 0.053, 0.049, 0.092, tan, 0.18, -0.6)
  for (let i = 0; i < 4; i++) {
    const x = (i - 1.5) * 0.035
    m.oval(x, 0.009 - i * 0.006, -0.177, 0.043, 0.109 - i * 0.007, 0.089, tan, 0.14, 0, 0.4)
    m.oval(x, -0.034, -0.195, 0.04, 0.064, 0.076, '#bf7749', 0, 0, -0.56)
  }
  m.bake(parent, false)
  const tools = Array.from({ length: 9 }, (_, i) => {
    const tool = new T.Group(),
      b = new Model()
    parent.add(tool)
    if (i === 1) {
      b.shape('barrel', 0, 0.103, -0.188, 0.156, 0.138, 0.135, '#b38453', 'linen')
      for (let j = 0; j < 52; j++)
        b.oval(
          0.115 * (noise(j) - 0.5),
          0.176 + 0.014 * noise(j + 30),
          -0.184 + 0.095 * (noise(j + 15) - 0.5),
          0.021,
          0.012,
          0.013,
          '#f8c45b',
          0,
          j,
        )
    } else if (i === 3) {
      for (let j = 0; j < 13; j++) {
        const x = (noise(j) - 0.5) * 0.126,
          z = -0.216 + noise(j + 20) * 0.06,
          h = 0.233 + noise(j + 6) * 0.125
        b.rod(0, 0, -0.202, x, h, z, 0.006, '#ca8931')
        for (const r of [-1, 1])
          for (let k = 0; k < 8; k++)
            b.oval(x + r * 0.009, h + k * 0.013, z, 0.019, 0.044, 0.018, '#ebbd57', -r * 0.53)
      }
    } else if (i === 2 || i === 6) {
      b.rod(-0.022, -0.13, -0.204, 0.043, 0.391, -0.253, 0.042, '#b88454', 'wood')
      b.shape('round', 0.028, 0.38, -0.244, i === 6 ? 0.231 : 0.142, 0.087, 0.08, '#9299a1', 'steel')
      if (i === 2) b.shape('round', -0.095, 0.318, -0.244, 0.167, 0.027, 0.142, '#7c8482', 'steel', 0.63)
    } else if (i === 4) {
      for (const r of [-1, 1]) {
        b.shape('hoop', r * 0.046, 0.106, -0.209, 0.098, 0.135, 0.42, '#5a3e2c', 'steel')
        b.rod(r * 0.046, 0.156, -0.209, -r * 0.049, 0.412, -0.221, 0.027, '#bbc4cb', 'steel', 'twig')
      }
    } else if (i === 7 || i === 8)
      b.shape(
        'round',
        0,
        0.171,
        -0.21,
        0.226,
        0.245,
        0.113,
        i === 7 ? '#c4bdb4' : '#995830',
        i === 7 ? 'stone' : 'wood',
      )
    else if (i === 5)
      for (let j = 0; j < 38; j++)
        b.oval(
          noise(j) * 0.147 - 0.074,
          0.109 + noise(j + 100) * 0.153,
          noise(j + 30) * 0.134 - 0.28,
          0.118,
          0.129,
          0.123,
          cream,
        )
    b.bake(tool, false)
    return tool
  })
  return (selected: number) => tools.forEach((tool, i) => (tool.visible = i === selected))
}
