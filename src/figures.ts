import { Model, type Point } from './model'
import { headwear, outfit, sleeve, trousers, type Character } from './wardrobe'
import * as T from 'three'

const skin = '#d59c7b',
  ink = '#211721',
  indigo = '#18344e',
  thread = '#f1c677'

// Face, cap and hair share a pivot at the base of the nose. All offsets are
// local, including the eye highlights, so the gaze follows the head.
export function portrait(m: Model, center: Point, yaw = 0, pitch = 0, id: Character = 'villager') {
  const chestnut =
    id === 'dati'
      ? '#59382a'
      : id === 'charedi'
        ? '#2d2021'
        : id === 'villager'
          ? '#514038'
          : '#37221c'
  const rotation = new T.Euler(pitch, yaw, 0, 'YXZ')
  const at = (x: number, y: number, z: number): Point => {
    const p = new T.Vector3(x, y, z).applyEuler(rotation)
    return [center[0] + p.x, center[1] + p.y, center[2] + p.z]
  }
  m.shape('portrait', ...center, 1, 1, 1, skin, 'skin', 0, yaw, pitch)
  const suited = id === 'charedi'
  m.shape(
    'hair',
    ...at(0, suited ? 0.018 : 0, 0),
    suited ? 0.966 : 1,
    suited ? 0.78 : 1,
    suited ? 0.966 : 1,
    chestnut,
    'hair',
    0,
    yaw,
    pitch,
  )
  const long = id === 'chassid'
  m.shape(
    long ? 'fullBeard' : suited ? 'trimBeard' : 'beard',
    ...center,
    1,
    id === 'dati' ? 0.95 : 1,
    1,
    chestnut,
    'hair',
    0,
    yaw,
    pitch,
  )
  if (id === 'villager') {
    m.shape('cap', ...at(0, 0.176, -0.036), 1, 1, 1, indigo, 'cloth', 0, yaw, pitch - 0.25)
    m.shape(
      'hoop',
      ...at(0, 0.165, -0.039),
      0.309,
      0.323,
      0.131,
      '#be8947',
      'matte',
      0,
      yaw,
      pitch + Math.PI / 2 - 0.25,
    )
    m.oval(...at(0, 0.25, -0.056), 0.03, 0.014, 0.03, indigo)
  } else headwear(m, id, at)
  for (const k of [-1, 1]) {
    m.shape(k < 0 ? 'earL' : 'earR', ...center, 1, 1, 1, skin, 'skin', 0, yaw, pitch)
    m.shape(
      'lock',
      ...at(k * 0.13, suited ? 0.031 : 0.045, 0.068),
      0.046,
      suited ? 0.168 : 0.146,
      0.062,
      chestnut,
      'hair',
      -k * 0.11,
      yaw,
      pitch,
    )
    const x = k * 0.063
    const iris = id === 'dati' ? '#526240' : id === 'villager' ? '#704029' : '#563120'
    m.oval(...at(x, 0.01, 0.133), 0.067, 0.05, 0.034, '#fff2da', k * 0.05, yaw + k * 0.39, pitch)
    m.shape('ball', ...at(x, 0.01, 0.146), 0.041, 0.046, 0.021, iris, 'eye', 0, yaw, pitch)
    m.oval(...at(x, 0.011, 0.154), 0.028, 0.034, 0.012, ink, 0, yaw, pitch)
    m.oval(...at(x - 0.006, 0.021, 0.16), 0.011, 0.012, 0.005, '#fffbec')
    m.oval(...at(x + 0.006, 0.003, 0.16), 0.004, 0.004, 0.003, '#edcc99')
    m.curve(
      [
        at(k * 0.032, 0.013, 0.15),
        at(k * 0.054, 0.035, 0.151),
        at(k * 0.078, 0.032, 0.138),
        at(k * 0.096, 0.013, 0.115),
      ],
      0.005,
      chestnut,
      'matte',
      14,
    )
    m.shape(
      k < 0 ? 'browL' : 'browR',
      ...center,
      1,
      id === 'dati' ? 1.08 : 1,
      1,
      chestnut,
      'hair',
      0,
      yaw,
      pitch,
    )
    m.shape(
      k < 0 ? 'moustacheL' : 'moustacheR',
      ...center,
      1,
      1,
      1,
      chestnut,
      'hair',
      0,
      yaw,
      pitch,
    )
  }
  const smile = -0.098
  m.curve(
    [at(-0.041, smile + 0.006, 0.161), at(0, smile - 0.005, 0.17), at(0.041, smile + 0.006, 0.161)],
    0.009,
    '#843e33',
    'matte',
    14,
  )
}

