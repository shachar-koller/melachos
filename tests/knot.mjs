import assert from 'node:assert/strict'
import { knotPath, cordRadius, matY } from '../src/knot.ts'

// Both lessons traverse this motion, in opposite directions.
for (let frame = 0; frame <= 120; frame++) {
  const t = frame / 60
  const paths = [true, false].map((red) => {
    const curve = knotPath(t, red)
    const n = Math.ceil(curve.length / 0.006)
    const points = Array.from({ length: n + 1 }, (_, j) => curve.point((curve.length * j) / n))
    const length = points.slice(1).reduce((sum, p, j) => sum + p.distanceTo(points[j]), 0)
    assert(Math.abs(length - 1.93) < 0.012, 'cord changes length at ' + t)
    for (const [j, p] of points.entries()) {
      assert(p.y >= matY + cordRadius - 0.003, 'below mat at ' + t)
      for (let k = 0; k < j - Math.ceil((0.045 * n) / curve.length); k++)
        assert(p.distanceTo(points[k]) >= 2 * cordRadius, 'self intersection at ' + t)
    }
    return points
  })
  for (const a of paths[0])
    for (const b of paths[1]) assert(a.distanceTo(b) >= 2 * cordRadius, 'cords intersect at ' + t)
  if (t === 0 || t === 1 || t === 2) assert.equal(Math.sign(paths[0].at(-1).x), t === 1 ? 1 : -1)
}
