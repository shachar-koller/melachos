import { boot, portrait } from './figures'
import { hand, motion } from './actions'
import { crop, bread } from './grain'
import { textile } from './fibers'
import * as T from 'three'
import { Model, noise, type Point } from './model'
import { animal, clamp } from './actors'
import { lessons } from './lessons'
import { Playback } from './playback'
import { solid } from './world'
const dark = '#65402a',
  wood = '#b47441',
  oak = '#e8ac70',
  cream = '#faf0d5',
  gold = '#e6ac37',
  ink = '#241b1c',
  grey = '#868079'
const PI = Math.PI
function table(m: Model, drop = 0) {
  for (const x of [-0.84, 0.84])
    for (const z of [-0.49, 0.49]) {
      m.shape('post', x, (0.87 - drop) / 2, z, 0.144, 0.87 - drop, 0.144, dark, 'wood')
      m.rod(x, 0.43 - drop / 2, z, 0.5 * x, 0.85 - drop, z, 0.091, wood, 'wood', 'board')
    }
  for (const z of [-0.49, 0.49]) m.beam(0, 0.767 - drop, z, 2, 0.14, 0.079, wood)
  const top = 0.864 - drop
  const boards = ['#e9b97f', '#efbe8e', '#e7ac73', '#eeb77c', '#e9af72']
  for (let j = -2; j <= 2; j++) {
    m.shape(
      'plank',
      0,
      top,
      j * 0.264,
      2.18,
      0.105,
      0.261,
      boards[j + 2],
      'wood',
      0,
      j % 2 ? PI : 0,
    )
    if (m.detail)
      for (const k of [-1, 1])
        m.shape('disk', 0.998 * k, top + 0.052, j * 0.264, 0.033, 0.004, 0.033, '#68432b', 'wood')
  }
  // Mortised end rails and a narrow brass strip under the working surface.
  for (const k of [-1, 1]) {
    m.beam(k * 0.84, top - 0.122, 0, 0.102, 0.126, 1.09, wood)
    m.beam(0, top - 0.078, k * 0.612, 2.156, 0.052, 0.062, '#9c6038')
    m.shape('timber', 0, top - 0.075, k * 0.644, 2.125, 0.011, 0.006, '#d79945', 'brass')
  }
}
function pen(m: Model, p: number, time: number) {
  animal(m, true, 0, 0, 0, 0.42 * (1 - Math.cos(time * 3)))
  // Slide parallel to the fence. A fixed half-panel leaves one opening on the right.
  for (const k of [-1, 1]) {
    for (const z of [-0.82, 0.82]) {
      m.shape('post', k * 1.21, 0.778, z, 0.13, 1.556, 0.13, wood, 'wood')
      m.shape('finial', k * 1.21, 1.601, z, 0.154, 0.108, 0.154, oak, 'wood')
    }
    for (const h of [0.185, 0.607, 1.026, 1.448]) m.beam(k * 1.21, h, 0, 0.077, 0.075, 1.68, oak)
  }
  m.beam(-0.024, 0.794, 0.82, 0.084, 1.43, 0.074, dark)
  for (const h of [0.185, 0.607, 1.026, 1.448]) {
    m.beam(0, h, -0.82, 2.44, 0.08, 0.068, wood)
    m.beam(-0.617, h, 0.82, 1.192, 0.076, 0.062, wood)
  }
  const [x, y, z] = motion('slidingGate', p)
  m.shape('slidingGate', x, y, z, 1, 1, 1, oak, 'wood')
  for (const h of [0.596, 1.023]) m.beam(x, h, z, 1.031, 0.057, 0.053, wood)
  m.rod(x - 0.508, 0.204, z + 0.041, x + 0.509, 1.42, z + 0.041, 0.067, wood, 'wood', 'board')
  m.beam(0, 0.056, z, 2.47, 0.055, 0.121, dark)
  for (const k of [-1, 1]) {
    m.rod(
      x + 0.406 * k,
      0.11,
      z - 0.035,
      x + 0.406 * k,
      0.11,
      z + 0.042,
      0.119,
      grey,
      'steel',
      'disk',
    )
    m.oval(x + 0.526 * k, 1.44, z + 0.033, 0.04, 0.04, 0.029, gold)
  }
  const leading = x + 0.568
  const gap = 1.137 - leading,
    route = leading + gap * 0.5
  const size = clamp(gap / 0.46)
  if (size > 0.01) {
    for (let j = 0; j < 5; j++)
      for (const k of [-1, 1])
        m.shape(
          'seed',
          route + size * (k * 0.04 + (j % 2 ? 0.051 : -0.051)),
          0.025,
          0.381 + j * 0.218,
          0.078 * size,
          0.141 * size,
          0.035,
          '#ffcf5e',
          'light',
          0,
          0.24 * k,
          PI / 2,
        )
    for (const k of [-1, 1])
      m.rod(
        route,
        0.026,
        1.455,
        route + k * 0.167 * size,
        0.026,
        1.311,
        0.04 * size,
        '#ffcf5e',
        'light',
      )
  }
  const pull = x + 0.425
  for (const dx of [-0.119, 0.119])
    m.rod(pull + dx, 1.045, z, pull + dx, 1.045, z + 0.142, 0.045, grey, 'steel')
  m.rod(
    pull - 0.135,
    1.045,
    z + 0.142,
    pull + 0.135,
    1.045,
    z + 0.142,
    0.078,
    gold,
    'brass',
    'grip',
  )
  const release = 1 - easeAction(p / 0.15) + easeAction((p - 1.78) / 0.22)
  hand(m, [pull, 1.045 + release * 0.082, z + 0.142 + 0.256 * release], 1, PI, 'grip')
  if (gap > 0.01) m.mark('Way out', route, 0.06, 1.197)
  else m.mark('Exit closed', leading, 1.32, z)
}

