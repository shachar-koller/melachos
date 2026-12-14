import * as T from 'three'
import { contactShading } from './contacts'
import { observations, type Lesson } from './lessons'
import { drawStation } from './workshop'
import { clamp } from './actors'
import './study.css'
import { results } from './guide'
import { demoTimeline } from './playback'

// Height of focus, subject width and height, camera elevation, detail magnification.
const framing = [
  [0.29, 2.58, 1.94, 46, 1.14],
  [0.24, 2.65, 1.91, 49, 1.1],
  [0.49, 2.64, 1.91, 38, 1.12],
  [0.29, 2.56, 1.76, 48, 1.14],
  [1.096, 2.31, 1.51, 54, 1.13],
  [1.35, 2.32, 1.63, 23, 1.02],
  [1.16, 2.26, 1.64, 52, 1.06],
  [1.13, 2.24, 1.66, 55, 1.08],
  [0.87, 1.95, 1.42, 31, 1.13],
  [1.42, 2.05, 1.57, 39, 1.09],
  [1.37, 2.08, 1.58, 11, 1.19],
  [0.67, 2.45, 1.95, 21, 1.03],
  [1.48, 1.82, 1.48, 27, 1.09],
  [1.246, 1.88, 1.34, 34, 1.17],
  [1.48, 1.82, 1.48, 27, 1.09],
  [1.53, 2.15, 1.42, 12, 1.07],
  [1.71, 2.29, 1.94, 8, 1.02],
  [1.76, 2.2, 1.81, 23, 2.07],
  [1.64, 2.22, 1.81, 11, 1.5],
  [1.64, 2.22, 1.81, 11, 1.56],
  [0.983, 1.58, 0.972, 68, 1.66],
  [0.983, 1.58, 0.972, 68, 1.66],
  [1.014, 0.897, 0.552, 41, 1.43],
  [1.05, 1.96, 1.43, 53, 1.43],
  [0.736, 3.11, 2.92, 36, 1.05],
  [0.969, 2.864, 2.54, 13, 1.18],
  [0.38, 2.59, 2.06, 43, 1.05],
  [1.14, 2.32, 1.78, 43, 1.09],
  [1.09, 2.17, 1.52, 48, 1.17],
  [1.08, 2.21, 1.43, 54, 1.29],
  [1.08, 2.31, 1.54, 49, 1.14],
  [1.63, 2.24, 1.82, 8, 1.06],
  [1.63, 2.24, 1.82, 8, 1.06],
  [0.84, 3.85, 2.75, 22, 1.03],
  [0.84, 3.85, 2.75, 22, 1.03],
  [0.77, 2.32, 1.94, 24, 1.03],
  [0.77, 2.32, 1.94, 24, 1.03],
  [1.58, 2.2, 1.88, 23, 1.13],
  [1.51, 2.46, 1.83, 25, 1.04],
]
const smooth = (x: number) => clamp(x) ** 2 * (3 - 2 * clamp(x))
const get = (id: string) => document.getElementById(id)!
const labelTime = (t: number) => '0:' + String(Math.floor(t)).padStart(2, '0')
export function studyPlayer(renderer: T.WebGLRenderer, onExit: (complete: boolean) => void) {
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(29, 1, 0.025, 42),
    subject = new T.Group()
  const renderModel = contactShading(renderer, camera)
  const paint = document.createElement('canvas')
  paint.width = paint.height = 768
  const ctx = paint.getContext('2d')!,
    gradient = ctx.createRadialGradient(382, 295, 75, 382, 305, 565)
  gradient.addColorStop(0, '#405653')
  gradient.addColorStop(0.65, '#1f3232')
  gradient.addColorStop(1, '#101a20')
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, 768, 768)
  const bg = new T.CanvasTexture(paint)
  bg.colorSpace = T.SRGBColorSpace
  scene.background = bg
  const key = new T.DirectionalLight('#fff3e2', 2.66),
    rim = new T.DirectionalLight('#ffe3b4', 2.14)
  const glow = new T.PointLight('#ff9b42', 0, 2.3, 1.7)
  scene.add(glow)
  key.position.set(-3.6, 5.6, 3.3)
  rim.position.set(2.1, 2.6, -4.5)
  key.castShadow = true
  key.shadow.mapSize.set(1536, 1536)
  Object.assign(key.shadow.camera, {
    left: -2.15,
    right: 2.15,
    bottom: -2.15,
    top: 2.15,
    near: 0.3,
    far: 15,
  })
  key.shadow.bias = -0.00012
  key.shadow.normalBias = 0.0035
  key.shadow.radius = 3
  const floor = new T.Mesh(
    new T.PlaneGeometry(16, 16),
    new T.ShadowMaterial({ opacity: 0.24, depthWrite: false }),
  )
  floor.rotation.x = -Math.PI / 2
  floor.receiveShadow = true
  scene.add(subject, key, rim, floor, new T.HemisphereLight('#dfedff', '#ebbf9d', 1.13))
  let timeline: ReturnType<typeof demoTimeline>
  let lesson: Lesson,
    time = 0,
    speed = 1,
    paused = false,
    phase = -1,
    zoom = 1,
    rotate = 0,
    tilt = 0,
    dirty = true,
    showLabels = true
  let pointer = -1,
    x = 0,
    y = 0
  const root = get('film')

  // In the game the two actions are driven by the player. Keep the camera,
  // lighting, model detail and pointing labels identical to the demonstration.
  const village = document.createElement('canvas')
  village.width = 96
  village.height = 64
  const backdrop = new T.CanvasTexture(village)
  backdrop.colorSpace = T.SRGBColorSpace
  const backdropPaint = village.getContext('2d')!
  function frameVillage() {
    backdropPaint.drawImage(renderer.domElement, 0, 0, village.width, village.height)
    backdropPaint.filter = 'blur(2.5px)'
    backdropPaint.drawImage(village, -6, -4, 108, 72)
    backdropPaint.filter = 'none'
    backdropPaint.fillStyle = '#101e26a6'
    backdropPaint.fillRect(0, 0, village.width, village.height)
    backdrop.needsUpdate = true
    scene.background = backdrop
    resetView()
    showLabels = true
    pointer = -1
    lastStation = -1
  }
  function orbit(horizontal: number, vertical: number) {
    rotate -= horizontal * 0.008
    tilt += vertical * 0.008
    dirty = true
  }
  function pause(value: boolean) {
    paused = value
    get('pause').textContent = value ? '▶' : 'Ⅱ'
    get('pause').title = value ? 'Play' : 'Pause'
  }
  function seek(t: number) {
    time = Math.min(timeline.length, Math.max(0, t))
    dirty = true
  }
  function resetView() {
    zoom = 1
    tilt = rotate = 0
    dirty = true
  }
  function open(l: Lesson) {
    pointer = -1
    scene.background = bg
    lesson = l
    timeline = demoTimeline(l.seconds)
    const { length } = timeline
    phase = -1
    speed = 1
    time = 0
    showLabels = true
    resetView()
    root.innerHTML = `<div id="studyHead">
   <div><small>MELACHA ${String(l.i + 1).padStart(2, '0')} / 39 &nbsp; · &nbsp; SHABBOS ${l.daf}</small>
   <h2>${l.name} <em>·</em> ${l.english}</h2></div>
   <button id="skip" title="Exit demo (Esc)">Back to village &nbsp; ×</button>
   </div>
   <div id="modelPane" aria-label="Drag to rotate, scroll to zoom"><div class="gesture">Drag to rotate · Use + and − to zoom</div><svg id="leader" width="100%" height="100%"><path/><circle r="5"/></svg><b id="callout"></b></div>
   <div id="cameraTools"><button id="zoomPlus" title="Zoom in">+</button><button id="zoomMinus" title="Zoom out">−</button><button id="resetView" title="Reset view">⟲</button><button id="labels" title="Toggle labels" aria-pressed="true">Aa</button></div>
   <div id="transport"><div class="compare">
   <button id="before" title="Pause at the start">Before</button>
   <div class="chapter"></div>
   <button id="after" title="Pause on the result">After</button></div><span></span>
   <div class="scrub"><button id="restart" title="Replay from start">↺</button><button id="pause">Ⅱ</button>
   <input aria-label="Demo timeline" id="timeline" type="range" min="0" max="${length}" step="0.01" value="0">
   <output></output><button id="speed" title="Change playback speed">1×</button></div></div>`
    pause(false)
    get('pause').onclick = () => {
      if (time === length) seek(0)
      pause(!paused)
    }
    get('before').onclick = () => {
      pause(true)
      seek(0)
    }
    get('after').onclick = () => {
      pause(true)
      seek(length)
    }
    get('skip').onclick = () => onExit(false)
    get('restart').onclick = () => {
      seek(0)
      pause(false)
    }
    get('speed').onclick = () => {
      speed = speed === 1 ? 2 : speed === 2 ? 0.5 : speed === 0.5 ? 0.25 : 1
      get('speed').textContent = speed + '×'
    }
    const range = get('timeline') as HTMLInputElement
    range.oninput = () => {
      pause(true)
      seek(range.valueAsNumber)
    }
    get('zoomPlus').onclick = () => magnify(1.19)
    get('zoomMinus').onclick = () => magnify(0.84)
    get('resetView').onclick = resetView
    get('labels').onclick = () => {
      showLabels = !showLabels
      get('labels').setAttribute('aria-pressed', String(showLabels))
      dirty = true
    }
    const pane = get('modelPane')
    pane.onwheel = (e) => {
      e.preventDefault()
      magnify(Math.exp(-e.deltaY * 0.0015))
    }
    pane.onpointerdown = (e) => {
      pointer = e.pointerId
      x = e.clientX
      y = e.clientY
      pane.setPointerCapture(pointer)
    }
    pane.onpointermove = (e) => {
      if (e.pointerId !== pointer) return
      orbit(e.clientX - x, e.clientY - y)
      x = e.clientX
      y = e.clientY
      dirty = true
    }
    pane.onlostpointercapture = () => {
      pointer = -1
    }
  }
  function magnify(factor: number) {
    zoom = T.MathUtils.clamp(zoom * factor, 0.68, 3.7)
    dirty = true
  }
  function keyboard(code: string) {
    if (code === 'Space') get('pause').click()
    if (code === 'ArrowLeft' || code === 'ArrowRight') {
      pause(true)
      seek(time + (code === 'ArrowRight' ? 1 : -1))
    }
    if (code === 'KeyR') {
      seek(0)
      pause(false)
    }
    if (code === 'Escape') onExit(false)
  }
  let lastProgress = -1,
    lastStation = -1,
    model: ReturnType<typeof drawStation>
  function render(dt: number, resized: boolean) {
    if (!paused) {
      time += dt * speed
      dirty = true
    }
    const { length, overview, result } = timeline
    if (time >= length && !paused) {
      onExit(true)
      return
    }
    if (!dirty && !resized) return
    dirty = false
    root.querySelector<HTMLElement>('.gesture')!.hidden =
      time >= overview || zoom !== 1 || rotate !== 0 || tilt !== 0
    const i = lesson.i
    const { step, progress } = timeline.frame(time)
    if (step !== phase) {
      phase = step
      root.querySelector('.chapter')!.textContent =
        step === 3
          ? 'Result'
          : step
            ? 'Step ' + step + ' of 2   ·   ' + lesson.steps[step - 1]
            : 'Overview'
      root.querySelector('span')!.textContent =
        step === 3 ? results[i] : step ? observations[i][step - 1] : lesson.info
    }
    const range = get('timeline') as HTMLInputElement
    range.value = String(time)
    range.style.setProperty('--played', (time / length) * 100 + '%')
    root.querySelector('output')!.textContent = labelTime(time) + ' / ' + labelTime(length)
    const detail = smooth((time - overview + 1) / 1.4) * (1 - smooth((time - result) / 1.5))
    paintStation(i, progress, time, detail, false)
  }

  function practice(l: Lesson, progress: number, animationTime: number, resized: boolean) {
    const i = l.i
    if (
      !dirty &&
      !resized &&
      lastStation === i &&
      lastProgress === progress &&
      i !== 35 &&
      i !== 36 &&
      i !== 24 &&
      i !== 25
    )
      return
    dirty = false
    const close = smooth(progress * 2.5) * (1 - smooth((progress - 1.68) / 0.32))
    paintStation(i, progress, animationTime, close, true)
  }

  function paintStation(
    i: number,
    progress: number,
    animationTime: number,
    detail: number,
    playing: boolean,
  ) {
    // Fire, smoke and breathing continue while a step is held.
    if (
      lastStation !== i ||
      lastProgress !== progress ||
      i === 35 ||
      i === 36 ||
      i === 24 ||
      (i === 25 && progress < 1.8)
    ) {
      model = drawStation(subject, i, progress, animationTime, true)
      lastProgress = progress
      lastStation = i
    }
    // Keep the light on the surrounding surfaces in step with the fuel and water.
    const heat =
      i === 10
        ? 0.26 + 0.16 * Math.sin(Math.PI * smooth((progress - 0.78) / 1.01))
        : i === 35
          ? 1 - smooth((progress - 0.36) / 1.16)
          : i === 36
            ? 0.44 * smooth((progress - 0.34) / 0.59) + 0.56 * smooth((progress - 1.51) / 0.47)
            : 0
    glow.position.set(0, i === 10 ? 1.54 : 0.76, 0.15)
    glow.intensity =
      heat * (0.75 + 0.053 * Math.sin(animationTime * 9) + 0.042 * Math.sin(animationTime * 16))
    const rect = get(playing ? 'workArea' : 'modelPane').getBoundingClientRect()
    const [height, w, h, angle, gain] = framing[i]

    const aim = new T.Vector3(0, height, 0)
    if (i === 17) aim.set(-0.06, 1.74, 0.15 * detail)
    if (i === 12 || i === 14) aim.y -= 0.18 * Math.sin((progress * Math.PI) / 2)
    if (i === 25) aim.set(0.21 * detail, height - 0.317 * smooth(progress), 0)
    if (i === 26) aim.z = 0.55 * smooth(progress)
    if (i === 24) aim.z = 0.236
    if (i === 37) aim.x = 0.24 * detail
    if (i === 11) aim.y -= 0.085 * clamp(progress - 1)
    if (i === 8) aim.y += 0.088 * smooth(progress)
    if (i === 20 || i === 21) aim.z = 0.062 * (1 - detail)
    if (i === 4) aim.z = 0.174 * detail * (2 * smooth((progress - 0.72) / 0.5) - 1)
    if (i === 10) aim.z = 0.24 + 0.35 * smooth((progress - 1.71) / 0.29)
    const yaw =
      rotate +
      (i === 13 ? 0.48 : 0) +
      (i === 28 ? 0.41 : 0) +
      (i === 30 ? 0.51 * smooth((progress - 0.78) / 0.38) : 0) +
      (i === 33 || i === 34 ? 0.19 : 0) +
      (i === 38 ? 0.19 : 0) +
      (i === 17 ? 0.58 * detail + 0.35 * smooth(progress - 1) : 0) +
      0.12 * (1 - detail) * (i === 24 ? 2 : 1)
    const elevation =
      angle + (i === 18 ? 13 * detail : 0) + (i === 10 ? 14 * smooth((progress - 1.71) / 0.29) : 0)
    const phi = T.MathUtils.clamp((elevation * Math.PI) / 180 + tilt, 0.035, 1.53)
    const framingHeight = Math.max(
      (h * innerHeight) / (rect.height * 0.95),
      (w * innerHeight) / (rect.width * 0.9),
    )
    const distance = framingHeight / (2 * Math.tan((camera.fov * Math.PI) / 360))
    camera.aspect = innerWidth / innerHeight
    camera.zoom = zoom * (1 + detail * (gain - 1))
    camera.position
      .set(Math.sin(yaw) * Math.cos(phi), Math.sin(phi), Math.cos(yaw) * Math.cos(phi))
      .multiplyScalar(distance)
      .add(aim)
    camera.lookAt(aim)
    camera.setViewOffset(
      innerWidth,
      innerHeight,
      0,
      innerHeight / 2 - rect.top - rect.height / 2,
      innerWidth,
      innerHeight,
    )
    camera.updateMatrixWorld()
    const note = model.note,
      tag = get(playing ? 'workLabel' : 'callout'),
      svg = get(playing ? 'workLeader' : 'leader')
    tag.hidden = svg.hidden = !showLabels || !note
    if (note && showLabels) {
      const point = new T.Vector3(...note.at).project(camera)
      const px = ((1 + point.x) * innerWidth) / 2,
        py = ((1 - point.y) * innerHeight) / 2 - rect.top
      tag.textContent = note.name
      const right = note.side === 'right' || px < 48 + tag.offsetWidth
      const tx = right ? rect.width - tag.offsetWidth - (innerWidth > 700 ? 95 : 16) : 16
      const ty = T.MathUtils.clamp(
        Math.min(py - rect.height * 0.22, rect.height * 0.12),
        4,
        rect.height - tag.offsetHeight - 4,
      )
      const start = right ? tx : tx + tag.offsetWidth,
        end = ty + tag.offsetHeight / 2
      tag.style.transform = 'translate(' + tx + 'px,' + ty + 'px)'
      svg
        .querySelector('path')!
        .setAttribute(
          'd',
          'M' + start + ',' + end + ' H' + (start + px) * 0.5 + ' L' + px + ',' + py,
        )
      const circle = svg.querySelector('circle')!
      circle.setAttribute('cx', String(px))
      circle.setAttribute('cy', String(py))
      tag.hidden = svg.hidden =
        py < 0 ||
        py > rect.height ||
        px < 0 ||
        px > innerWidth ||
        (Math.abs(start - px) < 24 && Math.abs(end - py) < tag.offsetHeight)
    }
    svg.style.display = tag.hidden ? 'none' : 'block'
    renderModel(scene)
  }
  return { open, render, keyboard, frameVillage, practice, orbit, magnify, resetView }
}
