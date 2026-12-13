import * as T from 'three'
import { pick, random } from './blocks'
import { Model, texture, noise } from './model'
import { trees } from './atlas'
import { lessons } from './lessons'

function terrain(scene: T.Scene) {
  scene.background = new T.Color('#82c3ef')
  const sky = new T.Mesh(
    new T.SphereGeometry(178, 60, 36),
    new T.MeshBasicMaterial({
      map: texture('sky'),
      side: T.BackSide,
      fog: false,
      transparent: true,
      opacity: 0.76,
      depthWrite: false,
    }),
  )
  sky.renderOrder = -1
  sky.scale.x = -1
  sky.rotation.y = 1.84
  scene.add(sky)
  const ground = new T.MeshLambertMaterial()
  const turf = texture('grass_ground'),
    road = texture('grass_path_2')
  ground.onBeforeCompile = (s) => {
    s.uniforms.grass = { value: turf }
    s.uniforms.road = { value: road }
    s.vertexShader =
      'varying vec2 p;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\np=vec2(position.x,-position.y);',
      )
    s.fragmentShader =
      'varying vec2 p; uniform sampler2D grass,road;\n' +
      s.fragmentShader.replace(
        '#include <map_fragment>',
        `
  vec3 g=texture2D(grass,p*.26).rgb;
  vec3 r=texture2D(road,p*.275).rgb;
  float edge=.5*sin(p.y*.69)+.15*sin(p.x*5.+p.y*3.);
  float w=min(abs(p.x-.49*edge),abs(abs(p.x)-21.7)+max(0.,max(p.y-14.,-34.-p.y)));
  w=min(w,min(abs(p.y-14.),min(abs(p.y+5.),abs(p.y+34.)))+max(0.,abs(p.x)-22.));
  float mask=smoothstep(1.04,1.93,w-.16*edge-.9*r.r+g.g*.35);
  vec3 base=mix(r*vec3(1.38,1.19,.95),g*vec3(.68,1.82,.57),mask);
  diffuseColor.rgb=base*(.92+.12*sin(.8*p.x+.72*p.y)*sin(p.y-.3*p.x));
  `,
      )
  }
  const plane = new T.Mesh(new T.PlaneGeometry(140, 140), ground)
  plane.rotation.x = -Math.PI / 2
  plane.receiveShadow = true
  scene.add(plane)
  const mountains = new T.PlaneGeometry(230, 230, 170, 170),
    v = mountains.attributes.position
  const colors = []
  for (let i = 0; i < v.count; i++) {
    const x = v.getX(i),
      z = v.getY(i),
      angle = Math.atan2(z, x),
      r = Math.hypot(x, z)
    const height =
      Math.max(0, r - 43) *
      0.54 *
      (0.39 +
        0.18 * Math.sin(9 * angle) +
        0.12 * Math.cos(22 * angle) +
        0.06 * Math.cos(46 * angle) +
        0.11 * noise(i))
    v.setZ(i, height - 2)
    colors.push(
      ...new T.Color(height > 22 ? '#869393' : height > 8 ? '#42574d' : '#51633d')
        .multiplyScalar(0.72 + 0.28 * noise(i))
        .toArray(),
    )
  }
  mountains.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  mountains.computeVertexNormals()
  const hills = new T.Mesh(mountains, new T.MeshLambertMaterial({ vertexColors: true }))
  hills.rotation.x = -Math.PI / 2
  scene.add(hills)
  return sky
}
// A spray of individually drawn leaves, grain or grass on intersecting planes.
function foliage(kind: string) {
  const c = document.createElement('canvas')
  c.width = 256
  c.height = 256
  const ctx = c.getContext('2d')!
  function stroke(x: number, y: number, u: number, v: number, w: number, col: string) {
    ctx.beginPath()
    ctx.moveTo(x, y)
    ctx.lineTo(u, v)
    ctx.lineWidth = w
    ctx.strokeStyle = col
    ctx.stroke()
  }
  function leaf(x: number, y: number, w: number, h: number, a: number, col: string) {
    ctx.beginPath()
    ctx.ellipse(x, y, w, h, a, 0, 6.29)
    ctx.fillStyle = col
    ctx.fill()
  }
  if (kind === 'tree') {
    for (let j = 0; j < 40; j++) {
      const a = random() * 6.28,
        r = random() ** 0.5 * 96,
        x = 128 + r * Math.cos(a),
        y = 128 + r * Math.sin(a)
      stroke(128, 128, x, y, 1.3, '#423821')
      for (let k = 0; k < 18; k++) {
        const t = random() * 6.28,
          s = random() * 26
        leaf(
          x + Math.cos(t) * s,
          y + Math.sin(t) * s,
          4 + random() * 4,
          8 + random() * 5,
          t,
          pick(['#849e42', '#94af57', '#abc35b', '#527337', '#395526', '#628132']),
        )
      }
    }
  } else if (kind === 'wheat') {
    for (let j = 0; j < 24; j++) {
      const x = 28 + random() * 193,
        y = 26 + random() * 65,
        f = x + (random() - 0.5) * 51
      stroke(f, 256, x, y, 2, pick(['#c19035', '#cd993e', '#f6c55c']))
      for (const r of [-1, 1]) {
        stroke(x, y + 63, x + r * 24, y + 15, 1, '#ebbb4c')
        leaf((f + x) / 2 + r * 11, 155 + random() * 45, 2.7, 49, r * 0.29, '#d1a643')
        for (let i = 0; i < 7; i++) {
          leaf(x + r * 2.5, y + 5 * i, 2, 5, r * 0.43, pick(['#ffda73', '#f7c455', '#e7ad4a', '#cc8e2b']))
          stroke(x + r * 4, y + i * 5, x + r * 7, y + i * 5 - 23, 1, '#ffe391')
        }
      }
    }
  } else {
    for (let j = 0; j < 125; j++) {
      const x = random() * 256,
        y = 5 + random() * 191
      const base = 128 + (x - 128) * 0.61
      ctx.beginPath()
      ctx.moveTo(base - 4, 256)
      ctx.quadraticCurveTo(base, 115, x, y)
      ctx.lineTo(base + 4, 256)
      ctx.fillStyle = pick(['#556625', '#718531', '#9caf3c', '#899733', '#557023'])
      ctx.fill()
    }
    if (kind === 'flowers')
      for (let j = 0; j < 10; j++) {
        const x = 25 + random() * 206,
          y = 24 + random() * 125
        stroke(x, y, 130, 256, 3, '#557139')
        const shade = pick(['#faf3d9', '#ec4824', '#c82014', '#ffb511'])
        for (let i = 0; i < 6; i++)
          leaf(x + Math.cos(i * 1.047) * 9, y + Math.sin(i * 1.047) * 9, 6, 9, i * 1.047 + 1.57, shade)
        leaf(x, y, 5, 5, 0, shade === '#faf3d9' ? '#ffd432' : '#4f301c')
      }
  }
  const tex = new T.CanvasTexture(c)
  tex.colorSpace = T.SRGBColorSpace
  return tex
}
class Grove {
  items: T.Matrix4[] = []
  colors: T.Color[] = []
  obj = new T.Object3D()
  add(x: number, y: number, z: number, w: number, h: number, ry: number, brightness: number, tilt = 0) {
    this.obj.position.set(x, y, z)
    this.obj.scale.set(w, h, 1)
    this.obj.rotation.set(tilt, ry, 0, 'YXZ')
    this.obj.updateMatrix()
    this.items.push(this.obj.matrix.clone())
    this.colors.push(new T.Color().setScalar(brightness))
  }
  bake(scene: T.Scene, kind: string) {
    const mat = new T.MeshLambertMaterial({
      map: foliage(kind),
      side: T.DoubleSide,
      alphaTest: 0.45,
      alphaToCoverage: true,
    })
    const time = { value: 0 }
    mat.onBeforeCompile = (s) => {
      s.uniforms.clock = time
      s.vertexShader =
        'uniform float clock;\n' +
        s.vertexShader.replace(
          '#include <project_vertex>',
          `
    transformed.x+=uv.y*.027*sin(clock*1.6+instanceMatrix[3].x*.75+instanceMatrix[3].z*.53);
    #include <project_vertex>
   `,
        )
      s.fragmentShader = s.fragmentShader.replace(
        '#include <color_fragment>',
        '#include <color_fragment>\n diffuseColor.rgb*=.64+.45*vMapUv.y;',
      )
    }
    const mesh = new T.InstancedMesh(new T.PlaneGeometry(), mat, this.items.length)
    this.items.forEach((v, i) => {
      mesh.setMatrixAt(i, v)
      mesh.setColorAt(i, this.colors[i])
    })
    mesh.receiveShadow = true
    mesh.castShadow = kind === 'tree'
    scene.add(mesh)
    return time
  }
}
export function nature(scene: T.Scene) {
  const sky = terrain(scene),
    trunks = new Model(),
    leaves = new Grove(),
    blades = new Grove(),
    grain = new Grove(),
    flowers = new Grove()
  function tree(x: number, z: number, h: number, far = false) {
    const y = h * 0.69
    trunks.rod(x, 0, z, x + 0.15, y, z, 0.64, '#a68c73', 'bark', 'twig')
    for (let j = 0; j < (far ? 6 : 12); j++) {
      const a = 2.4 * j,
        r = 1.9 * (1 - j * 0.054),
        X = x + Math.cos(a) * r,
        Y = h * 0.57 + j * 0.26 + random() * 0.42,
        Z = z + r * Math.sin(a)
      trunks.rod(x + 0.08, y * (0.45 + j * 0.045), z, X, Y, Z, 0.18, '#8b6b53', 'bark', 'twig')
      for (let k = 0; k < (far ? 4 : 19); k++) {
        const dx = (random() - 0.5) * 2,
          dy = random() * 1.7 - 1,
          dz = (random() - 0.5) * 2
        leaves.add(
          X + dx,
          Y + dy,
          Z + dz,
          far ? 3.9 : 2.25,
          far ? 3.6 : 2.08,
          k * 1.16,
          0.51 + j * 0.038 + 0.45 * dy + 0.21 * random(),
          random() * 2 - 1,
        )
      }
    }
  }
  for (const [x, z, h] of trees) tree(x, z, h)
  for (let j = 0; j < 85; j++) {
    const a = j * 2.4,
      r = 43 + random() * 9
    tree(Math.sin(a) * r, Math.cos(a) * r, 6 + random() * 12, true)
  }
  trunks.bake(scene)
  for (let j = 0; j < 15800; j++) {
    const x = random() * 62 - 31,
      z = random() * 78 - 40
    if (
      Math.abs(x - 0.25 * Math.sin(z * 0.69)) < 1.52 ||
      Math.abs(Math.abs(x) - 21.7) < 1.55 ||
      Math.min(Math.abs(z + 34), Math.abs(z + 5), Math.abs(z - 14)) < 1.55
    )
      continue
    if (lessons.some((l) => Math.abs(x - l.x) < 1.04 && Math.abs(z - l.z) < 1.39)) continue
    const blooms = random() < 0.054,
      h = (0.086 + random() * 0.201) * (blooms ? 1.42 : 1)
    for (const t of [0, 1.57])
      (blooms ? flowers : blades).add(
        x,
        h * 0.39,
        z,
        h * 1.45,
        h,
        t + random() * 0.34,
        0.8 + random() * 0.45,
      )
  }
  for (const [x, z] of [
    [-2.55, 10.2],
    [2.63, 10.4],
    [3.23, 9.6],
    [-2.91, 9.5],
    [2.32, 6.2],
    [-1.84, 9.94],
  ])
    for (let j = 0; j < 4; j++)
      flowers.add(x + 0.23 * random(), 0.23, z + random() * 0.4, 0.65, 0.47, j * 1.52, 1.12)
  for (let x = -12; x < -3.9; x += 0.52)
    for (let z = -29; z < 11.3; z += 0.54) {
      if (Math.abs(z + 5) < 1.76 || (x < -6 && Math.abs(z + 12) < 4)) continue
      const h = 0.83 + random() * 0.27
      for (let n = 0; n < 2; n++)
        grain.add(
          x + random() * 0.21,
          h * 0.48,
          z + random() * 0.24,
          0.85,
          h,
          n * 1.57 + random() * 0.5,
          1.25 + random() * 0.35,
        )
    }
  const times = [
    leaves.bake(scene, 'tree'),
    blades.bake(scene, 'grass'),
    flowers.bake(scene, 'flowers'),
    grain.bake(scene, 'wheat'),
  ]
  return (t: number, pos: T.Vector3) => {
    times.forEach((u) => (u.value = t))
    sky.position.copy(pos)
  }
}
