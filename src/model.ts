import * as T from 'three'
import { deerBody, deerCoat, mapHide } from './deer'
import { Strands } from './strand'
import { forms } from './sculpt'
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
    const value = [157, 222, 247, 204][(over ? x : y) % 4] + Math.sin(i * 43) * 7
    data.set([value, value, value, 255], i * 4)
  }
  const map = new T.DataTexture(data, size, size)
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.anisotropy = 4
  map.generateMipmaps = true
  map.minFilter = T.LinearMipmapLinearFilter
  map.magFilter = T.LinearFilter
  map.needsUpdate = true
  return new T.MeshStandardMaterial({ map, bumpMap: map, bumpScale: 0.0011, roughness: 0.94 })
}
// Layer fine fibres over the larger sculpted locks. The shtreimel is combed
// diagonally around the crown, while the hair falls in loose waves.
function fibres(swept: boolean) {
  const size = 512,
    data = new Uint8Array(size * size * 4)
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      const u = (x / size) * Math.PI * 2,
        v = (y / size) * Math.PI * 2
      const line = swept
        ? v + 0.17 * Math.sin(u + v) + 0.06 * Math.cos(2 * u - v)
        : u + 0.04 * Math.sin(2 * v + u) + 0.022 * Math.sin(4 * v + 2 * u)
      const grain =
        Math.sin(143 * line + 2 * Math.sin(u + v)) +
        Math.sin(83 * line + Math.cos(3 * u)) +
        Math.cos(191 * line)
      const value = Math.min(255, 195 + grain * 23 + 18 * Math.sin(17 * line))
      data.set([value, value, value, 255], 4 * (y * size + x))
    }
  const map = new T.DataTexture(data, size, size)
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.generateMipmaps = true
  map.minFilter = T.LinearMipmapLinearFilter
  map.magFilter = T.LinearFilter
  map.needsUpdate = true
  return new T.MeshStandardMaterial({
    map,
    bumpMap: map,
    bumpScale: 0.00048,
    roughness: swept ? 0.51 : 0.79,
  })
}
const mineral = texture('mineral')
const oak = texture('rough_wood')
export const paint = {
  cloth: weave(),
  hair: fibres(false),
  fur: fibres(true),
  leather: new T.MeshStandardMaterial({
    map: texture('white_plaster_rough_01', 2, 1.4),
    bumpMap: texture('white_plaster_rough_01', 3, 2),
    bumpScale: 0.018,
    roughness: 0.63,
  }),
  pelt: new T.MeshStandardMaterial({
    map: deerCoat(),
    roughness: 0.92,
    side: T.DoubleSide,
    bumpMap: texture('white_plaster_rough_01'),
    bumpScale: 0.003,
  }),
  skin: new T.MeshStandardMaterial({ roughness: 0.68 }),
  eye: new T.MeshStandardMaterial({ roughness: 0.21 }),
  hide: new T.MeshStandardMaterial({
    bumpMap: texture('white_plaster_rough_01', 1.3, 1.3),
    bumpScale: 0.004,
    roughness: 0.54,
  }),
  glaze: new T.MeshStandardMaterial({ roughness: 0.31, bumpMap: mineral, bumpScale: 0.00015 }),
  brass: new T.MeshStandardMaterial({
    metalness: 0.36,
    roughness: 0.3,
    bumpMap: mineral,
    bumpScale: 0.00019,
  }),
  matte: new T.MeshStandardMaterial({ roughness: 0.85 }),
  wood: new T.MeshStandardMaterial({ map: oak, bumpMap: oak, bumpScale: 0.004, roughness: 0.7 }),
  mineral: new T.MeshStandardMaterial({
    color: new T.Color(1.49, 1.49, 1.49),
    map: mineral,
    bumpMap: mineral,
    bumpScale: 0.003,
    roughness: 0.94,
  }),
  bark: surface('tree_bark_03', 1, 2),
  soil: surface('farm_soil'),
  pasture: new T.MeshStandardMaterial({
    map: texture('grass_ground'),
    color: new T.Color(0.81, 1.57, 0.89),
    roughness: 1,
  }),
  plaster: surface('white_plaster_rough_01', 2, 2),
  stone: surface('old_stone_wall', 2, 1),
  mill: surface('old_stone_wall', 6, 3),
  roof: surface('clay_roof_tiles_02', 3, 2),
  linen: new T.MeshStandardMaterial({
    bumpMap: texture('white_plaster_rough_01'),
    bumpScale: 0.018,
    roughness: 0.96,
  }),
  steel: new T.MeshStandardMaterial({
    metalness: 0.32,
    roughness: 0.32,
    bumpMap: mineral,
    bumpScale: 0.00028,
  }),
  light: new T.MeshBasicMaterial(),
  vapor: new T.MeshBasicMaterial({ transparent: true, opacity: 0.15, depthWrite: false }),
  leaf: new T.MeshLambertMaterial({ side: T.DoubleSide }),
}
const lathe = (points: number[][], n = 48) =>
  new T.LatheGeometry(
    points.map(([r, y]) => new T.Vector2(r, y)),
    n,
  )
