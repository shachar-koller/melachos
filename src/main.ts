import { before, results } from './guide'
import { studyPlayer } from './study'
import { fullMap, minimap } from './atlas'
import { colors, areaInfo } from './lessons'
import { building } from './build'
import * as T from 'three'
import { world, obstacles } from './world'
import { workshop } from './workshop'

import { playerCharacter, characterChoices } from './characters'
import { characters } from './wardrobe'
import { framePlayer, nextPerspective, type Perspective } from './perspective'
import { hands } from './equipment'
import { lessons, observations, areas, type Lesson } from './lessons'
import { img } from './icons'
import '@fontsource-variable/nunito-sans/index.css'
import './style.css'
const el = (id: string) => document.getElementById(id)!
const canvas = el('game') as HTMLCanvasElement
const renderer = new T.WebGLRenderer({
  canvas,
  antialias: true,
  powerPreference: 'high-performance',
})
renderer.shadowMap.enabled = true
renderer.shadowMap.type = T.PCFShadowMap
renderer.autoClear = false
const scene = new T.Scene(),
  cam = new T.PerspectiveCamera(72, 1, 0.04, 210),
  eye = new T.PerspectiveCamera()
const tickWorld = world(scene),
  { playback, tick: tickWorkshop } = workshop(scene),
  player = playerCharacter(scene),
  savedBlocks = building(scene)
const pos = new T.Vector3(0, 0, 12.95),
  aim = new T.Vector3()
const handScene = new T.Scene(),
  handCam = new T.PerspectiveCamera(60, 1, 0.01, 6),
  hand = new T.Group()
handScene.add(hand, new T.HemisphereLight('#fff9e6', '#c5c9e9', 1.53))
const light = new T.DirectionalLight('#ffefd3', 2.32)
light.position.set(-3, 4, -0.59)
const rim = new T.DirectionalLight('#fff2de', 1.14)
rim.position.set(3, 1, -4)
handScene.add(light, rim)
const setHandCharacter = hands(hand)
let yaw = innerWidth / innerHeight < 0.81 ? 0.45 : 0.14,
  pitch = -0.09,
  perspective: Perspective = 'first',
  clock = 0,
  bob = 0,
  swing = 0
let sceneChanged = true
function resize() {
  cam.aspect = handCam.aspect = innerWidth / innerHeight
  cam.updateProjectionMatrix()
  handCam.updateProjectionMatrix()
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.6))
  renderer.setSize(innerWidth, innerHeight)
  sceneChanged = true
}
resize()
window.addEventListener('resize', resize)
const hud = el('hud'),
  overlay = el('overlay')
const saveKey = 'melachos.v1'
const done = new Set<number>(JSON.parse(localStorage.getItem(saveKey) || '[]'))
const keys = new Set<string>()
let nearby: Lesson | undefined, target: Lesson | undefined, waypoint: Lesson | undefined
let menu = '',
  active = false,
  muted = localStorage.getItem('melachos.mute') === '1'
let film: Lesson | undefined

let toastUntil = 0,
  vy = 0,
  stepTime = 0,
  walk = 0,
  heading = 0
