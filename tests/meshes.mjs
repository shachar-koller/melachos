import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { PlaneGeometry } from 'three'
import { deerBody, flankPoint, hideRest, mapHide } from '../src/deer.ts'

// Check the actual packed game data, since rounding to 16 bits can collapse
// narrow bevels even on a closed source mesh.
const meshes = Object.assign(
  {},
  ...['workshop', 'textile', 'exhibit', 'action', 'figure', 'hand'].map((group) =>
    JSON.parse(readFileSync(new URL(`../src/${group}-meshes.json`, import.meta.url))),
  ),
)
const tones = JSON.parse(readFileSync(new URL('../src/hand-colors.json', import.meta.url)))
for (const name of ['firstHand', 'firstNails']) {
  const count = Buffer.from(meshes[name], 'base64').readUInt16LE()
  assert.equal(Buffer.from(tones[name], 'base64').length, 3 * count, name + ' needs one RGB per vertex')
}
for (const [name, encoded] of Object.entries(meshes)) {
  const data = Buffer.from(encoded, 'base64')
  const count = data.readUInt16LE()
  const points = Array.from({ length: count }, (_, i) =>
    [0, 1, 2].map((k) => data.readInt16LE(2 + 6 * i + 2 * k)),
  )
  const offset = 2 + 6 * count
  const faces = Array.from({ length: (data.length - offset) / 2 }, (_, i) =>
    data.readUInt16LE(offset + i * 2),
  )
  checkSurface(name, points, faces)
}

function checkSurface(name, points, faces) {
  const count = points.length
  const edges = new Set()
  let volume = 0
  for (let i = 0; i < faces.length; i += 3) {
    const indices = [faces[i], faces[i + 1], faces[i + 2]]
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

// The body is a procedural surface. The removable sheet must sample the
// same part of the painted coat at every vertex, even at the curved edges.
const body = deerBody()
const { position } = body.attributes
checkSurface(
  'deer',
  Array.from({ length: position.count }, (_, i) => [
    position.getX(i),
    position.getY(i),
    position.getZ(i),
  ]),
  body.index.array,
)
const sheet = new PlaneGeometry(1, 1, 32, 52)
mapHide(sheet)
const { uv } = sheet.attributes
for (let row = 0; row <= 52; row++) {
  for (let col = 0; col <= 32; col++) {
    const { x, angle } = hideRest(col / 32, row / 52)
    const vertex = row * 33 + col
    const [u, v] = [uv.getX(vertex), uv.getY(vertex)]
    assert(u >= 0 && u <= 1 && v >= 0 && v <= 1)
    const [X, Y, Z] = flankPoint(x, angle)
    const [a, b, c] = flankPoint((u - 0.5) * 1.31, (v - 0.5) * Math.PI)
    assert(Math.hypot(X - a, Y - b, Math.abs(Z) - c) < 1e-6, 'markings slip on the hide')
  }
}
