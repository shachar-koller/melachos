import { Model, type Point } from './model'

export const characters = {
  charedi: { name: 'Charedi', outfit: 'Suit, tie and fedora', cloth: '#191b23' },
  chassid: { name: 'Chassid', outfit: 'Frock and shtreimel', cloth: '#221f29' },
  dati: { name: 'Dati Leumi', outfit: 'Kippah srugah and techelet', cloth: '#248375' },
  villager: { name: 'Villager', outfit: 'Tunic and satchel', cloth: '#256184' },
}
export type Character = keyof typeof characters
export const characterIds = Object.keys(characters) as Character[]
const linen = '#fff9e9',
  black = '#1a1820',
  blue = '#1643ba'
const sides = [-1, 1]

export function headwear(m: Model, id: Character, at: (x: number, y: number, z: number) => Point) {
  if (id === 'charedi') {
    const seat = at(0, 0.119, -0.016)
    for (const form of ['hatBrim', 'fedora'] as const)
      m.shape(form, ...seat, 1, 1, 1, '#171820', 'matte')
    m.shape('hatRibbon', ...seat, 1, 1, 1, '#0b0b10', 'hide')
    m.shape('ribbonBow', ...seat, 1, 1, 1, '#191a21', 'hide')
    m.shape('round', ...at(-0.194, 0.153, -0.016), 0.015, 0.044, 0.022, '#101016', 'hide')
    const metal = '#585762'
    for (const form of ['spectaclesL', 'spectaclesR', 'templeL', 'templeR'] as const)
      m.shape(form, ...at(0, 0, 0), 1, 1, 1, metal, 'steel')
    for (const k of sides) {
      m.shape('round', ...at(k * 0.124, 0.028, 0.168), 0.014, 0.012, 0.008, metal, 'steel')
      m.oval(...at(k * 0.124, 0.028, 0.173), 0.005, 0.005, 0.003, '#c5c3ba')
    }
    m.curve(
      [at(-0.015, 0.021, 0.19), at(0, 0.026, 0.195), at(0.015, 0.021, 0.19)],
      0.005,
      metal,
      'steel',
    )
  } else if (id === 'chassid') {
    m.shape('shtreimel', ...at(0, 0.122, -0.016), 1, 1, 1, '#50352c', 'fur')
    // Fine guard hairs break up the rim above the dense undercoat.
    for (let i = 0; i < 960; i++) {
      const a = (i * Math.PI) / 480,
        radius = 0.278 + 0.006 * Math.cos(i * 12.13)
      const top = 0.366 + 0.009 * Math.sin(17 * a) + 0.009 * Math.sin(i * 3.7)
      m.rod(
        ...at(0.26 * Math.sin(a), 0.328, 0.267 * Math.cos(a) - 0.016),
        ...at(radius * Math.sin(a + 0.04), top, radius * 1.025 * Math.cos(a + 0.04) - 0.016),
        0.003,
        i % 3 ? '#39221c' : '#614335',
        'matte',
        'fibre',
      )
    }
    m.shape('disk', ...at(0, 0.308, -0.016), 0.37, 0.019, 0.37, '#211a1a', 'cloth')
    for (const curl of ['payosL', 'payosR'] as const)
      m.shape(curl, ...at(0, 0, 0), 1, 1, 1, '#40251b', 'hair')
  } else if (id === 'dati') {
    m.shape('srugah', ...at(0, 0.162, -0.038), 0.97, 1.015, 1.01, '#ffffff', 'cloth', 0, 0, -0.197)
  }
}

