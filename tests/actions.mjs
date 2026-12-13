import assert from 'node:assert/strict'
import tracks from '../src/action-tracks.json' with { type: 'json' }
import { lessons } from '../src/lessons.ts'

for (const [name, track] of Object.entries(tracks)) {
  assert.equal(track.length, 201, name)
  for (const frame of track)
    assert(frame.length === 3 && frame.every(Number.isFinite), name + ' has an invalid position')
}

// Both stands must be cut with the concave side leading, at stubble height.
// Check every stalk rather than only the end positions of the hand.
for (const step of [0, 100]) {
  for (let j = 0; j < 8; j++) {
    const stem = 0.765 - (0.913 * step) / 100 - 0.072 * j
    const crossing = tracks.sickle.findIndex(([x], i) => i >= step && x <= stem)
    assert(crossing > step && crossing < step + 100)
    assert(tracks.sickle[crossing - 1][0] > tracks.sickle[crossing][0])
    assert(Math.abs(tracks.sickle[crossing][1] - 0.3) < 0.005)
  }
  const [, hit, z] = tracks.paddle[step + 39]
  assert.equal(hit, 1.123)
  assert.equal(z, step ? 0.234 : -0.234)
  const pass = tracks.sewingNeedle.find(([x], i) => i >= step && x >= 0)
  assert.deepEqual(pass.slice(1), [1.014, step ? 0.051 : -0.051])
}

// Stone positions are read from the same track as the fingertips. They must
// be stationary while the fingers close and while the grip opens.
for (const [start, span] of [
  [0, 100],
  [100, 50],
  [150, 50],
]) {
  const pose = (f) => tracks.pick[start + (f * span) / 100]
  assert.deepEqual(pose(14), pose(22))
  assert.deepEqual(pose(66), pose(74))
  assert(pose(22)[0] < 0 && pose(74)[0] > 0)
}
for (const [x, y, z] of tracks.flourSieve) {
  assert(y - 0.076 >= 0.659 && y + 0.077 < 1.2)
  assert(Math.abs(x) + 0.47 < 1.09 && z <= 0)
}
for (const [x, , z] of tracks.slidingGate) {
  assert(Math.abs(x) + 0.568 < 1.21)
  assert(lessons[24].x + z + 0.142 + 0.256 + 0.426 < 12.5, 'gate or hand enters the road')
}
assert(tracks.slidingGate[100][0] + 0.568 < 0.6)
assert.equal(tracks.slidingGate[200][0] + 0.568, 1.137)
