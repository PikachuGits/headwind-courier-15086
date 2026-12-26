import {
  C,
  ink,
  paper,
  gold,
  red,
  line,
  path,
  poly,
  dot,
  box,
  at,
  grad,
  dice,
  sheet,
  label,
} from './ink.js'
import { SEED } from './route.js'

function pine(c: C, r: () => number, far = false) {
  const b = far ? '#456876' : '#133444'
  path(c, b, 'M-6 1 Q7 -27 -7 -49 L3 -80 Q-2 -42 6 -31 L5 1')
  for (let i = 0; i < 6; i++) {
    const y = -30 - 9 * i,
      x = (i % 2 ? 1 : -1) * (32 - i * 5)
    line(c, b, 3, 0, y + 8, x, y, x + 3, y - 6)
    for (let j = 0; j < 15; j++) {
      const dx = (r() - 0.5) * (45 - 3 * i)
      dot(
        c,
        far ? b : j < 10 ? '#143c49' : '#236161',
        x + dx,
        y - 5 - r() * 10 + (j < 10 ? 2 : -4),
        4 + r() * 8,
        2 + r() * 5,
      )
    }
  }
}
export function house(c: C, n: number) {
  line(c, ink, 3, 0, 0, 0, -55 * n - 40)
  dot(c, gold, 0, -55 * n - 34, 4)
  for (let j = n - 1; j >= 0; j--)
    at(c, 0, -55 * j, 1 - j * 0.12, () => {
      box(c, '#942f30', -42, -62, 84, 62)
      box(c, ink, -36, -51, 72, 51)
      for (let i = -2; i <= 2; i++) {
        box(c, i % 2 ? gold : '#ff9854', i * 13 - 5, -40, 10, 29)
        box(c, '#873737', i * 13 - 5, -31, 10, 3)
      }
      for (const s of [-1, 1]) {
        box(c, red, s * 39 - 3, -46, 6, 46)
        box(c, ink, s * 55 - 1, -49, 2, 24)
        dot(c, red, 55 * s, -29, 6, 9)
        dot(c, gold, 55 * s, -29, 4, 5)
      }
      box(c, ink, -52, -9, 104, 9)
      box(c, '#ea6040', -52, -10, 104, 3)
      path(c, ink, 'M-74 -63 Q-44 -44 0 -83 Q44 -44 74 -63 L53 -43 H-53Z')
      path(c, '#337176', 'M-66 -58 Q-40 -46 0 -80 Q40 -46 66 -58 Q31 -46 0 -59 Q-31 -46 -66 -58')
      path(c, gold, 'M-71 -61 Q0 -33 71 -61', 1.5)
    })
}
function mist(c: C, x: number, y: number, s: number, color: string, r: () => number) {
  for (let j = 0; j < 12; j++) {
    dot(c, color, x + (r() - 0.5) * s * 2, y + r() * s * 0.13, r() * s * 0.7, s * (0.05 + r() * 0.15))
  }
  box(c, color, x - s * 2, y + s * 0.13, s * 4, s * 0.04, s * 0.02)
}
export function sky() {
  return sheet(1280, 720, (c) => {
    grad(c, 0, 615, '#488f9c', '#ffcb93', '#ffe4ac', '#ef906a')
    c.fillRect(0, 0, 1280, 720)
    const r = dice(SEED)
    for (let i = 0; i < 32; i++) mist(c, r() * 1280, 50 + r() * 325, 30 + r() * 130, '#ffecc028', r)
    for (let j = 5; j > 0; j--) dot(c, '#ffec9822', 944, 211, 110 + j * 24)
    dot(c, '#fff4be', 944, 211, 115)
    for (let i = 0; i < 16; i++)
      box(c, '#fff1be77', 680 + r() * 400, 200 + r() * 95, 40 + r() * 220, 1 + r() * 3)
    // Subtle paper stipple, baked once.
    for (let i = 0; i < 68000; i++)
      box(c, i % 2 ? '#63331c0d' : '#ffffff18', r() * 1280, r() * 640, 1.5, 1.5)
  })
}
export function ridges(near: boolean) {
  return sheet(2560, 720, (c) => {
    const r = dice(near ? 88 : 405)
    for (let j = 0; j < 2; j++) {
      const k = j + (near ? 2 : 0)
      const face = ['#d58d70', '#a87067', '#526d7a', '#245267'][k]
      const light = ['#f5b57f', '#de9069', '#99827b', '#45777e'][k]
      for (let i = 0; i < 26; i++) {
        const x = i * 105,
          y = 218 + k * 76 + r() * 175 - (i % 7 === 3 ? 85 : 0)
        const w = 25 + r() * 70
        poly(
          c,
          face,
          x - w * 2,
          720,
          x - w,
          y + 126,
          x - w * 0.7,
          y + 96,
          x - w * 0.55,
          y + 30,
          x,
          y,
          x + w * 0.5,
          y + 7,
          x + w * 0.66,
          y + 48,
          x + w * 1.6,
          720,
        )
        poly(
          c,
          light,
          x - w * 2,
          720,
          x - w,
          y + 126,
          x - w * 0.7,
          y + 96,
          x - w * 0.55,
          y + 30,
          x,
          y,
          x + w * 0.34,
          y + 6,
          x - w * 0.32,
          y + 43,
          x - w * 0.23,
          y + 68,
          x - w * 0.6,
          y + 107,
        )
        for (let a = 0; a < 14; a++) {
          const dx = x + (r() - 0.5) * w,
            dy = y + 40 + r() * 72
          poly(
            c,
            a % 2 ? '#fff5bf22' : '#2c354322',
            dx,
            dy,
            dx + r() * 12,
            dy - 7,
            dx - 19,
            dy + r() * 210,
          )
        }
        if (k === 2 && i % 6 === 0) at(c, x, y, 0.53, () => house(c, 3))
        for (let a = 0; a < 6; a++)
          at(c, x + r() * w * 0.42, y + 8, 0.07 + r() * 0.16, () => pine(c, r, true))
        if (k === 3 && i % 4 === 2) at(c, x, y + 14, 0.56, () => pine(c, r))
      }
      grad(c, 295 + k * 69, 578 + k * 45, '#ffdeb000', k < 3 ? '#ffd69f' : '#b7cdbe')
      c.fillRect(0, 260, 2560, 460)
      for (let i = 0; i < 48; i++)
        mist(c, r() * 2560, 385 + k * 64 + r() * 118, 30 + r() * 135, '#ffedc235', r)
    }
  })
}
export function island(w: number, id: number, station: boolean, move: boolean) {
  return sheet(w + 240, 650, (c) => {
    const r = dice(id + 917)
    c.translate(120, 300)
    if (station) {
      at(c, 55, 0, 1.13, () => pine(c, r))
      at(c, 100, 0, 1.04, () => house(c, id ? 3 : 2))
      at(c, 2, 2, 0.67, () => pine(c, r))
      line(c, ink, 3, 150, -53, 172, -53, 172, -4)
      box(c, red, 154, -51, 30, 36, 2)
      label(c, '郵', 169, -32, 21, paper, 'center', true)
    }
    if (!move) {
      poly(
        c,
        '#153647',
        0,
        0,
        w,
        0,
        w - 16,
        92,
        w * 0.88,
        110,
        w * 0.76,
        280,
        w * 0.68,
        304,
        w * 0.63,
        350,
        w * 0.13,
        350,
        16,
        114,
      )
      for (let j = 0; j < 34; j++) {
        const x = r() * (w - 15),
          y = r() * 86
        const col = ['#21455a', '#295565', '#183247', '#112c41', '#386574'][j % 5]
        poly(c, col, x, y, x + 14, y - 9, x + 10, y + 50 + r() * 89, x + 3, y + 69 + r() * 119)
      }
      for (let j = 0; j < 7; j++) at(c, r() * w, 5, 0.14 + r() * 0.42, () => pine(c, r))
    } else {
      poly(c, ink, 0, 7, w, 7, w - 14, 41, w * 0.5, 60, 14, 41)
      poly(c, red, 7, 14, w - 7, 14, w - 19, 36, w * 0.5, 49, 19, 36)
      line(c, gold, 3, 24, 31, w - 24, 31)
    }
    box(c, ink, -5, 0, w + 10, 24, 5)
    box(c, move ? red : '#45907d', -4, 0, w + 8, 10)
    box(c, '#ffdf86', -4, 0, w + 8, 4)
    for (let i = 0; i < w; i += 6 + r() * 8) {
      if (r() < 0.38) continue
      poly(c, '#34766a', i, 6, i + 7, 5, i + 1, r() * 35 + 7)
      if (!move && !station && (i < 18 || i > w - 18)) {
        line(c, '#194d53', 2, i, 0, i - 4, -15)
        dot(c, r() > 0.5 ? red : gold, i - 4, -15, 4)
      }
    }
  })
}
