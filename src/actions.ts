import tracks from './action-tracks.json'
import type { Model, Point } from './model'

// Blender frames 0, 100 and 200 correspond to the three held poses. Sampling
// absolute time keeps scrubbing, reverse playback and the village in sync.
export function motion(name: keyof typeof tracks, progress: number): Point {
  const frame = Math.max(0, Math.min(200, progress * 100))
  const i = Math.min(199, Math.floor(frame))
  const a = tracks[name][i],
    b = tracks[name][i + 1]
  return a.map((v, j) => v + (b[j] - v) * (frame - i)) as Point
}

const skin = '#da9161'
const blue = '#215571'

// The local origin stays on the object being held. Yaw turns the whole hand,
// including the nails and cuff, without moving the contact point.
export function hand(
  m: Model,
  at: Point,
  scale: number,
  yaw: number,
  opening: number | 'grip',
  sleeve = blue,
  elbow?: Point,
) {
  const pos = (x: number, y: number, z: number): Point => [
    at[0] + scale * (Math.cos(yaw) * x + Math.sin(yaw) * z),
    at[1] + scale * y,
    at[2] + scale * (-Math.sin(yaw) * x + Math.cos(yaw) * z),
  ]
  const grip = opening === 'grip'
  const wrist = grip ? pos(0, 0.074, -0.119) : pos(0.011, 0.176, -0.16)
  const cuff = grip ? pos(0, 0.124, -0.223) : pos(0, 0.239, -0.275)
  const end = elbow ?? (grip ? pos(0, 0.204, -0.426) : pos(0, 0.356, -0.503))
  const width = scale * (grip ? 0.124 : 0.102)
  m.rod(...wrist, ...cuff, width * 1.04, skin, 'skin', 'wrist')
  m.rod(...cuff, ...end, width * 1.27, sleeve, 'cloth', 'linenSleeve')
  const band = (t: number) => cuff.map((x, j) => x + (end[j] - x) * t) as Point
  m.rod(...band(-0.068), ...band(0.136), width * 1.23, '#ead7ac', 'cloth', 'cuff')
  m.rod(...band(0.041), ...band(0.091), width * 1.38, sleeve, 'cloth', 'disk')
  for (const t of [0.018, 0.098])
    m.rod(...band(t), ...band(t + 0.011), width * 1.41, '#dd9d47', 'brass', 'disk')
  if (grip) {
    m.shape('powerGrip', ...at, scale, scale, scale, skin, 'skin', 0, yaw)
    for (let j = 0; j < 4; j++) {
      const k = 1 - 0.042 * j
      m.shape(
        'wrappedDigit',
        ...pos(-0.068 + j * 0.045, 0, 0),
        scale * k,
        scale * k,
        scale,
        skin,
        'skin',
        0,
        yaw,
      )
    }
    m.shape('gripThumb', ...at, scale, scale, scale, skin, 'skin', 0, yaw)
    m.oval(
      ...pos(-0.052, 0.022, 0.102),
      0.031 * scale,
      0.025 * scale,
      0.006 * scale,
      '#ffcaab',
      0.41,
      yaw,
    )
  } else {
    const gap = opening / scale
    m.shape('thenar', ...at, scale, scale, scale, skin, 'skin', 0, yaw)
    for (const finger of ['curled0', 'curled1', 'curled2'] as const)
      m.shape(finger, ...at, scale, scale, scale, skin, 'skin', 0, yaw)
    for (const k of [-1, 1]) {
      // Open around the base of each digit, keeping it in the palm.
      const pivot = k < 0 ? 0.151 : 0.124
      const angle = k * Math.asin(Math.min(0.53, gap / pivot))
      const digit = (x: number, y: number, z: number) =>
        pos(
          x * Math.cos(angle) - (y - pivot) * Math.sin(angle),
          pivot + x * Math.sin(angle) + (y - pivot) * Math.cos(angle),
          z,
        )
      m.shape(
        k < 0 ? 'opposedThumb' : 'pointer',
        ...digit(0, 0, 0),
        scale,
        scale,
        scale,
        skin,
        'skin',
        angle,
        yaw,
      )
      m.oval(
        ...digit(k * (k < 0 ? 0.034 : 0.029), 0.006, 0.009),
        0.012 * scale,
        0.024 * scale,
        0.006 * scale,
        '#fac4a3',
        angle - 0.12 * k,
        yaw + k * 0.81,
      )
    }
  }
}