function slaughter(m: Model, p: number, time: number) {
  // Keep the animal alert through preparation. Its eyes and breathing change
  // together, after the worker acts. The final pose matches the next lesson.
  const lower = easeAction((p - 0.14) / 0.78)
  const still = easeAction((p - 1.47) / 0.48)
  const live = still < 0.65
  const phase = (time * 0.68) % 1
  const breath = live ? (1 - Math.cos(2 * PI * phase)) * 0.5 * (1 - still) : 0
  animal(m, true, lower + still, 0, 0, breath)
  if (live && phase > 0.5) {
    const u = 2 * phase - 1
    const x = 0.96 + lower * 0.168 + still * 0.05 + u * 0.14
    const y = 1.42 - lower * 0.87 - still * 0.29
    for (const k of [-1, 1])
      m.curve(
        [
          [x, y, 0.06],
          [x + 0.09, y + k * 0.035, 0.065],
          [x + 0.17, y + k * 0.066 + 0.035, 0.07],
        ],
        0.018 * Math.sin(PI * u) * (1 - still),
        '#b7efef',
      )
  }
  const [x, y, z] = motion('workShirt', p)
  const cloth = '#215571',
    skin = '#d99568'
  const reach = easeAction((p - 1) / 0.34) * (1 - easeAction((p - 1.59) / 0.39))
  const lean = 0.044 * reach
  for (const k of [-1, 1]) {
    const u = x + 0.126 * k
    const knee: Point = [u + 0.073 * lower, 0.51 - 0.389 * lower, z + 0.123 * lower]
    const foot: Point = [u, 0.089, z - 0.301 * lower]
    m.rod(u, y - 0.257, z, ...knee, 0.196, '#38434a', 'matte', 'linenSleeve')
    m.oval(...knee, 0.184, 0.185, 0.184, '#38434a')
    m.rod(...knee, ...foot, 0.167, '#38434a')
    boot(m, foot[0], 0, foot[2])
  }
  m.shape('tunic', x, y, z, 1, 1, 0.92, cloth, 'cloth', -0.133, 0.29)
  m.shape('apron', x, y, z, 1, 1, 1.09, '#e1bd84', 'cloth', -0.133, 0.29)
  for (const k of [-1, 1])
    m.rod(
      x + 0.046 + 0.093 * k,
      y + 0.199,
      z + 0.13,
      x + 0.027 + 0.13 * k,
      y + 0.257,
      z - 0.036,
      0.032,
      cream,
      'linen',
    )
  const hx = x + 0.061 + lean,
    hy = y + 0.459 - lean,
    hz = z + 0.061
  m.rod(x + 0.023, y + 0.24, z, hx, hy, hz, 0.157, skin)
  portrait(m, [hx, hy, hz], 0.69, 0.24 + 0.25 * reach)
  // Keep the action in silhouette against the intact hide.
  const left: Point = [x - 0.194, y + 0.21, z + 0.054]
  const elbow: Point = [x - 0.394, y - 0.063, z + 0.087]
  m.oval(...left, 0.157, 0.15, 0.161, cloth)
  m.oval(...elbow, 0.131, 0.139, 0.131, cloth)
  m.rod(...left, ...elbow, 0.151, cloth, 'cloth', 'linenSleeve')
  m.rod(...elbow, -0.168, 0.995 - 0.412 * lower, -0.114, 0.127, cloth, 'cloth', 'linenSleeve')
  m.oval(-0.159, 1.059 - 0.412 * lower, -0.095, 0.166, 0.101, 0.158, skin)
  const shoulder: Point = [x + 0.22, y + 0.174, z - 0.044]
  const joint: Point = [0.542 + lean, y + 0.071 - 0.064 * reach, z + 0.212]
  m.oval(...shoulder, 0.155, 0.157, 0.153, cloth)
  m.rod(...shoulder, ...joint, 0.158, cloth, 'cloth', 'linenSleeve')
  m.oval(...joint, 0.144, 0.148, 0.148, cloth)
  const withdraw = easeAction((p - 1.68) / 0.32)
  const grip: Point = [
    1.115 - 0.122 * lower - 0.153 * reach + 0.094 * withdraw,
    y + 0.139 - 0.025 * lower - 0.272 * reach - 0.204 * withdraw,
    -0.072 + 0.282 * reach - 0.1 * withdraw,
  ]
  const [u, h, v] = grip
  m.rod(u - 0.114, h, v, u + 0.156, h, v, 0.079, dark, 'wood', 'grip')
  m.shape('round', u - 0.241, h + 0.009, v, 0.279, 0.066, 0.018, '#e0ebed', 'steel')
  m.rod(u - 0.112, h, v, u - 0.091, h, v, 0.077, gold, 'brass')
  hand(m, grip, 1, 0, 'grip', cloth, joint)
  if (!live) m.mark('After slaughter', 0.22, 0.53, 0.234)
  else if (p > 1) m.mark('Slaughter', u - 0.128, h, v)
  else m.mark('Living deer', 0.18, 1.01 - 0.58 * lower + breath * 0.05, 0.269)
}
function hides(m: Model, i: number, p: number, time: number) {
  const f = clamp(p),
    s = clamp(p - 1)
  if (i === 24) return pen(m, p, time)
  if (i === 25) return slaughter(m, p, time)
  if (i === 26) {
    animal(m, true, 2, 0, p)
    if (!p) m.mark('Attached hide', -0.15, 0.52, 0.21)
    return
  }

  m.shape('round', 0, 0.924, 0, 2.11, 0.014, 1.255, '#183f47')
  const leather = '#d6884c'
  const edge = (v: number) => 0.8 + 0.096 * Math.cos(v * PI * 4) - 0.051 * Math.cos(v * PI * 8)
  const cut = i === 30 ? clamp(s / 0.77) : 0
  const off = i === 30 ? 0.19 * clamp((s - 0.77) / 0.23) : 0
  const line = 0.258
  const depth = 0.536
  const raw = new T.Color('#ffd59e'),
    treated = new T.Color(leather),
    underskin = new T.Color('#e7b67f')
  const pieces = i === 30 ? 2 : 1
  for (let j = 0; j < pieces; j++) {
    m.sheet('leather' + j, 'leather', (u, v, h, tint) => {
      // Separate only the portion behind the moving wheel.
      const gap = off + 0.063 * clamp(5 * (cut - v)) * (1 - off / 0.19)
      const x =
        i === 30 ? (j === 0 ? -0.818 + 1.076 * u : line + gap + 0.56 * u) : (2 * u - 1) * edge(v)
      const rough = i === 27 ? 1 - s : i === 28 ? 1 - clamp((p * 0.95 - x - 0.74) * 7) : 0
      const wrinkle = 0.006 * Math.sin(27 * x + 8 * v) * Math.sin(27 * v + 8 * x) * rough
      tint.copy(treated)
      if (i === 27) tint.lerp(raw, 1 - clamp(s * 1.55 - 0.55 * v))
      // Darken the grain near the natural edge and lighten the freshly exposed cut.
      const rim = Math.min(u, 1 - u, v, 1 - v)
      tint.multiplyScalar(
        (0.85 + 0.15 * clamp(rim * 31)) *
          (1 + 0.041 * Math.sin(17 * x + 21 * v) * Math.cos(38 * v)),
      )
      if (h < 0.5) tint.lerp(underskin, 1 - h * 2)
      return [x, 0.932 + h * (0.058 + wrinkle), (2 * v - 1) * depth]
    })
  }
  if (i === 27) {
    // The lip follows the pour. Grains fan out only after leaving the scoop.
    const travel = clamp(f / 0.83)
    const lip = -0.76 + 1.52 * travel
    const height = 1.44 + 0.12 * (1 - travel) + 0.35 * clamp(s / 0.17)
    if (s < 0.17) {
      const tilt = 0.42 + 1.12 * clamp(p * 4)
      const x = lip + 0.21 * Math.sin(tilt)
      const y = height - 0.21 * Math.cos(tilt)
      m.shape('grainBowl', x, y, 0, 0.43, 0.21, 0.43, '#168b99', 'glaze', tilt)
      m.rod(x, y, -0.04, x + 0.06, y + 0.19, -0.49, 0.09, oak, 'wood', 'mixingHandle')
      if (travel < 1) m.oval(lip, height, 0, 0.35, 0.17 * (1 - travel), 0.34, cream, tilt)
    }
    for (let j = 0; j < 540; j++) {
      const t = noise(j + 300)
      const fall = clamp((p - t * 0.83) / 0.17)
      const v = noise(j + 7) * 0.94 + 0.03
      const remain = 1 - clamp((s * 1.6 - 0.55 * v - 0.24 * noise(j + 600)) / 0.81)
      if (!fall || !remain) continue
      const x = (2 * t - 1) * (0.76 + (edge(v) - 0.8) * fall)
      const d = (0.023 + 0.034 * noise(j + 95)) * remain
      m.shape(
        'saltCrystal',
        x,
        0.99 + d / 2 + (0.45 + 0.12 * (1 - t)) * (1 - fall * fall),
        (2 * v - 1) * depth * fall,
        d,
        d * 0.8,
        d,
        j % 4 ? '#fffdf2' : '#c8e1ea',
        'matte',
        j,
        j * 2,
      )
    }
    m.mark(
      !p ? 'Raw hide' : s > 0.63 ? 'Preserved hide' : 'Salt crystals',
      p && f < 1 ? lip : -0.17,
      p && travel < 1 ? 1.29 : 1.022,
      0,
    )
  } else if (i === 28) {
    const x = -0.94 + 1.89 * clamp(p / 1.88)
    const lift = clamp((p - 1.88) / 0.12)
    // Gather short tufts into a ridge, then leave the clippings beside the hide.
    // Overlapping locks lie along the hide. Each one starts rolling only
    // when the scraper meets it, leaving a clear boundary behind the edge.
    const rows = m.detail ? 32 : 21,
      cols = m.detail ? 45 : 31
    for (let j = 0; j < rows * cols; j++) {
      const v = (Math.floor(j / cols) + 0.2 + 0.6 * noise(j + 432)) / rows
      const u = ((((j % cols) + 0.3 + 0.4 * noise(j)) / cols) * 2 - 1) * (edge(v) - 0.021)
      const z = (2 * v - 1) * depth
      const swept = easeAction((x + 0.057 - u) / 0.079)
      const pile = easeAction((x - 0.82) / 0.13)
      const X = u + swept * (x - u + 0.055 + 0.074 * noise(j + 10) - pile * 0.06)
      const y = 1.011 + swept * (0.1 * noise(j + 71) - 0.066 * pile)
      const width = (m.detail ? 0.058 : 0.082) * (1 - 0.5 * swept)
      const shade = ['#693920', '#864829', '#774022', '#995933'][j % 4]
      m.shape(
        'furLock',
        X,
        y,
        z,
        width,
        0.098 + 0.024 * noise(j),
        width,
        shade,
        'linen',
        -0.99 + 0.23 * noise(j + 9) + swept * 2.3,
        0.18 * Math.sin(12 * v) + 0.2 * noise(j) + swept * (1.4 + noise(j) * 2.5),
      )
    }
    const y = 0.99 + 0.25 * lift
    m.shape('scraper', x - 0.035, y + 0.107, 0, 1, 1, 1, '#b8ccce', 'steel', 0, PI / 2, -0.31)
    m.rod(x, y + 0.012, -0.54, x, y + 0.012, 0.54, 0.026, cream)
    m.rod(x - 0.068, y + 0.21, -0.61, x - 0.068, y + 0.21, 0.61, 0.103, oak, 'wood', 'roller')
    for (const k of [-1, 1])
      m.rod(
        x - 0.068,
        y + 0.21,
        k * 0.401,
        x - 0.304,
        y + 0.35,
        k * 0.401,
        0.099,
        dark,
        'wood',
        'grip',
      )
    m.mark(
      lift ? 'Smooth surface' : p ? 'Scraping edge' : 'Hair on hide',
      lift ? -0.2 : p ? x : 0,
      1.046,
      0.185,
    )
  } else {
    const progress = i === 29 ? s : f
    const marking = clamp(progress / 0.76)
    const reveal = clamp((progress - 0.76) / 0.24)
    const x = line - 0.099 + (i === 29 ? 0.48 * (1 - f) : 0) - 0.55 * reveal
    const z = depth * (2 * (s && i === 30 ? cut : marking) - 1)
    if (i === 30) {
      // A fixed span of three equal divisions travels with the finished strip.
      const left = line + off
      const right = left + 0.56
      const front = 0.44
      m.rod(left, 1.014, front, right, 1.014, front, 0.021, cream, 'light')
      for (let j = 0; j <= 3; j++) {
        const tick = left + (j * 0.56) / 3
        const h = j % 3 ? 0.032 : 0.072
        m.rod(tick, 1.014, front - h, tick, 1.014, front + h, 0.017, cream, 'light')
      }
      for (const k of [-1, 1]) {
        const tip = k < 0 ? left : right
        for (const r of [-1, 1])
          m.rod(tip, 1.014, front, tip - k * 0.068, 1.014, front + r * 0.043, 0.019, cream, 'light')
      }
    }
    if (i === 29 || p <= 1) {
      m.shape('rule', x, 1.022, 0, 0.19, 0.062, 1.21, '#ebb04e', 'brass')
      m.shape('board', x + 0.085, 1.05, 0, 0.015, 0.014, 1.19, dark)
      for (let j = -15; j <= 15; j++) {
        const l = j % 5 ? 0.049 : 0.118
        m.rod(
          x + 0.08 - l,
          1.056,
          j * 0.037,
          x + 0.08,
          1.056,
          j * 0.037,
          j % 5 ? 0.009 : 0.016,
          ink,
        )
      }
      for (const k of [-1, 1]) m.oval(line, 1, k * (depth - 0.023), 0.058, 0.019, 0.047, ink)
    }
    const start = (cut * 2 - 1) * depth
    const end = (marking * 2 - 1) * depth
    if (end > start) m.rod(line, 0.999, start, line, 0.999, end, 0.033, ink)
    if (i === 30 && s > 0) {
      if (cut < 1) {
        m.shape(
          'cutWheel',
          line,
          1.117,
          z,
          0.042,
          0.264,
          0.264,
          '#cedada',
          'steel',
          0,
          0,
          cut * 7.6,
        )
        const wheelAngle = cut * 7.6
        m.oval(
          line + 0.013,
          1.117 + 0.079 * Math.cos(wheelAngle),
          z + 0.079 * Math.sin(wheelAngle),
          0.016,
          0.023,
          0.023,
          '#576168',
        )
        m.rod(line, 1.117, z, 0.59, 1.406, z + 0.139, 0.099, dark, 'wood', 'grip')
        m.oval(line + 0.026, 1.117, z, 0.066, 0.089, 0.089, gold)
      }
    } else if (marking && marking < 1) {
      m.rod(0.431, 1.42, z + 0.18, line, 1.001, z, 0.047, ink, 'matte', 'twig')
      m.rod(line, 1.001, z, 0.431, 1.42, z + 0.18, 0.078, '#f5bd4e', 'matte', 'stylus')
      m.oval(0.431, 1.42, z + 0.18, 0.085, 0.085, 0.085, ink)
    }
    if (i === 30 && !p) m.mark('Required width', 0.538, 1.016, 0.44)
    else if (cut === 1) m.mark('Measured strip', 0.538 + off, 1.036, 0.44)
    else
      m.mark(
        cut ? 'Cut follows line' : marking ? 'Guideline' : 'Straightedge',
        marking ? line : x,
        1.04,
        marking === 1 && !cut ? 0 : marking ? z : 0,
      )
  }
}

