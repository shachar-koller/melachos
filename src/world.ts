import * as T from 'three'
import { Model } from './model'
import { animal } from './actors'
import { trees, cottages } from './atlas'
import { nature } from './nature'
export const obstacles: number[][] = []
export function solid(x: number, z: number, w: number, d: number, h = 6) {
  obstacles.push([x - w / 2, x + w / 2, z - d / 2, z + d / 2, h])
}
const oak = '#b47d50',
  wood = '#855633',
  dark = '#563822',
  cream = '#fff3d3',
  ivory = '#fdf5e0'
export function world(scene: T.Scene) {
  scene.fog = new T.FogExp2('#ddded5', 0.0165)
  const tick = nature(scene)
  scene.add(new T.HemisphereLight('#fffbff', '#ebceb2', 1.78))
  const sun = new T.DirectionalLight('#ffe2b6', 3.17)
  sun.castShadow = true
  sun.shadow.mapSize.set(2048, 2048)
  Object.assign(sun.shadow.camera, { left: -20, right: 20, top: 20, bottom: -20, near: 1, far: 92 })
  sun.shadow.bias = -0.00019
  sun.shadow.normalBias = 0.014
  sun.shadow.radius = 2
  scene.add(sun, sun.target)
  const b = new Model(),
    box = b.shape.bind(b),
    beam = b.beam.bind(b),
    rod = b.rod.bind(b),
    oval = b.oval.bind(b)
  trees.forEach(([x, z]) => solid(x, z, 0.58, 0.58))
  for (const [x, z] of cottages) {
    solid(x, z, 7, 5.85)
    box('board', x, 1.93, z, 7, 3.86, 5.84, cream, 'plaster')
    box('board', x, 0.43, z, 7.14, 0.86, 6.02, '#fce6c6', 'stone')
    for (const s of [-1, 1]) {
      const Z = z + s * 2.96
      for (const i of [-3.38, -0.92, 0.92, 3.38]) beam(x + i, 2.01, Z, 0.21, 4.08, 0.26, dark)
      for (const y of [0.86, 3.21, 3.8]) beam(x, y, Z, 7.21, 0.158, 0.27, wood)
      for (const k of [-2.13, 2.13]) {
        beam(x + k, 2.11, Z + s * 0.08, 1.22, 1.66, 0.12, dark)
        for (const dir of [-1, 1]) {
          for (let j = -1; j <= 1; j++)
            box(
              'board',
              x + k + dir * 0.26,
              2.11 + j * 0.484,
              Z + s * 0.153,
              0.477,
              0.435,
              0.04,
              j === 1 ? '#587885' : '#233a40',
              'steel',
            )
          beam(x + k + dir * 0.973, 2.11, Z + s * 0.112, 0.53, 1.63, 0.144, '#426a63')
          for (const dy of [-0.576, 0.576])
            beam(x + k + dir * 0.973, 2.11 + dy, Z + s * 0.2, 0.51, 0.084, 0.04, dark)
        }
        box('board', x + k, 1.22, Z + s * 0.14, 1.42, 0.123, 0.5, ivory, 'plaster')
      }
      for (let j = -3; j <= 3; j++) beam(x + 0.181 * j, 1.367, Z + s * 0.11, 0.178, 2.727, 0.147, oak)
      for (const y of [0.43, 2.15]) beam(x, y, Z + s * 0.207, 1.31, 0.08, 0.053, dark)
      oval(x + 0.456, 1.28, Z + s * 0.26, 0.074, 0.09, 0.095, '#dba94e')
      for (const i of [-2.86, -0.927, 0.927, 2.86]) beam(x + 3.5 * s, 2.02, z + i, 0.149, 4, 0.217, wood)
      for (const y of [0.92, 3.182, 3.82]) beam(x + 3.5 * s, y, z, 0.18, 0.17, 6.2, wood)
      for (const k of [-1.8, 1.8]) {
        beam(x + 3.52 * s, 2.097, z + k, 0.148, 1.64, 1.24, dark)
        for (const r of [-1, 1])
          for (let j = -1; j <= 1; j++)
            box(
              'board',
              x + 3.604 * s,
              2.097 + j * 0.489,
              z + k + 0.265 * r,
              0.042,
              0.425,
              0.467,
              '#263e42',
              'steel',
            )
        beam(x + 3.56 * s, 1.21, z + k, 0.45, 0.132, 1.47, oak)
      }
      // A gable with timber braces under an overhanging pitched roof.
      const gable = new T.BufferGeometry()
      gable.setAttribute(
        'position',
        new T.Float32BufferAttribute([x - 3.54, 3.823, Z, x + 3.54, 3.823, Z, x, 6.91, Z], 3),
      )
      gable.computeVertexNormals()
      const g = new T.Mesh(gable, new T.MeshLambertMaterial({ color: cream, side: T.DoubleSide }))
      g.receiveShadow = true
      scene.add(g)
      beam(x, 5.24, Z, 0.16, 2.9, 0.24, dark)
      for (const r of [-1, 1]) beam(x + r * 0.97, 4.83, Z, 0.15, 2.78, 0.24, dark, r * 0.747)
      box('board', x + s * 2, 5.218, z, 5.56, 0.199, 7.174, '#ffa073', 'roof', -s * 0.71)
      for (const r of [-1, 1]) beam(x + s * 2, 5.092, z + r * 3.55, 5.55, 0.216, 0.15, dark, -s * 0.71)
    }
    beam(x, 7.038, z, 0.21, 0.224, 7.24, '#983b1d')
    box('board', x + 2.18, 5.72, z - 0.88, 0.77, 3.21, 0.75, '#d1b599', 'stone')
    box('board', x + 2.18, 7.37, z - 0.88, 0.98, 0.21, 0.94, '#7b452f')
  }
  b.bake(scene)
  const x = -10.22,
    z = -11.87
  solid(x, z, 6.18, 6.18)
  box('taper', x, 4.62, z, 6.33, 9.24, 6.33, cream, 'mill')
  box('peak', x, 10.41, z, 5.93, 3.56, 5.93, '#ff995a', 'roof')
  box('disk', x, 8.81, z, 5.94, 0.346, 5.94, dark, 'wood')
  for (let j = 0; j < 30; j++) {
    const a = (j * Math.PI) / 15,
      X = x + Math.sin(a) * 3.62,
      Z = z + Math.cos(a) * 3.62
    rod(X, 4.43, Z, X, 5.67, Z, 0.079, dark, 'wood')
    rod(X, 4.361, Z, x + Math.sin(a) * 2.8, 3.14, z + Math.cos(a) * 2.8, 0.132, wood, 'wood')
    if (j % 5 === 0) {
      beam(x + Math.sin(a) * 2.88, 4.926, z + Math.cos(a) * 2.88, 0.852, 1.77, 0.169, dark, 0, a)
      beam(x + Math.sin(a) * 2.987, 4.926, z + Math.cos(a) * 2.987, 0.57, 1.45, 0.068, '#20292b', 0, a)
    }
  }
  for (const y of [4.4, 5.21, 5.63])
    box('hoop', x, y, z, 7.43, 7.43, 2.28, wood, 'wood', 0, 0, Math.PI / 2)
  box('disk', x, 4.39, z, 7.46, 0.198, 7.46, wood, 'wood')
  rod(x, 7.51, z, x, 7.51, z + 4.11, 0.39, dark, 'wood')
  rod(x, 12, z, x, 13.27, z, 0.061, dark)
  beam(x + 0.853, 12.9, z, 1.71, 0.601, 0.032, '#c74b21')
  const rotor = new T.Group(),
    sail = new Model()
  rotor.position.set(x, 7.51, z + 4.12)
  scene.add(rotor)
  for (let j = 0; j < 4; j++) {
    const t = (j * Math.PI) / 2,
      c = Math.cos(t),
      s = Math.sin(t)
    sail.beam(c * 2.86, s * 2.86, 0, 5.93, 0.17, 0.183, dark, t)
    sail.beam(c * 3.36 - s * 1.129, s * 3.36 + c * 1.129, 0, 4.91, 0.084, 0.084, wood, t)
    sail.shape(
      'board',
      c * 3.865 - s * 0.571,
      s * 3.865 + c * 0.571,
      0.024,
      4,
      1.071,
      0.023,
      ivory,
      'linen',
      t,
    )
    for (let i = 0; i <= 12; i++) {
      const p = 0.95 + i * 0.405
      sail.beam(c * p - s * 0.57, s * p + c * 0.57, 0.052, 0.049, 1.3, 0.044, wood, t)
    }
  }
  sail.shape('disk', 0, 0, 0.035, 0.86, 0.41, 0.86, wood, 'wood', 0, 0, Math.PI / 2)
  sail.oval(0, 0, 0.25, 0.423, 0.423, 0.17, '#483b33')
  sail.bake(rotor)
  b.bake(scene)
  function fence(x: number, z: number, n: number, side = false) {
    const l = side ? 2 : 0,
      k = 2 - l
    solid(x + n * l * 0.5, z + n * k * 0.5, n * l + 0.2, n * k + 0.2, 1.1)
    for (let j = 0; j <= n; j++) {
      const X = x + j * l,
        Z = z + j * k
      rod(X, 0, Z, X, 1.11, Z, 0.146, wood, 'wood')
      if (j < n)
        for (const y of [0.398, 0.86]) beam(X + l / 2, y, Z + k / 2, 0.08 + l, 0.14, 0.08 + k, oak)
    }
  }
  for (const u of [-4.3, 4.3]) {
    fence(u, 3.32, 4)
    fence(u, -21, 7)
    fence(u > 0 ? u : u - 8, 11.32, 4, true)
  }
  fence(12.3, 3.32, 4)
  for (const w of [18, 28, 38]) for (const u of [-16, 7]) fence(u, w, 4, true)
  function lamp(x: number, z: number) {
    solid(x, z, 0.32, 0.32)
    const X = x - Math.sign(x) * 0.636
    box('barrel', x, 0.26, z, 0.43, 0.52, 0.43, '#ddd6bc', 'stone')
    rod(x, 0, z, x, 3.25, z, 0.174, dark, 'wood')
    beam(x, 3.069, z, 1.51, 0.136, 0.139, wood)
    rod(x, 2.51, z, X, 3.069, z, 0.091, dark, 'wood')
    rod(X, 3.07, z, X, 2.72, z, 0.04, dark)
    box('peak', X, 2.691, z, 0.561, 0.271, 0.561, '#3a3029', 'steel')
    box('taper', X, 2.335, z, 0.324, 0.443, 0.324, '#ffe093', 'light')
    box('disk', X, 2.109, z, 0.41, 0.087, 0.41, '#312a28', 'steel')
    for (const r of [-1, 1]) rod(X + r * 0.17, 2.108, z, X + r * 0.17, 2.563, z, 0.025, '#30251e')
  }
  for (const w of [4, -2, -18, -29, 23, 33]) lamp(w === 4 ? 3.85 : -3.7, w)
  for (const u of [-17, 17]) for (const w of [11, -10, -26]) lamp(u, w)
  b.bake(scene)
  const flock = [
    [5.5, 7.86],
    [7.61, 5],
    [9.4, 9],
    [-8, 19],
    [13, 18],
    [-14, -8],
  ].map(([x, z]) => {
    const g = new T.Group()
    animal(b, false)
    b.bake(g)
    g.position.set(x, 0, z)
    scene.add(g)
    return g
  })
  return (t: number, pos: T.Vector3) => {
    rotor.rotation.z = 0.56 + t * 0.087
    tick(t, pos)
    const X = Math.round(pos.x),
      Z = Math.round(pos.z)
    sun.position.set(X - 21, 28, Z + 13)
    sun.target.position.set(X, 0, Z)
    flock.forEach((g, i) => (g.rotation.y = -2.36 + Math.sin(i + t * 0.51) * 0.46))
  }
}
