import { building } from './build'
import * as T from 'three'
import { world, obstacles } from './world'
import { workshop } from './workshop'
import { avatar, Blocks } from './blocks'
import { lessons, items, areas, type Lesson } from './lessons'
import { img, icons } from './icons'
import '@fontsource/pixelify-sans/latin-700.css'
import '@fontsource-variable/nunito-sans/index.css'
import './style.css'
const el = (id: string) => document.getElementById(id)!
const canvas = el('game') as HTMLCanvasElement
const renderer = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' })
renderer.shadowMap.enabled = true
renderer.shadowMap.type = T.PCFShadowMap
renderer.autoClear = false
const scene = new T.Scene(),
  cam = new T.PerspectiveCamera(72, 1, 0.04, 210)
const tickWorld = world(scene),
  stage = workshop(scene),
  player = avatar(scene),
  free = building(scene)
const pos = new T.Vector3(0, 0, 12.95),
  dir = new T.Vector3(),
  aim = new T.Vector3()
const handScene = new T.Scene(),
  handCam = new T.PerspectiveCamera(60, 1, 0.01, 6),
  hand = new T.Group()
handScene.add(hand, new T.HemisphereLight('#fff9e6', '#c5c9e9', 1.76))
const light = new T.DirectionalLight('#ffefd3', 2.27)
light.position.set(-3, 4, 1)
handScene.add(light)
const arm = new Blocks()
arm.add(0, 0, 0.24, 0.235, 0.24, 0.54, '#2872b6')
arm.add(0, 0, 0.06, 0.24, 0.243, 0.08, '#16477c')
arm.add(0, 0, 0, 0.242, 0.245, 0.053, '#8bddde')
arm.add(0, 0, -0.168, 0.226, 0.229, 0.296, '#efa565')
arm.add(0, 0.115, -0.194, 0.23, 0.012, 0.205, '#ffbf7e')
arm.bake(hand)
const textures = icons.map((url) => {
  const t = new T.TextureLoader().load(url)
  t.magFilter = T.NearestFilter
  t.colorSpace = T.SRGBColorSpace
  return t
})
const held = new T.Mesh(
  new T.PlaneGeometry(0.39, 0.39),
  new T.MeshBasicMaterial({ transparent: true, alphaTest: 0.35, side: T.DoubleSide }),
)
held.position.set(-0.076, 0.197, -0.29)
held.rotation.set(0.18, -0.39, 0.27)
hand.add(held)
let yaw = innerWidth / innerHeight < 0.81 ? 0.4 : 0,
  pitch = -0.015,
  third = false,
  clock = 0,
  bob = 0,
  swing = 0,
  slot = 0
function resize() {
  cam.aspect = handCam.aspect = innerWidth / innerHeight
  cam.updateProjectionMatrix()
  handCam.updateProjectionMatrix()
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.6))
  renderer.setSize(innerWidth, innerHeight)
}
resize()
window.addEventListener('resize', resize)
const hud = el('hud'),
  overlay = el('overlay')
const saveKey = 'melachos.v1'
const done = new Set<number>(JSON.parse(localStorage.getItem(saveKey) || '[]'))
const states = lessons.map(() => 0)
const keys = new Set<string>()
let nearby: Lesson | undefined, target: Lesson | undefined, waypoint: Lesson | undefined
let menu = '',
  active = false,
  muted = localStorage.getItem('melachos.mute') === '1'
let film: Lesson | undefined,
  filmTime = 0,
  phase = 0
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
 <nav><button class="panel" id="map" title="Village map (M)">${img(9)}${key('M')}</button><button class="panel" id="settings" title="Settings and controls">${img(10)}</button></nav>
 <div id="marker"></div><div id="pin"></div>
 <div id="cross"></div><div id="prompt"></div><div id="toast"></div>
 <div id="tools" class="panel">${items.map((name, i) => '<button data-item="' + i + '" title="' + name + '">' + img(i) + '<small>' + (i + 1) + '</small></button>').join('')}</div>
 <div id="left"><button id="bag">${key('E')} Inventory</button><button id="pov">${key('Tab')} Perspective</button></div>
 <button id="help">${key('?')} Controls</button>
 <div id="film"></div>
 ${touch ? '<div id="joystick"><b></b></div><div id="mobile"><button id="jump">↑</button><button id="use">Use</button><button id="learn">Learn</button></div>' : ''}
