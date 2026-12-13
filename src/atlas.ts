import { lessons, colors, type Lesson } from './lessons'
import { noise } from './model'
import type { Vector3 } from 'three'

export const cottages = [
  [-15, -27],
  [-17, 11],
  [25, -14],
  [26, 14],
  [6, 32],
]
export const trees = [
  [-9, 15, 6],
  [-12, 2, 5],
  [-10, -20, 6],
  [-8, -35, 5],
  [10, -38, 5],
  [14, -26, 7],
  [22, -3, 6],
  [23, 21, 6],
  [2, 26, 5],
  [13, 26, 5],
]
const zones = [
  [0, -6, -34.5, 6, 44],
  [1, 0, -34.5, 6, 52],
  [2, 8, -10.5, 6, 28],
  [3, 14, -10.5, 6, 8],
  [4, 14, -2.5, 6, 8],
  [5, 14, 5.5, 6, 8],
  [6, 14, 13.5, 6, 4],
  [7, 14, 17.5, 6, 4],
]
function chart() {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 1100
  const ctx = canvas.getContext('2d')!
  ctx.translate(550, 550)
  ctx.scale(10, 10)
  function rect(x: number, z: number, w: number, h: number, c: string) {
    ctx.fillStyle = c
    ctx.fillRect(x, z, w, h)
  }
  function circle(x: number, z: number, r: number, c: string) {
    ctx.beginPath()
    ctx.arc(x, z, r, 0, Math.PI * 2)
    ctx.fillStyle = c
    ctx.fill()
  }
  rect(-55, -55, 110, 110, '#74864e')
  for (const [i, x, z, w, h] of zones) rect(x, z, w, h, colors[i] + '93')
  for (let i = 0; i < 18000; i++)
    circle(
      noise(i) * 110 - 55,
      noise(i + 2) * 110 - 55,
      0.13 + noise(i + 3) * 0.18,
      i % 2 ? '#102d1510' : '#fffed71c',
    )
  rect(-1.5, -36, 3, 59, '#f7deb0')
  rect(12.5, -12, 3, 35, '#f7deb0')
  rect(0, 17.5, 14, 3, '#f7deb0')
  for (let i = 0; i < 9; i++) rect(-10 + i * 0.5, -1, 0.3, 9, '#c68d2b')
  for (const [x, z] of cottages) {
    rect(x - 3.6, z - 3, 7.2, 6.5, '#583e33')
    rect(x - 3.5, z - 3, 3.5, 6, '#ac5838')
    rect(x, z - 3, 3.5, 6, '#dd925a')
  }
  circle(-21, -12, 3, '#63482c')
  circle(-21, -12, 2.5, '#c87945')
  for (const [x, z, h] of trees) {
    circle(x, z, h * 0.49, '#435534')
    circle(x - 0.42, z - 0.6, h * 0.4, '#637d38')
    circle(x - 0.78, z - 1, h * 0.24, '#88a74c')
  }
  return canvas
}
const chartImage = chart()
export function fullMap(pos: Vector3, yaw: number, area: number, done: Set<number>, next?: Lesson) {
  const place = (x: number, z: number) =>
    'left:' + ((x + 15) / 44) * 100 + '%;top:' + ((z + 38) / 64) * 100 + '%;'
  return `<div class="mapview" style="background-image:url(${chartImage.toDataURL('image/jpeg', 0.88)})">
 ${lessons.map((l) => `<button title="${l.name}" class="dot ${l.area === area ? 'here' : ''} ${next === l ? 'goal' : ''}" data-index="${l.i}" style="${place(l.x, l.z)}--hue:${colors[l.area]}">${done.has(l.i) ? '✓' : l.i + 1}</button>`).join('')}
 <b style="${place(pos.x, pos.z)}transform:rotate(${-yaw}rad)">▲</b></div>`
}
export function minimap(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d')!
  let last = ''
  return (pos: Vector3, yaw: number, done: Set<number>, next?: Lesson) => {
    const id = [pos.x.toFixed(2), pos.z.toFixed(2), yaw.toFixed(3), done.size, next?.i].join('/')
    if (last === id) return
    last = id
    ctx.save()
    ctx.translate(160, 160)
    ctx.drawImage(chartImage, -550 - pos.x * 10, -550 - pos.z * 10)
    for (const l of lessons) {
      const dx = (l.x - pos.x) * 10,
        dz = (l.z - pos.z) * 10
      ctx.beginPath()
      ctx.arc(dx, dz, 7, 0, 2 * Math.PI)
      ctx.fillStyle = done.has(l.i) ? '#498255' : colors[l.area]
      ctx.fill()
      ctx.strokeStyle = '#3d291c'
      ctx.lineWidth = 3
      ctx.stroke()
    }
    if (next) {
      const d = Math.hypot(next.x - pos.x, next.z - pos.z)
      const k = Math.min(10, 136 / Math.max(0.01, d))
      ctx.save()
      ctx.translate((next.x - pos.x) * k, (next.z - pos.z) * k)
      ctx.rotate(Math.PI / 4)
      ctx.fillStyle = '#ffcb36'
      ctx.strokeStyle = '#472412'
      ctx.lineWidth = 5
      ctx.fillRect(-13, -13, 26, 26)
      ctx.strokeRect(-13, -13, 26, 26)
      ctx.lineWidth = 3
      ctx.strokeStyle = '#fff5c7'
      ctx.strokeRect(-10, -10, 20, 20)
      ctx.restore()
      const title = canvas.nextElementSibling!
      title.textContent = next.name + ' · ' + Math.round(d) + ' m'
    } else canvas.nextElementSibling!.textContent = '39 / 39 ✓'
    ctx.rotate(-yaw)
    ctx.beginPath()
    ctx.moveTo(0, -24)
    ctx.lineTo(16, 16)
    ctx.lineTo(0, 9)
    ctx.lineTo(-16, 16)
    ctx.closePath()
    ctx.fillStyle = 'white'
    ctx.fill()
    ctx.lineWidth = 5
    ctx.strokeStyle = '#193751'
    ctx.stroke()
    ctx.restore()
  }
}
