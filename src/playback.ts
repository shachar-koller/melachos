type Durations = readonly [number, number]

// The models use a separate unit of progress for each step. A click can queue
// step two while the first is still moving, including before the next frame.
export class Playback {
  goal: 0 | 1 | 2 = 0
  position = 0
  rate = 1
  readonly seconds: Durations

  constructor(seconds: Durations) {
    this.seconds = seconds
  }

  reset() {
    this.goal = 0
    this.position = 0
    this.rate = 1
  }

  finishDemo() {
    this.goal = 2
    this.position = 2
    this.rate = 1
  }

  use() {
    if (this.position === 2) {
      this.reset()
      return 'reset'
    }
    if (this.goal === 2) {
      this.rate = 2
      return 'boost'
    }
    this.goal = this.goal === 0 ? 1 : 2
    return 'step'
  }

  advance(dt: number) {
    let remaining = dt * this.rate
    while (this.position < this.goal && remaining > 0) {
      const step = this.position < 1 ? 0 : 1
      const duration = this.seconds[step]
      const left = (step + 1 - this.position) * duration
      if (remaining < left) {
        this.position += remaining / duration
        break
      }
      this.position = step + 1
      remaining -= left
    }
  }
}

// Give short actions reading time before and after the motion. The two
// movements stay contiguous, so a toss never freezes in midair.
export function demoTimeline([first, second]: Durations) {
  const overview = 3
  const secondStart = overview + Math.max(2.7, first + 0.4)
  const firstStart = secondStart - first
  const result = secondStart + Math.max(2.7, second + 0.2)
  const length = Math.ceil(result + 2.4)
  function frame(time: number) {
    const step = time < overview ? 0 : time < secondStart ? 1 : time < result ? 2 : 3
    const progress = time < secondStart
      ? Math.max(0, (time - firstStart) / first)
      : 1 + Math.min(1, (time - secondStart) / second)
    return { step, progress }
  }
  return { overview, firstStart, secondStart, result, length, frame }
}
