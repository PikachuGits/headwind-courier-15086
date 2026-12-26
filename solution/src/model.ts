import { edge, route, stops, windAt } from './route.js'
export const HZ = 60,
  WING = 76,
  LIVES = 5
export type Mode = 'title' | 'fly' | 'pause' | 'fall' | 'lost' | 'won'
export type Input = { axis: number; jump?: boolean; hold?: boolean; command?: string }
export function against(v: number, a: number, t: number) {
  return v - a * t
}
const clamp = (x: number, lo: number, hi: number) => Math.max(lo, Math.min(x, hi))
const approach = (x: number, target: number, d: number) => x + clamp(target - x, -d, d)

export class Run {
  mode: Mode = 'title'
  tick = 0
  lives = LIVES
  stage = 0
  best = 0
  x = 176
  y = route[0].y
  vx = 0
  vy = 0
  facing = 1
  floor = 0
  wing = WING
  open = false
  grace = 0
  buffer = 0
  delay = 0
  landTick = -100
  get wind() {
    return this.floor < 0 ? windAt(this.x, this.tick) : 0
  }
  private spawn() {
    const i = stops[this.stage]
    this.x = edge(i, this.tick) + 176
    this.y = route[i].y
    this.floor = i
    this.vx = this.vy = this.grace = this.buffer = 0
    this.facing = 1
    this.wing = WING
    this.open = false
    this.mode = 'fly'
  }
  step(k: Input) {
    const cmd = k.command
    if (cmd === 'reset' || (cmd === 'start' && ['title', 'lost', 'won'].includes(this.mode))) {
      Object.assign(this, new Run())
      this.spawn()
      return
    }
    if (cmd === 'pause' && (this.mode === 'fly' || this.mode === 'pause')) {
      this.mode = this.mode === 'fly' ? 'pause' : 'fly'
      return
    }
    if (this.mode === 'fall') {
      if (--this.delay === 0) this.spawn()
      return
    }
    if (this.mode !== 'fly') return
    this.tick++
    const move = k.axis === 1 || k.axis === -1 ? k.axis : 0
    if (move) this.facing = move
    if (this.floor >= 0) {
      this.x += edge(this.floor, this.tick) - edge(this.floor, this.tick - 1)
      this.grace = 6
    } else this.grace = Math.max(0, this.grace - 1)
    this.buffer = k.jump === true ? 7 : Math.max(0, this.buffer - 1)
    if (this.buffer && this.grace) {
      this.buffer = this.grace = 0
      this.floor = -1
      this.vy = -515
    }
    this.open = false
    if (this.floor >= 0) {
      this.vx = approach(this.vx, 260 * move, (move ? 1880 : 2600) / HZ)
    } else {
      // Relative air drag + steering, then signed wind acceleration.
      this.vx = clamp(against(this.vx, 1.6 * this.vx - 480 * move - this.wind, 1 / HZ), -430, 430)
      this.vy += 1280 / HZ
      if (k.hold === true && this.vy > 0 && this.wing > 0) {
        this.open = true
        this.wing--
        this.vy = Math.min(82, this.vy)
      }
    }
    this.x = clamp(this.x + this.vx / HZ, 10, route.at(-1)!.x + 280)
    const oldY = this.y
    this.y += this.vy / HZ
    // One-way landing. Central 14px of the boots must overlap the deck.
    const was = this.floor
    this.floor = -1
    if (this.vy >= 0)
      for (const [i, l] of route.entries()) {
        const left = edge(i, this.tick)
        if (oldY <= l.y && this.y >= l.y && this.x >= left - 7 && this.x <= left + l.w + 7) {
          this.floor = i
          this.y = l.y
          this.vy = 0
          this.open = false
          this.wing = WING
          if (was < 0) this.landTick = this.tick
          this.best = Math.max(this.best, i)
          this.stage = Math.max(this.stage, stops.indexOf(i))
          if (i === route.length - 1) this.mode = 'won'
          break
        }
      }
    if (this.y > 756) {
      this.mode = --this.lives ? 'fall' : 'lost'
      this.delay = 42
      this.open = false
    }
  }
}
