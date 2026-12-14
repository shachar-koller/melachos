import * as T from 'three'
import { Model, noise } from './model'
import { characterIds, characters, type Character } from './wardrobe'
import { items } from './lessons'

const brass = '#e6ae54',
  walnut = '#844426',
  steel = '#768799'
const pi = Math.PI

function fieldBook(m: Model) {
  // The page block sits inside two leather boards, with a rounded spine,
  // raised bands, a cloth bookmark and a gilt ear of wheat on the cover.
  const leather = '#88391f'
  for (let j = 0; j < 9; j++)
    m.shape(
      'round',
      0.006,
      0.184,
      -0.24 + j * 0.0075,
      0.185,
      0.246,
      0.0074,
      j % 3 ? '#f2dcab' : '#dac187',
    )
  for (const z of [-0.249, -0.171])
    m.shape('round', 0, 0.184, z, 0.219, 0.269, 0.018, leather, 'hide')
  m.shape('round', -0.097, 0.184, -0.21, 0.041, 0.27, 0.096, '#662a1d', 'hide')
  for (const y of [0.082, 0.102, 0.266, 0.286])
    m.shape('round', -0.097, y, -0.21, 0.045, 0.009, 0.1, brass, 'brass')
  m.shape('board', 0.058, 0.041, -0.204, 0.019, 0.074, 0.005, '#168585', 'cloth')
  for (const k of [-1, 1]) {
    m.rod(0.012 + k * 0.081, 0.067, -0.161, 0.012 + k * 0.081, 0.301, -0.161, 0.003, brass, 'brass')
    m.rod(
      -0.069,
      0.184 + 0.117 * k,
      -0.161,
      0.093,
      0.184 + 0.117 * k,
      -0.161,
      0.003,
      brass,
      'brass',
    )
    for (const s of [-1, 1])
      m.shape(
        'round',
        0.012 + k * 0.074,
        0.184 + s * 0.11,
        -0.161,
        0.012,
        0.012,
        0.005,
        brass,
        'brass',
        pi / 4,
      )
    for (let j = 0; j < 5; j++)
      m.shape(
        'seed',
        0.012 + k * 0.015,
        0.159 + j * 0.019,
        -0.16,
        0.015,
        0.036,
        0.007,
        brass,
        'brass',
        -0.88 * k,
      )
  }
  m.rod(0.012, 0.103, -0.16, 0.012, 0.24, -0.16, 0.004, brass, 'brass')
  m.shape('seed', 0.012, 0.25, -0.16, 0.016, 0.036, 0.007, brass, 'brass')
}

function seedBag(m: Model) {
  m.shape('seedPouch', 0, 0.113, -0.203, 0.19, 0.184, 0.19, '#bb8144', 'cloth')
  m.oval(0, 0.192, -0.203, 0.144, 0.027, 0.144, '#af6025')
  for (let j = 0; j < 65; j++) {
    const r = 0.065 * Math.sqrt(j / 65)
    m.shape(
      'wheatberry',
      r * Math.sin(j * 2.4),
      0.211 - r * 0.22,
      -0.203 + r * Math.cos(j * 2.4),
      0.015,
      0.029,
      0.014,
      j % 3 ? '#ffcb62' : '#e69d32',
      'matte',
      0,
      j,
      -pi / 2,
    )
  }
  for (const y of [0.156, 0.165, 0.174])
    m.shape('hoop', 0, y, -0.203, 0.163, 0.163, 0.251, '#634026', 'linen', 0, 0, pi / 2)
  for (const k of [-1, 1])
    m.curve(
      [
        [-0.035, 0.166, -0.126],
        [-0.048 + k * 0.032, 0.14, -0.097],
        [-0.063 + k * 0.028, 0.088, -0.105],
      ],
      0.008,
      '#634026',
      'linen',
      8,
    )
}

function sheaf(m: Model) {
  for (let j = 0; j < 10; j++) {
    const angle = j * 2.4,
      r = 0.079 * Math.sqrt(j / 10)
    const x = Math.cos(angle) * r,
      z = -0.212 + Math.sin(angle) * r * 0.8
    const y = 0.208 + 0.099 * noise(j)
    m.rod(-x * 0.42, -0.084, -0.212, x, y + 0.093, z, 0.005, '#c48629')
    for (const side of [-1, 1]) {
      for (let k = 0; k < 6; k++) {
        const u = x + 0.009 * side,
          v = y + k * 0.016
        m.shape(
          'wheatberry',
          u,
          v,
          z,
          0.015,
          0.036,
          0.018,
          (j + k) % 3 ? '#ecae41' : '#ffd473',
          'matte',
          -side * 0.56,
          0.22 * j,
        )
        m.rod(u, v, z, u + side * 0.017, v + 0.061, z, 0.0018, '#fada8a')
      }
    }
  }
  for (let j = 0; j < 4; j++)
    m.shape(
      'hoop',
      0,
      0.084 + 0.007 * j,
      -0.212,
      0.093,
      0.081,
      0.21,
      '#83512c',
      'linen',
      0,
      0,
      pi / 2,
    )
}

