import { C, ink, paper, gold, red, line, path, poly, dot, box, at, grad, dice, label } from './ink.js'
import { letter } from './courier.js'
import { sky, ridges, island } from './scenery.js'
import { edge, route, names, stops } from './route.js'
import { Run, WING } from './model.js'
const backdrop = sky(),
  far = ridges(false),
  near = ridges(true)
const ledges = route.map((l, i) => island(l.w, i, stops.includes(i), !!l.swing))
const birds = dice(135)
const flock = Array.from({ length: 10 }, () => [birds() * 250, birds() * 86, birds() * 0.65 + 0.48])

export function landscape(c: C, cam: number, t: number, stage: number) {
  c.drawImage(backdrop, 0, 0)
  for (const [x, y, s] of flock)
    at(c, 820 + x - ((t * 0.09) % 1530), 138 + y + Math.sin(t / 52 + x) * 6, s, () => {
      path(c, '#714f46', 'M-14 -6 Q-5 -6 0 0 Q5 -6 13 -4 Q4 -3 0 4 Q-4 -2 -14 -6')
    })
  c.drawImage(far, -Math.round(cam * 0.055), 0)
  c.drawImage(near, -Math.round(cam * 0.153), 0)
  if (stage) box(c, stage === 1 ? '#407aac2c' : '#c02e5e38', 0, 0, 1280, 720)
}
function pennant(c: C, x: number, y: number, t: number, dir: number) {
  at(c, x, y, 1, () => {
    c.scale(dir, 1)
    line(c, ink, 3, 0, 0, 0, -75)
    dot(c, gold, 0, -77, 4)
    const v = Math.sin(t / 7) * 4
    poly(c, red, 0, -73, 31, -69 + v, 48, -73 + v, 40, -63 + v, 47, -54 + v, 23, -52 + v, 0, -54)
    line(c, paper, 3, 6, -68, 14, -63, 6, -59)
  })
}
function arrow(c: C, x: number, y: number, s: number, color: string) {
  at(c, x, y, 1, () => {
    c.scale(s, Math.abs(s))
    line(c, color, 3, -6, -8, 3, 0, -6, 8)
  })
}
function stream(c: C, left: number, right: number, i: number, t: number) {
  const wind = route[i].wind,
    dir = Math.sign(wind),
    w = right - left
  const col = wind > 0 ? '#164f58' : '#8a3037'
  grad(c, 125, 544, '#fff4cf00', wind > 0 ? '#7dfff520' : '#ff60361e', '#ffffff00')
  c.fillRect(left, 125, w, 419)
  c.save()
  c.beginPath()
  c.rect(left, 105, w, 450)
  c.clip()
  for (let j = 0; j < 17; j++) {
    const x = left + (((((t * wind) / 103 + j * 73) % (w + 80)) + (w + 80)) % (w + 80)) - 40
    const y = 163 + j * 21 + 9 * Math.sin(j + t * 0.042)
    line(c, '#fffad196', 1 + (j % 2), x, y, x - dir * (24 + (j % 5) * 12), y)
    if (j % 4 === 1) arrow(c, x, y, dir * 0.61, '#ffffe8dd')
  }
  c.restore()
  const x = (left + right) / 2
  box(c, col, x - 50, 137, 100, 32, 16)
  for (let j = 0; j < 3; j++)
    arrow(
      c,
      x - 32 + j * 10,
      153,
      dir * 0.65,
      j <= Math.floor(Math.abs(wind) / 130) ? paper : '#ffffff55',
    )
  label(c, wind > 0 ? '顺风' : '逆风', x + 17, 154, 16, paper, 'center')
}
function deck(c: C, i: number, x: number, t: number) {
  const { w, y, swing } = route[i]
  c.drawImage(ledges[i], x - 120, y - 300)
  const id = stops.indexOf(i)
  if (i < route.length - 1)
    pennant(c, x + w - (route[i + 1].wind < 0 ? 6 : 18), y, t, Math.sign(route[i + 1].wind))
  if (swing) {
    line(c, ink, 2, x - swing, y + 74, x + w + swing, y + 74)
    arrow(c, x - swing, y + 74, -0.8, ink)
    arrow(c, x + w + swing, y + 74, 0.8, ink)
  }
  box(c, ink, x + w / 2 - (id >= 0 ? 53 : 24), y + 20, id >= 0 ? 106 : 48, 32, 4)
  label(c, id >= 0 ? names[id] : String(i).padStart(2, '0'), x + w / 2, y + 37, 18, gold, 'center', true)
}
function haze(c: C, t: number) {
  grad(c, 555, 720, '#13334900', '#112f43de')
  c.fillRect(0, 555, 1280, 165)
  for (let j = 0; j < 58; j++) {
    const x = 1340 - ((j * 311 + t * (0.36 + (j % 4) * 0.1)) % 1380),
      y = 82 + ((j * 97) % 614) + Math.cos(j + t * 0.025) * 27
    at(c, x, y, 1, () => {
      c.rotate(Math.sin(j + t * 0.05))
      dot(c, j % 3 ? '#fff7b9ae' : '#f2522fc4', 0, 0, 1 + (j % 6), 1.5)
    })
  }
}
export function world(c: C, m: Run, t: number, cam: number) {
  landscape(c, cam, t, m.stage)
  if (m.mode === 'title') {
    c.drawImage(ledges[15], 895, 140)
    c.drawImage(ledges[2], 1135, 229)
    c.drawImage(ledges[3], -145, 283)
    path(c, ink, 'M965 433 Q1110 493 1280 349', 3)
    for (let i = 0; i < 10; i++) {
      const x = 978 + 30 * i,
        y = 438 + 8 * i - 1.65 * i * i
      poly(
        c,
        i % 2 ? gold : red,
        x,
        y,
        x + 14,
        y - i * 1.5,
        x + 10 + Math.sin(t / 11 + i) * 3,
        y + 25 - i,
      )
    }
    haze(c, t)
    return
  }
  for (let i = 0; i < route.length; i++) {
    const x = edge(i, m.tick) - cam
    if (x > 1820 || x < -480) continue
    if (i > 0) stream(c, edge(i - 1, m.tick) - cam + route[i - 1].w, x, i, t)
    deck(c, i, x, t)
  }
  if (m.floor >= 0) {
    dot(c, '#071b2799', m.x - cam, m.y + 2, 22, 4)
    const dt = m.tick - m.landTick
    if (dt < 16)
      for (let i = 0; i < 9; i++) {
        dot(
          c,
          '#ffffdfaa',
          m.x - cam + (i - 4) * (4 + dt * 0.63),
          m.y - Math.sin(dt * 0.19) * (5 + (i % 3) * 7),
          5 - dt * 0.29,
        )
      }
  }
  haze(c, t)
}
function button(c: C, x: number, y: number, msg: string) {
  at(c, x, y, 1, () => {
    box(c, ink, -125, -23, 250, 60, 5)
    box(c, '#a53026', -125, -29, 250, 60, 5)
    box(c, red, -125, -31, 250, 57, 5)
    box(c, paper, -109, -18, 61, 30, 4)
    label(c, 'Enter', -79, -2, 17, ink, 'center')
    label(c, msg, 17, -2, 24, paper, 'center')
    arrow(c, 94, -3, 0.95, paper)
  })
}
function controls(c: C) {
  box(c, '#102839df', 113, 638, 1054, 55, 9)
  let x = 182
  for (const [key, txt] of [
    ['A D', '左右移动'],
    ['空格', '起跳'],
    ['按住空格', '下落展翼'],
    ['松开', '收翼'],
    ['P', '暂停'],
    ['R', '重开'],
    ['M', '音效'],
  ]) {
    const w = key.length === 1 ? 29 : key.length > 3 ? 87 : 54
    box(c, paper, x, 651, w, 28, 5)
    label(c, key, x + w / 2, 666, 16, ink, 'center')
    label(c, txt, x + w + 10, 666, 17)
    x += w + txt.length * 17 + 38
  }
}
function title(c: C) {
  const wash = c.createRadialGradient(240, 281, 75, 240, 281, 365)
  wash.addColorStop(0, '#ffdfa5ee')
  wash.addColorStop(0.72, '#ffdfa594')
  wash.addColorStop(1, '#ffe2b000')
  c.fillStyle = wash
  c.fillRect(0, 0, 610, 640)
  at(c, 102, 127, 1, () => {
    line(c, ink, 2, 0, 0, 55, 0)
    label(c, '云 岭 邮 局     /     K I T E   P O S T', 72, 1, 18, ink)
    label(c, '逆风信使', -3, 93, 121, paper, 'left', true)
    label(c, '逆风信使', -6, 87, 121, ink, 'left', true)
    box(c, red, 497, 46, 39, 74, 4)
    label(c, '专', 516, 66, 25, paper, 'center', true)
    label(c, '家', 516, 99, 25, paper, 'center', true)
    label(c, '穿过三道风峡，把信送到云顶邮局。', 1, 188, 24, ink, 'left', true)
    button(c, 126, 287, '启程')
    box(c, '#142e40ea', 1, 335, 250, 35, 4)
    label(c, '五次机会  ·  驿站记录本局进度', 126, 353, 16, paper, 'center')
  })
}
export function hud(c: C, m: Run, muted: boolean, cam: number) {
  c.clearRect(0, 0, 1280, 720)
  if (m.mode === 'title') {
    title(c)
    controls(c)
    return
  }
  const s = Math.min(2, m.stage)
  box(c, '#0f2b3df2', 32, 25, 310, 78, 10)
  letter(c, 70, 63, 1.28)
  label(c, '0' + (s + 1) + '   ' + names[s] + '   →   ' + names[s + 1], 109, 51, 19, paper, 'left', true)
  const end = stops[s + 1],
    start = stops[s]
  for (let j = start; j < end; j++) {
    const w = 205 / (end - start)
    box(c, m.best > j ? gold : '#446373', 109 + (j - start) * w, 77, w - 5, 6, 2)
  }
  box(c, '#10293bf2', 958, 25, 290, 78, 10)
  label(c, '余 命', 980, 50, 16)
  for (let i = 0; i < 5; i++) {
    c.globalAlpha = i < m.lives ? 1 : 0.22
    letter(c, 1044 + i * 25, 50, 0.6)
  }
  c.globalAlpha = 1
  label(c, '翼 力', 980, 79, 16)
  box(c, '#496471', 1033, 74, 122, 9, 3)
  box(c, m.wing < 20 ? red : gold, 1033, 74, (122 * m.wing) / WING, 9, 3)
  label(c, Math.floor(m.tick / 60) + ' 秒', 1198, 51, 16, gold, 'center')
  label(c, muted ? '静音' : '有声', 1198, 80, 14, paper, 'center')
  if (m.mode === 'fly') {
    controls(c)
    const hint = [
      '向右助跑  ·  红旗处轻点空格起跳，落地松开方向键',
      '宽谷需展翼  ·  靠近对岸前松开空格，落地松方向键',
      '逆风会把你推回去  ·  跑到边缘再长按跳跃',
      '降落在驿站即可记录进度  ·  落地补满翼力',
      '已记录  ·  崖边起跳，逆风按住向右和空格',
      '强顺风  ·  飞近目标时松开方向键，必要时反向刹车',
      '跑过旗杆，到崖边再跳  ·  向右持续展翼',
      '红色浮台左右移动  ·  预判它的位置',
      '最后一跳到流霞峰  ·  逆风别松方向键',
      '驿站已记录  ·  窄台着陆前就要减速',
      '高处浮台  ·  等它靠近，跑过旗杆再起跳',
      '强风长谷  ·  飞过半程就收翼，落地立即刹车',
      '强逆风  ·  脚尖离开平台的一瞬起跳',
      '留意浮台的摆幅  ·  提前准备刹车',
      '靠边全速起跳，保持展翼和向右直到落地',
    ][m.floor]
    if (hint) {
      box(c, '#10293be8', 390, 565, 500, 44, 22)
      label(c, hint, 640, 588, 18, paper, 'center')
    } else if (m.open) {
      box(c, ink, m.x - cam - 35, m.y + 14, 70, 8, 4)
      box(c, gold, m.x - cam - 33, m.y + 16, (66 * m.wing) / WING, 4, 2)
    }
    return
  }
  if (m.mode === 'fall') {
    box(c, '#132e40ef', 397, 291, 486, 113, 8)
    label(c, '坠入云海', 640, 325, 28, gold, 'center', true)
    label(c, '返回' + names[m.stage] + '   ·   剩余 ' + m.lives + ' 次', 640, 370, 20, paper, 'center')
    return
  }
  const pause = m.mode === 'pause',
    won = m.mode === 'won'
  box(c, '#10283c80', 0, 0, 1280, 720)
  box(c, ink, 371, 151, 538, 420, 10)
  box(c, paper, 379, 159, 522, 404, 6)
  letter(c, 640, 214, 1.54)
  label(c, won ? '信已送达' : pause ? '航程暂停' : '投递失败', 640, 285, 51, ink, 'center', true)
  label(
    c,
    won
      ? '云顶邮局  ·  三段航程全部完成'
      : pause
        ? '按 P 或 Esc 继续，按 R 从头开始'
        : '五次机会已用尽，试试在红旗处起跳',
    640,
    346,
    21,
    ink,
    'center',
  )
  label(
    c,
    '最远 ' +
      m.best +
      ' / 15     ·     坠落 ' +
      (5 - m.lives) +
      ' 次     ·     ' +
      (m.tick / 60).toFixed(2) +
      ' 秒',
    640,
    402,
    19,
    '#97513c',
    'center',
  )
  if (!pause) button(c, 640, 490, '再出发')
  else {
    label(c, '顺风提前收翼，逆风跑过旗杆再跳', 640, 467, 20, red, 'center')
    label(c, '落地补满翼力，红色浮台会左右移动', 640, 506, 18, ink, 'center')
  }
}