`
const toolButtons = Array.from(document.querySelectorAll<HTMLButtonElement>('#tools button'))
el('marker').onclick = () => {
  if (nearby) lesson(nearby)
}
function score() {
  el('score').querySelector('span')!.textContent = done.size + ' / 39'
  el('bar').firstElementChild!.setAttribute('style', 'width:' + (done.size / 39) * 100 + '%')
}
score()
function equip(i: number, notify = true) {
  slot = i
  held.material.map = textures[i]
  held.material.needsUpdate = true
  held.visible = !!i
  toolButtons.forEach((b, j) => b.classList.toggle('selected', slot === j))
  if (notify) toast(items[i], 1)
}
equip(0, false)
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
  vector.set(l.x, y, l.z).project(cam)
  return {
    x: ((vector.x + 1) * innerWidth) / 2,
    y: ((1 - vector.y) * innerHeight) / 2,
    visible: vector.z < 1 && vector.z > 0,
  }
}
function updateHUD() {
  heading = ((((-yaw * deg + 180) % 360) + 360) % 360) - 180
  el('scale').style.transform = 'translateX(' + (-heading * 40) / 15 + 'px)'
  let best = Infinity,
    focus: Lesson | undefined
  for (const l of lessons) {
    const d = distance(l)
    if (d > 8) continue
    const { x, y, visible } = project(l, l.i < 4 ? 0.35 : 1)
    if (!visible || x < 35 || x > innerWidth - 35 || y < 10 || y > innerHeight) continue
    const rank = d + (Math.abs(x - innerWidth / 2) / innerWidth) * 7 + (done.has(l.i) ? 1.4 : 0)
    if (rank < best) {
      focus = l
      best = rank
    }
  }
  const marker = el('marker')
  marker.hidden = !focus
  if (focus) {
    const l = focus,
      { x, y } = project(l, l.i < 4 ? 1.23 : l.i === 11 ? 2 : 2.48)
    const gap = l.name.length > 12 ? 134 : 92
    marker.style.left = Math.max(gap, Math.min(innerWidth - gap, x)) + 'px'
    const nearCrosshair = Math.abs(x - innerWidth / 2) < gap && y < innerHeight / 2 + 102
    const anchor = nearCrosshair ? Math.min(y, innerHeight / 2 - 23) : y
    marker.style.top = Math.max(innerWidth < 821 ? 150 : 184, anchor) + 'px'
    const text =
      '<div class="panel">' +
      img(l.i === 0 ? 1 : l.tool || 8) +
      '<div>' +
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
  const prompt = el('prompt')
  const hint = target
    ? touch
      ? target.steps[states[target.i] % 2]
      : '<b class="mouse"></b>' +
        target.steps[states[target.i] % 2] +
        ' <b class="mouse right"></b> Learn'
    : !active && !touch
      ? '<b class="mouse"></b> Click to explore'
      : ''
  if (prompt.dataset.hint !== hint) {
    prompt.innerHTML = hint
    prompt.dataset.hint = hint
  }
  prompt.hidden = !hint
  el('toast').hidden = clock > toastUntil
  const pin = el('pin')
  pin.hidden = !waypoint || distance(waypoint) < 4.45
  if (waypoint && !pin.hidden) {
    const theta = Math.atan2(waypoint.x - pos.x, pos.z - waypoint.z) + yaw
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
function sound(freq = 450, duration = 0.09, volume = 0.046, delay = 0, type: OscillatorType = 'sine') {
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
const motes = new Blocks()
for (let j = 0; j < 22; j++) motes.add(0, 0, 0, 0.06, 0.06, 0.06, j % 3 === 0 ? '#fffed3' : '#ffcf2f')
const particles = motes.bake(scene, 2, false),
  particle = new T.Object3D()
let burstTime = 2
function burst(l: Lesson) {
  burstTime = 0
  particles.position.set(l.x, l.i < 4 ? 0.32 : 1.3, l.z)
}
function animateBurst(dt: number) {
  burstTime += dt
  particles.visible = burstTime < 1
  if (!particles.visible) return
  const t = burstTime
  for (let j = 0; j < 22; j++) {
    particle.position.set(
      Math.cos(j * 3.4) * t,
      2.8 * t + (j % 6) * 0.14 - 2.9 * t * t,
      Math.sin(j * 3.4) * t,
    )
    particle.rotation.set(j * t, t, 2 * t)
    particle.scale.setScalar(0.085 * (1 - t))
    particle.updateMatrix()
    particles.setMatrixAt(j, particle.matrix)
  }
  particles.instanceMatrix.needsUpdate = true
}
function finish(l: Lesson) {
  done.add(l.i)
  localStorage.setItem(saveKey, JSON.stringify([...done]))
  score()
  chime()
  if (waypoint === l) waypoint = undefined
}
function lock() {
  if (menu || film) return
  active = true
  if (touch || document.pointerLockElement) return
  try {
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
  if (relock) lock()
}
function show(kind: string, title: string, html: string) {
  unlock()
  menu = kind
  hud.classList.add('paused')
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
   ['Tab', 'Perspective'],
   ['Left click', 'Use tool'],
   ['Right click', 'View lesson'],
   ['1 – 9', 'Select tool'],
   ['Scroll', 'Cycle tools'],
   ['E', 'Inventory'],
   ['J', 'Field book'],
   ['M', 'Map'],
   ['Esc', 'Release mouse'],
 ]
   .map(([k, v]) => '<div>' + key(k) + ' ' + v + '</div>')
   .join('')}</div>
 <p>Walk toward a label. Use the suggested tool twice or watch the demonstration. You can also drag to look and use the arrow keys to aim.</p>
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
    yaw = cam.aspect < 0.81 ? 0.4 : 0
    pitch = -0.015
    third = false
    vy = 0
    waypoint = undefined
    close()
  }
  el('resume').onclick = () => close()
}
function inventory() {
  show(
    'inventory',
    'Inventory',
    `
 <p>Away from stations, select wheat, wool or stone. Aim at the ground and right-click to place a block. Left-click to break it. Middle-click to copy it.</p>
 <div class="slots">${items.map((item, i) => '<button data-slot="' + i + '" class="' + (slot === i ? 'primary' : '') + '">' + img(i) + '<span>' + item + '</span>' + key(String(i + 1)) + '</button>').join('')}</div>
 <div class="actions"><button id="read">Open field book</button><button id="resume" class="primary">Back to village</button></div>`,
  )
  document.querySelectorAll<HTMLButtonElement>('[data-slot]').forEach(
    (btn, i) =>
      (btn.onclick = () => {
        equip(i)
        close()
      }),
  )
  el('read').onclick = () => journal()
  el('resume').onclick = () => close()
}
function visit(l: Lesson) {
  toastUntil = 0
  pos.set(l.x + 3.06 * l.face, 0, l.z)
  vy = 0
  yaw = (l.face * Math.PI) / 2
  pitch = l.i < 4 ? -0.37 : -0.16
  waypoint = undefined
  third = false
  target = l
  equip(l.tool, false)
  close()
}
function lesson(l: Lesson, back = '') {
  const near = distance(l) < 7.8
  show(
    'lesson',
    l.name,
    `<div class="about">${img(l.tool || 8)}<div><h2>${l.english}</h2><small>${areas[l.area]} · ${l.i + 1} / 39 ${done.has(l.i) ? ' · ✓ Discovered' : ''}</small></div></div>
 <p>${l.info}</p><div class="recipe"><b>${items[l.tool]}</b><span>1. ${l.steps[0]}</span><span>2. ${l.steps[1]}</span></div>
 <div class="actions">${back ? '<button id="back">‹ Back</button>' : ''}
 ${near ? '<button id="demo">▶ Watch demo</button><button class="primary" id="practice">Try it myself</button>' : '<button id="track">Track</button><button class="primary" id="visit">Go there</button>'}</div>`,
  )
  if (back) el('back').onclick = () => journal(back === 'map', l.area)
  if (near) {
    el('demo').onclick = () => demo(l)
    el('practice').onclick = () => {
      states[l.i] = 0
      stage(l.i, 0)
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
function journal(map = false, area = target?.area ?? 0) {
  const list = lessons.filter((l) => l.area === area)
  const gx = (x: number) => ((x + 33) / 66) * 100,
    gz = (z: number) => ((z + 40) / 82) * 100
  show(
    map ? 'map' : 'journal',
    map ? 'Village map' : 'Field book',
    `
 <div class="tabs">${areas.map((name, i) => '<button class="' + (area === i ? 'primary' : '') + '" data-area="' + i + '">' + name + '</button>').join('')}</div>
 <div class="content">${
   map
     ? `<div class="mapview">
 ${[0, -21.7, 21.7].map((x) => '<div class="road" style="left:' + gx(x) + '%"></div>').join('')}
 ${[-34, -5, 14].map((z) => '<div class="road across" style="top:' + gz(z) + '%"></div>').join('')}
 ${lessons.map((l) => '<button title="' + l.name + '" class="dot ' + (l.area === area ? 'here' : '') + '" data-index="' + l.i + '" style="left:' + gx(l.x) + '%;top:' + gz(l.z) + '%">' + (done.has(l.i) ? '✓' : l.i + 1) + '</button>').join('')}
 <b style="left:${gx(pos.x)}%;top:${gz(pos.z)}%;transform:rotate(${-yaw}rad)">▲</b></div>`
     : '<p>On Shabbos we refrain from 39 categories of creative work associated with the Mishkan, the portable sanctuary. Explore these weekday examples to learn what each one means.</p>'
 }
 <div class="entries">${list.map((l) => '<button data-index="' + l.i + '"><b>' + (done.has(l.i) ? '✓' : l.i + 1) + '</b><div>' + l.name + '<small>' + l.english + '</small></div></button>').join('')}</div></div>
 <footer>${done.size} of 39 discovered <button id="switch">${map ? 'Field book' : 'Village map'} ›</button></footer>`,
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
  close(false)
  unlock()
  film = l
  filmTime = phase = 0
  states[l.i] = 0
  stage(l.i, 0)
  hud.classList.add('watch')
  el('film').innerHTML =
    `<button id="skip">Skip ${key('Esc')}</button><div class="caption"><h2>${l.name} · ${l.english}</h2><span>${l.info}</span><div id="timeline"></div></div>`
  el('skip').onclick = () => endFilm(false)
}
function endFilm(complete: boolean) {
  const l = film!
  hud.classList.remove('watch')
  film = undefined
  if (complete) {
    finish(l)
    result(l, true)
  } else {
    states[l.i] = 0
    stage(l.i, 0)
    lesson(l)
  }
}
function movie(dt: number) {
  const l = film!
  filmTime += dt
  const t = filmTime,
    h = l.i < 4 ? 0.28 : l.i === 11 || l.i === 24 ? 0.78 : 1.18
  cam.position.set(
    l.x + l.face * (3.28 - 0.68 * Math.sin(t * 0.31)) * Math.max(1, 0.74 / cam.aspect),
    h + 1.66,
    l.z + Math.sin(t * 0.31 - 1.55) * 1.43,
  )
  cam.lookAt(l.x, h - (cam.aspect < 0.8 ? 0.7 : 0.26), l.z)
  player.group.visible = false
  el('timeline').style.width = Math.min(100, t * 10) + '%'
  const n = t > 6.7 ? 2 : t > 3.4 ? 1 : 0
  if (n > phase) {
    phase = n
    stage(l.i, n)
    states[l.i] = n
    burst(l)
    sound(n === 1 ? 370 : 555, 0.28)
    el('film').querySelector('span')!.textContent = n + '. ' + l.steps[n - 1]
  }
  if (t > 10) endFilm(true)
}
function result(l: Lesson, watched = false) {
  const next = lessons.find((v) => !done.has(v.i) && v.i > l.i) ?? lessons.find((v) => !done.has(v.i))
  show(
    'result',
    next ? '✓ ' + l.name : 'All 39 discovered!',
    `
 <h2>${l.english}</h2><p>${l.info}</p>
 <div class="recipe"><b>${done.size} / 39 discovered</b>${next ? '<span>Next · ' + next.name + ' — ' + next.english + '</span>' : '<span>You explored every category of melacha. Revisit any station in your field book.</span>'}</div>
 <div class="actions"><button id="again">${watched ? 'Try it myself' : '▶ Watch demo'}</button><button id="resume">Explore</button>${next ? '<button class="primary" id="next">Next station</button>' : ''}</div>`,
  )
  el('resume').onclick = () => close()
  el('again').onclick = () => {
    if (watched) {
      states[l.i] = 0
      stage(l.i, 0)
      visit(l)
    } else demo(l)
  }
  if (next) el('next').onclick = () => visit(next)
}
function use(right = false) {
  if (menu || film) return
  const l = target
  if (!l) {
    const action = free.interact(pos, slot, right)
    if (action) {
      if (action === 'ok') {
        swing = 1
        sound(right ? 140 : 80, 0.19, 0.083, 0, 'triangle')
      } else toast(action)
      return
    }
  }
  if (right) {
    if (l || nearby) lesson((l || nearby)!)
    else if (slot === 8) journal()
    else toast('Move closer to a station')
    return
  }
  if (slot === 8) {
    journal()
    return
  }
  swing = 1
  if (!l) {
    sound(102, 0.09)
    toast('Approach a marked station', 1.3)
    return
  }
  if (slot !== l.tool) equip(l.tool, false)
  const n = (states[l.i] = (states[l.i] % 2) + 1)
  stage(l.i, n)
  burst(l)
  sound(240 + n * 50, 0.2, 0.08, 0, 'triangle')
  toastUntil = 0
  if (n === 2) {
    finish(l)
    toast('✓ ' + l.english, 1)
    window.setTimeout(() => {
      if (!film && !menu && states[l.i] === 2) result(l)
    }, 800)
  }
}
el('settings').onclick = el('help').onclick = settings
el('bag').onclick = inventory
el('map').onclick = () => journal(true)
el('progress').onclick = () => journal()
el('pov').onclick = () => {
  third = !third
}
toolButtons.forEach(
  (btn, i) =>
    (btn.onclick = () => {
      equip(i)
      if (i === 8) journal()
    }),
)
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
    if (k === 'Escape') endFilm(false)
    return
  }
  if (menu) {
    if (
      k === 'Escape' ||
      (k === 'KeyE' && menu === 'inventory') ||
      (k === 'KeyM' && menu === 'map') ||
      (k === 'KeyJ' && menu === 'journal')
    )
      close()
    return
  }
  if (k === 'Tab') {
    third = !third
    return
  }
  if (k === 'KeyE') return inventory()
  if (k === 'KeyJ') return journal()
  if (k === 'KeyM') return journal(true)
  if (k === 'Slash') return settings()
  if (k === 'Escape') {
    unlock()
    return
  }
  if (k === 'KeyF') return use(true)
  if (k === 'Enter') return use()
  if (/^Digit[1-9]$/.test(k)) {
    equip(+k.slice(-1) - 1)
    return
  }
  keys.add(k)
})
document.addEventListener('keyup', (e) => keys.delete(e.code))
window.addEventListener('blur', () => {
  keys.clear()
  velocity.setScalar(0)
  drag = 0
})
canvas.addEventListener(
  'wheel',
  (e) => {
    if (menu || film) return
    e.preventDefault()
    equip((slot + Math.sign(e.deltaY) + 9) % 9)
  },
  { passive: false },
)
document.addEventListener('pointerlockchange', () => {
  active = !!document.pointerLockElement
  if (!active) keys.clear()
})
let drag = 0,
  dx = 0,
  dy = 0,
  travel = 0
function look(x: number, y: number) {
  yaw -= x
  pitch = T.MathUtils.clamp(pitch - y, -1.48, 1.47)
}
document.addEventListener('mousemove', (e) => {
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
  if (menu || film) return
  const locked = !!document.pointerLockElement
  if (e.button === 1) {
    const block = free.pick()
    if (block !== undefined) equip(block)
    return
  }
  if (locked) {
    use(e.button === 2)
    return
  }
  if (e.pointerType === 'mouse' && !active && e.button === 0) {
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
  look((e.clientX - dx) * 0.005, (e.clientY - dy) * 0.005)
  dx = e.clientX
  dy = e.clientY
})
canvas.addEventListener('pointerup', (e) => {
  if (drag === e.pointerId) {
    drag = 0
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
  cam.fov = T.MathUtils.lerp(cam.fov, sprint && walk > 0.45 ? 79 : 72, 1 - Math.exp(-dt * 8))
  swing = Math.max(0, swing - dt * 3.9)
}
function view() {
  const strike = Math.sin(swing * Math.PI),
    sneak = keys.has('ShiftLeft') || keys.has('ShiftRight')
  const wave = Math.sin(bob) * walk,
    bounce = Math.cos(2 * bob) * walk
  cam.position.copy(pos)
  cam.position.y += (sneak ? 1.36 : 1.66) + bounce * 0.036
  cam.rotation.set(pitch, yaw, wave * 0.006, 'YXZ')
  player.group.visible = third
  if (third) {
    player.group.position.copy(pos)
    player.group.rotation.y = yaw + Math.PI
    player.group.scale.y = sneak ? 0.83 : 1
    player.limbs.forEach(
      (limb, i) =>
        (limb.rotation.x = wave * (i === 0 || i === 3 ? 1 : -1) * 0.66 + (i === 3 ? strike : 0)),
    )
    cam.getWorldDirection(dir)
    cam.position.y += 0.9
    for (let n = 1; n < 23; n++) {
      const next = aim.copy(cam.position).addScaledVector(dir, -0.215)
      if (next.y < 0.25 + floorAt(next.x, next.z, 0.1)) break
      cam.position.copy(next)
    }
    cam.rotateX(-0.067)
  }
  hand.scale.setScalar(Math.min(1, 0.55 + cam.aspect * 0.49))
  hand.position.set(
    Math.min(0.61, cam.aspect * 0.33) + wave * 0.029 - strike * 0.19,
    -0.43 + bounce * 0.022 + 0.008 * Math.sin(clock * 2.4) + strike * 0.059,
    -0.69 - strike * 0.21,
  )
  hand.rotation.set(0.52 - strike * 0.68, -0.46 + wave * 0.08 - strike * 0.23, 0.02 + strike * 0.42)
}
let last = performance.now()
function run() {
  const now = performance.now(),
    dt = Math.min(0.1, (now - last) * 0.001)
  last = now
  clock += dt
  const watching = !!film
  if (film) {
    free.hide()
    movie(dt)
  } else {
    if (!menu) for (let n = 0, count = Math.ceil(dt * 90); n < count; n++) move(dt / count)
    cam.updateProjectionMatrix()
    view()
    cam.updateMatrixWorld()
    if (!menu) {
      updateHUD()
      if (!target) free.aim(cam, pos, slot)
      else free.hide()
    }
  }
  tickWorld(clock, pos)
  animateBurst(dt)
  renderer.clear()
  renderer.render(scene, cam)
  if (!third && !watching) {
    renderer.clearDepth()
    renderer.render(handScene, handCam)
  }
  requestAnimationFrame(run)
}
run()
