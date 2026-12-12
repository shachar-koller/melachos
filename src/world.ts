import * as T from 'three'
import { lessons } from './lessons'
import { Blocks, pick, random, sheep } from './blocks'
export const obstacles: number[][] = []
export function solid(x: number, z: number, w: number, d: number, h = 6) {
  obstacles.push([x - w / 2, x + w / 2, z - d / 2, z + d / 2, h])
}
const wood = '#854c2b',
  oak = '#b9763d',
  bark = '#593327',
  cream = '#ffe7b5',
  stone = '#919297'
export function world(scene: T.Scene) {
  const b = new Blocks(),
    a = b.add.bind(b),
    glow = new Blocks()
  const sky = new T.Mesh(
    new T.SphereGeometry(180, 36, 24),
    new T.ShaderMaterial({
      side: T.BackSide,
      depthWrite: false,
      vertexShader: `varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `varying vec3 dir;void main(){
 vec3 v=normalize(dir);float d=distance(v,normalize(vec3(.48,.43,-1.)));
 vec3 col=mix(vec3(.96,.985,.91),vec3(.31,.73,1.),smoothstep(-.06,.33,v.y));
 col=mix(col,vec3(.075,.40,.86),smoothstep(.25,.9,v.y));
 col+=vec3(1.,.85,.52)*.29*exp(-d*5.);
 if(max(abs(v.x-.48*-v.z),abs(v.y-.43*-v.z))<.053 && v.z<0.)col=vec3(1.,1.,.88);
 gl_FragColor=vec4(col,1.);}`,
    }),
  )
  scene.add(sky)
  scene.fog = new T.FogExp2('#c2e3f3', 0.0189)
  scene.add(new T.HemisphereLight('#fffaff', '#dfd6ff', 1.65))
  const sun = new T.DirectionalLight('#fff0ca', 2.42)
  sun.position.set(23, 34, 14)
  sun.castShadow = true
  sun.shadow.mapSize.set(2048, 2048)
  Object.assign(sun.shadow.camera, { left: -31, right: 31, bottom: -31, top: 31, near: 1, far: 104 })
  sun.shadow.bias = -0.00028
  sun.shadow.normalBias = 0.023
  sun.shadow.radius = 1.45
  scene.add(sun, sun.target)
  const cloud = new Blocks()
  for (let i = 0; i < 86; i++) {
    const x = random() * 190 - 95,
      z = random() * 190 - 95,
      y = 17 + random() * 14
    for (let j = 0; j < 5; j++)
      cloud.add(
        x + random() * 12,
        y + Math.round(random() * 2),
        z + random() * 4,
        4 + random() * 10,
        1 + random() * 1.3,
        3 + random() * 4,
        '#fffdf7',
      )
  }
  const clouds = cloud.bake(scene, 1, false)
  for (let i = 0; i < 220; i++) {
    const t = (i * 6.28) / 220,
      r = 62 + 6 * Math.sin(i * 0.3)
    const h = 12 + Math.sin(t * 12) * 6 + Math.sin(t * 23) * 2 + random() * 3
    for (let j = 0; j < 5; j++) {
      const x = Math.sin(t) * (r - j * 3),
        z = Math.cos(t) * (r - j * 3)
      const height = Math.max(1, h - j * 3)
      a(x, height / 2 - 1, z, 4, height + 2, 4, pick(['#567980', '#567c80', '#537979']))
      a(x, height, z, 4.1, 1, 4.1, height > 17 ? '#edece2' : '#597c4c')
    }
  }
  b.bake(scene, 0, false)
  const path = (x: number, z: number) =>
    Math.min(
      Math.abs(x - 0.31 * Math.sin(z * 0.55)),
      Math.abs(Math.abs(x) - 21.7) + Math.max(0, -34 - z, z - 14),
      Math.abs(z + 34) + Math.max(0, Math.abs(x) - 22),
      Math.abs(z - 14) + Math.max(0, Math.abs(x) - 22),
      Math.abs(z + 5) + Math.max(0, Math.abs(x) - 22),
      Math.abs(z - 36) + Math.max(0, Math.abs(x) - 8),
    )
  const field = (x: number, z: number) =>
    x < -3.7 &&
    x > -12 &&
    z < 10 &&
    z > -30 &&
    Math.abs(z + 5) > 1.7 &&
    !(x < -5.6 && Math.abs(z + 10) < 4.3)
  const floor = document.createElement('canvas')
  const res = 12
  floor.width = floor.height = res * 112
  const ctx = floor.getContext('2d')!
  const noise = (x: number, z: number) =>
    Math.sin(x * 1.7 + Math.sin(z * 2)) * 0.25 + Math.cos(z * 0.95 + x * 0.38) * 0.23
  for (let x = -56; x < 56; x += 0.5)
    for (let z = -56; z < 56; z += 0.5) {
      const u = (x + 56) * res,
        v = (z + 56) * res,
        n = noise(x, z)
      const dirt = path(x + 0.25, z + 0.25) < 1.36 + random() * 0.48
      const col = field(x, z)
        ? [125, 78, 40]
        : dirt
          ? [220, 175, 106]
          : [119 + n * 22, 189 + n * 14, 66 + n * 15]
      const delta = random() * 14 - 7
      ctx.fillStyle = 'rgb(' + col.map((c) => c + delta) + ')'
      ctx.fillRect(u, v, 6, 6)
      for (let j = 0; j < 14; j++) {
        const q = (random() - 0.48) * (dirt ? 48 : 40)
        ctx.fillStyle = 'rgb(' + col.map((c) => c + delta + q) + ')'
        ctx.fillRect(
          u + Math.floor(random() * 6),
          v + Math.floor(random() * 6),
          random() < 0.7 ? 1 : 2,
          1,
        )
      }
    }
  const tex = new T.CanvasTexture(floor)
  tex.colorSpace = T.SRGBColorSpace
  tex.magFilter = T.NearestFilter
  tex.anisotropy = 4
  const ground = new T.Mesh(new T.PlaneGeometry(112, 112), new T.MeshLambertMaterial({ map: tex }))
  ground.rotation.x = -Math.PI / 2
  ground.receiveShadow = true
  scene.add(ground)
  function tree(x: number, z: number, h: number, pine = false) {
    solid(x, z, 0.92, 0.92)
    a(x, h / 2, z, 0.96, h, 0.96, wood)
    for (let i = 0; i < 10; i++)
      a(
        x + pick([-0.48, 0.48]),
        random() * (h - 2) + 1,
        z + random() * 0.65 - 0.32,
        0.04,
        random() + 0.25,
        0.13,
        bark,
      )
    const palette = pick([
      ['#5d9a32', '#6bab38', '#448339', '#81b738'],
      ['#447f30', '#558c2a', '#62962e', '#6ba033'],
      ['#549330', '#71a82e', '#8fba32', '#69a537'],
    ])
    if (pine) {
      for (let j = 0; j < 5; j++)
        a(x, h * 0.47 + j * 1.26, z, 5 - j, 1.9, 5 - j, pick(['#226949', '#2e7650', '#418754']))
      return
    }
    for (let i = -2; i <= 2; i++)
      for (let j = -2; j <= 2; j++)
        for (let k = 0; k < 3; k++) {
          if (i * i + j * j + k * k * 1.8 > 6.2 + random() * 2) continue
          a(
            x + i * 1.15,
            h - 0.7 + k * 1.05 + Math.floor(random() * 3) * 0.18,
            z + j * 1.15,
            1.4,
            1.5,
            1.4,
            pick(palette),
          )
        }
  }
  for (let i = 0; i < 120; i++) {
    const x = random() * 94 - 47,
      z = random() * 94 - 47
    if (Math.abs(x) > 30 || z > 39 || z < -38) tree(x, z, 4 + random() * 7, true)
  }
  b.bake(scene)
  for (const [x, z, h] of [
    [-5.7, 12.2, 4.35],
    [7.45, 10.1, 5.56],
    [10.1, 2.4, 5.45],
    [-14, -2, 6],
    [-6, -17, 4.3],
    [6.2, -17, 4.5],
    [-9, -34, 5.3],
    [13, -31, 4],
    [1.5, -39, 6],
    [28, 6, 5],
    [-26, -15, 6],
    [-13, 19, 4],
    [9, 21, 5],
    [6, 32, 4.5],
    [-7, 29, 4.5],
    [-16, 1, 4.6],
    [15, 9, 5],
  ])
    tree(x, z, h)
  const smoke: T.Object3D[] = []
  function cottage(x: number, z: number, blue = false) {
    solid(x, z, 7, 6)
    a(x, 2.24, z, 7, 4.48, 6, cream)
    a(x, 0.42, z, 7.2, 0.84, 6.2, stone)
    const tiles = blue ? ['#2b536a', '#426984', '#335d72'] : ['#bf4927', '#da592c', '#ae4023', '#db602a']
    for (const s of [-1, 1]) {
      for (const i of [-3.4, -1.1, 1.1, 3.4]) a(x + i, 2.5, z + s * 3, 0.29, 4.62, 0.3, bark)
      for (const y of [0.85, 3.55, 4.46]) a(x, y, z + s * 3, 7.25, 0.23, 0.35, wood)
      for (const k of [-2.23, 2.23]) {
        a(x + k, 2.36, z + s * 3.07, 1.54, 1.63, 0.19, bark)
        for (const dir of [-1, 1])
          for (const dy of [-0.35, 0.35])
            a(x + k + dir * 0.3, 2.36 + dy, z + s * 3.18, 0.47, 0.58, 0.1, dy > 0 ? '#86c4d1' : '#40657a')
        a(x + k, 1.5, z + s * 3.31, 1.84, 0.27, 0.54, oak)
        for (let j = -2; j <= 2; j++)
          a(
            x + k + j * 0.3,
            1.73,
            z + s * 3.45,
            0.29,
            0.29,
            0.29,
            pick(['#cb3923', '#447832', '#f5903a']),
          )
      }
      a(x, 1.84, z + 3.08 * s, 1.6, 3.44, 0.24, bark)
      for (let j = -2; j <= 2; j++) a(x + j * 0.27, 1.66, z + 3.22 * s, 0.25, 3, 0.14, oak)
      a(x + 0.45, 1.5, z + 3.34 * s, 0.17, 0.17, 0.16, '#ffb929')
      for (const j of [-2.7, -0.9, 0.9, 2.7]) a(x + s * 3.5, 2.3, z + j, 0.27, 4.3, 0.26, wood)
      for (const y of [1, 3.6, 4.4]) a(x + s * 3.5, y, z, 0.35, 0.24, 6.13, wood)
      for (let j = 0; j < 8; j++) {
        const y = 4.39 + j * 0.43
        a(x, y, z, 7.55 - j, 0.45, 6.01, cream)
        a(x + s * (3.98 - j * 0.5), y, z, 0.72, 0.49, 7.63, bark)
        for (let k = -3; k <= 3; k++)
          a(x + s * (3.98 - j * 0.5), y + 0.23, z + k * 1.04, 0.74, 0.37, 1.03, pick(tiles))
        a(x, y, z + s * 3.1, 0.28, 0.5, 0.22, bark)
      }
    }
    a(x, 7.87, z, 0.65, 0.49, 7.65, tiles[0])
    a(x + 2, 6.85, z - 1, 0.92, 3.78, 1, stone)
    a(x + 2, 8.75, z - 1, 1.15, 0.38, 1.2, bark)
    for (let i = 0; i < 4; i++) {
      const f = new Blocks()
      f.add(0, 0, 0, 1, 1, 1, '#f4f0df')
      const s = f.bake(scene, 1, false)
      s.position.set(x + 2, 9, z - 1)
      smoke.push(s)
    }
  }
  cottage(10.1, -2)
  cottage(10, -12, true)
  cottage(-10, -23)
  cottage(5.9, -39, true)
  cottage(13, 24)
  cottage(-11, 24, true)
  cottage(-28, -2)
  cottage(29, -16, true)
  function mill(x: number, z: number) {
    solid(x, z, 5.7, 5.7)
    for (let i = 0; i < 5; i++) {
      const w = 5.7 - i * 0.46
      a(x, i * 1.9 + 0.95, z, w, 1.93, w, i ? cream : stone)
      a(x, i * 1.9 + 1.86, z, w + 0.25, 0.24, w + 0.25, wood)
      for (const s of [-1, 1])
        for (const r of [-1, 1])
          a(x + (s * w) / 2, i * 1.9 + 0.95, z + (r * w) / 2, 0.26, 1.92, 0.26, wood)
      if (i === 1 || i === 3) a(x, i * 1.9 + 0.99, z + w / 2, 0.89, 1.42, 0.16, '#354251')
    }
    for (let j = 0; j < 6; j++)
      a(x, 9.76 + j * 0.49, z, 5.45 - 0.9 * j, 0.52, 5.45 - 0.9 * j, j % 2 ? '#b53e21' : '#d75126')
    a(x, 12.85, z, 0.18, 1.88, 0.18, bark)
    a(x + 0.84, 13.31, z, 1.53, 0.74, 0.12, '#e84821')
    a(x, 7.7, z + 2.66, 0.57, 0.6, 2.66, bark)
    const rotor = new Blocks()
    for (let j = 0; j < 4; j++) {
      const t = j * Math.PI * 0.5,
        c = Math.cos(t),
        s = Math.sin(t)
      rotor.add(2.8 * c, 2.8 * s, 0, 6, 0.25, 0.29, bark, t)
      rotor.add(3.67 * c - 0.62 * s, 3.67 * s + 0.62 * c, 0, 4.1, 1.07, 0.15, '#fff9dc', t)
      for (let k = 0; k < 5; k++)
        rotor.add((1.7 + k) * c - 0.62 * s, (1.7 + k) * s + 0.62 * c, 0.09, 0.096, 1.2, 0.08, oak, t)
    }
    rotor.add(0, 0, 0.21, 1.07, 1.07, 0.7, wood)
    rotor.add(0, 0, 0.59, 0.54, 0.54, 0.12, '#e4a349')
    const m = rotor.bake(scene)
    m.position.set(x, 7.7, z + 3.85)
    return m
  }
  const rotor = mill(-10.35, -11.6)
  b.bake(scene)
  function fence(x: number, z: number, n: number, side = false) {
    const l = side ? 2 : 0,
      k = 2 - l
    solid(x + n * l * 0.5, z + n * k * 0.5, n * l + 0.2, n * k + 0.2, 1.1)
    for (let j = 0; j <= n; j++) {
      const X = x + j * l,
        Z = z + j * k
      a(X, 0.58, Z, 0.23, 1.16, 0.23, wood)
      a(X, 1.16, Z, 0.27, 0.13, 0.27, oak)
      if (j < n) for (const y of [0.45, 0.87]) a(X + l / 2, y, Z, 0.13 + l, 0.17, 0.13 + k, oak)
    }
  }
  for (const x of [-4.3, 4.3]) {
    fence(x, 3.32, 4)
    fence(x, -21, 7)
    fence(x > 0 ? x : x - 8, 11.32, 4, true)
  }
  fence(12.3, 3.32, 4)
  for (const z of [18, 28, 38]) for (const x of [-16, 7]) fence(x, z, 4, true)
  function lamp(x: number, z: number) {
    solid(x, z, 0.42, 0.42)
    a(x, 0.31, z, 0.63, 0.62, 0.63, stone)
    a(x, 1.96, z, 0.28, 2.94, 0.28, wood)
    a(x, 3.32, z, 1.5, 0.22, 0.28, bark)
    for (const y of [2.24, 2.98]) a(x - Math.sign(x) * 0.63, y, z, 0.56, 0.15, 0.56, '#392d2a')
    glow.add(x - Math.sign(x) * 0.63, 2.62, z, 0.43, 0.62, 0.43, '#ffcc4c')
    a(x - Math.sign(x) * 0.63, 3.12, z, 0.1, 0.27, 0.1, bark)
    for (const i of [-1, 1]) a(x - Math.sign(x) * 0.63 + 0.216 * i, 2.62, z, 0.048, 0.62, 0.46, bark)
  }
  for (const z of [4, -2, -18, -29, 23, 33]) lamp(z === 4 ? 3.85 : -3.7, z)
  for (const x of [-17, 17]) for (const z of [11, -10, -26]) lamp(x, z)
  glow.bake(scene, 2, false)
  for (const [x, z] of [
    [-5, 2],
    [-6, 2],
    [-5.5, 2],
    [-3.8, -2.5],
    [-7, -15],
    [5, 13],
    [6, 13],
    [5.5, 13],
  ]) {
    const y = x === -5.5 || x === 5.5 ? 1.52 : 0.51
    a(x, y, z, 0.98, 1, 0.99, '#efab2b')
    for (const s of [-0.33, 0.33]) a(x + s, y, z, 0.092, 1.02, 1.02, '#aa5125')
  }
  b.bake(scene)
  const flock = [
    [5.55, 7.1],
    [7.6, 5],
    [9, 8.9],
    [-8, 19],
    [13, 18],
    [-14, -8],
  ].map(([x, z]) => {
    const g = sheep(scene)
    g.position.set(x, 0, z)
    return g
  })
  const plants = new Blocks()
  for (let x = -11.8; x < -3.75; x += 0.33)
    for (let z = -29; z < 10; z += 0.33)
      if (field(x, z)) {
        const h = 0.51 + random() * 0.45
        const X = x + random() * 0.19,
          Z = z + random() * 0.23
        plants.add(X, h * 0.48, Z, 0.089, h, 0.082, pick(['#d2981a', '#eaac19', '#b5a126']))
        plants.add(X, h, Z, 0.155, 0.34, 0.16, pick(['#ffcc38', '#ffe66b', '#fbb71e', '#ffe258']))
      }
  plants.bake(scene, 1, false)
  for (let i = 0; i < 6700; i++) {
    const x = random() * 62 - 31,
      z = random() * 78 - 40
    if (field(x, z) || path(x, z) < 1.72 || (Math.abs(x) < 3.8 && z < 11 && z > 5)) continue
    if (lessons.some((l) => Math.abs(l.x - x) < 1.1 && Math.abs(l.z - z) < 1.5)) continue
    const flower = random() < 0.23,
      h = random() * 0.29 + 0.15
    const c = pick(['#59932a', '#699f2b', '#97bf35', '#94c83d', '#548e32'])
    plants.add(x, h / 2, z, 0.066, h, 0.067, c)
    for (const s of [-1, 1])
      plants.add(x + 0.085 * s, h * 0.37, z + 0.03 * s, 0.058, h * 0.74, 0.078, c, -s * 0.5)
    if (flower) {
      const col = pick(['#ff3822', '#ff3822', '#fffbe9', '#ffd430', '#faf9ec', '#7457de'])
      plants.add(x, h, z, 0.23, 0.111, 0.119, col)
      plants.add(x, h, z, 0.111, 0.21, 0.14, col)
      plants.add(x, h, z, 0.078, 0.082, 0.17, '#ffba19')
    }
  }
  for (const [x, z] of [
    [-2.1, 10.8],
    [-2.45, 10.5],
    [-3.2, 9.67],
    [2.52, 10.4],
    [2.9, 10.2],
    [3.6, 10.7],
    [2.4, 8.3],
    [-2.7, 9.4],
    [2.7, 8.9],
    [3.7, 8.7],
  ]) {
    const h = random() * 0.27 + 0.36
    const color = pick(['#fffdf0', '#ff3620', '#ff3821', '#ffd120'])
    plants.add(x, h * 0.5, z, 0.044, h, 0.05, '#387322')
    plants.add(x, h, z, 0.25, 0.113, 0.12, color)
    plants.add(x, h, z, 0.125, 0.24, 0.12, color)
    plants.add(x, h, z, 0.09, 0.09, 0.16, '#ffd432')
    for (const r of [-1, 1]) {
      plants.add(x + 0.086 * r, h * 0.41, z, 0.16, 0.063, 0.09, '#62ac20', r * 0.68)
      plants.add(x + 0.15 * r, h * 0.21, z + 0.12, 0.07, h * 0.43, 0.05, '#54952a', r * 0.22)
    }
  }
  for (let j = 0; j < 400; j++)
    plants.add(
      random() * 2.56 - 1.28,
      0.009,
      random() * 68 - 33,
      0.11 + random() * 0.15,
      0.019,
      0.12,
      pick(['#c38a51', '#efc786', '#edbb72']),
    )
  plants.bake(scene, 1, false)
  return (t: number, pos: T.Vector3) => {
    rotor.rotation.z = 0.52 + t * 0.091
    clouds.position.x = Math.sin(t * 0.022) * 14
    sky.position.copy(pos)
    const X = Math.round(pos.x),
      Z = Math.round(pos.z)
    sun.position.set(X + 23, 34, Z + 14)
    sun.target.position.set(X, 0, Z)
    flock.forEach((g, i) => {
      g.rotation.y = -1.08 + 0.62 * Math.sin(t * 0.73 + i * 3)
      g.children[0].rotation.x = Math.max(0, Math.sin(t * 1.3 + i)) * 0.68
    })
    smoke.forEach((s, i) => {
      const n = (t * 0.45 + i) % 4
      s.position.y = 9 + n * 1.22
      s.rotation.y = n * 0.43
      s.scale.setScalar(0.92 * Math.sin((n * Math.PI) / 4))
    })
  }
}