function jacket(m: Model, long: boolean, cloth: string) {
  const y = 1.16
  const facing = long ? '#39323e' : '#272a35'
  m.shape(long ? 'frock' : 'jacket', 0, y, 0, 1, 1, 1, cloth, 'cloth')
  m.shape('barrel', 0, 1.453, 0, 0.218, 0.056, 0.213, linen, 'matte')
  m.shape(long ? 'shirtFront' : 'dressShirt', 0, y, 0, 1, 1, 1, long ? linen : '#fffefa', 'matte')
  if (!long) {
    m.shape('tie', 0, y, 0, 1, 1, 1, '#20345c', 'hide')
    m.shape('tieKnot', 0, 1.385, 0.201, 1, 1, 1, '#1b2b4d', 'hide')
    for (let i = 0; i < 9; i++) {
      const h = 1.101 + 0.027 * i
      for (const x of i % 2 ? [0] : [-0.012, 0.012])
        m.shape(
          'round',
          x,
          h,
          0.205 - 0.56 * Math.max(0, h - 1.358),
          0.005,
          0.005,
          0.004,
          '#a7b8d4',
          'cloth',
          Math.PI / 4,
        )
    }
    m.shape('round', 0, 1.014, 0.172, 0.164, 0.042, 0.023, '#131217', 'hide')
    m.shape('round', 0, 1.014, 0.184, 0.065, 0.04, 0.01, '#928d80', 'steel')
    m.shape('round', 0, 1.014, 0.19, 0.051, 0.028, 0.007, '#17151a', 'hide')
    for (const edge of ['suitEdgeL', 'suitEdgeR'] as const)
      m.shape(edge, 0, y, 0, 1, 1, 1, cloth, 'cloth')
  }
  for (const k of sides) {
    const lapel = long ? (k < 0 ? 'lapelL' : 'lapelR') : k < 0 ? 'suitLapelL' : 'suitLapelR'
    m.shape(lapel, 0, y, 0, 1, 1, 1, facing, 'hide')
    m.shape(k < 0 ? 'collarL' : 'collarR', 0, y, 0, 1, 1, 1, linen, 'matte')
    m.shape(k < 0 ? 'flapL' : 'flapR', 0, 0, 0, 1, 1, 1, facing, 'cloth')
    if (long) {
      m.shape(
        'round',
        0.082 * k,
        1.004,
        -0.154,
        0.174,
        0.05,
        0.024,
        facing,
        'cloth',
        -0.056 * k,
        -0.23 * k,
      )
      m.oval(0.133 * k, 0.998, -0.15, 0.026, 0.026, 0.018, black)
      for (const h of [1.127, 1.076, 0.96])
        m.shape('hornButton', 0.066 * k, h, 0.162, 0.031, 0.031, 0.032, '#55505a', 'eye')
    }
  }
  if (long) {
    // Wrapped silk gartel with overlapping bands at the natural waist.
    for (let i = 0; i < 4; i++)
      m.shape(
        'disk',
        0,
        1.013 + 0.012 * i,
        0,
        0.455,
        0.016,
        0.336,
        i % 2 ? '#191720' : '#2b2833',
        'hide',
        -0.024,
      )
    m.curve(
      [
        [0, 0.51, -0.235],
        [0, 0.715, -0.207],
        [0, 0.983, -0.155],
      ],
      0.008,
      black,
    )
    m.curve(
      [
        [0.035, 0.51, 0.231],
        [0.035, 0.795, 0.188],
        [0.035, 1.08, 0.153],
      ],
      0.009,
      black,
    )
  } else {
    for (const h of [1.004, 1.114])
      m.shape('hornButton', -0.075, h, 0.188, 0.025, 0.025, 0.028, '#393943', 'eye')
    m.shape('round', 0.163, 1.266, 0.133, 0.096, 0.02, 0.019, facing, 'cloth', 0.11, 0.51)
  }
}

// Each corner has a bound section, five knots and a loose fringe. The
// white and blue ends part below the final knot so both read at game scale.
function tzitzit(m: Model, k: number, side: number) {
  const at = (t: number, dx = 0): Point => [
    k * (0.088 + 0.018 * t + dx),
    0.013 - 0.34 * t,
    side * (0.094 + 0.068 * Math.sin(t * 2.2)),
  ]
  for (let i = 0; i < 4; i++) {
    const t = i * 0.113
    m.rod(...at(t), ...at(t + 0.113), 0.021, i % 2 ? linen : blue, 'linen')
    for (let j = 1; j <= 3; j++)
      m.oval(...at(t + 0.026 * j), 0.024, 0.009, 0.024, i % 2 ? linen : blue)
  }
  for (let i = 0; i <= 4; i++) m.oval(...at(i * 0.113), 0.025, 0.016, 0.024, linen)
  for (let j = 0; j < 8; j++) {
    const d = (j - 3.5) * 0.009
    const p = at(0.93 + 0.062 * Math.cos(j * 4), d)
    p[2] += 0.014 * Math.cos(j * 2)
    m.curve([at(0.45), at(0.69, d * 0.7), p], 0.0065, j === 2 || j === 3 ? blue : linen, 'matte', 7)
  }
}

