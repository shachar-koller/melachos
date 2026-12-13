import assert from 'node:assert/strict'
import { lessons } from '../src/lessons.ts'
import { Playback, demoTimeline } from '../src/playback.ts'

const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} ≠ ${b}`)
assert.equal(lessons.length, 39)
for (const { seconds } of lessons) {
  const [first, second] = seconds
  assert.ok(first > 0 && second > 0)
  const action = new Playback(seconds)
  const other = new Playback(seconds)
  action.use()
  action.advance(first + second)
  assert.equal(action.position, 1)
  action.use()
  action.advance(second / 2)
  near(action.position, 1.5)
  assert.equal(action.use(), 'boost')
  action.advance(second / 4)
  assert.equal(action.position, 2)
  assert.equal(action.use(), 'reset')
  action.advance(10)
  assert.equal(action.goal, 0)
  assert.equal(action.position, 0)
  assert.equal(action.rate, 1)

  // Queue, then speed up during the first step. Keep the unused fraction
  // of the frame when crossing from one movement to the next.
  action.use()
  action.advance(first / 4)
  action.use()
  action.use()
  action.use()
  near(action.position, 0.25)
  assert.equal(action.rate, 2)
  action.advance(first / 8)
  near(action.position, 0.5)
  action.advance((first + second) / 4)
  near(action.position, 1.5)
  action.advance(second)
  assert.equal(action.position, 2)
  assert.equal(other.rate, 1)
  assert.equal(other.goal, 0)
  action.finishDemo()
  assert.equal(action.rate, 1)
  assert.equal(action.use(), 'reset')
  action.advance(1)
  assert.equal(action.position, 0)

  const demo = demoTimeline(seconds)
  assert.deepEqual(demo.frame(0), { step: 0, progress: 0 })
  assert.equal(demo.frame(demo.firstStart).step, 1)
  assert.equal(demo.frame(demo.secondStart).step, 2)
  for (let n = 0; n <= 10; n++) {
    near(demo.frame(demo.firstStart + first * n / 10).progress, n / 10)
    near(demo.frame(demo.secondStart + second * n / 10).progress, 1 + n / 10)
  }
  assert.deepEqual(demo.frame(demo.result), { step: 3, progress: 2 })
  assert.deepEqual(demo.frame(demo.length), { step: 3, progress: 2 })
}
console.log('Checked timing, queue, boost, reset and Watch for all 39 lessons')
