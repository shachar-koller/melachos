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
function weave() {
  const size = 256,
    data = new Uint8Array(size * size * 4)
  for (let i = 0; i < size * size; i++) {
    const x = i % size,
      y = i >> 8,
      over = ((x >> 2) + (y >> 2)) % 2
    const value = [142, 224, 253, 208][(over ? x : y) % 4] + Math.sin(i * 43) * 7
    data.set([value, value, value, 255], i * 4)
  }
  const map = new T.DataTexture(data, size, size)
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.generateMipmaps = true
  map.minFilter = T.LinearMipmapLinearFilter
  map.magFilter = T.LinearFilter
  map.needsUpdate = true
  return new T.MeshStandardMaterial({ map, bumpMap: map, bumpScale: 0.012, roughness: 1 })
}
export const paint = {
  cloth: weave(),
  pelt: new T.MeshStandardMaterial({
    color: '#aa6837',
    side: T.DoubleSide,
    bumpMap: texture('white_plaster_rough_01'),
    bumpScale: 0.03,
  }),
  glaze: new T.MeshStandardMaterial({ roughness: 0.23 }),
  brass: new T.MeshStandardMaterial({ metalness: 0.43, roughness: 0.28 }),
  matte: new T.MeshStandardMaterial({ roughness: 0.85 }),
  wood: surface('rough_wood'),
  bark: surface('tree_bark_03', 1, 2),
  soil: surface('farm_soil'),
  plaster: surface('white_plaster_rough_01', 2, 2),
  stone: surface('old_stone_wall', 2, 1),
  mill: surface('old_stone_wall', 6, 3),
  roof: surface('clay_roof_tiles_02', 3, 2),
  linen: new T.MeshStandardMaterial({
    bumpMap: texture('white_plaster_rough_01'),
    bumpScale: 0.018,
    roughness: 0.96,
  }),
  steel: new T.MeshStandardMaterial({ metalness: 0.38, roughness: 0.35 }),
  light: new T.MeshBasicMaterial(),
  leaf: new T.MeshLambertMaterial({ side: T.DoubleSide }),
}
const lathe = (points: number[][], n = 48) =>
  new T.LatheGeometry(
    points.map(([r, y]) => new T.Vector2(r, y)),
    n,
  )
const geometry = {
  flame: lathe(
    [
      [0, -0.5],
      [0.32, -0.48],
      [0.49, -0.36],
      [0.5, -0.23],
      [0.32, 0.036],
      [0.167, 0.197],
      [0.096, 0.345],
      [0, 0.5],
    ],
    12,
  ),
  bowl: lathe([
    [0, 0],
    [0.23, 0],
    [0.245, 0.06],
    [0.25, 0.14],
    [0.35, 0.27],
    [0.426, 0.48],
    [0.479, 0.77],
    [0.5, 0.96],
    [0.49, 1],
    [0.467, 1],
    [0.45, 0.95],
    [0.42, 0.72],
    [0.38, 0.55],
    [0.32, 0.38],
    [0.21, 0.2],
    [0, 0.16],
  ]),
  seed: lathe(
    [
      [0, -0.5],
      [0.31, -0.43],
      [0.48, -0.21],
      [0.5, 0.02],
      [0.38, 0.28],
      [0.16, 0.45],
      [0, 0.5],
    ],
    10,
  ),
  ring: lathe([
    [0.46, -0.5],
    [0.5, -0.5],
    [0.5, 0.5],
    [0.46, 0.5],
    [0.46, -0.5],
  ]),
  jug: lathe([
    [0, 0],
    [0.33, 0],
    [0.35, 0.08],
    [0.48, 0.31],
    [0.5, 0.47],
    [0.44, 0.6],
    [0.23, 0.79],
    [0.24, 0.91],
    [0.31, 0.95],
    [0.31, 1],
    [0.255, 1],
    [0.18, 0.9],
    [0.17, 0.75],
    [0.32, 0.44],
    [0, 0.22],
  ]),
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
export type Point = [number, number, number]
export class Model {
  note?: { name: string; at: Point; side: string }
  constructor(public readonly detail = false) {}
  mark(name: string, x: number, y: number, z: number, side = 'left') {
    if (this.detail) this.note = { name, at: [x, y, z], side }
  }
  // Connected strokes for flexible parts like yarn and stems.
  stroke(points: Point[], diameter: number, color: string, mat: Material = 'matte') {
    for (let n = 1; n < points.length; n++) this.rod(...points[n - 1], ...points[n], diameter, color, mat)
  }
  curve(points: Point[], diameter: number, color: string, mat: Material = 'matte', segments = 24) {
    const spline = new T.CatmullRomCurve3(points.map((p) => new T.Vector3(...p)))
    this.stroke(
      spline
        .getPoints(this.detail ? segments : Math.max(points.length, Math.floor(segments * 0.57)))
        .map((v) => v.toArray()),
      diameter,
      color,
      mat,
    )
  }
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
  // A flexible skin needs connected triangles and shared normals across its folds.
  skin?: (u: number, v: number) => Point
  private updateSkin(parent: T.Object3D) {
    let surface = parent.children.find((o) => o.name === 'pelt') as T.Mesh<T.PlaneGeometry> | undefined
    if (!this.skin) {
      if (surface) surface.visible = false
      return
    }
    const w = 32,
      h = 52
    if (!surface) {
      surface = new T.Mesh(new T.PlaneGeometry(1, 1, w, h), paint.pelt)
      surface.name = 'pelt'
      surface.receiveShadow = surface.castShadow = true
      parent.add(surface)
    }
    surface.visible = true
    const geo = surface.geometry,
      pos = geo.attributes.position
    for (let row = 0; row <= h; row++)
      for (let col = 0; col <= w; col++) pos.setXYZ(row * (w + 1) + col, ...this.skin(col / w, row / h))
    pos.needsUpdate = true
    geo.computeVertexNormals()
    geo.computeBoundingSphere()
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
    if (this.skin || update) this.updateSkin(parent)
    this.batches.clear()
  }
}
export const noise = (n: number) => {
  const x = Math.sin(n * 137.78 + 1.2) * 43758.545
  return x - Math.floor(x)
}
