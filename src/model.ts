import * as T from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'

const urls = import.meta.glob<string>('./textures/*.webp', {
  query: '?inline',
  eager: true,
  import: 'default',
})
export function texture(name: string, u = 1, v = 1) {
  const map = new T.TextureLoader().load(urls['./textures/' + name + '.webp'])
  map.colorSpace = T.SRGBColorSpace
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.repeat.set(u, v)
  map.anisotropy = 4
  return map
}
const surface = (name: string, u = 1, v = 1) =>
  new T.MeshStandardMaterial({ map: texture(name, u, v), roughness: 0.92 })
export const paint = {
  matte: new T.MeshStandardMaterial({ roughness: 0.85 }),
  wood: surface('rough_wood'),
  bark: surface('tree_bark_03', 1, 2),
  soil: surface('farm_soil'),
  plaster: surface('white_plaster_rough_01', 2, 2),
  stone: surface('old_stone_wall', 2, 1),
  mill: surface('old_stone_wall', 6, 3),
  roof: surface('clay_roof_tiles_02', 3, 2),
  linen: surface('white_plaster_rough_01'),
  steel: new T.MeshStandardMaterial({ metalness: 0.38, roughness: 0.35 }),
  light: new T.MeshBasicMaterial(),
  leaf: new T.MeshLambertMaterial({ side: T.DoubleSide }),
}
const geometry = {
  ball: new T.SphereGeometry(0.5, 14, 10),
  pebble: new T.IcosahedronGeometry(0.5, 0),
  bud: new T.IcosahedronGeometry(0.5, 1),
  board: new T.BoxGeometry(),
  round: new RoundedBoxGeometry(1, 1, 1, 1, 0.085),
  pole: new T.CylinderGeometry(0.5, 0.5, 1, 10),
  barrel: new T.CylinderGeometry(0.5, 0.46, 1, 32),
  twig: new T.CylinderGeometry(0.3, 0.5, 1, 7),
  taper: new T.CylinderGeometry(0.38, 0.5, 1, 36),
  peak: new T.ConeGeometry(0.5, 1, 36),
  hoop: new T.TorusGeometry(0.49, 0.018, 8, 48),
  disk: new T.CylinderGeometry(0.5, 0.5, 1, 48),
  card: new T.PlaneGeometry(),
}
type Form = keyof typeof geometry
type Material = keyof typeof paint
type Instance = { matrix: T.Matrix4; color: T.Color }
const up = new T.Vector3(0, 1, 0)
const obj = new T.Object3D()
export class Model {
  batches = new Map<string, { form: Form; mat: Material; data: Instance[] }>()
  shape(
    form: Form,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    c: string,
    mat: Material = 'matte',
    rz = 0,
    ry = 0,
    rx = 0,
  ) {
    obj.position.set(x, y, z)
    obj.rotation.set(rx, ry, rz, 'YXZ')
    obj.scale.set(w, h, d)
    this.push(form, mat, c)
  }
  private push(form: Form, mat: Material, c: string) {
    obj.updateMatrix()
    const id = form + '/' + mat
    if (!this.batches.has(id)) this.batches.set(id, { form, mat, data: [] })
    this.batches.get(id)!.data.push({ matrix: obj.matrix.clone(), color: new T.Color(c) })
  }
  oval(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    c: string,
    rz = 0,
    ry = 0,
    rx = 0,
  ) {
    this.shape('ball', x, y, z, w, h, d, c, 'matte', rz, ry, rx)
  }
  beam(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    c = '#ab7246',
    rz = 0,
    ry = 0,
    rx = 0,
  ) {
    this.shape('board', x, y, z, w, h, d, c, 'wood', rz, ry, rx)
  }
  rod(
    x: number,
    y: number,
    z: number,
    X: number,
    Y: number,
    Z: number,
    size: number,
    c: string,
    mat: Material = 'matte',
    form: Form = 'pole',
  ) {
    const axis = new T.Vector3(X - x, Y - y, Z - z)
    obj.position.set((x + X) / 2, (y + Y) / 2, (z + Z) / 2)
    obj.scale.set(size, axis.length(), size)
    obj.quaternion.setFromUnitVectors(up, axis.normalize())
    this.push(form, mat, c)
  }
  // Reuse instance buffers as an animated object changes shape.
  bake(parent: T.Object3D, cast = true, update = false) {
    const previous = update
      ? new Map(parent.children.map((child) => [child.name, child as T.InstancedMesh]))
      : new Map<string, T.InstancedMesh>()
    this.batches.forEach(({ form, mat, data }, id) => {
      let mesh = previous.get(id)
      if (!mesh || mesh.instanceMatrix.count < data.length) {
        if (mesh) {
          mesh.removeFromParent()
          mesh.dispose()
        }
        mesh = new T.InstancedMesh(
          geometry[form],
          paint[mat],
          update ? Math.ceil(data.length * 1.2) : data.length,
        )
        mesh.name = id
        mesh.castShadow = cast && mat !== 'light'
        mesh.receiveShadow = true
        parent.add(mesh)
      }
      previous.delete(id)
      mesh.count = data.length
      for (const [i, v] of data.entries()) {
        mesh.setMatrixAt(i, v.matrix)
        mesh.setColorAt(i, v.color)
      }
      mesh.instanceMatrix.needsUpdate = true
      mesh.instanceColor!.needsUpdate = true
      mesh.boundingSphere = null
    })
    previous.forEach((mesh) => (mesh.visible = false))
    if (update) for (const mesh of parent.children) mesh.visible = this.batches.has(mesh.name)
    this.batches.clear()
  }
}
export const noise = (n: number) => {
  const x = Math.sin(n * 137.78 + 1.2) * 43758.545
  return x - Math.floor(x)
}