function easeAction(t: number) {
  const u = clamp(t)
  return u * u * (3 - 2 * u)
}
function letters(m: Model, i: number, p: number) {
  const writing = i === 31
  // A stretched sheet between two scroll rollers, with a stand behind it.
  m.shape('board', 0, 1.49, 0, 1.66, 1.04, 0.048, cream, 'linen')
  for (const k of [-1, 1]) {
    const x = k * 0.824
    m.beam(x, 0.949, -0.099, 0.22, 0.065, 0.49, dark)
    m.rod(x, 0.97, 0, x, 2.117, 0, 0.078, wood, 'wood')
    m.shape('scrollRoll', x, 1.49, 0, 0.163, 1.023, 0.163, cream, 'linen')
    m.shape('finial', x, 2.121, 0, 0.147, 0.145, 0.147, dark, 'wood')
    for (const j of [-1, 1]) {
      m.shape(
        'scrollEnd',
        x,
        1.49 + j * 0.523,
        0,
        0.224,
        0.081,
        0.224,
        wood,
        'wood',
        j < 0 ? PI : 0,
      )
      m.shape('disk', x, 1.49 + j * 0.54, 0, 0.212, 0.009, 0.212, gold, 'brass')
      m.shape('board', 0, 1.49 + j * (0.438 + k * 0.014), 0.025, 1.51, 0.006, 0.003, '#ad7a37')
    }
  }
  // The quill follows the center of each stroke. Each sample gives x, y and
  // the breadth of the nib. Aleph has two bent arms offset along the diagonal.
  const strokes = [
    [
      [0.112, 1.811, 0.01],
      [0.151, 1.735, 0.096],
      [0.546, 1.262, 0.1],
      [0.587, 1.18, 0.012],
    ],
    [
      [0.36, 1.492, 0.036],
      [0.397, 1.607, 0.044],
      [0.52, 1.746, 0.048],
    ],
    [
      [0.443, 1.809, 0.013],
      [0.474, 1.752, 0.089],
      [0.588, 1.731, 0.088],
      [0.594, 1.782, 0.014],
    ],
    [
      [0.262, 1.599, 0.033],
      [0.191, 1.475, 0.046],
      [0.182, 1.411, 0.063],
      [0.224, 1.271, 0.093],
      [0.216, 1.223, 0.078],
      [0.132, 1.213, 0.037],
    ],
    [
      [-0.581, 1.809, 0.012],
      [-0.55, 1.747, 0.106],
      [-0.295, 1.747, 0.105],
      [-0.239, 1.731, 0.097],
      [-0.201, 1.67, 0.057],
    ],
    [
      [-0.201, 1.67, 0.057],
      [-0.201, 1.345, 0.052],
      [-0.228, 1.247, 0.054],
    ],
    [
      [-0.104, 1.235, 0.099],
      [-0.568, 1.235, 0.1],
      [-0.612, 1.188, 0.014],
    ],
  ]
  const timing = [0, 0.36, 0.54, 0.71, 1, 1.35, 1.63, 2]
  const wipe = (letter: number) => easeAction((p - letter - 0.07) / 0.79)
  for (const k of [-1, 1]) {
    const cleared = !writing && wipe(k < 0 ? 0 : 1) === 1
    const tint = cleared ? '#138570' : '#b69156'
    for (const a of [-1, 1])
      for (const b of [-1, 1]) {
        const x = k * 0.36 + a * 0.307,
          y = 1.49 + b * 0.362
        m.rod(x, y, 0.028, x - a * 0.073, y, 0.028, 0.014, tint)
        m.rod(x, y, 0.028, x, y - b * 0.073, 0.028, 0.014, tint)
      }
  }
  const quill = (x: number, y: number, z: number) => {
    // The shaft runs from the tip of the nib to the feather's rachis.
    const onPen = (t: number): Point => [x + 0.58 * t, y + 0.735 * t, z + 0.35 * t]
    m.shape('feather', ...onPen(0.409), 0.173, 0.44, 0.052, '#246078', 'linen', -0.668, 0, 0.357)
    m.rod(...onPen(0.065), ...onPen(0.628), 0.021, '#edcb8a', 'matte', 'twig')
    m.shape('nib', ...onPen(0.061), 0.061, 0.122, 0.04, '#b97c35', 'brass', -0.668, 0, 0.357)
    m.rod(...onPen(0.079), ...onPen(0.114), 0.05, ink, 'glaze', 'gateHinge')
    m.oval(x, y, z, 0.021, 0.021, 0.021, ink)
  }
  strokes.forEach((path, j) => {
    const phase = clamp((p - timing[j]) / (timing[j + 1] - timing[j]))
    const draw = writing ? clamp(phase / 0.83) : 1
    const length = path.slice(1).map(([x, y], k) => Math.hypot(x - path[k][0], y - path[k][1]))
    const total = length.reduce((a, b) => a + b)
    let remaining = total * draw,
      [x, y] = path[0]
    const edge = 1.88 - 0.79 * wipe(j < 4 ? 1 : 0)
    for (let k = 0; k < length.length && remaining > 0; k++) {
      const [a, b, w] = path[k],
        [A, B, W] = path[k + 1]
      const fraction = Math.min(1, remaining / length[k])
      const samples = Math.ceil((fraction * length[k]) / (m.detail ? 0.009 : 0.016))
      for (let s = 0; s <= samples; s++) {
        const u = (fraction * s) / samples,
          d = w + (W - w) * u
        x = a + (A - a) * u
        y = b + (B - b) * u
        if (writing || y <= edge) m.oval(x, y, 0.03, d * 0.98, d, 0.008, ink)
      }
      remaining -= length[k]
    }
    if (writing && phase < 1 && p >= timing[j]) {
      const lift = easeAction((phase - 0.83) / 0.17)
      const [a, b] = strokes[j + 1]?.[0] ?? [0.749, 1.369]
      quill(x + (a - x) * lift, y + (b - y) * lift, 0.035 + 0.146 * Math.sin(lift * PI))
      m.mark(j < 4 ? 'Aleph · א' : 'Beis · ב', x, y, 0.038)
    }
  })
  if (!writing) {
    const shift = easeAction((p - 0.86) / 0.21),
      leave = easeAction((p - 1.86) / 0.14)
    const x = -0.36 + 0.72 * shift + 0.79 * leave
    const y = 1.88 - 0.79 * (wipe(0) + wipe(1) - shift) + 0.18 * leave
    const z = 0.028 + 0.191 * (Math.sin(PI * shift) + leave)
    if (p < 2) {
      m.shape('round', x, y, z + 0.024, 0.586, 0.129, 0.05, '#54444a', 'cloth')
      m.shape('round', x, y, z + 0.083, 0.583, 0.133, 0.076, oak, 'wood')
      m.shape('eraserHandle', x, y, z + 0.171, 0.412, 0.118, 0.108, dark, 'wood', 0, 0, PI / 2)
      m.mark(p < 1 ? 'Erase the left letter' : 'Erase the right letter', x, y, z + 0.19)
    }
    if (leave) quill(0.112 + 0.66 * (1 - leave), 1.811, 0.048 + 0.21 * (1 - leave))
  }
  if (p === 2) m.mark(writing ? 'Two letters' : 'Space for two letters', 0, 1.49, 0.03)
}
function masonry(m: Model, i: number, p: number) {
  const build = i === 33,
    n = build ? p : 2 - p
  // Each pallet is unloaded top first. Half stones have their own front slots.
  const layout = [
    [-0.66, 0, -1, 1],
    [0.66, 0, 1, 1],
    [0, 0, -1, 1],
    [-0.825, 1, -1, 2],
    [0.825, 1, 1, 2],
    [-0.33, 1, -1, 1],
    [0.33, 1, 1, 1],
    [-0.66, 2, -1, 0],
    [0.66, 2, 1, 0],
    [0, 2, 1, 1],
  ]
  m.shape('round', 0, 0.072, 0, 2.19, 0.144, 0.776, '#756957', 'mineral')
  m.shape('round', 0, 0.149, 0, 2.102, 0.035, 0.692, '#a29480', 'mineral')
  for (const side of [-1, 1]) {
    const x = side * 1.465
    for (const k of [-1, 1]) m.beam(x + k * 0.25, 0.04, 0, 0.09, 0.08, 1.23, dark)
    for (let k = -3; k <= 3; k++) m.beam(x, 0.108, k * 0.176, 0.749, 0.056, 0.169, wood)
  }
  const count = n <= 1 ? n * 3 : 3 + (n - 1) * 7
  const colors = ['#c48055', '#b76541', '#d08b58', '#c97449', '#bc704d']
  layout.forEach(([dest, row, side, slot], j) => {
    const half = slot === 2,
      width = half ? 0.33 : 0.66
    const f = clamp(count - j),
      travel = easeAction((f - 0.22) / 0.56)
    const above = layout
      .slice(j + 1)
      .filter((a) => a[2] === side && (a[3] === 1) === (slot === 1)).length
    const start = 0.319 + 0.369 * above,
      end = 0.371 + 0.397 * row
    const x = side * 1.465 * (1 - travel) + dest * travel
    const z = (slot === 1 ? -0.304 : 0.304) * (1 - travel)
    const high = Math.max(start, end, 0.687) + 0.321
    const y =
      start + (high - start) * easeAction(f / 0.28) + (end - high) * easeAction((f - 0.72) / 0.28)
    const moving = f > 0 && f < 1
    if (f > 0) {
      const spread = easeAction(f / 0.6)
      m.shape(
        'board',
        dest - (width * (1 - spread)) / 2,
        end - 0.198,
        0,
        width * spread,
        0.033,
        0.531,
        '#e4d7ba',
        'mineral',
      )
      if (f > 0.77 && dest - width / 2 > -0.98) {
        const height = 0.354 * easeAction((f - 0.77) / 0.23)
        m.shape(
          'board',
          dest - width / 2,
          end - 0.182 + height / 2,
          0,
          0.025,
          height,
          0.529,
          '#e4d7ba',
          'mineral',
        )
      }
    }
    m.shape(
      'brick',
      x,
      y,
      z,
      width - 0.02,
      0.364,
      0.556,
      moving ? '#ffbd43' : colors[j % 5],
      'mineral',
    )
    // The cut faces carry the same little pits from pallet to wall.
    if (m.detail)
      for (let k = 0; k < 9; k++) {
        const seed = j * 19 + k
        m.shape(
          'pebble',
          x + (noise(seed) - 0.5) * (width - 0.11),
          y + (noise(seed + 93) - 0.5) * 0.256,
          z + 0.277,
          0.018 + noise(seed) * 0.021,
          0.011,
          0.005,
          moving ? '#ce8435' : '#965535',
        )
      }
    if (moving) m.mark(build ? 'Setting a stone' : 'Removing a stone', x, y, z + 0.278)
  })
  if (!build && n < 1)
    for (const side of [-1, 1]) {
      for (let j = 0; j < 12; j++)
        m.rod(
          -0.985 + j * 0.166,
          0.174,
          side * 0.289,
          -0.875 + j * 0.166,
          0.174,
          side * 0.289,
          0.022,
          '#ffdf79',
          'light',
        )
      for (let j = -1; j <= 1; j++)
        m.rod(
          side * 0.985,
          0.174,
          j * 0.18 - 0.055,
          side * 0.985,
          0.174,
          j * 0.18 + 0.055,
          0.022,
          '#ffdf79',
          'light',
        )
    }
  if (!m.note)
    m.mark(
      n === 2
        ? 'Interlocking rows'
        : n === 1
          ? 'First row'
          : build
            ? 'Foundation'
            : 'Site for rebuilding',
      0,
      n === 2 ? 1.16 : n === 1 ? 0.37 : 0.18,
      0.272,
    )
}
function hearth(m: Model, i: number, p: number, t: number) {
  const damping = i === 35
  const catchFire = easeAction((p - 0.34) / 0.59)
  const fuel = easeAction((p - 1.51) / 0.47)
  const fire = damping ? 1 - easeAction((p - 0.36) / 1.16) : 0.44 * catchFire + 0.56 * fuel
  const coals = damping ? 1 - easeAction((p - 0.78) / 1.11) : catchFire
  m.shape('disk', 0, 0.045, 0, 1.55, 0.09, 1.55, '#55413b', 'mineral')
  for (let j = 0; j < 13; j++) {
    const a = (j * PI * 2) / 13
    m.shape(
      'fieldstone',
      0.746 * Math.sin(a),
      0.117,
      0.746 * Math.cos(a),
      0.337,
      0.215 + 0.051 * noise(j),
      0.23,
      j % 3 ? grey : '#615655',
      'mineral',
      0.047 * Math.sin(j),
      a,
    )
  }
  for (let j = 0; j < 64; j++) {
    const r = 0.6 * Math.sqrt(noise(j)),
      lit = coals > noise(j + 35) && j % 4
    m.shape(
      'pebble',
      r * Math.sin(j),
      0.114,
      r * Math.cos(j),
      0.132,
      0.108,
      0.141,
      lit ? (j % 2 ? '#f55618' : '#ffae29') : j % 4 ? '#30272a' : '#79706c',
      lit ? 'light' : 'linen',
      j,
    )
  }
  // Two sleepers support a second pair crosswise. The fifth log is laid
  // across them only after the tinder has taken flame.
  const travel = easeAction((p - 1.12) / 0.31)
  const logX = damping ? 0 : 1.057 * (1 - travel)
  const logY = damping
    ? 0.568
    : 0.091 + 0.94 * easeAction((p - 1) / 0.19) - 0.463 * easeAction((p - 1.36) / 0.15)
  for (let j = 0; j < 5; j++) {
    const horizontal = j === 2 || j === 3
    const x = j === 4 ? logX : j < 2 ? (j ? 0.282 : -0.282) : 0
    const z = horizontal ? (j === 2 ? 0.27 : -0.27) : 0
    const y = j === 4 ? logY : j < 2 ? 0.212 : 0.39
    const dx = horizontal ? 0.539 : 0,
      dz = horizontal ? 0 : 0.514
    const char = damping ? 0.82 + (0.18 * p) / 2 : j === 4 ? 0.52 * fuel : 0.74 * catchFire
    const color = '#' + new T.Color('#ac6333').lerp(new T.Color('#221d20'), char).getHexString()
    m.rod(x - dx, y, z - dz, x + dx, y, z + dz, 0.182, color, 'bark', 'firewood')
    for (const k of [-1, 1]) {
      for (let a = 0; a < 3; a++) {
        const l = 1 + a * 0.004
        m.rod(
          x + k * dx * l,
          y,
          z + k * dz * l,
          x + k * dx * (l + 0.004),
          y,
          z + k * dz * (l + 0.004),
          0.152 - a * 0.049,
          char > 0.77 ? (a % 2 ? '#423638' : '#292325') : a % 2 ? '#ae653b' : oak,
        )
      }
    }
    for (let k = 0; k < 6; k++) {
      const u = k * 0.29 - 0.88,
        glow = (j === 4 && !damping ? fuel : coals) > noise(k + j * 8)
      m.rod(
        x + dx * u,
        y + 0.089,
        z + dz * u,
        x + dx * (u + 0.22),
        y + 0.09,
        z + dz * (u + 0.22),
        0.015,
        glow ? '#ff7622' : '#382526',
        glow ? 'light' : 'matte',
      )
    }
  }
  // Start the fire on the visible front rail, then spread it inward.
  if (!damping && p < 0.96) {
    const approach = easeAction(p / 0.34),
      retreat = easeAction((p - 0.53) / 0.43)
    const x = -0.787 + 0.58 * approach - 0.992 * retreat,
      y = 0.747 - 0.262 * approach + 0.347 * retreat,
      z = 0.339
    m.rod(x - 0.35, y + 0.157, z + 0.04, x, y, z, 0.039, oak, 'wood')
    m.oval(x, y, z, 0.063, 0.06, 0.059, '#452529')
    m.shape('tongue', x, y + 0.111, z, 0.103, 0.211, 0.103, '#ff741c', 'light')
    m.shape('tongue', x, y + 0.081, z + 0.03, 0.067, 0.147, 0.071, '#ffe26b', 'light')
    if (p < 0.43) m.mark('First flame', x, y + 0.092, z)
  }
  for (let j = 0; j < 16; j++) {
    const a = j * 2.4,
      r = 0.389 * Math.sqrt(j / 16)
    const spread = damping ? 1 : catchFire
    const x = r * Math.cos(a) * spread - 0.207 * (1 - spread),
      z = r * Math.sin(a) * spread + 0.311 * (1 - spread)
    const size = damping ? clamp(fire * 1.36 - r) : clamp((fire - 0.52 * r) * 1.76)
    if (size <= 0) continue
    const base = 0.421 - 0.168 * r + 0.106 * (j % 3 === 0 ? fuel : 0)
    const h = (1 - r * 1.44 + 0.137 * Math.sin(t * 7 + j)) * size
    for (let k = 0; k < 3; k++) {
      const H = h * (1 - k * 0.27),
        d = (0.156 + 0.101 * size) * (1 - 0.226 * k) * Math.sqrt(size)
      m.shape(
        'tongue',
        x,
        base + H / 2,
        z + k * 0.072 * Math.sqrt(size),
        d,
        H,
        d,
        ['#ea4d15', '#ff9316', '#ffeb86'][k],
        'light',
        0.126 * Math.sin(t * 5 + j),
        j,
      )
    }
    const u = (t * 0.68 + noise(j)) % 1
    m.shape(
      'seed',
      x + 0.09 * Math.sin(j + u * 6),
      base + u * size,
      z,
      0.017,
      0.042,
      0.016,
      '#ffd567',
      'light',
    )
  }
  if (damping && p < 1.98) {
    const pour = easeAction(p / 0.24) - easeAction((p - 1.71) / 0.27)
    const angle = -0.24 - 1.59 * pour,
      s = Math.sin(angle),
      c = Math.cos(angle)
    const x = -0.88 - 0.19 * (1 - pour),
      y = 1.269 - 0.487 * (1 - pour) + 0.82 * easeAction((p - 1.71) / 0.27)
    const jug = (u: number, v: number): Point => [x + u * c - v * s, y + u * s + v * c, 0]
    m.shape('pitcher', ...jug(0, 0.212), 0.366, 0.424, 0.366, '#ad5031', 'glaze', angle)
    for (const h of [0.106, 0.224, 0.406])
      m.shape(
        'disk',
        ...jug(0, h),
        h > 0.4 ? 0.233 : h < 0.2 ? 0.343 : 0.355,
        0.018,
        h > 0.4 ? 0.233 : h < 0.2 ? 0.343 : 0.355,
        cream,
        'glaze',
        angle,
      )
    m.curve(
      [jug(-0.074, 0.37), jug(-0.219, 0.357), jug(-0.254, 0.226), jug(-0.15, 0.138)],
      0.039,
      '#9d4227',
      'glaze',
    )
    const [sx, sy] = jug(0.089, 0.424)
    const from = clamp((p - 1.565) / 0.145),
      to = clamp((p - 0.24) / 0.145)
    if (to > from) {
      const water = (u: number): Point => [
        sx + 0.534 * u,
        sy - 0.122 * u - (sy - 0.537) * u * u,
        0.25 * u,
      ]
      const points = Array.from({ length: 13 }, (_, k) => water(from + ((to - from) * k) / 12))
      m.stroke(points, 0.067, '#5fbee6', 'glaze')
      m.stroke(
        points.map(([a, b, z]) => [a - 0.012, b, z + 0.03]),
        0.013,
        '#bcf3ff',
        'light',
      )
      if (to === 1)
        for (let j = 0; j < 18; j++) {
          const u = (t * 1.78 + noise(j)) % 1
          m.shape(
            'seed',
            sx + 0.534 + Math.sin(j) * u * 0.396,
            0.419 + 0.204 * Math.sin(u * PI) - 0.189 * u * u,
            0.25 + Math.cos(j) * u * 0.29,
            0.028,
            0.056,
            0.027,
            '#85dbf7',
            'glaze',
            Math.sin(j),
          )
        }
    }
    if (p > 0.56)
      for (let j = 0; j < 21; j++) {
        const u = (t * 0.58 + noise(j)) % 1,
          d = (0.083 + u * 0.123) * Math.sin(PI * u) * easeAction((1.98 - p) / 0.39)
        m.shape(
          'tuft',
          Math.sin(j) * 0.205 + u * 0.111 + Math.sin(9 * u + j) * 0.047,
          0.516 + 0.581 * u,
          0.142 + Math.cos(j) * 0.19,
          d,
          1.26 * d,
          d,
          '#e1f0fe',
          'vapor',
          u + j,
        )
      }
  }
  if (!damping && p >= 1 && p < 1.56) m.mark('Fresh fuel', logX, logY, 0.51)
  else if (!m.note)
    m.mark(
      fire > 0.05 ? 'Flame' : coals > 0 ? 'Embers' : damping ? 'Charcoal' : 'Kindling',
      0,
      fire > 0.05 ? 0.422 + fire * 0.53 : coals > 0 ? 0.154 : 0.511,
      coals > 0 && fire < 0.05 ? 0.462 : 0.139,
    )
}
function stone(m: Model, p: number) {
  const face = '#c8b69d',
    top = 1.406
  m.shape('ashlar', 0, 1.162, 0, 1.376, 0.488, 0.782, face, 'mineral')
  // A dressed border surrounds the parallel tooling marks on the block.
  for (let k = 0; k < 32; k++) {
    const x = -0.592 + k * 0.038
    m.rod(x, 1.018, 0.391, x + 0.047, 1.289, 0.391, 0.007, '#ad9b84')
    m.rod(x, 1.019, 0.393, x + 0.027, 1.175, 0.393, 0.003, '#ead8bb')
  }
  for (const y of [0.999, 1.311]) m.shape('board', 0, y, 0.391, 1.23, 0.009, 0.004, '#a8967d')
  const drop = clamp((p - 1) / 0.42),
    flight = clamp((p - 1.42) / 0.39)
  const x = 0.474 + 0.387 * flight,
    z = 0.15 + 0.262 * flight
  const y = top + 0.046 + 0.319 * flight - 0.779 * flight * flight
  m.shape(
    'stoneChip',
    x,
    y,
    z,
    0.281,
    0.214,
    0.261,
    '#b49d80',
    'mineral',
    -flight * 4.4,
    flight * 3,
  )
  if (flight > 0)
    for (let j = 0; j < 14; j++) {
      const u = clamp(flight * (1 + noise(j) * 0.4))
      const X = 0.454 + (0.287 + 0.259 * noise(j)) * u,
        Z = 0.136 + (0.12 + 0.351 * noise(j + 9)) * u
      const Y = 1.475 + (0.272 + 0.417 * noise(j + 13)) * u
      m.shape(
        'pebble',
        X,
        Math.max(0.936, Y - (Y - 0.936) * u * u),
        Z,
        0.038,
        0.037,
        0.051,
        face,
        'mineral',
        u * j,
      )
    }
  // The same straightedge rocks up on the projection, moves behind the
  // work, then returns to the original contact line after the blow.
  const lift = easeAction((p - 0.12) / 0.19),
    away = easeAction((p - 0.28) / 0.29)
  const back = easeAction((p - 1.57) / 0.25),
    settle = easeAction((p - 1.82) / 0.18)
  const tilt = 0.136 * (1 - lift),
    offset = away - back
  const rulerY = top + 0.054 + 0.618 * Math.sin(tilt) + 0.196 * (lift - settle) - 0.121 * offset
  const rulerZ = 0.15 - 0.436 * offset
  m.shape('board', 0, rulerY, rulerZ, 1.283, 0.108, 0.096, '#efb643', 'brass', tilt)
  for (let j = -12; j <= 12; j++) {
    const u = j * 0.049,
      h = j % 4 === 0 ? 0.062 : 0.031
    m.shape(
      'board',
      u * Math.cos(tilt),
      rulerY + u * Math.sin(tilt) + 0.053 - h / 2,
      rulerZ + 0.049,
      0.009,
      h,
      0.004,
      ink,
      'matte',
      tilt,
    )
  }
  const angle =
    0.18 +
    0.651 * easeAction((p - 0.28) / 0.72) -
    0.831 * drop * drop +
    0.526 * easeAction((p - 1.42) / 0.31)
  const s = Math.sin(angle),
    c = Math.cos(angle)
  const tool = (u: number, v: number): Point => [
    -0.236 + u * c - v * s,
    1.733 + u * s + v * c + 0.19 * (1 - lift),
    0.15,
  ]
  m.rod(...tool(-0.225, 0), ...tool(0.764, 0), 0.082, oak, 'wood')
  m.rod(...tool(-0.227, 0), ...tool(0.113, 0), 0.119, dark, 'wood', 'grip')
  for (const u of [-0.211, 0.097]) m.rod(...tool(u, 0), ...tool(u + 0.021, 0), 0.112, gold, 'brass')
  m.shape('mallet', ...tool(0.71, 0), 0.223, 0.306, 0.222, '#494952', 'steel', angle)
  for (const k of [-1, 1])
    m.shape(
      'dressingHead',
      ...tool(0.71, 0.156 * k),
      0.242,
      0.056,
      0.24,
      '#b6baba',
      'steel',
      angle + (k > 0 ? PI : 0),
    )
  m.oval(
    ...(tool(0.71, 0.006).map((v, j) => (j === 2 ? v + 0.111 : v)) as Point),
    0.066,
    0.066,
    0.018,
    gold,
  )
  if (p < 1.42) m.mark('Unfinished ridge', x, y + 0.056, z + 0.109)
  else if (p < 1.77) m.mark('Chip breaks free', x, y, z)
  else m.mark('Finished edge', 0.474, top, 0.192)
}
function parcel(m: Model, p: number) {
  // A cutaway room opens through a doorway onto a paved street.
  for (let j = -3; j <= 3; j++) m.beam(-0.512, 1.023, j * 0.157, 0.941, 0.184, 0.153, oak)
  m.shape('board', -0.943, 1.534, 0, 0.079, 0.932, 1.065, cream, 'plaster')
  m.shape('board', -0.494, 1.534, -0.513, 0.971, 0.932, 0.08, cream, 'plaster')
  for (const x of [-0.932, -0.035])
    for (const z of [-0.506, 0.506]) {
      // Cut away the near jamb through the middle to expose the threshold crossing.
      if (x > -0.1 && z > 0) {
        m.beam(x, 1.096, z, 0.09, 0.178, 0.087, dark)
        m.beam(x, 1.928, z, 0.09, 0.198, 0.087, dark)
      } else m.beam(x, 1.521, z, 0.09, 1.027, 0.087, dark)
      m.beam(x, 1.986, z, 0.119, 0.093, 0.119, wood)
    }
  for (const side of [-1, 1])
    m.shape('cornerBrace', -0.035, 1.965, side * 0.471, 1, 1, 1, wood, 'wood', 0, (side * PI) / 2)
  m.beam(-0.488, 2.009, -0.498, 1.087, 0.092, 0.163, dark)
  m.beam(-0.035, 2.009, 0, 0.106, 0.093, 1.121, wood)
  m.beam(-0.934, 2.009, 0, 0.113, 0.093, 1.121, wood)
  for (let k = 0; k < 9; k++)
    m.shape(
      'roofTile',
      -0.981 + 0.123 * k,
      2.087,
      -0.433,
      0.121,
      0.091,
      0.322,
      '#b65539',
      'linen',
      0,
      0,
      -0.245,
    )
  for (const k of [-1, 1])
    for (const j of [-1, 1]) {
      m.shape(
        'board',
        -0.491 + k * 0.102,
        1.599 + j * 0.093,
        -0.454,
        0.186,
        0.17,
        0.046,
        '#8cd3e6',
        'glaze',
      )
    }
  m.shape('windowTrim', -0.491, 1.599, -0.418, 1, 1, 1, wood, 'wood')
  for (const k of [-1, 0, 1]) {
    m.beam(-0.491 + k * 0.207, 1.599, -0.417, 0.026, 0.399, 0.035, dark)
    m.beam(-0.491, 1.599 + k * 0.188, -0.417, 0.443, 0.025, 0.035, dark)
  }
  m.beam(-0.491, 1.391, -0.398, 0.503, 0.047, 0.147, wood)
  m.shape('board', -0.491, 1.12, 0.038, 0.726, 0.01, 0.716, '#a54131', 'cloth')
  for (const k of [-1, 1]) {
    m.shape('board', -0.491 + k * 0.314, 1.126, 0.038, 0.021, 0.003, 0.648, cream)
    m.shape('board', -0.491, 1.126, 0.038 + k * 0.314, 0.648, 0.003, 0.021, cream)
  }
  m.shape('board', 0.537, 0.944, 0, 1.013, 0.051, 1.224, '#554d47')
  for (let j = -2; j <= 2; j++)
    for (let k = 0; k < 4; k++) {
      m.shape(
        'brick',
        0.163 + k * 0.25,
        0.995,
        j * 0.244,
        0.245,
        0.066,
        0.237,
        ['#9d958b', '#b6aea1', '#8f8986'][(j + 2 + k * 2) % 3],
        'mineral',
      )
    }
  for (let j = 0; j < 5; j++)
    m.shape('round', 0.143 + j * 0.199, 1.068, -0.537, 0.196, 0.081, 0.151, '#5b6265', 'mineral')
  m.shape('round', 0, 1.023, 0, 0.106, 0.202, 1.127, '#dc9234', 'brass')
  const lift = easeAction((p - 0.09) / 0.91),
    cross = easeAction((p - 1) / 0.63),
    down = easeAction((p - 1.63) / 0.37)
  const x = -0.491 + 1.065 * cross,
    y = 1.278 + 0.311 * lift - 0.408 * down
  // Trace only the distance already carried, including both vertical legs.
  const route: Point[] = [
    [-0.491, 1.278, 0.038],
    [-0.491, 1.589, 0.038],
    [0.574, 1.589, 0.038],
    [0.574, 1.181, 0.038],
  ]
  ;[lift, cross, down].forEach((amount, k) => {
    const steps = [5, 15, 6][k]
    for (let j = 0; j < steps * amount; j++) {
      const u = j / steps
      m.shape(
        'ball',
        route[k][0] * (1 - u) + route[k + 1][0] * u,
        route[k][1] * (1 - u) + route[k + 1][1] * u,
        0.038,
        0.039,
        0.039,
        0.039,
        '#ffda59',
        'light',
      )
    }
  })
  // Wrap the box with two continuous ribbons and a knotted bow.
  m.shape('parcelBody', x, y, 0.038, 0.413, 0.306, 0.383, '#146c88', 'cloth')
  m.shape('parcelBody', x, y + 0.108, 0.038, 0.428, 0.091, 0.397, '#208cab', 'cloth')
  m.shape('ribbon', x, y, 0.038, 0.42, 0.328, 1, cream, 'linen', 0, PI / 2)
  m.shape('ribbon', x, y, 0.038, 0.449, 0.331, 1, cream, 'linen')
  for (const k of [-1, 1]) {
    m.curve(
      [
        [x, y + 0.17, 0.038],
        [x + k * 0.097, y + 0.241, 0.032],
        [x + k * 0.118, y + 0.19, 0.035],
        [x, y + 0.17, 0.038],
      ],
      0.018,
      cream,
      'matte',
      12,
    )
    m.rod(x, y + 0.168, 0.038, x + k * 0.102, y + 0.164, 0.144, 0.021, cream)
  }
  m.oval(x, y + 0.177, 0.038, 0.061, 0.052, 0.051, cream)
  m.mark(
    p === 0
      ? 'Private home'
      : p <= 1
        ? 'Akirah · lifting'
        : down === 1
          ? 'Public street'
          : down
            ? 'Hanachah · setting down'
            : 'Crossing the threshold',
    x,
    y,
    0.246,
  )
}
function finishing(m: Model, i: number, p: number, t: number) {
  if (i <= 32) letters(m, i, p)
  else if (i <= 34) masonry(m, i, p)
  else if (i <= 36) hearth(m, i, p, t)
  else if (i === 37) stone(m, p)
  else parcel(m, p)
}
export function drawStation(group: T.Group, i: number, p: number, time: number, detail = false) {
  const m = new Model(detail)
  if (i < 4) crop(m, i, p)
  else if (i === 11) textile(m, i, p)
  else {
    if ((i < 24 || i > 26) && (i < 33 || i > 36)) table(m, i === 8 ? 0.282 : 0)
    // A dark cloth backing keeps individual threads legible against the village.
    if (!detail && i >= 15 && i <= 19) {
      const height = i === 15 ? 1.39 : 1.68
      m.shape('board', 0, 0.92 + height / 2, -0.59, 2.12, height, 0.04, '#17353b', 'cloth')
      m.beam(0, 0.92 + height, -0.59, 2.14, 0.055, 0.07, dark)
    }
    if (i <= 10) bread(m, i, p)
    else if (i <= 23) textile(m, i, p)
    else if (i <= 30) hides(m, i, p, time)
    else finishing(m, i, p, time)
  }
  m.bake(group, true, true)
  return m
}