const geometry = {
  ...forms,
  deerBody: deerBody(),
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
  ball: new T.SphereGeometry(0.5, 14, 10),
  pebble: new T.IcosahedronGeometry(0.5, 0),
  bud: new T.IcosahedronGeometry(0.5, 1),
  board: new T.BoxGeometry(),
  round: new RoundedBoxGeometry(1, 1, 1, 1, 0.085),
  fibre: new T.ConeGeometry(0.5, 1, 4),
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
const shaded = new Map<Material, T.Material>()
function tintedMaterial(mat: Material) {
  if (!shaded.has(mat)) {
    const material = paint[mat].clone()
    material.vertexColors = true
    shaded.set(mat, material)
  }
  return shaded.get(mat)!
}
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
  private strands = new Map<Material, Strands>()
  // Connected strokes for flexible parts like yarn and stems.
  stroke(points: Point[], diameter: number, color: string, mat: Material = 'matte') {
    if (points.length <= 2) {
      if (points.length === 2) this.rod(...points[0], ...points[1], diameter, color, mat)
      return
    }
    if (!this.strands.has(mat)) this.strands.set(mat, new Strands())
    this.strands.get(mat)!.add(points, diameter, color)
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
    this.shape('timber', x, y, z, w, h, d, c, 'wood', rz, ry, rx)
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
  // Bend the Blender sheet in its rest coordinates. Each piece owns its
  // position buffer, so two pieces can move independently along a seam.
  private sheets: ((parent: T.Object3D) => void)[] = []
  sheet(
    name: string,
    mat: 'cloth' | 'linen' | 'leather',
    bend: (u: number, v: number, h: number, color: T.Color) => Point,
  ) {
    this.sheets.push((parent) => {
      const id = 'sheet:' + name
      let surface = parent.getObjectByName(id) as T.Mesh<T.BufferGeometry> | undefined
      const rest = forms.sheet.attributes.position
      if (!surface) {
        const g = forms.sheet.clone()
        g.setAttribute('color', new T.BufferAttribute(new Float32Array(3 * rest.count), 3))
        surface = new T.Mesh(g, tintedMaterial(mat))
        surface.name = id
        surface.castShadow = surface.receiveShadow = true
        parent.add(surface)
      }
      const g = surface.geometry,
        { position, uv, color } = g.attributes
      const tint = new T.Color()
      for (let k = 0; k < rest.count; k++) {
        const u = 0.5 - rest.getZ(k),
          v = 0.5 + rest.getX(k),
          h = 0.5 + rest.getY(k)
        position.setXYZ(k, ...bend(u, v, h, tint))
        color.setXYZ(k, tint.r, tint.g, tint.b)
        uv.setXY(k, u, v)
      }
      position.needsUpdate = color.needsUpdate = uv.needsUpdate = true
      g.computeVertexNormals()
      g.computeBoundingSphere()
      surface.visible = true
    })
  }
  // A flexible skin needs connected triangles and shared normals across its folds.
  skin?: (u: number, v: number) => Point
  private updateSkin(parent: T.Object3D) {
    let surface = parent.children.find((o) => o.name === 'pelt') as
      T.Mesh<T.PlaneGeometry> | undefined
    if (!this.skin) {
      if (surface) surface.visible = false
      return
    }
    const w = 32,
      h = 52
    if (!surface) {
      surface = new T.Mesh(new T.PlaneGeometry(1, 1, w, h), paint.pelt)
      mapHide(surface.geometry)
      surface.name = 'pelt'
      surface.receiveShadow = surface.castShadow = true
      parent.add(surface)
    }
    surface.visible = true
    const geo = surface.geometry,
      pos = geo.attributes.position
    for (let row = 0; row <= h; row++)
      for (let col = 0; col <= w; col++)
        pos.setXYZ(row * (w + 1) + col, ...this.skin(col / w, row / h))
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
          geometry[form].hasAttribute('color') ? tintedMaterial(mat) : paint[mat],
          update ? Math.ceil(data.length * 1.2) : data.length,
        )
        mesh.name = id
        mesh.castShadow = cast && mat !== 'light' && mat !== 'vapor'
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
    this.strands.forEach((batch, mat) =>
      batch.bake(parent, 'strand:' + mat, tintedMaterial(mat), this.detail ? 10 : 6),
    )
    this.strands.clear()
    for (const updateSheet of this.sheets) updateSheet(parent)
    this.sheets.length = 0
    this.batches.clear()
  }
}
export const noise = (n: number) => {
  const x = Math.sin(n * 137.78 + 1.2) * 43758.545
  return x - Math.floor(x)
}
