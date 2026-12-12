import * as T from 'three'
let seed = 43267
export function random() {
  seed = (seed * 16807) % 2147483647
  return seed / 2147483647
}
export const pick = <T>(a: T[]) => a[Math.floor(random() * a.length)]
const tex = document.createElement('canvas')
tex.width = tex.height = 16
const ctx = tex.getContext('2d')!
for (let x = 0; x < 16; x++)
  for (let y = 0; y < 16; y++) {
    const n = 202 + random() * 53
    ctx.fillStyle = 'rgb(' + [n, n, n] + ')'
    ctx.fillRect(x, y, 1, 1)
  }
const grain = new T.CanvasTexture(tex)
grain.magFilter = T.NearestFilter
grain.minFilter = T.LinearMipmapLinearFilter
const box = new T.BoxGeometry()
const materials = [
  new T.MeshLambertMaterial({ map: grain }),
  new T.MeshLambertMaterial(),
  new T.MeshBasicMaterial(),
]
const dummy = new T.Object3D()
type Block = [number, number, number, number, number, number, string, number?, number?, number?]
export class Blocks {
  data: Block[] = []
  add(...params: Block) {
    this.data.push(params)
  }
  bake(parent: T.Object3D, material = 0, casts = true) {
    const mesh = new T.InstancedMesh(box, materials[material], this.data.length)
    this.data.forEach(([x, y, z, w, h, d, c, rz = 0, ry = 0, rx = 0], i) => {
      dummy.position.set(x, y, z)
      dummy.scale.set(w, h, d)
      dummy.rotation.set(rx, ry, rz)
      dummy.updateMatrix()
      mesh.setMatrixAt(i, dummy.matrix)
      mesh.setColorAt(i, new T.Color(c))
    })
    mesh.castShadow = casts
    mesh.receiveShadow = true
    parent.add(mesh)
    this.data = []
    return mesh
  }
}
export function sheep(parent: T.Object3D, stage = 0) {
  const b = new Blocks(),
    g = new T.Group()
  parent.add(g)
  for (const x of [-0.27, 0.27])
    for (const z of [-0.39, 0.39]) {
      b.add(x, 0.33, z, 0.2, 0.6, 0.19, '#bf9070')
      b.add(x, 0.085, z, 0.21, 0.17, 0.21, '#493438')
    }
  b.add(0, 0.78, 0, 0.77, 0.62, 1.13, '#e7c9a9')
  if (stage < 2) b.add(0, 0.83, 0, 0.94, 0.7, 1.29, '#f7f2df')
  if (!stage) b.add(0, 1.17, 0, 0.82, 0.21, 1.13, '#fffbed')
  const head = new Blocks()
  head.add(0, 0.02, 0, 0.66, 0.64, 0.56, '#ad7958')
  head.add(0, 0.315, 0, 0.76, 0.21, 0.66, '#fffaea')
  head.add(0, -0.16, 0.3, 0.37, 0.22, 0.1, '#f3b198')
  for (const s of [-1, 1]) {
    head.add(0.37 * s, 0.1, 0, 0.17, 0.18, 0.17, '#8b5742')
    head.add(0.205 * s, 0.06, 0.29, 0.155, 0.125, 0.03, '#ffffff')
    head.add(0.239 * s, 0.055, 0.305, 0.08, 0.12, 0.03, '#291f29')
    head.add(0.092 * s, -0.14, 0.354, 0.052, 0.055, 0.02, '#75443a')
  }
  head.bake(g, 1).position.set(0, 1.01, 0.71)
  b.bake(g)
  return g
}
export function avatar(parent: T.Scene) {
  const b = new Blocks(),
    group = new T.Group()
  parent.add(group)
  const limbs: T.Object3D[] = []
  for (const side of [-1, 1]) {
    b.add(0, -0.31, 0, 0.24, 0.63, 0.27, '#37415b')
    b.add(0, -0.64, 0.018, 0.25, 0.18, 0.31, '#52342b')
    const leg = b.bake(group)
    leg.position.set(side * 0.13, 0.73, 0)
    limbs.push(leg)
    b.add(0, -0.25, 0, 0.23, 0.62, 0.29, '#3878b4')
    b.add(0, -0.51, 0, 0.24, 0.1, 0.3, '#a7e3e4')
    b.add(0, -0.68, 0, 0.21, 0.24, 0.25, '#ffc087')
    const arm = b.bake(group)
    arm.position.set(side * 0.38, 1.35, 0)
    limbs.push(arm)
  }
  for (const side of [-1, 1]) {
    b.add(side * 0.13, 1.67, 0.272, 0.068, 0.077, 0.04, '#2b2030')
    b.add(side * 0.25, 1.73, 0, 0.07, 0.25, 0.54, '#543023')
  }
  b.add(0, 1.05, 0, 0.52, 0.72, 0.31, '#3582b8')
  b.add(0, 0.79, 0, 0.54, 0.1, 0.33, '#6e412d')
  b.add(0, 0.8, 0.185, 0.12, 0.09, 0.05, '#fbbe39')
  b.add(0, 1.65, 0, 0.535, 0.54, 0.535, '#ffb779')
  b.add(0, 1.89, 0, 0.59, 0.17, 0.58, '#533025')
  b.add(0, 1.72, -0.2, 0.57, 0.34, 0.17, '#533025')
  b.add(0, 1.98, -0.046, 0.47, 0.095, 0.43, '#202744')
  b.add(0, 1.53, 0.276, 0.14, 0.033, 0.026, '#994b32')
  b.bake(group)
  return { group, limbs }
}
