import assert from 'node:assert/strict'
import { PerspectiveCamera, Vector3 } from 'three'
import { framePlayer, nextPerspective } from '../src/perspective.ts'

assert.equal(nextPerspective('first'), 'rear')
assert.equal(nextPerspective('rear'), 'front')
assert.equal(nextPerspective('front'), 'first')

const pos = new Vector3(1, 0, 6)
for (const aspect of [390 / 844, 16 / 9]) {
  const camera = new PerspectiveCamera(72, aspect, 0.04, 210)
  const eye = new PerspectiveCamera()
  for (const yaw of [0, 0.14, Math.PI / 2, Math.PI, 4.2, -7.9]) {
    const forward = new Vector3(-Math.sin(yaw), 0, -Math.cos(yaw))
    const distance = () => camera.position.clone().sub(pos).dot(forward)
    for (const sneak of [false, true]) {
      const frame = (view, pitch = -0.09, floor = () => 0) => {
        framePlayer(camera, eye, view, pos, yaw, pitch, sneak, 0.35, -0.2, floor)
        camera.updateMatrixWorld()
      }
      frame('first')
      const initial = camera.matrixWorld.clone()
      assert.ok(Math.abs(distance()) < 1e-6)
      frame('rear')
      assert.ok(distance() < -4)
      frame('front')
      assert.ok(distance() > 2)
      assert.ok(camera.getWorldDirection(new Vector3()).dot(forward) < -0.97)
      assert.ok(eye.matrixWorld.equals(initial), 'front view reversed interaction aim')
      for (const y of [0, 1.64, 2.04]) {
        const pt = pos
          .clone()
          .add(new Vector3(0, y * (sneak ? 0.83 : 1), 0))
          .project(camera)
        assert.ok(Math.abs(pt.x) < 1e-6 && Math.abs(pt.y) < 0.65 && pt.z < 1, 'avatar out of frame')
      }
      for (const pitch of [-1.48, -0.37, 0.07, 1.47]) {
        frame('front', pitch)
        assert.ok(camera.position.y > 0.14 && distance() > 0)
        const wall = (x, z) => (Math.hypot(x - pos.x, z - pos.z) > 0.5 ? 6 : 0)
        frame('front', pitch, wall)
        assert.ok(distance() <= 0.5 && distance() >= 0)
        assert.ok(camera.position.distanceTo(pos.clone().add(new Vector3(0, 1.64, 0))) > 0.45)
      }
      frame('first')
      assert.ok(camera.matrixWorld.equals(initial), 'switching changed player heading')
    }
  }
}
console.log('Checked the three camera modes, player aim, crouching, framing and wall clearance')
