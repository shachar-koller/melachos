import * as T from 'three'
import { Model, noise } from './model'
import { animal, clamp } from './actors'
import { lessons } from './lessons'
import { solid } from './world'
const dark = '#65402a',
  wood = '#b47441',
  oak = '#e8ac70',
  cream = '#faf0d5',
  gold = '#e6ac37',
  blue = '#2177a8',
  red = '#b53625',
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
function crop(m: Model, i: number, p: number) {
  const a = m.shape.bind(m),
    rod = m.rod.bind(m),
    o = m.oval.bind(m)
  for (let j = -2; j <= 2; j++) {
    const t = i === 1 ? clamp(p * 3 - j - 2) : 1
    a('round', j * 0.434, 0.067, 0, 0.475, 0.174 + 0.101 * t, 1.694, t ? '#daaf8b' : '#a28e66', 'soil')
  }
  for (const z of [-0.887, 0.887]) m.beam(0, 0.074, z, 2.32, 0.185, 0.065, dark)
  for (const x of [-1.122, 1.122]) m.beam(x, 0.074, 0, 0.063, 0.185, 1.85, dark)
  for (let j = 0; j < 94; j++) {
    const x = noise(j) * 2.08 - 1.04,
      z = noise(j + 210) * 1.56 - 0.78
    const t = clamp(p * 3 - 1 - x)
    a(
      'pebble',
      x,
      0.132 + (i === 1 ? 0.066 * t : 0.053),
      z,
      0.112,
      0.066,
      0.082,
      '#704832',
      'matte',
      x,
      z,
    )
    if (i === 1 && t > 0 && t < 1)
      a('bud', x, 0.28 + Math.sin(t * PI) * 0.24, z, 0.128, 0.109, 0.142, '#795134')
  }
  if (i === 1 && p > 0 && p < 2) {
    const x = p - 1,
      z = (p % 1) * 1.5 - 0.75
    rod(x, 0.24, z, x + 0.24, 1.32, z + 0.55, 0.055, wood, 'wood')
    a('round', x, 0.252, z, 0.32, 0.175, 0.07, grey, 'steel')
  }
  for (let j = 0; j < 35; j++) {
    const x = ((j % 5) - 2) * 0.43 + noise(j) * 0.066,
      z = (Math.floor(j / 5) - 3) * 0.228
    const h = 0.68 + noise(j) * 0.23,
      win = clamp((p - j / 43) * 4.1),
      t = clamp((p - 1 - j / 50) * 3.7)
    if (i === 0) {
      if (p === 0 && j % 6 !== 0) continue
      if (p && win > 0 && t < 0.16) o(x, 0.228 + 1.42 * (1 - win) ** 2, z, 0.067, 0.04, 0.039, gold, x)
      const growth = p === 0 ? 0.55 : t
      if (!growth) continue
      rod(x, 0.21, z, x, 0.21 + 0.195 * growth, z, 0.009, '#559123')
      for (let k = 0; k < 5; k++) {
        const dx = Math.sin(k * 2.4 + j),
          dz = Math.cos(k * 2.4 + j)
        const u = growth * (1 - k * 0.074)
        o(
          x + 0.083 * dx * u,
          0.22 + (0.125 + 0.023 * k) * u,
          z + 0.083 * dz * u,
          0.063 * u,
          0.282 * u,
          0.017 * u,
          k % 2 ? '#5a972b' : '#8dbd31',
          -0.65,
          k * 2.4 + j - PI / 2,
        )
      }
    } else if (i === 2 || i === 3) {
      const cut = i === 2 ? clamp(p * 1.52 - x - 1) : 1
      const gather = i === 3 ? win : 0
      const baseX = x * (1 - gather * 0.79),
        baseZ = z * (1 - gather * 0.76)
      const tipY = 0.22 + h * (1 - cut) + cut * (0.028 + 0.14 * gather),
        tipX = baseX + (i === 3 ? 0.52 - gather * 0.27 : 0),
        tipZ = baseZ + cut * 0.21
      rod(baseX, 0.23, baseZ, tipX, tipY, tipZ, 0.012, '#d0a547')
      if (i === 2 && cut === 1) continue
      for (let k = 0; k < 9; k++) {
        a(
          'bud',
          tipX + (k % 2 ? 1 : -1) * 0.014 + 0.014 * k * cut,
          tipY + 0.021 * k * (1 - cut),
          tipZ + 0.007 * k * cut,
          0.031,
          0.058,
          0.031,
          k % 2 ? '#e0a538' : '#ffcf68',
          'matte',
          k % 2 ? -0.43 : 0.43,
        )
      }
      if (i === 3 && t > 0 && j < 2)
        a('hoop', 0.072, 0.289, 0.061, 0.443 * t, 0.214 * t, 0.828, dark, 'wood', 0, PI / 2)
    }
  }
}
function bread(m: Model, i: number, p: number) {
  const a = m.shape.bind(m),
    o = m.oval.bind(m),
    r = m.rod.bind(m),
    f = clamp(p),
    s = clamp(p - 1)
  if (i === 10) {
    o(0, 1.098, -0.15, 1.857, 1.477, 1.221, '#b75a36')
    a('round', 0, 1.18, 0.31, 1.087, 0.55, 0.29, '#2b1611')
    for (let j = 0; j < 13; j++) {
      const theta = (j * PI) / 12
      a(
        'round',
        0.586 * Math.cos(theta),
        1.08 + 0.512 * Math.sin(theta),
        0.435,
        0.209,
        0.193,
        0.19,
        j % 2 ? '#bd6743' : '#995035',
        'matte',
        theta,
      )
    }
    m.beam(0, 1.012, 0.429, 1.18, 0.04, 0.791, oak)
    o(0, 1.14, 0.762 - f * 0.362, 0.806, 0.18 + s * 0.158, 0.46, s > 0.5 ? '#cc6c1f' : cream)
    for (let j = -2; j <= 2; j++)
      o(
        j * 0.131,
        1.196 + s * 0.088,
        0.782 - f * 0.361,
        0.079,
        0.052 + s * 0.13,
        0.357,
        s > 0.5 ? '#f2b24f' : '#ffefca',
        0.19,
        0.37,
      )
    return
  }
  if (i === 9) {
    a('taper', 0, 1.053, 0, 1.144, 0.263, 1.144, oak, 'wood')
    a('disk', 0, 1.183, 0, 0.807, 0.035, 0.807, f > 0.5 && s < 0.49 ? '#abc4ce' : cream)
    if (p && p < 1)
      for (let j = 0; j < 36; j++)
        o(0.14 * noise(j), 1.184 + (j / 36) * 0.646, 0.09 * noise(j), 0.038, 0.095, 0.038, '#88bddd')
    for (let j = 0; j < 31; j++)
      o(
        (noise(j) - 0.5) * 0.614 * (1 - s),
        1.21 + noise(j + 120) * 0.055,
        (noise(j + 70) - 0.5) * 0.551 * (1 - s),
        0.145 + s * 0.527,
        0.108 + s * 0.344,
        0.137 + s * 0.417,
        '#eed3a0',
      )
    return
  }
  if (i === 7) {
    a('disk', 0, 1.033, 0, 1.212, 0.231, 1.212, '#827b6e')
    a('disk', 0, 1.286, 0, 1.082, 0.256, 1.082, '#b1a895', 'matte', 0, p * 4)
    a('disk', 0, 1.416, 0, 0.186, 0.017, 0.186, ink)
    for (let j = 0; j < 24; j++) {
      const theta = (PI * j) / 12 + p * 4
      r(
        0.146 * Math.sin(theta),
        1.415,
        0.146 * Math.cos(theta),
        0.54 * Math.sin(theta + 0.198),
        1.415,
        0.54 * Math.cos(theta + 0.198),
        0.013,
        '#817964',
      )
    }
    r(
      0.423 * Math.sin(p * 4),
      1.404,
      0.423 * Math.cos(p * 4),
      0.423 * Math.sin(p * 4),
      1.822,
      0.423 * Math.cos(p * 4),
      0.073,
      wood,
      'wood',
    )
  }
  if (i === 8) {
    for (const r of [-1, 1]) {
      m.beam(r * 0.75, 1.301, 0, 0.07, 0.76, 0.13, wood)
      m.beam(r * 0.633, 1.547, 0, 0.311, 0.066, 0.146, wood)
    }
    const y = 1.018 + f * 0.574,
      x = Math.sin(s * PI * 6) * 0.155
    for (const dy of [0, 0.106]) a('hoop', x, y + dy, 0, 1.122, 1.122, 1.62, wood, 'wood', 0, 0, PI / 2)
    for (let j = -12; j <= 12; j++) {
      const t = j * 0.042,
        d = Math.sqrt(0.29 - t * t)
      r(x - d, y, t, x + d, y, t, 0.008, grey)
      r(x + t, y, -d, x + t, y, d, 0.008, grey)
    }
  }
  for (let j = 0; j < 125; j++) {
    const x = (noise(j) - 0.5) * 1.59,
      z = (noise(300 + j) - 0.5) * 0.87,
      h = noise(j + 773),
      t = clamp(2 * p - j / 42)
    if (i === 4 && t < 1) {
      r(x * 0.81, 0.959, z, x * 0.84 + 0.18, 1.024, z + 0.2, 0.019, '#d9a452')
      a('bud', x * 0.84 + 0.18, 1.024, z + 0.2, 0.103, 0.062, 0.063, gold)
    } else if (i === 5 && j % 3 === 0) {
      if (s < 1)
        a(
          'bud',
          x + s * 1.34,
          1 + f * 0.54 - s * 0.43 + Math.sin(PI * s) * h,
          z,
          0.114,
          0.011,
          0.041,
          '#b27f42',
          'matte',
          2 * p + h,
          j,
        )
    } else if (i === 6 && j % 8 === 0) {
      if (t < 1) a('bud', x, 0.975 + t * 0.414, z, 0.107, 0.082, 0.122, '#595452')
    } else if (i === 7) {
      if (t < 1) o(x * 0.085, 1.428 + h * 0.044, z * 0.135, 0.048, 0.028, 0.024, gold)
      else a('bud', 0.661 + 0.231 * h, 0.939 + (1 - h) * 0.087, z * 0.848, 0.154, 0.078, 0.079, cream)
    } else if (i === 8) {
      const q = clamp(s * 2 - h),
        bran = j % 7 === 0
      a(
        'bud',
        x * 0.49 + Math.sin(s * PI * 6) * 0.155,
        0.965 + h * 0.025 + 0.648 * (bran ? 1 : 1 - q) * f,
        z * 0.65,
        bran ? 0.052 : 0.084,
        0.032,
        0.073,
        bran ? '#81542d' : cream,
      )
    } else {
      const rise = i === 5 ? f * (1 - s) * h : 0.0
      a('bud', x, 0.948 + 0.042 * h + rise, z, 0.065, 0.032, 0.038, gold, 'matte', 0, j)
    }
  }
}
function textile(m: Model, i: number, p: number) {
  const a = m.shape.bind(m),
    o = m.oval.bind(m),
    r = m.rod.bind(m),
    s = clamp(p - 1),
    f = clamp(p)
  if (i === 12 || i === 14) {
    a('barrel', 0, 1.101, 0, 1.094, 0.362, 1.094, oak, 'wood')
    a('disk', 0, 1.291, 0, 0.953, 0.014, 0.953, i === 14 ? '#1f5381' : '#86b3b4')
    for (const y of [1.008, 1.208]) a('hoop', 0, y, 0, 1.107, 1.107, 1.32, dark, 'steel', 0, 0, PI / 2)
  }
  if (i < 16) {
    if (i === 15) {
      r(0.45, 0.936, 0, 0.45, 1.775, 0, 0.047, dark, 'wood')
      a('disk', 0.45, 1.131, 0, 0.324, 0.054, 0.324, wood, 'wood')
      for (let j = 0; j < 52 * s; j++)
        a('hoop', 0.45, 1.17 + j * 0.007, 0, 0.19, 0.19, 0.551, red, 'matte', 0, 0, PI / 2)
      if (f) r(-0.242, 1.048, 0, -0.242 + f * 0.689, 1.048 + f * 0.464, 0, 0.025, red)
    }
    if (i === 13) {
      const x = -0.61 + 0.623 * p
      m.beam(x, 1.31, 0, 0.047, 0.078, 0.75, wood)
      for (let j = -7; j <= 7; j++) r(x, 1.309, j * 0.05, x - 0.054, 1.036, j * 0.05, 0.009, ink)
    }
    for (let j = 0; j < 76; j++) {
      const u = noise(j),
        v = noise(j + 111),
        w = noise(j + 248)
      if (i === 13) {
        const t = clamp(p - u)
        o(
          (u - 0.5) * 0.96,
          1.034 + 0.168 * w * (1 - t),
          (v - 0.5) * 0.65,
          0.17 + 0.508 * t,
          0.182 - 0.156 * t,
          0.103 - 0.07 * t,
          cream,
          0.756 * (1 - t),
        )
      } else if (i === 15) {
        const q = 1 - s * 0.93
        o(
          -0.484 + (u - 0.5) * 0.544 * q,
          0.96 + v * 0.204 * q,
          (w - 0.5) * 0.496 * q,
          0.152 * q,
          0.162 * q,
          0.16 * q,
          '#ba3731',
        )
      } else {
        const y = 1.5 - 0.351 * f + 0.358 * s
        o(
          (u - 0.5) * 0.548,
          y + v * 0.218,
          (w - 0.5) * 0.541,
          0.199,
          0.186,
          0.188,
          i === 12 ? (s > u ? cream : '#b5a287') : f > 0.92 ? '#2c68a5' : cream,
        )
      }
    }
  } else if (i <= 19) {
    for (const k of [-1, 1]) {
      m.beam(k * 0.801, 1.654, 0, 0.103, 1.636, 0.112, wood)
      m.beam(k * 0.801, 0.973, 0, 0.138, 0.108, 1.108, dark)
      r(-0.895, 1.693 + k * 0.632, 0, 0.895, 1.693 + k * 0.632, 0, 0.081, oak, 'wood')
    }
    for (let j = -10; j <= 10; j++) {
      const h = i === 16 ? clamp(p * 10.5 - j - 10) : 1
      if (h) r(j * 0.066, 1.072, 0, j * 0.066, 1.072 + h * 1.247, 0, 0.016, cream)
    }
    if (i === 17) {
      for (let j = 0; j < 2; j++) {
        const t = clamp(p - j),
          x = (j * 2 - 1) * 0.132
        if (!t) continue
        a('hoop', x, 1.692, 0.015, 0.112, 0.217 * t, 0.68, red)
        r(x, 1.792, 0.019, x, 1.792 + 0.446 * t, 0, 0.018, red)
      }
    } else if (i >= 18) {
      const rows = i === 18 ? p : 2 - p
      for (let j = 0; j < 2; j++) {
        const length = clamp(rows - j)
        for (let k = 0; k < 21 * length; k++) {
          const x = k * 0.066 - 0.69,
            z = (k + j) % 2 ? 0.032 : -0.032
          r(x, 1.572 + j * 0.049, z, x + 0.066, 1.572 + j * 0.049, -z, 0.033, j ? blue : red)
        }
        if (length > 0 && length < 1)
          o(-0.698 + length * 1.396, 1.572 + j * 0.049, 0.052, 0.247, 0.052, 0.065, wood)
      }
      for (let j = 0; j < 9; j++)
        m.beam(0, 1.131 + j * 0.046, 0.023, 1.42, 0.044, 0.044, j % 3 ? blue : gold)
    }
  } else if (i <= 21) {
    const n = i === 20 ? p : 2 - p
    for (const side of [-1, 1]) {
      const c = side > 0 ? red : blue
      let prev: number[] = []
      for (let j = 0; j <= 80; j++) {
        const t = j / 80,
          u = t * PI * 2,
          x = (t - 0.5) * 1.77 - 0.267 * Math.sin(u * 2) * clamp(n - 1),
          y = 0.996 + Math.sin(u * 3) * 0.047 * side * clamp(n - 1),
          z = side * (0.149 * Math.cos(u * clamp(n) * 1.5) + 0.092 * Math.sin(u * 3) * clamp(n - 1))
        if (j) r(prev[0], prev[1], prev[2], x, y, z, 0.044, c)
        prev = [x, y, z]
      }
    }
  } else {
    const n = i === 22 ? p : 2 - p
    for (const k of [-1, 1]) {
      a(
        'round',
        k * (0.363 + 0.069 * (2 - n)),
        0.959,
        0,
        0.714,
        0.081,
        1.171,
        k === 1 ? '#276986' : '#b63832',
        'linen',
      )
      for (let j = -8; j < 9; j++)
        r(k * 0.136, 1.002, j * 0.066, k * 0.685, 1.002, j * 0.066, 0.004, cream)
    }
    for (let j = 0; j < 2; j++) {
      const t = clamp(n - j),
        z = -0.21 + j * 0.42
      if (t) r(-0.194, 1.026, z, -0.194 + 0.388 * t, 1.026, z, 0.022, gold)
      if (t > 0 && t < 1)
        r(-0.194 + 0.388 * t, 1.028, z, -0.074 + 0.388 * t, 1.27, z, 0.017, grey, 'steel')
    }
    if (n === 2) o(0.194, 1.025, 0.21, 0.081, 0.055, 0.063, gold)
  }
}
function hides(m: Model, i: number, p: number) {
  const a = m.shape.bind(m),
    r = m.rod.bind(m),
    o = m.oval.bind(m),
    s = clamp(p - 1),
    f = clamp(p)
  if (i === 24) {
    animal(m, true)
    for (const k of [-1, 1])
      for (const z of [-0.82, 0.82]) r(k * 1.21, 0, z, k * 1.21, 1.55, z, 0.098, wood, 'wood')
    for (let j = 0; j < 5; j++) {
      const h = 0.22 + j * 0.297
      for (const k of [-1, 1]) m.beam(k * 1.21, h, 0, 0.068, 0.078, 1.67, oak)
      m.beam(0, h, -0.82, 2.44, 0.078, 0.068, wood)
      const angle = (2 - p) * 0.726
      m.beam(
        -1.18 + Math.cos(angle) * 1.19,
        h,
        0.82 + Math.sin(angle) * 1.19,
        2.38,
        0.071,
        0.065,
        oak,
        0,
        -angle,
      )
    }
    return
  }
  if (i === 25 || i === 26) {
    animal(m, true, i === 25 ? p : 2, 0, i === 26 ? p : 0)
    return
  }
  const right = i === 30 ? 0.815 - s * 0.532 : 0.815
  for (let j = 0; j < 27; j++) {
    const z = (j - 13) * 0.041,
      h = 1.009 + 0.018 * Math.sin(8 * z) * (1 - s)
    const width = 1.661 + (i === 30 ? 0 : Math.sin(j * 0.46) * 0.167 + noise(j) * 0.081) - (0.815 - right)
    a(
      'board',
      (-0.815 + right) / 2,
      h,
      z,
      width,
      0.048,
      0.049,
      i === 27 && s < 0.52 ? '#c58f68' : '#a55a31',
      'linen',
    )
    if (i === 30 && s > 0)
      a('board', 0.556 + s * 0.143, 0.991, z, 0.512 * s, 0.046, 0.045, '#a55a31', 'linen')
    if (i === 28)
      for (let k = -9; k <= 9; k++) {
        if (p * 10 < k + 10)
          r(k * 0.079, h, z, k * 0.079 + 0.068, h + 0.075 + noise(k + j) * 0.056, z, 0.011, dark)
      }
  }
  if (i === 27)
    for (let j = 0; j < 172 * f * (1 - s); j++)
      a(
        'pebble',
        (noise(j) - 0.5) * 1.47,
        1.062 + (1 - f) * noise(j + 50) * 0.617,
        (noise(j + 3) - 0.5) * 0.941,
        0.046,
        0.041,
        0.038,
        cream,
      )
  if (i === 28 && p !== 2) m.beam(-0.826 + p * 0.795, 1.127, 0, 0.081, 0.157, 1.088, oak)
  if (i === 29 || i === 30) {
    const t = i === 29 ? s : f
    if (i === 29) m.beam(0.703 - 0.533 * f, 1.085, 0, 0.131, 0.036, 1.231, oak)
    if (t) r(0.259, 1.069, -0.541, 0.259, 1.069, -0.541 + t * 1.07, 0.016, ink)
  }
}

