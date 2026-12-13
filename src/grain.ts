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
    'seed',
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
  if (m.detail)
    m.rod(
      x - 0.025 * size * Math.sin(a),
      y + 0.017 * size,
      z - 0.025 * size * Math.cos(a),
      x + 0.024 * size * Math.sin(a),
      y + 0.017 * size,
      z + 0.024 * size * Math.cos(a),
      0.004 * size,
      '#ac5b15',
    )
}
// Stem coordinates rotate with the ear as it falls. Chaff stays on the rachis after threshing.
function wheat(m: Model, x: number, y: number, z: number, h: number, a: number, bare = 0) {
  const point = (l: number, w = 0): Point => [
    x + l * Math.sin(a) + w * Math.cos(a),
    y + l * Math.cos(a) - w * Math.sin(a),
    z,
  ]
  m.rod(x, y, z, ...point(h), 0.014, straw)
  for (const k of [-1, 1]) {
    m.rod(...point(0.24 * h), ...point(0.62 * h, k * 0.093), 0.029, '#b38526', 'matte', 'twig')
    for (let n = 0; n < 5; n++) {
      const t = h - 0.21 + 0.045 * n
      m.shape(
        'seed',
        ...point(t, k * 0.022),
        0.038,
        0.087,
        0.046,
        n + 1 <= bare * 5 ? '#92642b' : k === 1 ? honey : '#e5a139',
        'matte',
        -a - k * 0.436,
      )
      if (m.detail) m.rod(...point(t, k * 0.025), ...point(t + 0.122, k * 0.061), 0.004, '#f8d08b')
    }
  }
}
export function crop(m: Model, i: number, p: number) {
  const f = clamp(p),
    s = clamp(p - 1)
  m.shape('round', 0, 0.07, 0, 2.24, 0.14, 1.74, '#e7ba96', 'soil')
  for (const z of [-0.887, 0.887]) m.beam(0, 0.094, z, 2.32, 0.192, 0.067, oak)
  for (const x of [-1.122, 1.122]) m.beam(x, 0.094, 0, 0.063, 0.192, 1.85, oak)
  for (let j = 0; j < (m.detail ? 420 : 136); j++) {
    const x = noise(j) * 2.14 - 1.07,
      z = noise(j + 600) * 1.63 - 0.815,
      sz = 0.03 + noise(j + 453) * 0.086
    if (i === 1 && Math.abs(z) < 0.193) continue
    m.shape('pebble', x, 0.142, z, sz, 0.063, sz, j % 3 ? '#65422a' : '#412a1d', 'matte', x, z)
  }
  if (i === 0) {
    const start: Point = [-0.775, 0.345, -0.56]
    dish(m, -0.775, 0.157, -0.56, 0.469, 0.167)

    for (let j = 1; j < 15; j++) {
      const x = ((j % 5) - 2) * 0.379,
        z = (Math.floor(j / 5) - 1) * 0.388
      const fall = smooth((f - j * 0.051) * 4.34),
        cover = smooth(s * 3 - j * 0.033),
        grow = smooth((s - 0.45) * 2 - noise(j) * 0.12)
      const u = mix(start[0] + 0.14 * Math.cos(j * 2.4), x, fall),
        v = mix(start[1], 0.179, fall) + 0.42 * Math.sin(pi * fall),
        w = mix(start[2] + 0.119 * Math.sin(j * 2.4), z, fall)
      kernel(m, u, v, w, j, 1.68)
      if (j === 7)
        m.mark(
          p > 1.49 ? 'Later · green shoots' : p > 1 ? 'Covering soil' : 'Wheat seed',
          u,
          p > 1.49 ? 0.39 : p > 1 ? 0.226 : v,
          w,
        )

      for (const k of [-1, 1]) {
        m.shape(
          'bud',
          x,
          0.159 + 0.035 * cover,
          z + k * (0.124 - 0.077 * cover),
          0.319,
          0.148,
          0.165,
          '#71452e',
        )
        if (grow)
          m.shape(
            'seed',
            x + k * 0.064 * grow,
            0.231 + 0.147 * grow,
            z,
            0.065 * grow,
            0.32 * grow,
            0.019,
            '#77ad31',
            'matte',
            -k * 0.53,
          )
      }
      if (grow) m.rod(x, 0.209, z, x, 0.23 + 0.207 * grow, z, 0.019, '#589238')
    }
  } else if (i === 1) {
    const x = p - 0.998
    for (let j = 0; j < 32; j++) {
      const u = (j - 15.5) / 15,
        loose = smooth((x - u + 0.037) * 9)
      m.shape('board', u, 0.157 - 0.051 * loose, 0, 0.069, 0.072, 0.4, '#654228')
      for (const k of [-1, 1])
        m.shape(
          'bud',
          u,
          0.158 + 0.075 * loose + 0.13 * Math.sin(pi * loose),
          k * (0.093 + 0.13 * loose),
          0.123 + 0.04 * noise(j * 3),
          0.107 + (0.09 + 0.053 * noise(j)) * loose,
          0.215,
          j % 3 ? '#80533b' : '#643c22',
          'matte',
          noise(j),
        )
    }
    m.rod(x, 0.28, 0, x + 0.39, 0.944, 0.295, 0.058, oak, 'wood')
    m.shape('round', x, 0.214, 0, 0.046, 0.208, 0.332, '#828486', 'steel', -0.24)
    m.shape('round', x + 0.025, 0.304, 0, 0.076, 0.083, 0.133, dark, 'wood')
    m.mark(p > 1 ? 'Open furrow' : 'Soil breaking', p > 1 ? -0.33 : x, 0.142, 0)
  } else if (i === 2) {
    for (let j = 0; j < 20; j++) {
      const u = ((j % 10) - 4.5) * 0.182,
        z = j < 10 ? 0.217 : -0.224,
        x = u + noise(j) * 0.066
      const cut = smooth((p - Math.floor(j / 10) - (u + 0.86) * 0.485) * 6.3)
      m.rod(x, 0.14, z, x, 0.293, z, 0.016, straw)
      wheat(
        m,
        x + Math.max(0.014, -x * 0.853) * cut,
        0.292 - 0.095 * cut,
        z + 0.12 * cut,
        0.688 + 0.188 * noise(j + 15),
        -0.079 - 1.49 * cut,
      )
    }
    const x = (p > 1 ? p - 1 : p) * 2.06 - 1,
      z = p > 1 ? -0.224 : 0.217
    m.curve(
      [
        [x - 0.26, 0.29, z + 0.27],
        [x, 0.29, z + 0.15],
        [x + 0.04, 0.29, z],
        [x, 0.29, z - 0.163],
        [x - 0.14, 0.29, z - 0.22],
      ],
      0.038,
      '#c4cdd3',
      'steel',
    )
    m.rod(x - 0.26, 0.291, z + 0.27, x - 0.63, 0.34, z + 0.336, 0.078, oak, 'wood')
    m.mark(p > 1.7 ? 'Rooted stubble' : 'Cutting point', p > 1.7 ? 0.46 : x, 0.293, z)
  } else {
    for (let j = 0; j < 20; j++) {
      const k = smooth(f * 1.54 - noise(j) * 0.54),
        z = (j - 9.5) * 0.079
      wheat(
        m,
        mix(-0.98 + noise(j) * 0.47, -0.728 + noise(j) * 0.1, k),
        0.213 + 0.196 * k + Math.cos(j * 2.4) * k * 0.115,
        mix(z, 0.134 * Math.sin(j * 2.4), k),
        1.37 + noise(j) * 0.164,
        pi / 2,
      )
    }
    for (let j = 0; j < 4; j++) {
      const t = clamp(4 * s - j)
      if (t)
        m.stroke(
          Array.from({ length: 41 }, (_, n): Point => [
            -0.128 + j * 0.032,
            0.408 + 0.172 * Math.cos((n * pi * t) / 20),
            0.172 * Math.sin((n * pi * t) / 20),
          ]),
          0.027,
          cream,
        )
    }
    m.mark(p > 1 ? 'Binding twine' : 'Cut stalks', p > 1 ? -0.108 : 0.56, 0.496, 0.08)
  }
}
function thresh(m: Model, p: number) {
  const hit = 0.5 - 0.5 * Math.cos(4 * pi * p),
    x = 0.28 + p * 0.154
  for (let j = 0; j < 9; j++)
    wheat(
      m,
      -0.944 + 0.073 * noise(j),
      1.003,
      (j - 4) * 0.102,
      1.434 + 0.088 * noise(j + 9),
      pi / 2,
      clamp(p * 0.63),
    )
  const h = 1.098 + 0.418 * (1 - hit)
  m.rod(x, h, -0.53, x, h, 0.53, 0.107, oak, 'wood')
  m.rod(x, h, -0.458, x - 0.731, h + 0.34, -0.312, 0.063, dark, 'wood')
  for (const k of [-1, 1]) m.shape('hoop', x, h, 0.408 * k, 0.115, 0.115, 0.62, '#543319', 'steel')
  for (let j = 0; j < 60; j++) {
    const t = clamp((p - 0.245 - Math.floor(j / 15) * 0.5) * 4.12),
      a = noise(j + 107) * pi * 2
    if (!t) continue
    const X = 0.397 + 0.118 * noise(j) + Math.cos(a) * t * 0.479,
      Y = 1.004 - 0.057 * t + 0.206 * Math.sin(t * pi),
      Z = (noise(j) - 0.5) * 0.79 + 0.19 * t * Math.sin(a)
    if (j % 3) kernel(m, X, Y, Z, j)
    else m.shape('seed', X, Y, Z, 0.051, 0.134, 0.012, '#fff0a4', 'matte', a, a, 1)
  }
  m.mark(
    p < 0.23 ? 'Kernels in the ear' : p > 1.8 ? 'Loose grain' : 'Threshing stick',
    p > 1.8 ? 0.636 : x,
    p > 1.8 ? 0.956 : h,
    0.29,
  )
}
function sort(m: Model, i: number, p: number) {
  const select = i === 6,
    x = -0.381,
    s = clamp(p - 1)
  const lift = select ? 0 : 0.151 * Math.sin(pi * p * 0.5)
  dish(m, x, 0.918 + lift, 0, 1.157, 0.22, '#165667')
  if (select) dish(m, 0.659, 0.918, 0, 0.563, 0.149)
  const throwTime = clamp((p - 0.53) / 1.18)
  for (let j = 0; j < (m.detail ? 192 : 88); j++) {
    const r = Math.sqrt(noise(j)) * 0.426,
      a = j * 2.4,
      light = !select && j % 3 === 0
    const t = select ? 0 : clamp(throwTime * 1.24 - 0.24 * noise(530 + j))
    const X = x + Math.sin(a) * r + (light ? 1.071 * t * t : 0.079 * Math.sin(t * pi)),
      Z = Math.cos(a) * r
    const y = 1.107 + 0.078 * (1 - r * 2) + 0.029 * noise(j + 18) + lift
    const Y = mix(y, light ? 0.946 : y, t * t) + Math.sin(pi * t) * (0.414 + noise(j + 77) * 0.16)
    if (light) m.shape('seed', X, Y, Z, 0.049, 0.118, 0.015, '#ffffb3', 'matte', j + t * 6, j, 1.23)
    else kernel(m, X, Y, Z, j, 1.13)
  }
  if (!select) {
    m.mark(
      p < 0.56
        ? 'Grain & chaff'
        : p < 1
          ? 'Tossed mixture'
          : p < 1.65
            ? 'Wind carries chaff'
            : 'Separated husks',
      x + 1.071 * throwTime ** 2,
      1.14 + lift + 0.479 * Math.sin(pi * throwTime) - 0.192 * throwTime ** 2,
      0.054,
    )
    return
  }
  const active = p < 1 ? 0 : s < 0.5 ? 1 : 2
  for (let j = 0; j < 3; j++) {
    const t = clamp(j === 0 ? p : s * 2 - j + 1),
      travel = smooth((t - 0.24) / 0.52),
      arc = Math.sin(pi * travel)
    const X = mix(x + (j - 1) * 0.214, 0.657 + (j - 1) * 0.116, travel),
      Z = mix(0.154 * (j % 2 ? 1 : -1), 0.054 * j - 0.064, travel)
    const Y = mix(1.231, 1.039, travel) + 0.297 * arc
    m.shape('pebble', X, Y, Z, 0.139, 0.118, 0.147, '#465369', 'matte', j, j)
    if (j !== active) continue
    // Empty fingers travel back above the mixture between successive picks.
    const back = smooth((t - 0.824) / 0.176)
    const open = 1 - smooth(t / 0.24) + smooth((t - 0.76) / 0.11)
    const h = mix(Y + 0.021 + 0.25 * open, j === 2 ? 1.875 : 1.502, back) + 0.15 * Math.sin(pi * back)
    const palmX = mix(X, j === 2 ? 0.92 : x + j * 0.214, back)
    const palmZ = mix(Z, 0.154 * ((j + 1) % 2 ? 1 : -1), back)
    m.oval(palmX + 0.035, h + 0.243, palmZ - 0.101, 0.309, 0.238, 0.228, '#d9986c', -0.23)
    m.rod(palmX + 0.04, h + 0.277, palmZ - 0.11, palmX + 0.093, h + 0.44, palmZ - 0.297, 0.211, '#da9769')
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
      const v = palmX + k * (0.088 + 0.049 * open)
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
    m.mark(p === 2 ? 'Stones removed' : 'Stone', X, Y, Z)
  }
}
function mill(m: Model, p: number) {
  const x = -0.19,
    a = p * pi * 2
  m.shape('disk', x, 1.069, 0, 1.115, 0.303, 1.115, '#c1b2a1', 'linen')
  m.shape('disk', x, 1.247, 0, 1.057, 0.054, 1.057, '#746258')
  m.shape('disk', x, 1.399, 0, 1.089, 0.272, 1.089, '#baa691', 'linen', 0, a)
  for (let j = 0; j < 28; j++) {
    const b = a + (j * pi) / 14
    m.rod(
      x + 0.133 * Math.cos(b),
      1.536,
      0.133 * Math.sin(b),
      x + 0.531 * Math.cos(b + 0.218),
      1.536,
      0.531 * Math.sin(b + 0.218),
      0.008,
      '#6a5a49',
    )
    m.rod(
      x + 0.544 * Math.cos(b),
      1.308,
      0.544 * Math.sin(b),
      x + 0.544 * Math.cos(b),
      1.507,
      0.544 * Math.sin(b),
      0.017,
      '#776e62',
    )
  }
  m.shape('bowl', x, 1.534, 0, 0.434, 0.199, 0.434, '#c08a52', 'wood')
  m.shape('disk', x, 1.573, 0, 0.266, 0.009, 0.266, '#37251c')
  m.shape('ring', x, 1.557, 0, 0.289, 0.061, 0.289, '#7f7167')
  const u = x + 0.41 * Math.sin(a),
    z = 0.41 * Math.cos(a)
  m.shape('pole', u, 1.69, z, 0.082, 0.347, 0.082, oak, 'wood')
  m.oval(u, 1.877, z, 0.111, 0.095, 0.111, dark)
  for (let j = 0; j < 22; j++) {
    const t = clamp(p * 2.6 - j * 0.187)
    if (t < 1)
      kernel(
        m,
        x + Math.cos(j * 7) * 0.09 * (1 - t),
        1.658 + (1 - t) * 0.004 * j - 0.127 * t,
        Math.sin(j * 7) * 0.08,
        j,
      )
  }
  m.beam(0.431, 1.153, 0, 0.331, 0.042, 0.198, oak, -0.383)
  for (const k of [-1, 1]) m.beam(0.431, 1.19, k * 0.092, 0.325, 0.083, 0.023, dark, -0.383)
  for (let j = 0; j < 72; j++) {
    const t = clamp(p * 3.7 - j * 0.082 - 0.25)
    if (!t) continue
    const r = 0.286 * noise(j),
      b = j * 2.41
    m.shape(
      'bud',
      mix(0.365, 0.69 + r * Math.sin(b), t),
      mix(1.234, 0.976 - 0.128 * r, t * t),
      t * r * Math.cos(b),
      0.057,
      0.053,
      0.06,
      cream,
    )
  }
  if (p > 0.2)
    m.shape(
      'ball',
      0.686,
      0.943,
      0,
      0.583 * smooth(p),
      0.221 * smooth(p / 2),
      0.49 * smooth(p),
      cream,
      'linen',
    )
  if (p < 1) m.mark('Whole grain', x, 1.574, 0)
  else m.mark('Ground flour', 0.68, 1.012, 0.036)
}
function sieve(m: Model, p: number) {
  const s = clamp(p - 1),
    x = 0.121 * Math.sin(s * 12 * pi),
    y = 1.145 + 0.499 * smooth(p)
  m.shape('ring', x, y, 0, 1.151, 0.202, 1.151, oak, 'wood')
  for (const k of [-1, 1]) {
    m.shape('ring', x, y + 0.072 * k, 0, 1.162, 0.025, 1.162, '#69482f', 'steel')
    for (let j = -11; j <= 11; j++) {
      const u = j * 0.045,
        v = Math.sqrt(0.535 ** 2 - u ** 2)
      if (k === 1) m.rod(x + u, y - 0.086, -v, x + u, y - 0.086, v, 0.007, '#49362a', 'steel')
      else m.rod(x - v, y - 0.09, u, x + v, y - 0.09, u, 0.007, '#49362a', 'steel')
    }
  }
  for (let j = 0; j < 58; j++) {
    const a = j * 2.4,
      r = noise(j) * 0.483
    m.shape(
      'seed',
      x + r * Math.sin(a),
      y - 0.047 + 0.102 * (1 - s) + 0.045 * Math.abs(x * 7),
      r * Math.cos(a),
      0.068,
      0.092,
      0.032,
      '#994316',
      'matte',
      0,
      a,
      pi / 2,
    )
  }
  if (s < 1)
    m.shape(
      'ball',
      x,
      y - 0.058,
      0,
      1.042 * Math.sqrt(1 - s * s),
      0.227 * (1 - s) + 0.002,
      1.04 * Math.sqrt(1 - s * s),
      cream,
      'linen',
    )
  for (let j = 0; j < (m.detail ? 420 : 110); j++) {
    const f = clamp(s * 4 - noise(j) * 3)
    if (f === 0 || f === 1) continue
    const r = 0.428 * Math.sqrt(noise(j + 76))
    m.shape(
      'pebble',
      r * Math.sin(j) + x * (1 - f),
      y - 0.087 - 0.591 * f * f,
      r * Math.cos(j),
      0.019,
      0.025,
      0.019,
      cream,
    )
  }
  if (s)
    m.shape('ball', 0, 0.922, 0, 0.97 * Math.sqrt(s), 0.353 * s, 0.953 * Math.sqrt(s), cream, 'linen')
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
  const tilt = 1.44 * Math.sin(pi * f),
    x = -0.32 - 0.255 * (1 - Math.sin(pi * f)),
    y = 1.694 + 0.156 * (1 - Math.sin(pi * f))
  if (f < 1) {
    m.shape(
      'jug',
      x - 0.358 * Math.sin(tilt),
      y - 0.358 * Math.cos(tilt),
      0,
      0.324,
      0.358,
      0.324,
      '#be6036',
      'glaze',
      -tilt,
    )
    m.rod(x - 0.025 * Math.sin(tilt), y - 0.025 * Math.cos(tilt), 0, x, y, 0, 0.208, cream, 'glaze')
    if (f > 0.18 && f < 0.82)
      m.curve(
        [
          [x, y - 0.044, 0],
          [x + 0.071, y - 0.086, 0],
          [-0.109, 1.273, 0],
        ],
        0.044 * Math.sin(((f - 0.18) * pi) / 0.64),
        water,
        'glaze',
      )
  }
  const phase = pi * 6 * s,
    press = Math.sin(phase) * 0.5 + 0.5
  m.oval(
    0,
    1.182,
    0,
    1.063 - 0.193 * mixing,
    0.221 + 0.117 * mixing,
    0.991 - 0.252 * mixing,
    lerp(cream, '#f0bd77', mixing),
  )
  if (f > 0.2 && s < 0.72)
    m.shape(
      'ball',
      -0.094,
      1.295,
      0,
      0.582 * smooth(f) * (1 - s / 0.72),
      0.048,
      0.521 * smooth(f) * (1 - s / 0.72),
      water,
      'glaze',
    )
  for (let j = 0; j < 64; j++) {
    const r = (0.208 + 0.218 * noise(j)) * (1 - mixing * 0.65),
      a = j * 2.4 + phase
    m.shape(
      'bud',
      r * Math.sin(a),
      1.257 + 0.023 * noise(j),
      r * Math.cos(a),
      0.153,
      0.081,
      0.146,
      lerp(cream, '#e6ac63', mixing),
    )
  }
  for (const k of [-1, 1])
    m.oval(
      k * 0.174,
      1.224 + 0.06 * mixing + 0.052 * press * k * mixing - 0.22 * smooth((s - 0.74) / 0.26),
      0,
      0.439,
      0.134 + 0.154 * mixing,
      0.656,
      lerp(cream, '#f1c381', mixing),
      k * 0.43,
    )
  if (s > 0) {
    const u = 0.213 * Math.cos(phase),
      v = 0.182 * Math.sin(phase),
      h = 1.391 + 0.087 * Math.cos(phase * 2) + 0.218 * smooth((s - 0.89) / 0.11)
    m.rod(u, h, v, u + 0.243, h + 0.49, v - 0.132, 0.059, oak, 'wood')
    m.shape('ball', u, h, v, 0.238, 0.312, 0.073, oak, 'wood', -0.473, phase)
  }
  m.mark(
    p === 0 ? 'Dry flour' : p < 1 ? 'Water' : s < 0.83 ? 'Folding dough' : 'One mass of dough',
    p === 0 ? 0 : p < 1 ? -0.153 : 0,
    p === 0 ? 1.301 : p < 1 ? 1.374 : 1.412,
    0,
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
      'round',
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
  for (let j = 0; j < 28; j++) {
    const x = j % 2 ? -0.529 : 0.529
    m.shape(
      'bud',
      x + noise(j) * 0.134 - 0.067,
      1.156,
      noise(j + 17) * 0.718 - 0.351,
      0.101,
      0.103,
      0.146,
      j % 3 ? '#ff6b1d' : '#ffd570',
      'light',
    )
  }
  const z = 0.79 - 0.844 * f
  if (s < 0.99) m.beam(0, 1.146, z + 1.45 * s, 0.827, 0.066, 0.702, oak)
  if (s < 0.99) m.rod(0, 1.134, z + 0.274 + 1.45 * s, 0, 1.134, z + 1.067 + 1.45 * s, 0.064, dark, 'wood')
  const y = 1.242 + 0.053 * s - 0.047 * smooth(s * 4),
    h = 0.146 + 0.218 * s
  m.shape('ball', 0, y, z, 0.731 + 0.092 * s, h, 0.53 + 0.089 * s, lerp(cream, '#b04d11', s), 'linen')
  for (let j = -1; j <= 1; j++) {
    const x = j * 0.173
    m.shape(
      'ball',
      x,
      y + h * (j ? 0.446 : 0.487),
      z,
      0.047 + 0.018 * s,
      0.022,
      0.206,
      lerp('#ca9149', '#ffcb69', s),
      'matte',
      -j * 0.19,
      -0.45,
    )
  }
  m.mark(s > 0.7 ? 'Risen loaf' : p > 1 ? 'Browning crust' : 'Soft dough', 0, y + 0.5 * h, z)
}
export function bread(m: Model, i: number, p: number) {
  if (i === 4) thresh(m, p)
  else if (i <= 6) sort(m, i, p)
  else if (i === 7) mill(m, p)
  else if (i === 8) sieve(m, p)
  else if (i === 9) knead(m, p)
  else bake(m, p)
}
