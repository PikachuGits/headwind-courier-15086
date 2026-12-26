// Canvas primitives shared by the illustrated textures and the HUD.
export type C = CanvasRenderingContext2D
export const ink = '#142e40',
  paper = '#fff3cf',
  gold = '#ffc75c',
  red = '#df4332'
export function dice(seed: number) {
  return () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
}
export function sheet(w: number, h: number, draw: (c: C) => void) {
  const a = document.createElement('canvas')
  a.width = w
  a.height = h
  const c = a.getContext('2d')!
  c.lineCap = c.lineJoin = 'round'
  draw(c)
  return a
}
export function box(c: C, color: string, x: number, y: number, w: number, h: number, r = 0) {
  c.fillStyle = color
  if (r) {
    c.beginPath()
    c.roundRect(x, y, w, h, r)
    c.fill()
  } else c.fillRect(x, y, w, h)
}
export function dot(c: C, color: string, x: number, y: number, r: number, h = r) {
  c.beginPath()
  c.ellipse(x, y, r, h, 0, 0, Math.PI * 2)
  c.fillStyle = color
  c.fill()
}
export function path(c: C, color: string, d: string, s = 0) {
  const p = new Path2D(d)
  if (s) {
    c.strokeStyle = color
    c.lineWidth = s
    c.stroke(p)
  } else {
    c.fillStyle = color
    c.fill(p)
  }
}
export function poly(c: C, color: string, ...v: number[]) {
  c.beginPath()
  c.moveTo(v[0], v[1])
  for (let i = 2; i < v.length; i += 2) c.lineTo(v[i], v[i + 1])
  c.fillStyle = color
  c.fill()
}
export function line(c: C, color: string, s: number, ...v: number[]) {
  c.beginPath()
  c.moveTo(v[0], v[1])
  for (let i = 2; i < v.length; i += 2) c.lineTo(v[i], v[i + 1])
  c.strokeStyle = color
  c.lineWidth = s
  c.stroke()
}
export function label(
  c: C,
  t: string,
  x: number,
  y: number,
  size: number,
  color = paper,
  align: CanvasTextAlign = 'left',
  serif = false,
) {
  c.fillStyle = color
  c.textAlign = align
  c.textBaseline = 'middle'
  c.font =
    'bold ' +
    size +
    'px ' +
    (serif ? '"Songti SC","SimSun",serif' : '"PingFang SC","Microsoft YaHei",sans-serif')
  c.fillText(t, x, y)
}
export function at(c: C, x: number, y: number, scale: number, paint: () => void) {
  c.save()
  c.translate(x, y)
  c.scale(scale, scale)
  paint()
  c.restore()
}
export function grad(c: C, y: number, end: number, ...colors: string[]) {
  const g = c.createLinearGradient(0, y, 0, end)
  colors.forEach((a, i) => g.addColorStop(i / (colors.length - 1), a))
  c.fillStyle = g
}