export function workshop(scene: T.Scene) {
  const playback = lessons.map((l) => new Playback(l.seconds))
  const stations = lessons.map(({ x, z, face, i }) => {
    const group = new T.Group()
    scene.add(group)
    group.position.set(x, 0, z)
    group.rotation.y = (face * PI) / 2
    solid(x, z, i === 24 ? 2.06 : 1.55, i === 24 ? 2.55 : 2.2, i < 4 ? 0.24 : i === 11 ? 1.4 : 1.75)
    // Angle the tabletop work toward a standing player. Keep the table
    // level and use the original local coordinates for the movable parts.
    let board: T.Group | undefined
    if (i >= 20 && i <= 23) {
      const stand = new Model()
      table(stand)
      const tilt = 0.61
      const center = 0.96 + 0.61 * Math.sin(tilt)
      for (const side of [-1, 1]) {
        const x = side * 0.82
        stand.rod(x, 0.92, -0.41, x, center + 0.398 * Math.tan(tilt), -0.41, 0.066, wood, 'wood')
      }
      stand.shape('board', 0, center - 0.021, -0.015, 2.15, 0.05, 1.23, dark, 'wood', 0, 0, tilt)
      stand.bake(group)
      board = new T.Group()
      board.rotation.x = tilt
      const scale = i === 22 ? 1.47 : i < 22 ? 1.18 : 1
      board.scale.setScalar(scale)
      board.position.set(
        0,
        center - scale * 0.917 * Math.cos(tilt),
        -scale * 0.917 * Math.sin(tilt),
      )
      group.add(board)
    }
    return { group, board, rendered: 0 }
  })
  function draw(i: number, p: number, t: number) {
    const { board, group } = stations[i]
    if (!board) return void drawStation(group, i, p, t)
    const m = new Model()
    textile(m, i, p)
    m.bake(board, true, true)
  }
  lessons.forEach((l) => draw(l.i, 0, 0))
  function tick(dt: number, time: number, pos: T.Vector3) {
    for (let i = 0; i < stations.length; i++) {
      const item = stations[i]
      const action = playback[i]
      action.advance(dt)
      // Also redraw after a close-up, scrub or reset changed the shared pose.
      if (
        item.rendered !== action.position ||
        ((i === 35 || i === 36 || i === 24 || (i === 25 && action.position < 1.8)) &&
          item.group.position.distanceTo(pos) < 14)
      ) {
        draw(i, action.position, time)
        item.rendered = action.position
      }
    }
  }
  return { tick, playback }
}
