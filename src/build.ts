import * as T from 'three'
import { Blocks } from './blocks'
import { lessons } from './lessons'
import { obstacles } from './world'

const key = 'melachos.build.v1'
const colors: Record<number, string> = { 3: '#e9a637', 5: '#fff5e3', 7: '#939ca6' }
export function building(scene: T.Scene) {
  const blocks: [number, number, number, number][] = JSON.parse(localStorage.getItem(key) || '[]')
  const permanent = obstacles.length
  const line = new T.LineSegments(
    new T.EdgesGeometry(new T.BoxGeometry(1.009, 1.009, 1.009)),
    new T.LineBasicMaterial({ color: '#332927' }),
  )
  scene.add(line)
  let mesh: T.InstancedMesh
  function redraw() {
    if (mesh) {
      mesh.removeFromParent()
      mesh.dispose()
    }
    obstacles.length = permanent
    const b = new Blocks()
    blocks.forEach(([x, y, z, item]) => {
      b.add(x, y + 0.5, z, 1, 1, 1, colors[item])
      obstacles.push([x - 0.5, x + 0.5, z - 0.5, z + 0.5, y + 1])
    })
    mesh = b.bake(scene)
  }
  redraw()
  const ray = new T.Raycaster(),
    ground = new T.Plane(new T.Vector3(0, 1, 0), 0),
    hit = new T.Vector3(),
    cross = new T.Vector2()
  let index = -1
  function aim(camera: T.PerspectiveCamera, pos: T.Vector3, slot: number) {
    ray.setFromCamera(cross, camera)
    const match = ray.intersectObject(mesh)[0]
    index = match?.instanceId ?? -1
    line.visible = false
    if (match) {
      const [x, y, z] = blocks[index]
      line.position.set(x, y + 0.5, z)
      if (line.position.distanceTo(pos) > 5.7) {
        index = -1
        return
      }
      line.visible = true
      hit.copy(match.point).addScaledVector(match.face!.normal, 0.01)
    } else {
      if (!colors[slot] || !ray.ray.intersectPlane(ground, hit) || hit.distanceTo(pos) > 5.5) return
    }
    hit.set(Math.round(hit.x), Math.floor(hit.y + 0.0001), Math.round(hit.z))
    if (index < 0) {
      line.position.copy(hit)
      line.position.y = -0.475
      line.visible = true
    }
  }
  function interact(pos: T.Vector3, slot: number, place: boolean) {
    if (!line.visible || (place && !colors[slot])) return
    if (!place) {
      if (index < 0) return
      blocks.splice(index, 1)
    } else {
      const { x, y, z } = hit
      if (blocks.length >= 500) return '500 blocks placed · Break one to reuse it'
      if (Math.abs(x - pos.x) < 0.8 && Math.abs(z - pos.z) < 0.8 && pos.y < y + 1 && pos.y + 1.9 > y)
        return 'Step back to place a block'
      if (y > 8 || y < 0 || Math.abs(x) > 30 || z < -37 || z > 38) return 'Outside the building area'
      if (
        obstacles
          .slice(0, permanent)
          .some(([l, r, b, t]) => x >= l - 0.45 && x <= r + 0.45 && z >= b - 0.45 && z <= t + 0.45) ||
        lessons.some((l) => Math.abs(z - l.z) < 1.6 && Math.abs(x - l.x - l.face * 1.6) < 2.25) ||
        (x === 0 && z === 13)
      )
        return 'Keep the station and spawn areas clear'
      if (blocks.some(([X, Y, Z]) => X === x && Y === y && Z === z)) return 'Space occupied'
      blocks.push([x, y, z, slot])
    }
    redraw()
    line.visible = false
    index = -1
    localStorage.setItem(key, JSON.stringify(blocks))
    return 'ok'
  }
  return {
    aim,
    interact,
    hide: () => (line.visible = false),
    pick: () => (index < 0 ? undefined : blocks[index][3]),
  }
}