export function boot(m: Model, x: number, y: number, z: number) {
  m.shape('boot', x, y, z, 1, 1, 1, '#693823', 'hide')
  m.shape('round', x, y + 0.02, z + 0.047, 0.19, 0.04, 0.344, '#352324', 'hide')
  for (const h of [0.178, 0.283])
    m.shape('barrel', x, y + h, z, 0.222, 0.042, 0.231, '#91542f', 'hide')
}

export function avatar(id: Character) {
  const group = new T.Group()
  const limbs: T.Group[] = []
  const body = new Model()
  for (const side of [-1, 1]) {
    for (const arm of [false, true]) {
      const limb = new T.Group(),
        m = new Model()
      limb.position.set(side * (arm ? 0.252 : 0.114), arm ? 1.362 : 0.861, 0)
      // Relax the arms away from the torso and turn each shoe out slightly.
      limb.rotation.z = side * (arm ? 0.069 : 0.033)
      if (!arm) limb.rotation.y = side * 0.105
      if (arm) {
        const x = side * 0.053
        sleeve(m, id, side)
        m.shape('palm', x, -0.591, 0.086, 0.091, 0.145, 0.119, skin, 'skin')
        for (let finger = 0; finger < 4; finger++)
          m.shape(
            'finger',
            x - side * (0.012 + 0.003 * finger),
            -0.659 + 0.003 * finger,
            0.131 - 0.029 * finger,
            0.04,
            [0.084, 0.096, 0.09, 0.072][finger],
            0.032,
            skin,
            'skin',
            -0.36 * side,
          )
        m.oval(x - side * 0.03, -0.594, 0.146, 0.048, 0.094, 0.047, skin, -side * 0.32)
      } else if (id === 'villager') {
        m.rod(0, -0.624, 0, 0, 0.044, 0, 0.211, '#32384b', 'cloth', 'sleeve')
        boot(m, 0, -0.861, 0)
      } else trousers(m, id, side)
      m.bake(limb)
      group.add(limb)
      limbs.push(limb)
    }
  }
  body.rod(0, 1.395, 0, 0, 1.59, 0, 0.164, skin, 'skin')
  if (id === 'villager') villager(body)
  else outfit(body, id)
  portrait(body, [0, 1.644, 0], 0, 0, id)
  body.bake(group)
  return { group, limbs }
}

function villager(body: Model) {
  body.shape('tunic', 0, 1.173, 0, 1, 1, 1, '#256184', 'cloth')
  body.shape('barrel', 0, 1.451, 0, 0.289, 0.085, 0.248, indigo, 'cloth')
  body.shape('hoop', 0, 1.474, 0, 0.292, 0.251, 0.156, thread, 'cloth', 0, 0, Math.PI / 2)
  body.shape('disk', 0, 1.02, 0, 0.483, 0.079, 0.348, '#693624', 'hide')
  body.shape('round', 0, 1.02, 0.176, 0.112, 0.084, 0.025, '#d99843', 'brass')
  body.shape('round', 0, 1.02, 0.188, 0.086, 0.056, 0.009, '#562d1f', 'hide')
  body.rod(-0.051, 1.02, 0.194, 0.009, 1.02, 0.194, 0.012, thread, 'brass')
  for (let i = 0; i < 4; i++) body.oval(0, 1.145 + 0.078 * i, 0.168, 0.026, 0.026, 0.022, thread)
  // Cross-body field bag with leather piping, flap, and a brass turn lock.
  for (const k of [-1, 1]) {
    body.curve(
      [
        [-0.174, 1.441, 0],
        [-0.154, 1.405, k * 0.132],
        [-0.015, 1.191, k * 0.159],
        [0.17, 0.982, k * 0.14],
      ],
      0.055,
      '#81432a',
      'hide',
    )
  }
  body.shape('round', 0.09, 0.994, -0.181, 0.306, 0.244, 0.122, '#763a21', 'hide', -0.13)
  body.shape('round', 0.102, 1.044, -0.222, 0.312, 0.146, 0.068, '#b4602c', 'hide', -0.13)
  body.shape('round', 0.092, 0.984, -0.259, 0.051, 0.114, 0.023, '#562d1f', 'hide', -0.13)
  body.oval(0.091, 0.973, -0.276, 0.043, 0.043, 0.019, thread)
  for (let j = -6; j <= 6; j++) {
    const u = 0.022 * j
    body.rod(
      0.093 + u,
      0.984 - u * 0.13,
      -0.257,
      0.105 + u,
      0.983 - u * 0.13,
      -0.257,
      0.004,
      thread,
    )
  }
}
