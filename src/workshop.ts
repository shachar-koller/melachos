import * as T from 'three'
import { Blocks, sheep } from './blocks'
import { lessons } from './lessons'
import { solid } from './world'

const dark = '#663c29',
  wood = '#b57136',
  tan = '#df9954',
  white = '#fff4d8',
  gold = '#ffbe27',
  blue = '#358bc5',
  red = '#ce4731',
  ink = '#282337',
  grey = '#85848b'
export function workshop(scene: T.Scene) {
  const stations = lessons.map(({ x, z, face, i }) => {
    const g = new T.Group()
    scene.add(g)
    g.position.set(x, 0, z)
    g.rotation.y = (face * Math.PI) / 2
    solid(x, z, 1.5, 2.16, i < 4 ? 0.24 : i === 11 ? 1.4 : 1.75)
    return g
  })
  function draw(i: number, s: number) {
    const g = stations[i]
    g.traverse((m) => {
      if (m instanceof T.InstancedMesh) m.dispose()
    })
    g.clear()
    const b = new Blocks(),
      a = b.add.bind(b)
    const post = (x: number, y: number, z: number, h: number, c = wood) =>
      a(x, y + h / 2, z, 0.12, h, 0.12, c)
    const tub = (c: string) => {
      a(0, 1.06, 0, 1.6, 0.35, 1.08, wood)
      a(0, 1.24, 0, 1.41, 0.04, 0.94, c)
      for (const x of [-0.78, 0.78]) a(x, 1.25, 0, 0.12, 0.19, 1.18, dark)
      for (const z of [-0.55, 0.55]) a(0, 1.25, z, 1.62, 0.19, 0.11, dark)
    }
    const fire = i === 35 || i === 36
    if (i < 4) {
      a(0, 0.07, 0, 2.35, 0.14, 1.7, dark)
      for (let j = -2; j <= 2; j++)
        a(j * 0.445, 0.15, 0, 0.393, 0.16, 1.62, i === 1 && j >= s * 3 - 2 ? '#869f3d' : '#884321')
      for (let j = 0; j < 15; j++) {
        const x = ((j % 5) - 2) * 0.45,
          z = (Math.floor(j / 5) - 1) * 0.53
        if (i === 0) {
          if (s === 1) a(x, 0.25, z, 0.11, 0.065, 0.087, gold)
          if (s === 2 || (!s && (j === 0 || j === 7 || j === 11 || j === 13))) {
            post(x, 0.22, z, s ? 0.46 : 0.23, '#66b029')
            for (const r of [-1, 1])
              a(
                x + 0.114 * r,
                s ? 0.58 : 0.4,
                z,
                0.245,
                0.1,
                0.16,
                r === 1 ? '#a3dd3d' : '#51a829',
                0.55 * r,
              )
          }
        }
        if ((i === 2 && j >= s * 8) || i === 3) {
          const X = i === 3 && s ? x * 0.29 : x,
            Z = i === 3 && s ? z * 0.38 : z
          post(X, 0.22, Z, 0.69, '#de9e22')
          a(X, 1, Z, 0.17, 0.35, 0.18, gold)
          if (i === 3 && s === 2) a(0, 0.61, 0, 0.8, 0.15, 0.62, red)
        }
      }
    } else if (i === 11 || i === 24) {
      const animal = sheep(g, i === 11 ? s : 0)
      animal.rotation.y = 0.64
      if (i === 24) {
        animal.scale.setScalar(0.74)
        for (const r of [-1, 1]) for (const z of [-0.76, 0.76]) post(r, 0, z, 1.33)
        for (const h of [0.31, 0.76, 1.12]) {
          for (const r of [-1, 1]) a(r, h, 0, 0.11, 0.12, 1.5, wood)
          a(0, h, -0.76, 2, 0.12, 0.11, wood)
          if (s) a(-1 + s * 0.5, h, 0.76, s, 0.12, 0.11, wood)
        }
      }
    } else if (i === 33 || i === 34) {
      const n = i === 33 ? s : 2 - s
      a(0, 0.07, 0, 2.2, 0.14, 1.36, grey)
      for (let y = 0; y < n * 2; y++)
        for (let x = 0; x < 4; x++)
          a(
            (x - 1.5) * 0.5 + (y % 2) * 0.16,
            0.33 + y * 0.4,
            0,
            0.48,
            0.37,
            0.64,
            (y + x) % 3 ? red : '#a93624',
          )
    } else if (fire) {
      const n = i === 35 ? 2 - s : s
      for (const r of [-1, 1]) {
        a(0.68 * r, 0.23, 0, 0.3, 0.46, 1.44, grey)
        a(0, 0.23, 0.61 * r, 1.06, 0.46, 0.27, grey)
        a(0, 0.41, 0, 1.13, 0.22, 0.26, dark, 0, r * 0.66)
      }
      if (n)
        for (let j = -2; j <= 2; j++)
          a(
            j * 0.17,
            0.58 + n * 0.17,
            0,
            0.2,
            (3 - Math.abs(j)) * 0.21 * n,
            0.5,
            j % 2 ? '#ff5116' : gold,
          )
    } else {
      for (const r of [-1, 1]) for (const t of [-1, 1]) a(0.83 * r, 0.39, 0.51 * t, 0.22, 0.78, 0.2, dark)
      a(0, 0.69, 0, 2, 0.21, 1.22, wood)
      for (let j = -2; j <= 2; j++) a(j * 0.434, 0.84, 0, 0.425, 0.19, 1.46, tan)
      if (i >= 4 && i <= 9) {
        if (i === 7) {
          a(0, 1.04, 0, 1.35, 0.21, 1.14, grey)
          a(0, 1.26, -0.09, 1, 0.22, 0.94, '#aaa69b', 0, s * 0.68)
        }
        if (i === 8 && s < 2) {
          for (let j = -5; j <= 5; j++) a(j * 0.14, 1.16 + 0.41 * s, 0, 0.05, 0.09, 1, grey)
          for (const r of [-1, 1]) a(0, 1.16 + 0.41 * s, 0.5 * r, 1.6, 0.14, 0.07, dark)
        }
        if (i === 9) tub('#eac483')
        if (i === 9 && s === 2) a(0, 1.46, 0, 1, 0.41, 0.7, white)
        else
          for (let j = 0; j < 28; j++) {
            const x = ((j % 7) - 3) * 0.19,
              z = (Math.floor(j / 7) - 1.5) * 0.23
            if ((i === 6 && j % 4 === 0 && j < s * 15) || (i === 5 && j % 2 && s === 2)) continue
            const h = i === 4 && j >= s * 14 ? 0.68 : 0.12
            a(
              x,
              (i === 7 ? 1.36 : (i === 8 && s < 2) || i === 9 ? 1.29 : 0.95) +
                h / 2 +
                (i === 5 && s === 1 ? (j % 5) * 0.2 : 0),
              z,
              0.158,
              h,
              0.17,
              i === 6 && j % 4 === 0
                ? grey
                : i === 5 && j % 2
                  ? tan
                  : i === 9 && s === 1
                    ? blue
                    : i >= 8 || (i === 7 && j < s * 14)
                      ? white
                      : gold,
            )
          }
      }
      if (i === 10) {
        a(0, 1.5, -0.17, 1.73, 1.18, 1, '#ac5030')
        a(0, 1.42, 0.35, 1.3, 0.8, 0.06, ink)
        a(0, 1.07, 0.4, 1.24, 0.08, 0.34, '#ff6e12')
        a(0, 1.25, s ? 0.43 : 0.68, 1.01, 0.28, 0.34, s === 2 ? '#ed9423' : white)
      }
      if ((i >= 12 && i <= 15) || i === 27) {
        if (i !== 13 && i !== 15) tub(i === 14 ? '#2662bf' : '#87ccde')
        for (let j = -3; j <= 3; j++) {
          const c =
            i === 12 && j >= s * 4 - 3
              ? '#b49774'
              : i === 14 && s
                ? blue
                : i === 27
                  ? s === 2
                    ? dark
                    : tan
                  : white
          a(
            j * 0.18,
            (i === 14 || i === 27) && s === 1 ? 1.31 : i === 13 || i === 15 ? 1.14 : 1.54,
            0,
            0.17,
            i === 13 && j >= s * 4 - 3
              ? 0.23 + ((j + 3) % 3) * 0.17
              : i === 15 && j < s * 4 - 3
                ? 0.07
                : 0.36,
            0.56,
            c,
          )
        }
      }
      if (i >= 16 && i <= 19) {
        for (const r of [-1, 1]) {
          post(r * 0.85, 0.9, 0, 1.62)
          a(0, 1.74 + r * 0.7, 0, 1.84, 0.16, 0.17, dark)
        }
        for (let j = -5; j <= 5; j++) {
          if (i !== 16 || j < s * 5 - 4) a(j * 0.14, 1.74, 0, 0.04, 1.39, 0.042, white)
          if (i === 17 && j < s * 5 - 5 && j % 2 === 0) a(j * 0.14, 1.71, 0, 0.097, 0.26, 0.11, red)
          if (i >= 18 && j < (i === 18 ? s : 2 - s) * 5 - 4)
            a(0, 1.75 + j * 0.107, 0.05, 1.58, 0.094, 0.07, j % 3 ? blue : gold)
        }
      }
      if (i === 20 || i === 21) {
        const n = i === 20 ? s : 2 - s
        for (const r of [-1, 1])
          a(0, 1.07, r * 0.23, 0.19, 0.18, 1.83, r > 0 ? blue : red, 0, 1.57 + n * 0.38 * r)
        if (n === 2) a(0, 1.17, 0, 0.44, 0.33, 0.48, blue)
      }
      if (i === 22 || i === 23) {
        const n = i === 22 ? s : 2 - s
        for (const r of [-1, 1])
          a(r * (0.39 + (2 - n) * 0.067), 1.02, 0, 0.76, 0.17, 1.21, r > 0 ? red : blue)
        for (let j = 0; j < n * 3; j++) a(0, 1.126, 0.5 - j * 0.2, 0.34, 0.05, 0.07, white)
      }
      if (i === 25) {
        if (s === 1) {
          const m = sheep(g)
          m.position.y = 0.94
          m.scale.setScalar(0.73)
          m.rotation.y = -0.7
        } else a(0, 1.02, 0, 1.44, 0.17, 1.04, s ? wood : white)
      }
      if (i === 26 || (i >= 28 && i <= 30)) {
        if (i === 26) a(0, 1.03, 0, 1.51, 0.17, 1.11, white)
        a(
          i === 30 && s === 2 ? -0.25 : 0,
          1.14 + (i === 26 ? s * 0.26 : 0),
          0,
          i === 30 && s === 2 ? 1 : 1.5,
          0.17,
          1.08,
          wood,
          i === 26 && s === 1 ? 0.24 : 0,
        )
        if (i === 28) for (let j = -3 + s * 4; j <= 3; j++) a(j * 0.19, 1.24, 0, 0.11, 0.09, 0.9, dark)
        if (i === 29 && s === 1) a(0.37, 1.25, 0, 0.23, 0.05, 1.32, gold)
        if ((i === 29 && s === 2) || (i === 30 && s === 1)) a(0.25, 1.25, 0, 0.04, 0.03, 1.1, ink)
      }
      if (i === 31 || i === 32) {
        a(0, 1.47, 0, 1.66, 1.13, 0.18, white)
        const n = i === 31 ? s : 2 - s
        if (n) {
          a(-0.36, 1.5, 0.1, 0.1, 0.65, 0.04, ink)
          a(-0.36, 1.77, 0.1, 0.41, 0.1, 0.04, ink)
        }
        if (n === 2) {
          for (const y of [1.21, 1.77]) a(0.34, y, 0.1, 0.39, 0.09, 0.04, ink)
          a(0.34, 1.5, 0.1, 0.09, 0.61, 0.04, ink)
        }
      }
      if (i === 37) {
        a(0, 1.28, 0, 1.64, 0.67, 1.01, wood)
        a(0, 1.74, 0, 1.68, 0.23, 1.05, dark)
        if (s) a(0, s === 1 ? 1.81 : 1.6, 0.55, 0.23, 0.31, 0.1, gold)
      }
      if (i === 38) {
        a(-0.51, 1.26, 0, 0.86, 0.69, 0.94, white)
        a(-0.51, 1.68, 0, 1, 0.19, 1.06, red)
        a(0.52, 1, 0, 0.84, 0.14, 1.29, grey)
        a((s - 1) * 0.57, s === 1 ? 1.94 : 1.24, 0.56, 0.34, 0.35, 0.31, blue)
      }
    }
    b.bake(g)
  }
  lessons.forEach((l) => draw(l.i, 0))
  return draw
}
