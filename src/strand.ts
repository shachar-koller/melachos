import * as T from 'three'
import type { Point } from './model'

// Sweep one connected ring along each sample. Adjacent sections share normals,
// including where the thread changes direction over a peg or around a knot.
export class Strands {
  private paths: { points: Point[]; radius: number; tint: T.Color }[] = []
  private rings = 0
  add(points: Point[], diameter: number, color: string) {
    const clean = points.filter((p, i) => i === 0 || p.some((v, j) => v !== points[i - 1][j]))
    if (clean.length < 2 || diameter <= 0) return
    this.rings += clean.length
    this.paths.push({ points: clean, radius: diameter / 2, tint: new T.Color(color) })
  }
  bake(parent: T.Object3D, name: string, material: T.Material, sides: number) {
    if (!this.rings) return
    // Child limbs own their own strands in a different coordinate space.
    let mesh = parent.children.find((child) => child.name === name) as
      T.Mesh<T.BufferGeometry> | undefined
    if (!mesh) {
      mesh = new T.Mesh(new T.BufferGeometry(), material)
      mesh.name = name
      mesh.castShadow = mesh.receiveShadow = true
      parent.add(mesh)
    }
    mesh.visible = true
    const count = this.rings * sides
    if ((mesh.geometry.attributes.position?.count ?? 0) < count) {
      mesh.geometry.dispose()
      const geo = (mesh.geometry = new T.BufferGeometry())
      const size = Math.ceil(count * 1.2)
      for (const [key, n] of [
        ['position', 3],
        ['normal', 3],
        ['color', 3],
        ['uv', 2],
      ] as const)
        geo.setAttribute(
          key,
          new T.BufferAttribute(new Float32Array(size * n), n).setUsage(T.DynamicDrawUsage),
        )
      geo.setIndex(new T.BufferAttribute(new Uint32Array(size * 6), 1).setUsage(T.DynamicDrawUsage))
    }
    const geo = mesh.geometry,
      { position, normal, color, uv } = geo.attributes,
      index = geo.index!
    const tangent = new T.Vector3(),
      u = new T.Vector3(),
      v = new T.Vector3(),
      n = new T.Vector3()
    let cursor = 0,
      triangle = 0
    const bounds = new T.Box3(),
      pt = new T.Vector3()
    let padding = 0
    for (const { points, radius, tint } of this.paths) {
      padding = Math.max(padding, radius)
      for (let j = 0; j < points.length; j++) {
        pt.fromArray(points[j])
        bounds.expandByPoint(pt)
        tangent
          .fromArray(points[Math.min(points.length - 1, j + 1)])
          .sub(n.fromArray(points[Math.max(0, j - 1)]))
          .normalize()
        if (tangent.lengthSq() === 0) tangent.fromArray(points[j]).sub(n).normalize()
        if (!j || Math.abs(u.dot(tangent)) > 0.999) {
          if (Math.abs(tangent.y) < 0.9) u.set(0, 1, 0)
          else u.set(1, 0, 0)
        }
        v.crossVectors(tangent, u).normalize()
        u.crossVectors(v, tangent)
        for (let k = 0; k < sides; k++) {
          const angle = (k * Math.PI * 2) / sides,
            i = cursor + k
          n.copy(u).multiplyScalar(Math.cos(angle)).addScaledVector(v, Math.sin(angle))
          position.setXYZ(i, pt.x + n.x * radius, pt.y + n.y * radius, pt.z + n.z * radius)
          normal.setXYZ(i, n.x, n.y, n.z)
          color.setXYZ(i, tint.r, tint.g, tint.b)
          uv.setXY(i, k / sides, j / (points.length - 1))
          if (j) {
            const next = cursor + ((k + 1) % sides)
            index.setXYZ(triangle, i - sides, next - sides, i)
            index.setXYZ(triangle + 3, next - sides, next, i)
            triangle += 6
          }
        }
        if (j === 0 || j === points.length - 1) {
          for (let k = 1; k < sides - 1; k++) {
            index.setXYZ(triangle, cursor, cursor + k + (j ? 0 : 1), cursor + k + (j ? 1 : 0))
            triangle += 3
          }
        }
        cursor += sides
      }
    }
    geo.setDrawRange(0, triangle)
    bounds.expandByScalar(padding).getBoundingSphere((geo.boundingSphere ??= new T.Sphere()))
    for (const a of [position, normal, color, uv, index]) a.needsUpdate = true
  }
}