function handle(m: Model, hammer: boolean) {
  m.rod(-0.02, -0.135, -0.203, 0.044, 0.39, -0.242, 0.046, '#de9854', 'wood')
  m.rod(-0.021, -0.137, -0.203, 0.01, 0.114, -0.221, 0.067, walnut, 'wood', 'grip')
  for (const y of [0.084, 0.117, 0.296]) {
    const x = 0.122 * y - 0.004,
      z = -0.213 - 0.074 * y
    m.rod(x, y, z, x + 0.002, y + 0.014, z - 0.001, 0.057, brass, 'brass', 'disk')
  }
  if (hammer) {
    m.rod(-0.088, 0.39, -0.243, 0.167, 0.359, -0.243, 0.109, '#475668', 'steel', 'mallet')
    for (const k of [-1, 1])
      m.shape(
        'round',
        0.04 + k * 0.128,
        0.375 - k * 0.016,
        -0.243,
        0.017,
        0.104,
        0.104,
        '#bbc2c7',
        'steel',
        -0.12,
      )
  } else {
    m.rod(0.035, 0.308, -0.237, 0.047, 0.412, -0.245, 0.08, steel, 'steel', 'gateHinge')
    m.rod(0.044, 0.377, -0.242, -0.078, 0.36, -0.242, 0.041, steel, 'steel')
    m.shape('hoeBlade', -0.105, 0.307, -0.242, 1, 1, 1, '#9ba6b2', 'steel', -0.49, pi / 2)
  }
  m.oval(0.039, 0.37, -0.195, 0.03, 0.03, 0.018, brass)
}

function tool(m: Model, slot: number) {
  if (slot === 1) seedBag(m)
  if (slot === 2 || slot === 6) handle(m, slot === 6)
  if (slot === 3) sheaf(m)
  if (slot === 4) {
    for (const k of [-1, 1]) {
      m.shape(
        'shearLoop',
        k * 0.049,
        0.105,
        -0.211,
        0.756,
        0.754,
        0.773,
        '#a73522',
        'glaze',
        pi / 2,
      )
      m.rod(k * 0.05, 0.162, -0.21, 0, 0.232, -0.213, 0.023, steel, 'steel')
      m.rod(
        0,
        0.22,
        -0.214 - k * 0.006,
        -k * 0.067,
        0.431,
        -0.22,
        0.057,
        '#bbcbd3',
        'steel',
        'shearJaw',
      )
    }
    m.rod(0, 0.229, -0.23, 0, 0.229, -0.188, 0.041, brass, 'brass', 'gateHinge')
  }
  if (slot === 5) {
    for (let j = 0; j < 54; j++) {
      const t = j / 27 - 1,
        r = 0.099 * Math.sqrt(1 - t * t)
      m.shape(
        'woolLock',
        r * Math.cos(j * 2.4),
        0.163 + 0.094 * t,
        -0.204 + r * Math.sin(j * 2.4),
        0.082,
        0.077,
        0.085,
        j % 4 ? '#f4ebd5' : '#e6d9ba',
        'linen',
        j,
        j * 0.7,
      )
    }
  }
  if (slot === 7) {
    m.shape('ashlar', 0, 0.156, -0.211, 0.234, 0.195, 0.189, '#b4ac9e', 'mineral')
    for (let j = 0; j < 11; j++) {
      const x = 0.017 * j - 0.09
      m.rod(x, 0.104, -0.117, x + 0.023, 0.202, -0.117, 0.003, '#756c5e', 'mineral')
    }
  }
  if (slot === 8) fieldBook(m)
}

export function hands(parent: T.Group) {
  const m = new Model(),
    tan = '#d59c7b'
  const sleeves = characterIds.map((id) => {
    const group = new T.Group()
    const arm = new Model()
    if (id === 'dati') {
      arm.rod(0, 0, -0.07, 0, 0, 0.42, 0.227, tan, 'skin', 'wrist')
      arm.rod(0, 0, 0.36, 0, 0, 0.64, 0.27, characters[id].cloth, 'cloth', 'sleeve')
    } else {
      const villager = id === 'villager'
      arm.rod(0, 0, 0.005, 0, 0, 0.64, 0.263, characters[id].cloth, 'cloth', 'sleeve')
      arm.rod(
        0,
        0,
        -0.042,
        0,
        0,
        0.096,
        0.216,
        villager ? '#193b54' : characters[id].cloth,
        'cloth',
        'cuff',
      )
      if (villager) {
        for (const z of [-0.014, 0.062])
          arm.shape('hoop', 0, 0, z, 0.221, 0.221, 0.224, brass, 'brass')
      } else {
        arm.rod(0, 0, -0.069, 0, 0, -0.027, 0.18, '#fff9e9', 'cloth', 'cuff')
        for (const z of [0.004, 0.043, 0.082])
          arm.oval(-0.033, 0.101, z, 0.024, 0.014, 0.024, '#504958')
      }
    }
    arm.bake(group, false)
    parent.add(group)
    return { id, group }
  })
  m.shape('palm', 0, -0.009, -0.111, 0.153, 0.215, 0.173, tan, 'skin', 0, 0, -pi / 2)
  m.oval(-0.065, 0.031, -0.127, 0.069, 0.077, 0.14, tan, -0.18, -0.34)
  m.oval(-0.055, 0.05, -0.183, 0.055, 0.053, 0.093, tan, 0, -0.49)
  m.oval(-0.05, 0.075, -0.196, 0.026, 0.007, 0.037, '#f6ba92', 0, -0.49)
  for (let i = 0; i < 4; i++) {
    const x = 0.035 * (i - 1.5)
    m.shape(
      'wrappedDigit',
      x,
      -0.004 - 0.006 * i,
      -0.19,
      0.826,
      0.94 - 0.041 * i,
      0.82,
      tan,
      'skin',
      0,
      pi,
    )
  }
  m.bake(parent, false)
  const tools = items.map((_, i) => {
    const group = new T.Group(),
      b = new Model()
    parent.add(group)
    tool(b, i)
    b.bake(group, false)
    return group
  })
  return (selected: number, character: Character) => {
    tools.forEach((group, i) => (group.visible = i === selected))
    for (const { id, group } of sleeves) group.visible = character === id
  }
}
