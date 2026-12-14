import * as T from 'three'
import { avatar } from './figures'
import { characters, characterIds, type Character } from './wardrobe'

const saveKey = 'melachos.character'
const models = new Map<Character, ReturnType<typeof avatar>>()
function model(id: Character) {
  if (!models.has(id)) models.set(id, avatar(id))
  return models.get(id)!
}

// A soft contact shadow keeps the shoes grounded when the directional
// shadow is behind the player. Only draw it on the village floor.
function contactShadow() {
  const disk = document.createElement('canvas')
  disk.width = disk.height = 96
  const ctx = disk.getContext('2d')!
  const gradient = ctx.createRadialGradient(48, 48, 0, 48, 48, 48)
  gradient.addColorStop(0, '#20151ac2')
  gradient.addColorStop(0.45, '#20151a85')
  gradient.addColorStop(1, '#20151a00')
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, 96, 96)
  const mesh = new T.Mesh(
    new T.PlaneGeometry(0.96, 0.69),
    new T.MeshBasicMaterial({
      map: new T.CanvasTexture(disk),
      transparent: true,
      depthWrite: false,
    }),
  )
  mesh.rotation.x = -Math.PI / 2
  mesh.position.set(0, 0.008, 0.035)
  return mesh
}

export function playerCharacter(scene: T.Scene) {
  const group = new T.Group()
  const shadow = contactShadow()
  group.add(shadow)
  scene.add(group)
  const saved = localStorage.getItem(saveKey)
  let current = characterIds.find((id) => id === saved) ?? 'chassid'
  let active = model(current)
  group.add(active.group)
  function choose(id: Character) {
    group.remove(active.group)
    active = model(id)
    group.add(active.group)
    current = id
    localStorage.setItem(saveKey, id)
  }
  function pose(wave: number, strike: number, time: number) {
    shadow.visible = group.position.y === 0
    const stride = current === 'chassid' ? 0.31 : 0.56
    active.limbs.forEach((limb, i) => {
      const swing = (i % 2 ? 0.55 : stride) * (i === 0 || i === 3 ? wave : -wave)
      limb.rotation.x = swing + (i % 2 ? -0.066 : 0) - (i === 3 ? strike : 0)
      if (i % 2) limb.position.y = 1.362 + 0.006 * Math.sin(2.6 * time)
    })
  }
  return {
    group,
    choose,
    pose,
    get hasSelection() {
      return characterIds.some((id) => id === localStorage.getItem(saveKey))
    },
    get id() {
      return current
    },
  }
}

// Draw the actual four models together once. Reuse the game's WebGL context
// and the same instance buffers when the chosen character returns to play.
let portraits: HTMLCanvasElement[] | undefined
function renderPortraits(renderer: T.WebGLRenderer) {
  const stage = new T.Scene()
  const camera = new T.OrthographicCamera(-2.24, 2.24, 1.12, -1.12, 0.01, 12)
  camera.position.set(0, 1.82, 7)
  camera.lookAt(0, 1, 0)
  const sun = new T.DirectionalLight('#ffedda', 2.45)
  sun.position.set(-3, 4, 4)
  const rim = new T.DirectionalLight('#ffdfa4', 3.24)
  rim.position.set(2, 4, -4)
  stage.add(sun, rim, new T.HemisphereLight('#eff3ff', '#f4cbaa', 1.7))
  const lineup = characterIds.map((id, i) => {
    const { group, limbs } = model(id)
    const parent = group.parent
    group.position.x = (i - 1.5) * 1.12
    group.rotation.y = i < 2 ? 0.19 : -0.19
    limbs.forEach((limb, i) => {
      limb.rotation.x = i % 2 ? -0.066 : 0
      if (i % 2) limb.position.y = 1.362
    })
    stage.add(group)
    return { group, parent }
  })
  const width = 256,
    height = 512
  const target = new T.WebGLRenderTarget(width * lineup.length, height, {
    samples: 4,
    colorSpace: T.SRGBColorSpace,
  })
  const previous = renderer.getRenderTarget()
  const alpha = renderer.getClearAlpha()
  try {
    renderer.setRenderTarget(target)
    renderer.setClearAlpha(0)
    renderer.clear()
    renderer.render(stage, camera)
    const data = new Uint8Array(width * height * 4)
    return lineup.map((_, i) => {
      renderer.readRenderTargetPixels(target, i * width, 0, width, height, data)
      const canvas = document.createElement('canvas')
      canvas.width = width
      canvas.height = height
      canvas
        .getContext('2d')!
        .putImageData(new ImageData(new Uint8ClampedArray(data.buffer), width, height), 0, 0)
      return canvas
    })
  } finally {
    renderer.setRenderTarget(previous)
    renderer.setClearAlpha(alpha)
    target.dispose()
    for (const { group, parent } of lineup) {
      group.removeFromParent()
      group.position.x = group.rotation.y = 0
      parent?.add(group)
    }
  }
}

export function characterChoices(
  renderer: T.WebGLRenderer,
  root: HTMLElement,
  current: Character,
  select: (id: Character) => void,
) {
  const pictures = (portraits ??= renderPortraits(renderer))
  let focused = characterIds.indexOf(current)
  const choices = characterIds.map((id, i) => {
    const button = document.createElement('button')
    const { name, outfit } = characters[id]
    button.dataset.character = id
    button.setAttribute('aria-pressed', String(id === current))
    button.innerHTML =
      '<span class="portrait"></span><strong>' + name + '</strong><small>' + outfit + '</small>'
    button.firstElementChild!.append(pictures[i])
    button.onclick = () => { focused = i; update() }
    root.append(button)
    return button
  })
  const name = document.getElementById('character-name')!
  const outfit = document.getElementById('character-outfit')!
  function update() {
    choices.forEach((button, i) => {
      const offset = (i - focused + choices.length) % choices.length
      button.dataset.position = String(offset === choices.length - 1 ? -1 : offset)
      button.setAttribute('aria-pressed', String(i === focused))
    })
    name.textContent = characters[characterIds[focused]].name
    outfit.textContent = characters[characterIds[focused]].outfit
  }
  function move(step: number) {
    focused = (focused + step + choices.length) % choices.length
    update()
  }
  document.getElementById('character-prev')!.onclick = () => move(-1)
  document.getElementById('character-next')!.onclick = () => move(1)
  document.getElementById('character-confirm')!.onclick = () => select(characterIds[focused])
  update()
  choices[focused].focus({ preventScroll: true })
  root.onkeydown = (e) => {
    const offset = { ArrowLeft: -1, ArrowRight: 1 }[e.key]
    if (offset) {
      e.preventDefault()
      move(offset)
      choices[focused].focus()
    }
  }
}
