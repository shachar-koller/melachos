import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

// Check the actual packed game data, since rounding to 16 bits can collapse
// narrow bevels even on a closed source mesh.
const meshes = Object.assign(
  {},
  ...['workshop', 'textile', 'exhibit', 'action'].map((group) =>
    JSON.parse(readFileSync(new URL(`../src/${group}-meshes.json`, import.meta.url))),
  ),
)
for (const [name, encoded] of Object.entries(meshes)) {
  const data = Buffer.from(encoded, 'base64')
  const count = data.readUInt16LE()
  const points = Array.from({ length: count }, (_, i) =>
    [0, 1, 2].map((k) => data.readInt16LE(2 + 6 * i + 2 * k)),
  )
  const edges = new Set()
  let volume = 0
  for (let i = 2 + 6 * count; i < data.length; i += 6) {
    const indices = [0, 2, 4].map((k) => data.readUInt16LE(i + k))
    const [a, b, c] = indices.map((j) => points[j])
    const u = b.map((x, k) => x - a[k]),
      v = c.map((x, k) => x - a[k])
    const normal = [0, 1, 2].map(
      (k) => u[(k + 1) % 3] * v[(k + 2) % 3] - u[(k + 2) % 3] * v[(k + 1) % 3],
    )
    assert(
      normal.some((n) => n !== 0),
      name + ' has a collapsed triangle',
    )
    volume += normal.reduce((sum, n, k) => sum + n * a[k], 0)
    for (const [k, j] of indices.entries()) {
      const id = j * count + indices[(k + 1) % 3]
      assert(!edges.has(id), name + ' has a duplicated edge')
      edges.add(id)
    }
  }
  for (const e of edges)
    assert(edges.has((e % count) * count + Math.floor(e / count)), name + ' has an open boundary')
  assert(volume > 0, name + ' has inverted faces')
}
