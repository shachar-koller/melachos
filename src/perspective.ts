import * as T from 'three'

export const perspectives = ['first', 'rear', 'front'] as const
export type Perspective = (typeof perspectives)[number]
export function nextPerspective(view: Perspective) {
  return perspectives[(perspectives.indexOf(view) + 1) % perspectives.length]
}

const direction = new T.Vector3()
const probe = new T.Vector3()
const center = new T.Vector3()

// The eye camera always follows the player's heading, including when the
// display camera looks back at them. Movement and tool reach stay in world space.
export function framePlayer(
  camera: T.PerspectiveCamera,
  eye: T.PerspectiveCamera,
  view: Perspective,
  pos: T.Vector3,
  yaw: number,
  pitch: number,
  sneak: boolean,
  wave: number,
  bounce: number,
  floorAt: (x: number, z: number, pad: number) => number,
) {
  eye.position.copy(pos)
  eye.position.y += (sneak ? 1.36 : 1.66) + bounce * 0.036
  eye.rotation.set(pitch, yaw, wave * 0.006, 'YXZ')
  eye.projectionMatrix.copy(camera.projectionMatrix)
  eye.projectionMatrixInverse.copy(camera.projectionMatrixInverse)
  eye.updateMatrixWorld()
  camera.position.copy(eye.position)
  camera.quaternion.copy(eye.quaternion)
  if (view === 'first') return
  if (view === 'rear') {
    eye.getWorldDirection(direction)
    camera.position.y += 0.9
    for (let n = 1; n < 23; n++) {
      probe.copy(camera.position).addScaledVector(direction, -0.215)
      if (probe.y < 0.25 + floorAt(probe.x, probe.z, 0.1)) break
      camera.position.copy(probe)
    }
    camera.rotateX(-0.067)
    return
  }

  // Give the face a little more space when zooming. Swing up over low
  // obstacles, or pull in if a wall blocks the camera's path.
  const zoom = T.MathUtils.clamp((72 - camera.fov) / 36, 0, 1)
  const height = (1.015 + 0.38 * zoom) * (sneak ? 0.83 : 1)
  center.copy(pos)
  center.y += height
  direction.set(-Math.sin(yaw), 0, -Math.cos(yaw))
  const elevation = T.MathUtils.clamp(pitch + 0.21, -0.24, 1.19)
  const reach = 2.88 * Math.cos(elevation)
  let gap = reach,
    rise = 2.88 * Math.sin(elevation)
  for (let i = 1; i <= 24; i++) {
    const d = (reach * i) / 24
    probe.copy(center).addScaledVector(direction, d)
    const top = floorAt(probe.x, probe.z, 0.1) + 0.2
    if (top <= center.y + (rise * d) / reach) continue
    const lift = ((top - center.y) * reach) / d
    if (lift < 2.5) rise = lift
    else {
      gap = Math.max(0, d - reach / 24)
      rise *= gap / reach
      break
    }
  }
  // Avoid placing the camera inside the face when standing against a wall.
  if (gap < 1.7) {
    center.y += 0.54 * (1 - gap / 1.7)
    rise = Math.max(rise, 1.27 * (1 - gap / 1.7))
  }
  camera.position.copy(center).addScaledVector(direction, gap)
  camera.position.y += rise
  camera.rotation.set(-Math.atan2(rise, gap), yaw + Math.PI, 0, 'YXZ')
}