function finishing(m: Model, i: number, p: number, t: number) {
  const a = m.shape.bind(m),
    o = m.oval.bind(m),
    r = m.rod.bind(m),
    s = clamp(p - 1),
    f = clamp(p)
  if (i <= 32) {
    a('round', 0, 1.465, 0, 1.732, 1.092, 0.134, cream, 'linen')
    const n = i === 31 ? p : 2 - p
    // Aleph and beis, in right-to-left reading order.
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
    paths.forEach(([[x, y], [X, Y]], j) => {
      const u = clamp(n * 3 - j)
      if (u) r(x, y, 0.079, x + (X - x) * u, y + (Y - y) * u, 0.079, 0.048, ink)
      if (u > 0 && u < 1)
        r(
          x + (X - x) * u,
          y + (Y - y) * u,
          0.079,
          x + (X - x) * u + 0.187,
          y + (Y - y) * u + 0.229,
          0.359,
          0.039,
          wood,
          'wood',
        )
    })
  } else if (i <= 34) {
    const n = i === 33 ? p : 2 - p
    a('round', 0, 0.074, 0, 2.275, 0.149, 0.794, '#af9a83', 'stone')
    for (let j = 0; j < 20; j++) {
      const q = clamp(n * 11 - j)
      if (!q) continue
      const k = Math.floor(j / 5)
      a(
        'round',
        ((j % 5) - 2) * 0.421 + (k % 2) * 0.129,
        0.309 + k * 0.321 + 0.59 * (1 - q),
        0,
        0.42,
        0.317,
        0.557,
        j % 2 ? '#e7ddcb' : '#c5af8e',
        'plaster',
      )
    }
  } else if (i <= 36) {
    const n = i === 35 ? 2 - p : p
    for (let j = 0; j < 14; j++) {
      const angle = (j * PI) / 7
      a(
        'bud',
        0.672 * Math.sin(angle),
        0.156,
        0.672 * Math.cos(angle),
        0.316,
        0.326,
        0.316,
        grey,
        'matte',
        j,
      )
    }
    for (let j = 0; j < 6; j++) {
      const x = Math.sin(j) * 0.529,
        z = Math.cos(j) * 0.529
      r(x, 0.117, z, -x, 0.225, -z, 0.146, n < 0.5 && i === 35 ? ink : dark, 'bark')
    }
    if (n > 0)
      for (let j = 0; j < 24; j++) {
        const h = (0.361 + 0.123 * Math.sin(t * 9 + j * 7)) * n
        a(
          'peak',
          0.333 * Math.sin(j * 4),
          0.227 + h / 2,
          0.313 * Math.cos(j * 4),
          0.171,
          h,
          0.18,
          j % 3 ? '#ff6515' : '#ffcd36',
          'light',
          0.14 * Math.cos(t * 7 + j),
        )
      }
  } else if (i === 37) {
    a('round', 0, 1.16, 0, 1.355, 0.489, 0.741, '#c2b6a6', 'plaster')
    if (s < 1) a('bud', 0.493 + s * 0.403, 1.392 + s * 0.273, 0.119, 0.247, 0.228, 0.256, '#c7b39d')
    if (f && s < 1) {
      const y = 2.21 - s * 0.656
      r(-0.287, y + 0.18, 0.159, 0.497, y, 0.119, 0.075, wood, 'wood')
      a('round', 0.497, y, 0.119, 0.192, 0.329, 0.243, '#676467', 'steel')
    }
  } else {
    m.beam(-0.527, 1.035, 0, 0.883, 0.206, 1.062, oak)
    for (const z of [-0.471, 0.471]) m.beam(-0.864, 1.391, z, 0.071, 0.871, 0.074, wood)
    a('board', -0.516, 1.825, 0, 1.05, 0.104, 1.146, red, 'roof')
    a('board', -0.879, 1.39, 0, 0.07, 0.887, 0.962, cream, 'plaster')
    a('board', -0.514, 1.39, -0.462, 0.745, 0.887, 0.066, cream, 'plaster')
    a('board', 0.516, 0.971, 0, 0.899, 0.112, 1.215, '#bcb3ac', 'stone')
    const x = (s - 0.5) * 1.11,
      y = 1.287 + f * 0.311 - s * 0.409
    a('round', x, y, 0, 0.303, 0.295, 0.307, '#aa6c39', 'linen')
    a('round', x, y, 0, 0.045, 0.299, 0.311, cream)
  }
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
  function draw(i: number, p: number, time: number) {
    const m = new Model()
    if (i < 4) crop(m, i, p)
    else if (i === 11) {
      animal(m, false, 0, p)
      for (let j = 0; j < 90 * p; j++)
        m.oval(
          noise(j) * 0.63 - 0.81,
          0.087 + noise(j + 52) * 0.16,
          noise(j + 9) * 0.342 + 0.42,
          0.143,
          0.146,
          0.154,
          cream,
        )
      if (p > 0 && p < 2 && p !== 1) {
        const x = (p % 1) * 1.21 - 0.58,
          y = p < 1 ? 1.095 : 0.778,
          z = p < 1 ? 0.08 : 0.361
        for (const k of [-1, 1]) {
          m.rod(x - 0.155, y, z + k * 0.049, x + 0.131, y, z - k * 0.058, 0.019, grey, 'steel')
          m.shape('hoop', x - 0.19, y, z + k * 0.053, 0.119, 0.096, 0.458, dark, 'steel', 0, 0, PI / 2)
        }
      }
    } else {
      if ((i < 24 || i > 26) && (i < 33 || i > 36)) table(m)
      if (i <= 10) bread(m, i, p)
      else if (i <= 23) textile(m, i, p)
      else if (i <= 30) hides(m, i, p)
      else finishing(m, i, p, time)
    }
    m.bake(stations[i].group, true, true)
  }
  lessons.forEach((l) => draw(l.i, 0, 0))
  function stage(i: number, value: number) {
    const item = stations[i]
    if (!value || (item.current === 2 && value === 1) || (item.goal === 2 && value === 1)) {
      item.current = 0
      draw(i, 0, 0)
    }
    item.goal = value
  }
  function tick(dt: number, time: number, pos: T.Vector3) {
    for (let i = 0; i < stations.length; i++) {
      const item = stations[i]
      if (item.goal !== item.current) {
        item.current = Math.min(item.goal, item.current + dt * (i === 25 ? 0.85 : 1.36))
        draw(i, item.current, time)
      } else if ((i === 35 || i === 36) && item.group.position.distanceTo(pos) < 14)
        draw(i, item.current, time)
    }
  }
  return { stage, tick }
}
