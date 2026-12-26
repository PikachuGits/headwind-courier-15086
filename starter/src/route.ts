// All positions in world pixels. A ledge's wind acts in the gap BEFORE it.
export const SEED = 6074
export const stops = [0, 4, 9, 15]
export const names = ['晴岚渡', '雁回峡', '流霞峰', '云顶邮局']
export interface Ledge {
  x: number
  y: number
  w: number
  wind: number
  swing: number
}
const legs = [
  // gap, height of surface (screen y), width, acceleration, oscillation radius
  [170, 425, 185, 100, 0],
  [295, 472, 165, 190, 0],
  [155, 420, 155, -210, 0],
  [310, 475, 310, 130, 0],
  [198, 430, 140, -260, 0],
  [365, 482, 125, 310, 0],
  [196, 445, 127, -320, 0],
  [310, 404, 120, 265, 23],
  [215, 455, 310, -310, 0],
  [349, 427, 110, 330, 0],
  [161, 369, 106, -250, 20],
  [405, 465, 100, 390, 0],
  [190, 432, 95, -350, 0],
  [315, 386, 100, 300, 35],
  [227, 472, 300, -385, 0],
]
export const route: Ledge[] = [{ x: 0, y: 475, w: 355, wind: 0, swing: 0 }]
for (const [gap, y, w, wind, swing] of legs) {
  const prev = route.at(-1)!
  route.push({ x: prev.x + prev.w + gap, y, w, wind, swing })
}
export function edge(i: number, tick: number) {
  const l = route[i]
  return l.x + l.swing * Math.sin(((tick + SEED * i) * Math.PI) / 132)
}
export function windAt(x: number, tick: number) {
  for (let i = 1; i < route.length; i++) {
    if (x >= edge(i - 1, tick) + route[i - 1].w && x < edge(i, tick)) return route[i].wind
  }
  return 0
}