const velocity = new T.Vector3()
const touch = matchMedia('(pointer: coarse)').matches
const key = (name: string) => '<kbd>' + name + '</kbd>'
hud.innerHTML = `
 <button class="panel" id="progress" title="Field book (J)">${img(8)}
  <div><div id="score">Melachos <span></span></div><div id="bar"><div></div></div></div>
 </button>
 <div id="compass"><div id="scale"></div></div>
 <nav><button class="panel" id="settings" title="Settings and controls">${img(10)}</button>
 <button id="map" title="Village map (M)"><canvas id="mini" width="320" height="320"></canvas><span></span><b>N</b>${key('M')}</button></nav>
 <div id="marker"></div><div id="pin"></div>
 <div id="cross"></div><div id="prompt"></div><div id="toast"></div>
 <div id="left">
   <button id="character">${key('P')} Character</button>
   <button id="pov">${key('Tab')} Perspective</button>
 </div>
 <button id="help">${key('?')} Controls</button>
 <section id="work">
   <div class="workHead"><div><small></small><strong></strong></div><button id="workExit">Village ×</button></div>
   <div id="workArea"><svg id="workLeader" width="100%" height="100%"><path/><circle r="5"/></svg><b id="workLabel"></b>
   <div class="workTools"><button id="closer" aria-label="Zoom in">+</button><button id="farther" aria-label="Zoom out">−</button><button id="straight" aria-label="Reset view">⟲</button></div></div>
   <div class="workFoot panel"><div id="workStep"></div><div id="workText" aria-live="polite"></div>
   <div class="workTime"><button id="workPlay" aria-label="Pause">Ⅱ</button><input type="range" id="workRange" min="0" max="1" step="0.001" aria-label="Move through the action"></div>
   <div class="workActions"><button id="workLesson">Learn</button><button id="workNext"></button><button id="workDemo">Demo</button></div></div>
 </section>
 <div id="film"></div>
 ${touch ? '<div id="joystick"><b></b></div><div id="mobile"><button id="jump">↑</button><button id="use">Use</button><button id="closeUp" hidden>Close-up</button><button id="inspect">Demo</button><button id="learn">Learn</button></div>' : ''}
`
const studio = studyPlayer(renderer, endFilm)
el('marker').onclick = () => {
  if (nearby) lesson(nearby)
}
const renderMap = minimap(el('mini') as HTMLCanvasElement)
let previous = Number(localStorage.getItem('melachos.last') ?? -1)
function destination() {
  return (
    waypoint ??
    lessons.find((l) => !done.has(l.i) && l.i > previous) ??
    lessons.find((l) => !done.has(l.i))
  )
}
function score() {
  el('score').querySelector('span')!.textContent = done.size + ' / 39'
  el('bar').firstElementChild!.setAttribute('style', 'width:' + (done.size / 39) * 100 + '%')
}
score()
setHandCharacter(player.id)
const deg = 180 / Math.PI
const steps = Array.from({ length: 72 }, (_, i) => i - 36)
el('scale').innerHTML = steps
  .map(
    (i) =>
      '<span style="left:' +
      i * 40 +
      'px">' +
      (i % 3 === 0 ? ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'][(i / 3 + 16) % 8] : '<i></i>') +
      '</span>',
  )
  .join('')
function toast(msg: string, duration = 2.1) {
  el('toast').innerHTML = msg
  toastUntil = clock + duration
}
const vector = new T.Vector3()
function distance(l: Lesson) {
  return Math.hypot(pos.x - l.x, pos.z - l.z)
}
function project(l: Lesson, y: number) {
  vector.set(l.x, y, l.z).project(perspective === 'front' ? eye : cam)
  return {
    x: ((vector.x + 1) * innerWidth) / 2,
    y: ((1 - vector.y) * innerHeight) / 2,
    visible: vector.z < 1 && vector.z > 0,
  }
}
function actionLabel(l: Lesson) {
  const { goal, position, rate } = playback[l.i]
  if (position === 2) return 'Reset'
  if (goal === 2) return rate === 2 ? 'Playing at 2×' : 'Speed up to 2×'
  return l.steps[goal]
}
function updateHUD() {
  renderMap(pos, yaw, done, destination())
  const front = perspective === 'front'
  const cameraYaw = front ? yaw + Math.PI : yaw
  heading = ((((-cameraYaw * deg + 180) % 360) + 360) % 360) - 180
  el('scale').style.transform = 'translateX(' + (-heading * 40) / 15 + 'px)'
  let best = Infinity,
    focus: Lesson | undefined
  for (const l of lessons) {
    const d = distance(l)
    if (d > 8) continue
    const { x, y, visible } = project(l, l.i < 4 ? 0.35 : 1)
    if (!visible || x < 35 || x > innerWidth - 35 || y < 10 || y > innerHeight) continue
    const rank = d + (Math.abs(x - innerWidth / 2) / innerWidth) * 10
    if (rank < best) {
      focus = l
      best = rank
    }
  }
  const marker = el('marker')
  marker.hidden = !focus || front || keys.has('KeyC')
  if (focus && !front) {
    const l = focus,
      { x, y } = project(l, l.i < 4 ? 1.23 : l.i === 11 || (l.i >= 24 && l.i <= 26) ? 1.96 : 2.48)
    const gap = l.name.length > 12 ? 134 : 92
    marker.style.left = Math.max(gap, Math.min(innerWidth - gap, x)) + 'px'
    const nearCrosshair = Math.abs(x - innerWidth / 2) < gap && y < innerHeight / 2 + 102
    const anchor = nearCrosshair ? Math.min(y, innerHeight / 2 - 23) : y
    const inReach = distance(l) < 4.45
    const minY = inReach && innerWidth > 670 ? 104 : innerWidth < 821 ? 150 : 184
    marker.style.top = Math.max(minY, anchor) + 'px'
    const text =
      '<div class="panel">' +
      img(l.i === 0 ? 1 : l.tool || 8) +
      '<div>' +
      (l.i + 1) +
      ' · ' +
      l.name +
      '<small>' +
      l.english +
      '</small></div>' +
      (done.has(l.i) ? '<b>✓</b>' : '') +
      '</div><i></i>'
    if (marker.dataset.name !== l.name + done.size) {
      marker.dataset.name = l.name + done.size
      marker.dataset.lesson = String(l.i)
      marker.innerHTML = text
    }
  }
  nearby = focus
  target = focus && distance(focus) < 4.45 ? focus : undefined
  // Keep the small stitches and the two cord crossings in clear view.
  el('cross').hidden = front || (!!target && target.i >= 20 && target.i <= 22)
  const prompt = el('prompt')
  if (touch) {
    el('inspect').hidden = !nearby
    el('closeUp').hidden = !target
  }
  hud.classList.toggle('at-table', !!target)
  const hint = target
    ? touch
      ? actionLabel(target)
      : '<b class="mouse"></b>' + actionLabel(target) +
        ' <b class="mouse right"></b> Learn &nbsp; <kbd>Q</kbd> Close-up &nbsp; <kbd>V</kbd> Demo'
    : !active && !touch
      ? '<b class="mouse"></b> Click to explore'
      : focus && !touch
        ? '<kbd>V</kbd> Watch ' + focus.english
        : ''
  let caption = ''
  if (target && !keys.has('KeyC')) {
    const i = target.i,
      p = playback[i].position
    caption = p === 0 ? before[i] : p === 2 ? results[i] : observations[i][p <= 1 ? 0 : 1]
    if (front) caption = target.name + ' · ' + caption
  }
  const message = caption ? '<span>' + caption + '</span>' + hint : hint
  if (prompt.dataset.hint !== message) {
    prompt.innerHTML = message
    prompt.dataset.hint = message
  }
  prompt.hidden = !hint || keys.has('KeyC')
  el('toast').hidden = clock > toastUntil
  const pin = el('pin')
  pin.hidden = !waypoint || distance(waypoint) < 4.45
  if (waypoint && !pin.hidden) {
    const theta = Math.atan2(waypoint.x - pos.x, pos.z - waypoint.z) + cameraYaw
    const angle = Math.atan2(Math.sin(theta), Math.cos(theta))
    pin.style.left =
      Math.max(95, Math.min(innerWidth - 95, innerWidth / 2 + angle * innerWidth * 0.46)) + 'px'
    pin.innerHTML =
      (angle < -0.9 ? '◀ ' : '') +
      waypoint.name +
      ' · ' +
      Math.round(distance(waypoint)) +
      ' m' +
      (angle > 0.9 ? ' ▶' : '')
  }
}
let ac: AudioContext | undefined
function sound(
  freq = 450,
  duration = 0.09,
  volume = 0.046,
  delay = 0,
  type: OscillatorType = 'sine',
) {
  if (muted || !ac) return
  const osc = ac.createOscillator(),
    gain = ac.createGain(),
    t = ac.currentTime + delay
  osc.type = type
  osc.frequency.value = freq
  gain.gain.setValueAtTime(volume, t)
  gain.gain.exponentialRampToValueAtTime(0.0001, t + duration)
  osc.connect(gain)
  gain.connect(ac.destination)
  osc.start(t)
  osc.stop(t + duration)
}
function chime() {
  ;[523, 659, 784, 1046].forEach((f, i) => sound(f, 0.45, 0.065, i * 0.086))
}
function finish(l: Lesson) {
  const first = !done.has(l.i)
  if (first) {
    previous = l.i
    localStorage.setItem('melachos.last', String(previous))
  }
  done.add(l.i)
  localStorage.setItem(saveKey, JSON.stringify([...done]))
  score()
  if (first && l.i !== 25) chime()
  if (waypoint === l) waypoint = undefined
  if (target !== l || done.size === 39)
    toast(done.size === 39 && first ? 'All 39 discovered!' : '✓ ' + l.name + ' · ' + l.english, 2.2)
}
let firstLockedMove = false
function lock() {
  if (menu || film) return
  active = true
  if (touch || document.pointerLockElement) return
  try {
    firstLockedMove = true
    canvas.requestPointerLock()?.catch(() => {})
  } catch {
    /* Drag to look in embedded browsers. */
  }
}
function unlock() {
  keys.clear()
  velocity.set(0, 0, 0)
  active = false
  if (document.pointerLockElement) document.exitPointerLock()
}
function close(relock = true) {
  menu = ''
  overlay.innerHTML = ''
  hud.classList.remove('paused')
  hud.inert = false
  if (relock) lock()
}
function show(kind: string, title: string, html: string) {
  leaveWork()
  unlock()
  menu = kind
  hud.classList.add('paused')
  hud.inert = true
  overlay.innerHTML =
    '<section class="panel ' +
    kind +
    '"><header><h1>' +
    title +
    '</h1><button aria-label="Close" id="close">×</button></header>' +
    html +
    '</section>'
  el('close').onclick = () => close()
}
function settings() {
  show(
    'controls',
    'Controls',
    `
 <div class="grid">${[
   ['W A S D', 'Walk'],
   ['Mouse', 'Look around'],
   ['Space', 'Jump'],
   ['Shift', 'Sneak'],
   ['Ctrl', 'Sprint'],
   ['Tab', 'First / rear / front'],
   ['P', 'Choose character'],
   ['Hold C', 'Zoom in'],
   ['Q', 'Interactive close-up'],
   ['V', 'Watch nearby melacha'],
   ['Left click', 'Use tool'],
   ['Right click', 'View lesson'],
   ['J', 'Field book'],
   ['M', 'Map'],
   ['Esc', 'Release mouse'],
 ]
   .map(([k, v]) => '<div>' + key(k) + ' ' + v + '</div>')
   .join('')}</div>
 <p>The gold diamond on the minimap marks the next melacha. Click once per step. A third click during the action doubles its speed. After it finishes, click to reset and click again to start. Press Q for a close-up, Space to pause it, and Q again to return to the village.</p>
 <div class="actions"><button id="sound">Sound ${muted ? 'off' : 'on'}</button><button id="home">Return to spawn</button><button class="primary" id="resume">Resume</button></div>`,
  )
  el('sound').onclick = () => {
    muted = !muted
    localStorage.setItem('melachos.mute', muted ? '1' : '0')
    settings()
    sound()
  }
  el('home').onclick = () => {
    pos.set(0, 0, 12.95)
    yaw = cam.aspect < 0.81 ? 0.45 : 0.14
    pitch = -0.09
    setPerspective('first')
    vy = 0
    waypoint = undefined
    close()
  }
  el('resume').onclick = () => close()
}
function pickCharacter() {
  const control = touch ? 'Tap Perspective' : 'Press ' + key('Tab')
  show(
    'characters',
    'Choose a character',
    `<div class="character-stage"><button id="character-prev" aria-label="Previous character">‹</button><div id="choices"></div><button id="character-next" aria-label="Next character">›</button></div><div class="character-details" aria-live="polite"><strong id="character-name"></strong><span id="character-outfit"></span></div><div class="character-actions"><button class="primary" id="character-confirm">Choose character</button></div><p>${control} to switch between first person, rear and front views.</p>`,
  )
  if (!player.hasSelection) el('close').remove()
  characterChoices(renderer, el('choices'), player.id, id => {
    player.choose(id)
    setHandCharacter(id)
    updateCharacterLabel()
    close()
    if (perspective === 'first') toast(characters[id].name, 1.3)
    else toastUntil = 0
  })
}
const detailView = [
  4, 5, 6, 7, 8, 9, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 27, 28, 29, 30,
]
function visit(l: Lesson) {
  toastUntil = 0
  // Fit the working surface inside a portrait view without leaving interaction range.
  const range = l.i >= 20 && l.i <= 22 ? 1.62 : detailView.includes(l.i) ? 2.19 : 3.06
  const distanceToTable = Math.max(range, Math.min(4.1, 1.64 / cam.aspect))
  pos.set(l.x + distanceToTable * l.face, 0, l.z)
  vy = 0
  yaw = (l.face * Math.PI) / 2
  if (l.i >= 20 && l.i <= 22) pitch = -0.154
  else if (l.i === 8) pitch = -0.365
  else if (l.i >= 15 && l.i <= 19) pitch = l.i === 15 ? -0.07 : 0
  else if (detailView.includes(l.i)) pitch = -0.32
  else if (l.i < 4 || (l.i >= 24 && l.i <= 26) || (l.i >= 33 && l.i <= 36)) pitch = -0.37
  else pitch = -0.16
  waypoint = undefined
  setPerspective('first')
  target = l
  close()
}
function lesson(l: Lesson, back = '') {
  const near = distance(l) <= 8
  show(
    'lesson',
    l.name,
    `<div class="about">${img(l.tool || 8)}<div><h2>${l.english}</h2><small>${areas[l.area]} · ${l.i + 1} / 39 ${done.has(l.i) ? ' · ✓ Discovered' : ''}</small></div></div>
 <p>${l.info}</p><div class="source"><strong dir="rtl" lang="he">${l.hebrew}</strong><span>Mishnah Shabbos 7:2 · <a target="_blank" rel="noopener" href="https://www.sefaria.org/Shabbat.${l.daf}">Shabbos ${l.daf} ↗</a></span></div><div class="recipe"><b>Practice</b><span>1. ${l.steps[0]}</span><span>2. ${l.steps[1]}</span></div>
 <div class="actions">${back ? '<button id="back">‹ Back</button>' : ''}
 <button id="demo">▶ Watch demo</button>${near ? '<button class="primary" id="practice">Try it myself</button>' : '<button id="track">Track</button><button class="primary" id="visit">Go there</button>'}</div>`,
  )
  if (back) el('back').onclick = () => journal(back === 'map', l.area)
  el('demo').onclick = () => demo(l)
  if (near) {
    el('practice').onclick = () => {
      playback[l.i].reset()
      visit(l)
    }
  } else {
    el('visit').onclick = () => visit(l)
    el('track').onclick = () => {
      waypoint = l
      close()
    }
  }
}
function journal(map = false, area = target?.area ?? destination()?.area ?? 0) {
  const list = lessons.filter((l) => l.area === area)
  const next = destination()
  show(
    map ? 'map' : 'journal',
    map ? 'Village map' : 'Field book',
    `
 <div class="tabs">${areas.map((name, i) => `<button class="${area === i ? 'primary' : ''}" style="--hue:${colors[i]}" data-area="${i}">${name}<small>${areaInfo[i]}</small></button>`).join('')}</div>
 <div class="content">${
   map
     ? fullMap(pos, yaw, area, done, next)
     : '<p>The Mishnah lists 39 avos melachos. Rav Pappa calls the bread sequence Sidura d’Pas (Shabbos 74b). The other headings group the remaining melachos in Mishnah order.</p>'
 }
 <div class="entries">${list.map((l) => '<button data-index="' + l.i + '"><b>' + (done.has(l.i) ? '✓' : l.i + 1) + '</b><div>' + l.name + '<small>' + l.english + '</small></div></button>').join('')}</div></div>
 <footer>${next ? '◆ ' + next.name + ' · ' + Math.round(distance(next)) + ' m' : 'All 39 discovered'} <button id="switch">${map ? 'Field book' : 'Village map'} ›</button></footer>`,
  )
  document
    .querySelectorAll<HTMLButtonElement>('[data-area]')
    .forEach((btn, j) => (btn.onclick = () => journal(map, j)))
  document
    .querySelectorAll<HTMLButtonElement>('[data-index]')
    .forEach((btn) => (btn.onclick = () => lesson(lessons[Number(btn.dataset.index)], menu)))
  el('switch').onclick = () => journal(!map, area)
}
function demo(l: Lesson) {
  leaveWork()
  close(false)
  unlock()
  film = l
  hud.classList.add('watch')
  studio.open(l)
}
function endFilm(complete: boolean) {
  const l = film
  if (!l) return
  el('film').replaceChildren()
  hud.classList.remove('watch')
  film = undefined
  if (complete) {
    playback[l.i].finishDemo()
    finish(l)
  }
  sceneChanged = true
  if (navigator.userActivation?.isActive) lock()
}
const workRange = el('workRange') as HTMLInputElement
let workPaused = false,
  workTime = 0
workRange.oninput = () => {
  if (!working) return
  workPaused = true
  playback[working.i].position = workRange.valueAsNumber
}
function toggleAction() {
  if (!working) return
  const action = playback[working.i]
  if (action.goal === 0 || action.position === 2) return use()
  if (action.position === 1 && action.goal === 1) {
    action.position = 0
    workPaused = false
  } else workPaused = !workPaused
  workCaption(working)
}
el('workPlay').onclick = toggleAction
let working: Lesson | undefined
let captureVillage = false,
  captionKey = ''
function closeUp() {
  if (working) return leaveWork(true)
  if (!target || menu || film) return
  const l = target
  unlock()
  working = l
  captureVillage = true
  hud.classList.add('working')
  hud.querySelector('.workHead small')!.textContent =
    'MELACHA ' + (l.i + 1) + ' / 39 · DRAG TO ROTATE'
  hud.querySelector('.workHead strong')!.textContent = l.name + ' · ' + l.english
  captionKey = ''
  workPaused = false
  if (!playback[l.i].goal && !done.has(l.i)) use()
  else workCaption(l)
}
function leaveWork(relock = false) {
  if (!working) return
  working = undefined
  drag = -1
  hud.classList.remove('working')
  sceneChanged = true
  if (relock) lock()
}
function workCaption(l: Lesson) {
  const { goal, position, rate } = playback[l.i]
  const step = position <= 1 ? 0 : 1
  const complete = position === 2
  const idle = goal === 0
  if (workRange.max !== String(goal)) workRange.max = String(goal)
  if (workRange.valueAsNumber !== position) workRange.value = String(position)
  const id = [step, goal, rate, complete, workPaused, position === goal].join('/')
  if (captionKey === id) return
  captionKey = id
  workRange.disabled = idle
  const play = el('workPlay')
  const replayStep = goal === 1 && position === 1
  play.textContent = complete || replayStep ? '↺' : idle || workPaused ? '▶' : 'Ⅱ'
  play.title = complete ? 'Reset' : replayStep ? 'Replay step one' : idle || workPaused ? 'Play' : 'Pause'
  play.setAttribute('aria-label', play.title)
  el('workStep').textContent = complete
    ? 'Result'
    : idle ? 'Before' : 'Step ' + (step + 1) + ' of 2 · ' + l.steps[step]
  el('workText').textContent = complete ? results[l.i] : idle ? before[l.i] : observations[l.i][step]
  const next = el('workNext') as HTMLButtonElement
  const boosted = rate === 2 && !complete
  next.disabled = boosted && !workPaused
  next.textContent = boosted && workPaused ? 'Continue at 2×' : actionLabel(l)
}
function workFrame(l: Lesson, dt: number) {
  const action = playback[l.i]
  if (captureVillage) {
    renderer.clear()
    renderer.render(scene, cam)
    studio.frameVillage()
    captureVillage = false
  } else if (!workPaused) {
    workTime += dt
    action.advance(dt)
  }
  workCaption(l)
  studio.practice(l, action.position, workTime, sceneChanged)
}
el('workExit').onclick = () => leaveWork(true)
el('workNext').onclick = () => use()
el('workLesson').onclick = () => use(true)
el('workDemo').onclick = () => {
  if (working) demo(working)
}
el('closer').onclick = () => studio.magnify(1.2)
el('farther').onclick = () => studio.magnify(1 / 1.2)
el('straight').onclick = studio.resetView

function use(right = false) {
  if (menu || film) return
  const l = working ?? target
  if (right) {
    if (l || nearby) lesson((l || nearby)!)
    else toast('Move closer to a station')
    return
  }
  if (!l) {
    swing = 1
    sound(102, 0.09)
    toast('Approach a marked station', 1.3)
    return
  }
  const action = playback[l.i]
  const change = action.use()
  workPaused = false
  if (working) workCaption(l)
  if (change !== 'step') return
  swing = 0
  const n = action.goal
  if (l.i !== 25) sound(240 + n * 50, 0.2, 0.08, 0, 'triangle')
  toastUntil = 0
  if (n === 2) {
    finish(l)
    renderMap(pos, yaw, done, destination())
  }
}
el('settings').onclick = el('help').onclick = settings
el('map').onclick = () => journal(true)
el('progress').onclick = () => journal()
function setPerspective(view: Perspective) {
  perspective = view
  hud.dataset.perspective = view
  const names = { first: 'First person', rear: 'Rear view', front: 'Front view' }
  el('pov').title = 'Perspective · ' + names[view]
  sceneChanged = true
}
function cyclePerspective() {
  toastUntil = 0
  setPerspective(nextPerspective(perspective))
}
setPerspective('first')
el('character').onclick = pickCharacter
function updateCharacterLabel() {
  el('character').title = characters[player.id].name + ' · Choose a character (P)'
}
updateCharacterLabel()
el('pov').onclick = cyclePerspective
document.addEventListener(
  'pointerdown',
  () => {
    ac ??= new AudioContext()
    if (ac.state === 'suspended') void ac.resume()
  },
  { capture: true },
)
document.addEventListener('keydown', (e) => {
  const k = e.code
  if (['Tab', 'Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(k) && !menu)
    e.preventDefault()
  if (e.repeat || e.metaKey || e.altKey) return
  if (film) {
    studio.keyboard(k)
    return
  }
  if (menu) {
    if (menu === 'characters' && !player.hasSelection) return
    if (
      k === 'Escape' ||
      (k === 'KeyP' && menu === 'characters') ||
      (k === 'KeyM' && menu === 'map') ||
      (k === 'KeyJ' && menu === 'journal')
    )
      close()
    return
  }
  if (k === 'KeyQ') return closeUp()
  if (working) {
    e.preventDefault()
    if (k === 'Escape') return leaveWork(true)
    if (k === 'Space') return toggleAction()
    if (k === 'KeyV') return demo(working)
    if (k === 'Enter') return use()
    if (k === 'KeyF') return use(true)
    if (/^(Key[WASD]|Arrow|Tab|Digit)/.test(k)) leaveWork(true)
  }
  if (k === 'Tab') return cyclePerspective()
  if (k === 'KeyP') return pickCharacter()
  if (k === 'KeyV' && nearby) return demo(nearby)
  if (k === 'KeyJ') return journal()
  if (k === 'KeyM') return journal(true)
  if (k === 'Slash') return settings()
  if (k === 'Escape') {
    unlock()
    return
  }
  if (k === 'KeyF') return use(true)
  if (k === 'Enter') return use()
  keys.add(k)
})
document.addEventListener('keyup', (e) => keys.delete(e.code))
window.addEventListener('blur', () => {
  keys.clear()
  velocity.setScalar(0)
  drag = -1
})
canvas.addEventListener(
  'wheel',
  (e) => {
    if (menu || film) return
    e.preventDefault()
    if (working) return studio.magnify(Math.exp(-e.deltaY * 0.0015))
  },
  { passive: false },
)
document.addEventListener('pointerlockchange', () => {
  active = !!document.pointerLockElement
  if (!active) keys.clear()
})
let drag = -1,
  dx = 0,
  dy = 0,
  travel = 0
function look(x: number, y: number) {
  yaw -= x
  pitch = T.MathUtils.clamp(pitch - y, -1.48, 1.47)
}
document.addEventListener('mousemove', (e) => {
  // Some browsers report a jump to the center when the cursor is captured.
  if (document.pointerLockElement && firstLockedMove) {
    firstLockedMove = false
    if (Math.abs(e.movementX) + Math.abs(e.movementY) > 60) return
  }
  if (
    document.pointerLockElement &&
    !menu &&
    !film &&
    Math.abs(e.movementX) + Math.abs(e.movementY) < 420
  )
    look(e.movementX * 0.0023, e.movementY * 0.0023)
})
canvas.addEventListener('contextmenu', (e) => e.preventDefault())
canvas.addEventListener('pointerdown', (e) => {
  if (film || menu) return
  const locked = !!document.pointerLockElement
  if (e.button === 1) return
  if (locked) {
    use(e.button === 2)
    return
  }
  if (!working && !target && e.pointerType === 'mouse' && !active && e.button === 0) {
    lock()
    return
  }
  drag = e.pointerId
  dx = e.clientX
  dy = e.clientY
  travel = 0
  canvas.setPointerCapture(e.pointerId)
})
canvas.addEventListener('pointermove', (e) => {
  if (e.pointerId !== drag || menu || film || document.pointerLockElement) return
  travel += Math.abs(e.clientX - dx) + Math.abs(e.clientY - dy)
  if (working) studio.orbit(e.clientX - dx, e.clientY - dy)
  else look((e.clientX - dx) * 0.005, (e.clientY - dy) * 0.005)
  dx = e.clientX
  dy = e.clientY
})
canvas.addEventListener('pointerup', (e) => {
  if (drag === e.pointerId) {
    drag = -1
    if (travel < 7) use(e.button === 2)
  }
})
if (touch) {
  const pad = el('joystick')
  function steer(e: PointerEvent) {
    const rect = pad.getBoundingClientRect(),
      x = e.clientX - rect.x - rect.width / 2,
      y = e.clientY - rect.y - rect.height / 2
    for (const [k, v] of [
      ['KeyA', -x],
      ['KeyD', x],
      ['KeyW', -y],
      ['KeyS', y],
    ] as const)
      v > 13 ? keys.add(k) : keys.delete(k)
    pad.firstElementChild!.setAttribute(
      'style',
      'translate:' + T.MathUtils.clamp(x, -34, 34) + 'px ' + T.MathUtils.clamp(y, -34, 34) + 'px',
    )
  }
  pad.onpointerdown = (e) => {
    pad.setPointerCapture(e.pointerId)
    steer(e)
  }
  pad.onpointermove = (e) => {
    if (pad.hasPointerCapture(e.pointerId)) steer(e)
  }
  pad.onlostpointercapture = () => {
    keys.clear()
    pad.firstElementChild!.removeAttribute('style')
  }
  el('jump').onpointerdown = () => {
    if (grounded) vy = 8
  }
  el('use').onclick = () => use()
  el('closeUp').onclick = closeUp
  el('inspect').onclick = () => {
    if (nearby) demo(nearby)
  }
  el('learn').onclick = () => use(true)
}
const pressed = (k: string) => Number(keys.has(k))
function floorAt(x: number, z: number, pad = 0.24) {
  let y = 0
  for (const [l, r, b, t, h] of obstacles)
    if (x >= l - pad && x <= r + pad && z >= b - pad && z <= t + pad) y = Math.max(y, h)
  return y
}
let grounded = true
function move(dt: number) {
  look(
    (pressed('ArrowRight') - pressed('ArrowLeft')) * dt * 1.8,
    (pressed('ArrowDown') - pressed('ArrowUp')) * dt * 1.5,
  )
  const sneak = keys.has('ShiftLeft') || keys.has('ShiftRight')
  const sprint = keys.has('ControlLeft') || keys.has('ControlRight')
  const speed = sneak ? 1.4 : sprint ? 6.1 : 4.35
  aim
    .set(pressed('KeyD') - pressed('KeyA'), 0, pressed('KeyS') - pressed('KeyW'))
    .normalize()
    .multiplyScalar(speed)
  aim.applyAxisAngle(T.Object3D.DEFAULT_UP, yaw)
  velocity.lerp(aim, 1 - Math.exp(-dt * (grounded ? 19 : 5)))
  for (const axis of ['x', 'z'] as const) {
    const old = pos[axis]
    pos[axis] = T.MathUtils.clamp(
      old + velocity[axis] * dt,
      axis === 'x' ? -30 : -37,
      axis === 'x' ? 30 : 38,
    )
    const ground = floorAt(pos.x, pos.z)
    if (ground > pos.y + 0.3 || (sneak && grounded && ground < pos.y - 0.35)) pos[axis] = old
  }
  if (grounded && keys.has('Space')) vy = 8.45
  vy -= 25 * dt
  pos.y += vy * dt
  const floor = floorAt(pos.x, pos.z)
  grounded = pos.y <= floor
  if (grounded) {
    pos.y = floor
    vy = 0
  }
  walk = T.MathUtils.lerp(walk, Math.min(1, velocity.length() / 4.3), 1 - Math.exp(-dt * 13))
  bob += dt * velocity.length() * 2.24
  if (grounded && walk > 0.21 && bob > stepTime) {
    sound(84 + Math.random() * 23, 0.079, 0.04, 0, 'triangle')
    stepTime = bob + Math.PI
  }
  cam.fov = T.MathUtils.lerp(
    cam.fov,
    keys.has('KeyC') ? 36 : sprint && walk > 0.45 ? 79 : 72,
    1 - Math.exp(-dt * 8),
  )
  swing = Math.max(0, swing - dt * 3.9)
}
function view() {
  const strike = Math.sin(swing * Math.PI),
    sneak = keys.has('ShiftLeft') || keys.has('ShiftRight')
  const wave = Math.sin(bob) * walk,
    bounce = Math.cos(2 * bob) * walk
  framePlayer(cam, eye, perspective, pos, yaw, pitch, sneak, wave, bounce, floorAt)
  player.group.visible = perspective !== 'first'
  if (player.group.visible) {
    player.group.position.copy(pos)
    player.group.rotation.y = yaw + Math.PI
    player.group.scale.y = sneak ? 0.83 : 1
    player.pose(wave, strike, clock)
  }
  // Keep the wrist below the crosshair and shorten the reach on portrait screens.
  const reach = Math.min(1, cam.aspect)
  const stride = wave * (1 - strike)
  // Leave room for the touch buttons along the right edge at rest.
  const inset = touch ? Math.min(0.11, 78 / innerHeight) * (1 - strike) : 0
  hand.scale.setScalar(0.35 + reach * 0.51)
  hand.position.set(
    Math.min(0.58, cam.aspect * 0.33) - inset - reach * (stride * 0.011 + strike * 0.19),
    -0.4 + stride * 0.01 - bounce * 0.006 + 0.005 * Math.sin(clock * 2.4) + strike * 0.068,
    -0.69 - stride * 0.034 - strike * 0.18,
  )
  // The thumb leads the swing with the palm turned toward the thigh.
  hand.rotation.set(
    0.09 + stride * 0.085 + strike * 0.3,
    -0.045 + stride * 0.045 + strike * 0.325,
    -0.98 + stride * 0.055 + strike * 0.25,
  )
}
let last = performance.now()
function run() {
  const now = performance.now(),
    // Keep action timing at low frame rates while limiting physics steps and
    // avoiding a jump to the result after the tab has been in the background.
    elapsed = Math.min(0.25, (now - last) * 0.001),
    dt = Math.min(0.1, elapsed)
  last = now
  clock += dt
  if (film) {
    studio.render(elapsed, sceneChanged)
    sceneChanged = false
    requestAnimationFrame(run)
    return
  }
  if (working) {
    workFrame(working, elapsed)
    sceneChanged = false
    requestAnimationFrame(run)
    return
  }
  if (menu && !sceneChanged) {
    requestAnimationFrame(run)
    return
  }
  sceneChanged = false
  if (!menu) for (let n = 0, count = Math.ceil(dt * 90); n < count; n++) move(dt / count)
  cam.updateProjectionMatrix()
  view()
  cam.updateMatrixWorld()
  tickWorkshop(elapsed, clock, pos)
  if (!menu) {
    updateHUD()
    savedBlocks.hide()
  }
  tickWorld(clock, pos)

  renderer.clear()
  renderer.render(scene, cam)
  if (perspective === 'first' && !keys.has('KeyC')) {
    renderer.clearDepth()
    renderer.render(handScene, handCam)
  }
  requestAnimationFrame(run)
}
if (!player.hasSelection) pickCharacter()
run()
