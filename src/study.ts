import * as T from 'three'
import { observations, type Lesson } from './lessons'
import { drawStation } from './workshop'
import { clamp } from './actors'
import './study.css'

// Height of focus, subject width and height, camera elevation, detail magnification.
const framing = [
  [0.34, 2.55, 1.86, 46, 1.36],
  [0.32, 2.57, 1.86, 49, 1.2],
  [0.63, 2.65, 1.94, 22, 1.14],
  [0.4, 2.53, 1.7, 48, 1.29],
  [1.14, 2.27, 1.46, 42, 1.28],
  [1.35, 2.32, 1.63, 23, 1.02],
  [1.08, 2.18, 1.46, 57, 1.15],
  [1.27, 1.98, 1.47, 31, 1.19],
  [1.34, 2.04, 1.53, 26, 1.24],
  [1.32, 2.05, 1.54, 39, 1.19],
  [1.37, 2.08, 1.45, 13, 1.26],
  [0.68, 2.45, 1.65, 21, 1.06],
  [1.33, 1.82, 1.45, 27, 1.16],
  [1.16, 2.02, 1.4, 49, 1.25],
  [1.33, 1.82, 1.45, 27, 1.16],
  [1.41, 1.88, 1.37, 18, 1.17],
  [1.71, 2.2, 1.79, 8, 1.1],
  [1.76, 2.2, 1.78, 29, 2.45],
  [1.64, 2.22, 1.81, 11, 1.5],
  [1.64, 2.22, 1.81, 11, 1.56],
  [1.03, 2.17, 1.15, 69, 1.52],
  [1.03, 2.17, 1.15, 69, 1.38],
  [1.135, 1.96, 1.46, 48, 1.59],
  [1.05, 1.96, 1.43, 53, 1.43],
  [0.84, 3.23, 2.55, 32, 1],
  [0.9, 2.41, 2.31, 12, 1.28],
  [0.38, 2.5, 1.82, 39, 1.08],
  [1.08, 2.26, 1.5, 50, 1.17],
  [1.09, 2.17, 1.52, 48, 1.17],
  [1.08, 2.21, 1.43, 54, 1.29],
  [1.08, 2.24, 1.46, 56, 1.18],
  [1.51, 2.16, 1.48, 8, 1.05],
  [1.51, 2.16, 1.48, 8, 1.05],
  [0.81, 3.73, 2.65, 22, 1.12],
  [0.81, 3.73, 2.65, 22, 1.12],
  [0.56, 2.12, 1.49, 27, 1.14],
  [0.56, 2.12, 1.49, 27, 1.14],
  [1.68, 2.14, 1.95, 18, 1.23],
  [1.37, 2.46, 1.48, 26, 1.12],
]
const smooth = (x: number) => clamp(x) ** 2 * (3 - 2 * clamp(x))
const get = (id: string) => document.getElementById(id)!
const length = 18
const labelTime = (t: number) => '0:' + String(Math.floor(t)).padStart(2, '0')
export function studyPlayer(renderer: T.WebGLRenderer, onExit: (complete: boolean) => void) {
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(29, 1, 0.025, 42),
    subject = new T.Group()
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
  const key = new T.DirectionalLight('#fff1da', 2.62),
    rim = new T.DirectionalLight('#ffe4be', 2.13)
  key.position.set(-2.6, 5.8, 3.1)
  rim.position.set(2, 3, -4)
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
  const floor = new T.Mesh(new T.PlaneGeometry(16, 16), new T.ShadowMaterial({ opacity: 0.4 }))
  floor.rotation.x = -Math.PI / 2
  floor.receiveShadow = true
  scene.add(subject, key, rim, floor, new T.HemisphereLight('#fffdf8', '#ebc69f', 1.67))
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
  let pointer = 0,
    x = 0,
    y = 0
  const root = get('film')
  function pause(value: boolean) {
    paused = value
    get('pause').textContent = value ? '▶' : 'Ⅱ'
    get('pause').title = value ? 'Play' : 'Pause'
  }
  function seek(t: number) {
    time = Math.min(length, Math.max(0, t))
    dirty = true
  }
  function resetView() {
    zoom = 1
    tilt = rotate = 0
    dirty = true
  }
  function open(l: Lesson) {
    lesson = l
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
   <div id="transport"><div class="chapter"></div><span></span>
   <div class="scrub"><button id="restart" title="Replay from start">↺</button><button id="pause">Ⅱ</button>
   <input aria-label="Demo timeline" id="timeline" type="range" min="0" max="${length}" step="0.01" value="0">
   <output></output><button id="speed" title="Change playback speed">1×</button></div></div>`
    pause(false)
    get('pause').onclick = () => pause(!paused)
    get('skip').onclick = () => onExit(false)
    get('restart').onclick = () => {
      seek(0)
      pause(false)
    }
    get('speed').onclick = () => {
      speed = speed === 1 ? 0.5 : speed === 0.5 ? 0.25 : 1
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
      rotate -= (e.clientX - x) * 0.008
      tilt += (e.clientY - y) * 0.008
      x = e.clientX
      y = e.clientY
      dirty = true
    }
    pane.onlostpointercapture = () => {
      pointer = 0
    }
  }
  function magnify(factor: number) {
    zoom = T.MathUtils.clamp(zoom * factor, 0.68, 3.7)
    dirty = true
  }
  function keyboard(code: string) {
    if (code === 'Space') pause(!paused)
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
    if (time >= length && !paused) {
      onExit(true)
      return
    }
    if (!dirty && !resized) return
    dirty = false
    root.querySelector<HTMLElement>('.gesture')!.hidden =
      time > 4.4 || zoom !== 1 || rotate !== 0 || tilt !== 0
    const i = lesson.i
    const step = time < 4.8 ? 0 : time < 11.2 ? 1 : 2
    if (step !== phase) {
      phase = step
      root.querySelector('.chapter')!.textContent = step
        ? 'Step ' + step + ' of 2   ·   ' + lesson.steps[step - 1]
        : 'Overview'
      root.querySelector('span')!.textContent = step ? observations[i][step - 1] : lesson.info
    }
    const progress = clamp((time - 5.1) / 4.85) + clamp((time - 11.45) / 4.85)
    // Only fire and smoke move independently while a step is held.
    if (lastStation !== i || lastProgress !== progress || i === 35 || i === 36) {
      model = drawStation(subject, i, progress, time, true)
      lastProgress = progress
      lastStation = i
    }
    const range = get('timeline') as HTMLInputElement
    range.value = String(time)
    range.style.setProperty('--played', (time / length) * 100 + '%')
    root.querySelector('output')!.textContent = labelTime(time) + ' / 0:18'
    const pane = get('modelPane'),
      rect = pane.getBoundingClientRect()
    const [height, w, h, angle, gain] = framing[i]
    const detail = smooth((time - 3.2) / 2.5) * (1 - 0.55 * smooth((time - 16.2) / 1.8))
    const aim = new T.Vector3(0, height, 0)
    if (i === 25) aim.set(0.21 * detail, height - 0.46 * smooth(progress), 0)
    if (i === 26) aim.z = 0.45 * smooth(progress)
    if (i === 24) aim.z = 0.49 * (1 - progress * 0.5)
    if (i === 37) aim.x = 0.24 * detail
    if (i === 11) aim.y -= 0.18 * clamp(progress - 1)
    if (i === 8) aim.y += 0.1 * Math.sin(progress * Math.PI * 0.5)
    if (i === 10) aim.z = 0.24
    const yaw = rotate + (0.16 - 0.32 * smooth(time / length)) * (i === 24 ? 2 : 1)
    const phi = T.MathUtils.clamp((angle * Math.PI) / 180 + tilt, 0.035, 1.53)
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
      tag = get('callout'),
      svg = get('leader')
    tag.hidden = svg.hidden = !showLabels || !note
    if (note && showLabels) {
      const point = new T.Vector3(...note.at).project(camera)
      const px = ((1 + point.x) * innerWidth) / 2,
        py = ((1 - point.y) * innerHeight) / 2 - rect.top
      tag.textContent = note.name
      const right = note.side === 'right' || px < 32 + tag.offsetWidth
      const tx = right ? rect.width - tag.offsetWidth - (innerWidth > 700 ? 95 : 16) : 16
      const ty = T.MathUtils.clamp(py - rect.height * 0.22, 4, rect.height - tag.offsetHeight - 4)
      const start = right ? tx : tx + tag.offsetWidth,
        end = ty + tag.offsetHeight / 2
      tag.style.transform = 'translate(' + tx + 'px,' + ty + 'px)'
      svg
        .querySelector('path')!
        .setAttribute('d', 'M' + start + ',' + end + ' H' + (start + px) * 0.5 + ' L' + px + ',' + py)
      const circle = svg.querySelector('circle')!
      circle.setAttribute('cx', String(px))
      circle.setAttribute('cy', String(py))
      tag.hidden = svg.hidden =
        py < 0 || py > rect.height || px < 0 || px > innerWidth || Math.abs(start - px) < 24
    }
    svg.style.display = tag.hidden ? 'none' : 'block'
    renderer.clear()
    renderer.render(scene, camera)
  }
  return { open, render, keyboard }
}