export function outfit(m: Model, id: Exclude<Character, 'villager'>) {
  const cloth = characters[id].cloth
  if (id !== 'dati') return jacket(m, id === 'chassid', cloth)
  m.shape('tee', 0, 1.15, 0, 1, 1, 1, cloth, 'cloth')
  m.shape('disk', 0, 1.445, 0, 0.231, 0.04, 0.209, '#124e50', 'cloth')
  m.shape('hoop', 0, 1.453, 0, 0.229, 0.211, 0.15, '#8dd3bf', 'cloth', 0, 0, Math.PI / 2)
  m.shape('patchPocket', 0, 1.25, 0, 1, 1, 1, '#1d7169', 'cloth')
  m.curve(
    [
      [0.073, 1.296, 0.184],
      [0.129, 1.296, 0.168],
      [0.184, 1.296, 0.136],
    ],
    0.006,
    '#63af9f',
    'cloth',
    12,
  )
}

export function trousers(m: Model, id: Character, side: number) {
  const jeans = id === 'dati'
  const pants = jeans ? '#305989' : id === 'charedi' ? '#272932' : '#24202b'
  m.shape('trousers', 0, 0, 0, 1, 1, jeans ? 0.94 : 1, pants, 'cloth')
  const shoe = jeans ? '#d1a567' : '#211e22'
  m.shape('shoe', 0, -0.861, 0, 1, 1, 1, shoe, 'hide')
  m.shape('sole', 0, -0.861, 0, 1, 1, 1, jeans ? linen : '#121119', 'matte')
  for (let j = 0; j < 3; j++) {
    const y = -0.753 + j * 0.011,
      z = 0.15 - j * 0.018
    for (const k of sides)
      m.curve(
        [
          [-0.045 * k, y - 0.008, z + 0.006],
          [0, y + 0.006, z],
          [0.045 * k, y + 0.002, z - 0.009],
        ],
        0.007,
        jeans ? linen : '#534e5c',
        'matte',
        8,
      )
  }
  if (jeans) {
    for (const corner of sides) tzitzit(m, side, corner)
    m.shape('disk', 0, -0.695, 0, 0.186, 0.042, 0.223, '#5281ad', 'cloth')
    m.curve(
      [
        [0.112 * side, 0, 0],
        [0.106 * side, -0.325, 0],
        [0.101 * side, -0.535, 0],
        [0.088 * side, -0.664, 0],
      ],
      0.008,
      '#9a865b',
    )
    m.shape('round', 0, -0.072, -0.134, 0.133, 0.128, 0.017, '#284977', 'cloth')
    m.stroke(
      [
        [-0.055, -0.08, -0.146],
        [0, -0.104, -0.146],
        [0.055, -0.08, -0.146],
      ],
      0.007,
      '#be9455',
    )
  }
}

export function sleeve(m: Model, id: Character, side: number) {
  const cloth = characters[id].cloth,
    x = side * 0.053
  if (id === 'dati') {
    m.rod(x, -0.57, 0.08, x, -0.168, 0, 0.161, '#d59c7b', 'skin', 'wrist')
    m.shape('sleeve', x * 0.44, -0.052, 0, 0.224, 0.294, 0.24, cloth, 'cloth', side * 0.18)
    m.shape('disk', x * 0.87, -0.173, 0, 0.214, 0.025, 0.226, '#186360', 'cloth', side * 0.18)
    return
  }
  m.shape(side < 0 ? 'coatArmL' : 'coatArmR', 0, 0, 0, 1, 1, 1, cloth, 'cloth')
  if (id === 'villager') {
    m.rod(x, -0.552, 0.077, x, -0.47, 0.056, 0.205, '#18344e', 'cloth', 'cuff')
    m.rod(x, -0.531, 0.072, x, -0.52, 0.069, 0.218, '#f1c677', 'cloth')
  } else {
    m.shape('disk', x, -0.555, 0.08, 0.139, 0.033, 0.15, linen, 'cloth')
    for (let j = 0; j < 3; j++)
      m.oval(
        x + side * 0.078,
        -0.518 + j * 0.026,
        0.068 - j * 0.007,
        0.016,
        0.018,
        0.018,
        '#524951',
      )
  }
}
