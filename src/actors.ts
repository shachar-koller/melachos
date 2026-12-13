import * as T from 'three'
import { Model, noise } from './model'
const umber = '#5a3830',
  black = '#281f1b',
  cream = '#f1e4cc',
  skin = '#b1774d'
export const clamp = (v: number) => Math.max(0, Math.min(1, v))
export function animal(m: Model, deer: boolean, pose = 0, shorn = 0, peel = 0) {
  const oval = m.oval.bind(m),
    rod = m.rod.bind(m)
  const coat = deer ? '#a26437' : '#d8ba94'
  const down = clamp(pose),
    still = clamp(pose - 1)
  const y = (deer ? 0.92 : 0.69) - (deer ? 0.58 : 0.39) * down
  const dark = deer ? '#673a20' : umber
  // Hindquarters, chest and four articulated legs.
  for (const k of [-1, 1])
    for (const r of [-1, 1]) {
      const x = k * 0.41,
        z = r * 0.148,
        bend = k === 1 ? 1 : -1
      const joint = x + (k === 1 ? 0.012 : -0.09) + 0.24 * bend * down,
        ankle = x - 0.007 * bend + 0.22 * down
      const knee = y * 0.48
      oval(x, y - 0.09, z, 0.274, 0.43, 0.19, coat, k * 0.23)
      rod(x, y - 0.07, z, joint, knee, z, 0.144, coat, 'matte', 'twig')
      oval(joint, knee, z, 0.084, 0.12, 0.09, dark)
      rod(joint, knee, z, ankle, 0.106, z, 0.074, coat, 'matte', 'twig')
      oval(ankle + 0.033, 0.066, z, 0.118, 0.094, 0.083, black, 0.28)
    }
  oval(0, y - 0.06, 0, 1.18, 0.5, 0.48, deer ? '#e4c19c' : cream)
  oval(-0.46, y + 0.03, 0, 0.46, 0.49, 0.425, coat)
  oval(-0.657, y + 0.116, -0.01, 0.135, 0.265, 0.125, cream, -0.57)
  oval(0, y + 0.032, 0, 1.31, 0.554, 0.55, peel > 0 ? '#934537' : coat)
  if (peel > 0) {
    m.skin = (u, v) => {
      const theta = 2.72 * v - 1.25
      const across = 2 * u - 1
      const open = clamp(peel * 1.36 - v * 1.62)
      const lift = open * open * (3 - 2 * open)
      const settle = clamp((peel - 1 - 0.37 * v) / 0.63)
      const w = 0.565 + 0.055 * Math.sin(v * 12) + 0.028 * Math.cos(v * 27)
      const x = w * across
      const radius = 0.287 * Math.sqrt(1 - (x / 0.662) ** 2)
      const height = y + 0.032 + radius * Math.sin(theta)
      const arc = Math.sin(lift * Math.PI) * 0.239
      return [
        x - 0.154 * lift,
        height * (1 - lift) +
          lift * (0.028 + (0.333 + 0.052 * Math.cos(across * 4)) * (1 - settle)) +
          arc,
        radius * Math.cos(theta) * (1 - lift) + lift * (1.056 - 0.62 * v),
      ]
    }
    for (let j = 0; j < 46; j++) {
      const u = noise(j) * 0.82 + 0.09,
        v = noise(100 + j) * 0.493 + 0.392
      const [x, h, z] = m.skin(u, v)
      oval(x, h + 0.005, z + 0.005 * (1 - clamp(peel - 1)), 0.038, 0.014, 0.021, '#f7dcb2')
    }
    if (m.detail)
      for (let j = 0; j < 332; j++) {
        const [x, h, z] = m.skin(noise(334 + j), noise(j))
        rod(x, h, z, x + 0.023, h + 0.008, z + 0.006, 0.003, j % 2 ? coat : '#8b4b2c')
      }
    m.mark(peel === 2 ? 'Detached hide' : 'Lifting hide', ...m.skin(0.45, 0.14))
  }
  if (!deer) {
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
      const z = 0.275 * Math.cos(a) * s * (1 - f) + (0.39 + 0.23 * noise(j + 2)) * f
      const cy =
        (y + 0.055 + 0.293 * h) * (1 - f) +
        (0.067 + 0.12 * noise(j + 8)) * f +
        0.14 * Math.sin(Math.PI * f)
      m.shape('bud', x, cy, z, size, size * 0.95, size, j % 4 ? '#f4ebd5' : '#e6d9ba', 'linen', a)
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
  } else if (!peel)
    for (const r of [-1, 1])
      for (let j = 0; j < 25; j++) {
        const x = noise(j) * 0.85 - 0.45,
          h = noise(51 + j) * 0.137 + 0.064
        oval(
          x,
          y + h + 0.032,
          r * 0.275 * Math.sqrt(1 - (x / 0.655) ** 2 - (h / 0.277) ** 2),
          0.037,
          0.022,
          0.016,
          '#f5daae',
        )
      }
  const X = 0.593 + down * 0.168 + still * 0.05,
    Y = y + (deer ? 0.627 : 0.373) - down * 0.29 - still * 0.29
  rod(0.381, y + 0.03, 0, X, Y, 0, 0.349, coat, 'matte', 'twig')
  oval(0.426, y + 0.093, 0, 0.405, 0.496, 0.39, coat, -0.23)
  oval(X, Y, 0.002, 0.37, 0.338, 0.292, coat, -0.19)
  oval(X + 0.144, Y - 0.065, 0.007, 0.35, 0.209, 0.196, coat, -0.44)
  oval(X + 0.19, Y - 0.149, 0.003, 0.246, 0.102, 0.162, cream, -0.37)
  oval(X + 0.29, Y - 0.121, 0.006, 0.132, 0.102, 0.166, black, -0.46)
  for (const r of [-1, 1]) {
    oval(X - 0.092, Y + 0.112, 0.17 * r, 0.132, 0.283, 0.084, coat, 0.67, 0, r * 0.86)
    oval(X - 0.058, Y + 0.125, 0.19 * r, 0.067, 0.193, 0.045, '#c18976', 0.63, 0, r * 0.93)
    oval(X + 0.076, Y + 0.025, 0.131 * r, 0.083, 0.059, 0.026, dark, -0.28)
    oval(X + 0.081, Y + 0.031, 0.144 * r, 0.048, still > 0.65 ? 0.008 : 0.042, 0.026, black)
    if (still < 0.65) oval(X + 0.092, Y + 0.038, 0.156 * r, 0.011, 0.011, 0.008, '#fffaf1')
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
      rod(X - 0.144, Y + 0.31, z * 1.62, X - 0.26, Y + 0.406, z * 2.25, 0.027, '#b08e62', 'matte', 'twig')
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
  if (still > 0.1) oval(X - 0.081, Y - 0.064, 0.123, 0.029, 0.159, 0.05, '#852321', -0.18)
  if (still > 0 && still < 0.93) {
    const v = still / 0.93
    m.shape(
      'round',
      X - 0.204 + v * 0.386,
      Y - 0.061,
      0.19,
      0.38,
      0.059,
      0.012,
      '#c3c9cb',
      'steel',
      -0.11,
    )
    rod(
      X - 0.55 + v * 0.386,
      Y - 0.025,
      0.19,
      X - 0.38 + v * 0.386,
      Y - 0.042,
      0.19,
      0.078,
      umber,
      'wood',
    )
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
