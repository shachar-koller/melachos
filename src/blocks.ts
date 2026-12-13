import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { texture } from './model'
import * as T from 'three'
let seed = 43267
export function random() {
  seed = (seed * 16807) % 2147483647
  return seed / 2147483647
}
export const pick = <T>(a: T[]) => a[Math.floor(random() * a.length)]
const box = new RoundedBoxGeometry(1, 1, 1, 1, 0.032)
const materials = [
  new T.MeshStandardMaterial({ map: texture('white_plaster_rough_01') }),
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
